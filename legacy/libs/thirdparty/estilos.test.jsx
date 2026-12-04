import { render } from "@testing-library/react";
import { normalizarReglas, traducirReferencias } from "./estilos";
import { Button, CacheProvider, createCache, createTheme, makeStyles, ThemeProvider } from "./index";

const theme = createTheme({ palette: { primary: { main: "#123456" } } });
theme.custom = { menu: { main: "#abcdef" } };

const useStyles = makeStyles(t => ({
  raiz: { color: t.custom.menu.main, padding: t.spacing(2), "&$deshabilitado": { color: "lightgrey" } },
  boton: { backgroundColor: "#ff0000" },
}));

const Componente = () => {
  const classes = useStyles();
  return (
    <div className={classes.raiz} data-testid="raiz">
      <Button variant="contained" className={classes.boton}>b</Button>
    </div>
  );
};

describe("makeStyles sobre tss-react", () => {
  test("traduce referencias $regla de JSS", () => {
    expect(traducirReferencias({ a: { "&$b:hover": { "& $c": { x: 1 } } } }, { b: "B", c: "C" })).toEqual({
      a: { "&.B:hover": { "& .C": { x: 1 } } },
    });
  });

  test("aplica el tema, resuelve $regla y gana a los estilos de MUI", () => {
    const errores = vi.spyOn(console, "error");
    // Misma caché de MUI que crea core/App.jsx cuando la página no tiene punto de inserción
    const cacheMui = createCache({ key: "css", prepend: true });
    render(<CacheProvider value={cacheMui}><ThemeProvider theme={theme}><Componente /></ThemeProvider></CacheProvider>);
    const estilos = [...document.querySelectorAll("style")];
    const css = estilos.map(s => s.textContent).join("\n");
    expect(css).toMatch(/#abcdef/);
    expect(css).toMatch(/padding:\s*16px/);
    expect(css).toMatch(/\.qmk-[\w-]+-deshabilitado-ref/);
    // Las hojas de makeStyles (clave qmk) van detrás de las de MUI (clave css)
    const ultimaMui = estilos.map(s => s.dataset.emotion).lastIndexOf("css");
    const primeraQmk = estilos.map(s => s.dataset.emotion).indexOf("qmk");
    expect(primeraQmk).toBeGreaterThan(ultimaMui);
    expect(errores).not.toHaveBeenCalled();
  });

  test("reglas null/undefined/no objeto se tratan como vacías, como en JSS", () => {
    expect(normalizarReglas({ root: null, overrides: undefined, boton: "x", ok: { color: "red" } })).toEqual({
      root: {},
      overrides: {},
      boton: {},
      ok: { color: "red" },
    });
    expect(normalizarReglas(undefined)).toEqual({});
  });

  test("renderiza con los estilos de BaseField (root: null, overrides del tema sin definir)", () => {
    const errores = vi.spyOn(console, "error");
    const useCampo = makeStyles(t => ({ root: null, overrides: t.overrides }));
    const Campo = () => {
      const classes = useCampo();
      return <input className={classes.root} data-testid="campo" />;
    };
    const { getByTestId } = render(<ThemeProvider theme={theme}><Campo /></ThemeProvider>);
    expect(getByTestId("campo").className).toMatch(/qmk-/);
    expect(errores).not.toHaveBeenCalled();
  });

  test("reglas iguales en dos makeStyles no rompen el orden (SkewedAdornment / ButtonContacto)", () => {
    // ButtonContacto: declara `success` y se pinta primero
    const useBoton = makeStyles(() => ({ icon: { backgroundColor: "grey" }, success: { backgroundColor: "rgb(153, 226, 206)" } }));
    // SkewedAdornment: `adornment` con fondo oscuro y después la misma regla `success`
    const useAdorno = makeStyles(() => ({ adornment: { backgroundColor: "rgb(34, 51, 17)" }, success: { backgroundColor: "rgb(153, 226, 206)" } }));
    const Boton = () => { const c = useBoton(); return <span className={`${c.icon} ${c.success}`}>b</span>; };
    const Adorno = () => { const c = useAdorno(); return <span data-testid="adorno" className={`${c.adornment} ${c.success}`}>a</span>; };
    const { getByTestId } = render(<ThemeProvider theme={theme}><Boton /><Adorno /></ThemeProvider>);
    expect(getComputedStyle(getByTestId("adorno")).backgroundColor).toBe("rgb(153, 226, 206)");
  });

  test("@global (barras de scroll de core/Container) se inserta como CSS global", () => {
    const useContainer = makeStyles(() => ({
      "@global": {
        "*::-webkit-scrollbar": { width: "10px" },
        "*::-webkit-scrollbar-thumb": { borderRadius: "5px", background: "rgb(1, 2, 3)" },
      },
      root: { display: "flex" },
    }));
    const Container = () => { const c = useContainer(); return <div className={c.root}>c</div>; };
    render(<ThemeProvider theme={theme}><Container /></ThemeProvider>);
    const css = [...document.querySelectorAll("style[data-emotion^='qmk']")].map(s => s.textContent).join("\n");
    expect(css).toMatch(/(^|\})\s*\*::-webkit-scrollbar\{width:10px;\}/);
    expect(css).toMatch(/\*::-webkit-scrollbar-thumb\{border-radius:5px;background:rgb\(1, 2, 3\);\}/);
    expect(css).not.toMatch(/@global/);
  });
});

import { adaptarEventoRelayout, adaptarLayout, adaptarTraza, escaparHtml, sanearTexto } from "./plot_adaptador";

describe("adaptador Plot", () => {
  test("escapa HTML en text, hovertext y name", () => {
    const traza = adaptarTraza({
      type: "bar",
      text: ["<img src=x onerror=alert(1)>", "A&B"],
      hovertext: "<b>x</b>",
      name: "<script>",
      customdata: [{ group_id: 1 }],
    });
    expect(traza.text).toEqual(["&lt;img src=x onerror=alert(1)&gt;", "A&amp;B"]);
    expect(traza.hovertext).toBe("<b>x</b>");
    expect(traza.name).toBe("&lt;script&gt;");
    expect(traza.customdata).toEqual([{ group_id: 1 }]);
  });

  test("permitirHtml deja los textos intactos", () => {
    expect(adaptarTraza({ type: "bar", text: "<b>x</b>" }, true).text).toBe("<b>x</b>");
  });

  test("convierte trazas mapbox a map", () => {
    expect(adaptarTraza({ type: "scattermapbox", subplot: "mapbox2" })).toMatchObject({
      type: "scattermap",
      subplot: "map2",
    });
    expect(adaptarTraza({ type: "densitymapbox" }).type).toBe("densitymap");
    expect(adaptarTraza({ type: "pie" }).type).toBe("pie");
  });

  test("convierte layout.mapbox a layout.map sin token", () => {
    const layout = adaptarLayout({ mapbox: { zoom: 3, accesstoken: "x", style: "open-street-map" }, height: 10 });
    expect(layout).toEqual({ map: { zoom: 3, style: "open-street-map" }, height: 10 });
  });

  test("duplica los eventos de relayout con prefijo mapbox", () => {
    const evento = adaptarEventoRelayout({ "map.zoom": 5, "map.center": { lat: 1, lon: 2 }, autosize: true });
    expect(evento["mapbox.zoom"]).toBe(5);
    expect(evento["mapbox.center"]).toEqual({ lat: 1, lon: 2 });
    expect(evento["map.zoom"]).toBe(5);
    expect(evento.autosize).toBe(true);
  });

  test("escaparHtml escapa comillas", () => {
    expect(escaparHtml(`"'`)).toBe("&quot;&#39;");
  });

  test("conserva el formato que usa el legacy (InformeMapa) y las entidades", () => {
    expect(sanearTexto("<b>CLIENTE S.L.</b><br/>C/ Mayor 1")).toBe("<b>CLIENTE S.L.</b><br>C/ Mayor 1");
    expect(sanearTexto("<B>a</B><br><BR /><i>b</i><em>c</em><strong>d</strong>x<sub>2</sub><sup>3</sup>"))
      .toBe("<b>a</b><br><br><i>b</i><em>c</em><strong>d</strong>x<sub>2</sub><sup>3</sup>");
    expect(sanearTexto("A&nbsp;&amp;&#39;B &lt;3")).toBe("A&nbsp;&amp;&#39;B &lt;3");
    expect(sanearTexto("Smith & Wesson")).toBe("Smith &amp; Wesson");
  });

  test("sigue bloqueando etiquetas peligrosas o con atributos", () => {
    expect(sanearTexto('<img src=x onerror="alert(1)">')).toBe("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
    expect(sanearTexto('<a href="javascript:alert(1)">x</a>')).toBe("&lt;a href=&quot;javascript:alert(1)&quot;&gt;x&lt;/a&gt;");
    expect(sanearTexto("<b onmouseover=alert(1)>x</b>")).toBe("&lt;b onmouseover=alert(1)&gt;x</b>");
    expect(sanearTexto('<span style="x">y</span><script>z</script>'))
      .toBe("&lt;span style=&quot;x&quot;&gt;y&lt;/span&gt;&lt;script&gt;z&lt;/script&gt;");
  });
});

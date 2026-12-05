import { OlulaStacked, OlulaWordmark } from "../tema/Olula.jsx";

export const FondoInicio = () => {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", width: "100%", height: "100%", color: "light-dark(#14191a, var(--gris-1))" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "400px"}}>
        <OlulaStacked color="currentColor" oFill="#edf84b" aFill="#63aebb" className="" style={{ width: " 50%", display: "block" }} />
        <OlulaWordmark color="currentColor" bowlColor="currentColor" className="" style={{ width: "50%", display: "block" }} />
      </div>
    </div>
  );
};

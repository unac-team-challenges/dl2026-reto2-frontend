import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { cargarDatos } from "./datos";
import init from "./nucleo/nucleo_web";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource-variable/source-serif-4";
import "./estilos/tokens.css";
import "./estilos/base.css";
import "./estilos/cabecera.css";
import "./estilos/decision.css";
import "./estilos/panel.css";
import "./estilos/evidencia.css";
import "./estilos/resumen.css";
import "./estilos/relieve.css";
import "./estilos/guia.css";
import "./estilos/movil.css";

const raiz = createRoot(document.getElementById("raiz")!);
Promise.all([init(), cargarDatos()])
  .then(([, datos]) => raiz.render(<StrictMode><App d={datos} /></StrictMode>))
  .catch((e) =>
    raiz.render(
      <main><p role="alert">No se pudo cargar el MVP: {String(e)}. ¿Corriste <code>pnpm datos</code>?</p></main>,
    ),
  );

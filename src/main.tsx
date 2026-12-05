import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App, { type Datos } from "./App";
import init from "./nucleo/nucleo_web";
import "./estilos.css";

const raiz = createRoot(document.getElementById("raiz")!);
Promise.all([init(), fetch("./datos.json").then((r) => r.json() as Promise<Datos>)])
  .then(([, datos]) => raiz.render(<StrictMode><App d={datos} /></StrictMode>))
  .catch((e) => raiz.render(<p role="alert">No se pudo cargar el MVP: {String(e)}. ¿Corriste <code>pnpm datos</code>?</p>));

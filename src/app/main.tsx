import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { cargarDatos } from "@/lib/datos";
import { useEstado } from "@/stores/estado";
import { crearRouter } from "./router";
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
cargarDatos()
  .then((datos) => {
    useEstado.getState().iniciar(datos.escenarios[datos.por_defecto]);
    raiz.render(<StrictMode><RouterProvider router={crearRouter(datos)} /></StrictMode>);
  })
  .catch((e) =>
    raiz.render(
      <main><p role="alert">No se pudo cargar el MVP: {String(e)}. ¿Corriste <code>pnpm datos</code>?</p></main>,
    ),
  );

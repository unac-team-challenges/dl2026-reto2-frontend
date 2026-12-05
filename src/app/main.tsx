import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { cargarDatos } from "@/lib/datos";
import { useEstado } from "@/stores/estado";
import "./estilos/tokens.css";
import "./estilos/base.css";
import { crearRouter } from "./router";
import "./estilos/movil.css";
import "@fontsource-variable/ibm-plex-sans";
import "@fontsource-variable/source-serif-4";

const consultas = new QueryClient();
const raiz = createRoot(document.getElementById("raiz")!);
cargarDatos()
  .then((datos) => {
    useEstado.getState().iniciar(datos.escenarios[datos.por_defecto]);
    raiz.render(<StrictMode>
        <QueryClientProvider client={consultas}><RouterProvider router={crearRouter(datos)} /></QueryClientProvider>
      </StrictMode>);
  })
  .catch((e) =>
    raiz.render(
      <main><p role="alert">No se pudo cargar el MVP: {String(e)}. ¿Corriste <code>pnpm datos</code>?</p></main>,
    ),
  );

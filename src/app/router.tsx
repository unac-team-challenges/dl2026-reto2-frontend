import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  type RouterHistory,
  redirect,
} from "@tanstack/react-router";
import { resolverRuta } from "@/config/navegacion";
import type { Datos } from "@/lib/datos";
import App from "./App";

/**
 * Una URL por pantalla: `#/campanas/decision`. Historial por hash porque `base: "./"` hace que un asset relativo
 * se rompa al recargar una ruta con varios segmentos. Rutas escritas a mano: son seis pantallas.
 */
export function crearRouter(d: Datos, history: RouterHistory = createHashHistory()) {
  const raiz = createRootRoute();

  // `/` y cualquier ruta que no exista caen en Gerencia · Resumen
  const inicio = createRoute({
    getParentRoute: () => raiz,
    path: "/",
    beforeLoad: () => {
      throw redirect({ to: "/$area/$vista", params: resolverRuta(), replace: true });
    },
  });

  const pantalla = createRoute({
    getParentRoute: () => raiz,
    path: "/$area/$vista",
    beforeLoad: ({ params }) => {
      const ok = resolverRuta(params.area, params.vista);
      if (ok.area !== params.area || ok.vista !== params.vista) {
        throw redirect({ to: "/$area/$vista", params: ok, replace: true });
      }
    },
    component: () => <App d={d} />,
  });

  return createRouter({
    routeTree: raiz.addChildren([inicio, pantalla]),
    history,
    defaultNotFoundComponent: () => null,
    defaultPendingMs: Number.POSITIVE_INFINITY,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof crearRouter>;
  }
}

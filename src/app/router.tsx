import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  type RouterHistory,
  redirect,
} from "@tanstack/react-router";
import { resolverResto, resolverRuta } from "@/config/navegacion";
import type { Datos } from "@/lib/datos";
import App from "./App";

/**
 * Una URL por pantalla: `#/campanas/decision`. Historial por hash porque `base: "./"` hace que un asset relativo
 * se rompa al recargar una ruta con varios segmentos. Rutas escritas a mano: son seis pantallas.
 */
export function crearRouter(d: Datos, history: RouterHistory = createHashHistory()) {
  const raiz = createRootRoute();

  // `/` cae en Gerencia · Resumen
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

  // Cualquier otra forma (`#/gerencia`, `#/x/y/z`) se corrige antes de pintar: así `App` nunca se desmonta
  const resto = createRoute({
    getParentRoute: () => raiz,
    path: "$",
    beforeLoad: ({ params }) => {
      throw redirect({ to: "/$area/$vista", params: resolverResto(params._splat ?? ""), replace: true });
    },
  });

  return createRouter({ routeTree: raiz.addChildren([inicio, pantalla, resto]), history });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof crearRouter>;
  }
}

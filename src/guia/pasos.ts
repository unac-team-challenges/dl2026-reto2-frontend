import type { Vista } from "../App";

/** Pasos de la guía. `ancla` = valor de data-guia del elemento que se resalta; sin ancla, tarjeta centrada. */
export type Paso = { titulo: string; texto: string; ancla?: string };

const CAPACIDAD: Paso = { ancla: "capacidad", titulo: "Cuántos puedes llamar",
  texto: "Mueve la capacidad de tu equipo. El plan se rehace al instante." };
const LISTA: Paso = { ancla: "lista", titulo: "La lista de llamadas",
  texto: "Los perfiles en el orden en que se llaman. Haz clic en uno para ver por qué está en ese lugar." };

/** Lo propio de cada pantalla: el «?» explica la pantalla en la que estás. */
const POR_PANTALLA: Record<Vista, Paso[]> = {
  resumen: [
    CAPACIDAD,
    { ancla: "duelo", titulo: "Qué logras",
      texto: "Cuántos clientes que tomarían un crédito alcanzas con nuestra lista, frente a llamar al azar con las "
        + "mismas llamadas." },
    { ancla: "lunes", titulo: "Qué hacer",
      texto: "A quién llamar y en qué orden, qué ofrecerles y cómo probarlo antes de escalar." },
  ],
  decision: [
    { ancla: "matriz", titulo: "Los 20 perfiles",
      texto: "Cada celda es un perfil, según cuánto avanzó sus cuotas y cuánta deuda tiene en este banco. Haz clic "
        + "en una para ver por qué tiene esa probabilidad." },
    CAPACIDAD,
    { ancla: "resultado", titulo: "Qué logras",
      texto: "Qué parte de los créditos del mes alcanzas con las llamadas que puede hacer tu equipo." },
    { ancla: "robustez", titulo: "Qué tan seguro es",
      texto: "Si la lista cambia al probar otros escenarios del modelo, aquí te avisa." },
    LISTA,
  ],
  llamadas: [
    { ancla: "centro-llamadas", titulo: "Tu centro de llamadas",
      texto: "Pon cuántos clientes puede llamar tu equipo y cuántas llamadas hace un agente al día: te dice cuántos "
        + "agentes necesitas. En la app de escritorio, desde aquí exportas la lista en CSV." },
    LISTA,
  ],
  relieve: [
    { ancla: "relieve", titulo: "La cartera en 3D",
      texto: "La altura es la probabilidad de cada perfil. Lo que asoma sobre el plano de color es a quién llamar. "
        + "Cambia de mes y arrastra para girar." },
  ],
  evidencia: [
    { ancla: "meses", titulo: "Mes a mes",
      texto: "El orden de los perfiles acertó en todos los meses, aunque el nivel exacto no se puede anticipar." },
    { ancla: "kaggle", titulo: "Lo que dijo Kaggle",
      texto: "El resultado real de la competencia frente a lo que predijimos. «Ver detalle» abre el respaldo." },
  ],
  banco: [
    { ancla: "puntos", titulo: "Cómo lo usaría el banco",
      texto: "Cada cuánto se actualiza, cómo crece, cómo se conecta a sus sistemas, uso responsable y cómo probarlo "
        + "antes de escalar." },
  ],
};

const INICIO: Paso = { titulo: "Bienvenido a DataBank",
  texto: "DataBank ordena 20 perfiles de clientes según qué tan probable es que pidan un crédito de consumo. Esta "
    + "guía explica la pantalla en la que estás; puedes saltarla." };

const FINAL: Paso[] = [
  { ancla: "asistente", titulo: "Pregunta",
    texto: "En cada pantalla hay preguntas listas. Las respuestas salen de las cifras de la app, sin internet." },
  { ancla: "areas", titulo: "Tu área",
    texto: "Arriba eliges tu área del banco; a la izquierda quedan solo sus pantallas. El «?» explica cada una." },
];

export const pasosDe = (v: Vista) => [INICIO, ...POR_PANTALLA[v], ...FINAL];

const CLAVE = "guia-vista";
export const yaVista = () => { try { return localStorage.getItem(CLAVE) === "1"; } catch { return false; } };
export const marcarVista = () => { try { localStorage.setItem(CLAVE, "1"); } catch { /* modo privado */ } };

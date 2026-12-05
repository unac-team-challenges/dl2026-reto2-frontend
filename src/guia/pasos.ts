/** Pasos de la guía. `ancla` = valor de data-guia del elemento que se resalta; sin ancla, tarjeta centrada. */
export type Paso = { titulo: string; texto: string; ancla?: string };

export const PASOS: Paso[] = [
  {
    titulo: "Decide a quién llamar en octubre",
    texto: "Esta herramienta ordena 20 perfiles de clientes según qué tan probable es que pidan un crédito de "
      + "consumo. Toma un minuto; puedes saltarla.",
  },
  { ancla: "capacidad", titulo: "1. Cuántos puedes llamar",
    texto: "Mueve la capacidad de tu equipo. El plan se rehace al instante con el núcleo de cálculo." },
  { ancla: "duelo", titulo: "2. Qué logras",
    texto: "Cuántos clientes que tomarían un crédito alcanzas con nuestra lista, frente a llamar al azar con las "
      + "mismas llamadas." },
  { ancla: "lunes", titulo: "3. Qué hacer",
    texto: "A quién llamar y en qué orden, qué ofrecerles y cómo probarlo antes de escalar. En Campañas → «Decidir» está "
      + "la matriz con el orden completo." },
  { ancla: "asistente", titulo: "4. Pregunta",
    texto: "En cada pantalla hay preguntas listas. Las respuestas salen de las cifras de la app, sin internet." },
  { ancla: "areas", titulo: "5. Tu área",
    texto: "Arriba eliges tu área del banco; a la izquierda quedan solo sus pantallas: Gerencia, Campañas, Centro de "
      + "llamadas, Riesgos o Legal y tecnología." },
];

const CLAVE = "guia-vista";
export const yaVista = () => { try { return localStorage.getItem(CLAVE) === "1"; } catch { return false; } };
export const marcarVista = () => { try { localStorage.setItem(CLAVE, "1"); } catch { /* modo privado */ } };

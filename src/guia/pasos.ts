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
  { ancla: "matriz", titulo: "2. A quién y en qué orden",
    texto: "Los números en círculo son el orden de llamada. Toca un perfil para verlo en la lista." },
  { ancla: "resultado", titulo: "3. Qué logras",
    texto: "Qué parte de los créditos captas, cuántos créditos esperar (con rango) y cuántas llamadas a gente "
      + "sin interés haces por cada crédito, frente a llamar al azar." },
  { ancla: "robustez", titulo: "4. Qué tan segura es la lista",
    texto: "A quién llamar casi no depende del escenario de octubre. Lo incierto es cuántos créditos habrá." },
  { ancla: "evidencia", titulo: "5. Cómo lo sabemos",
    texto: "Aquí está la prueba en 4 meses reales, lo que predijimos frente a lo que pasó y cada cifra con su "
      + "origen." },
];

const CLAVE = "guia-vista";
export const yaVista = () => { try { return localStorage.getItem(CLAVE) === "1"; } catch { return false; } };
export const marcarVista = () => { try { localStorage.setItem(CLAVE, "1"); } catch { /* modo privado */ } };

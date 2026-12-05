/** Perfil señalado (se resalta en la matriz y en la lista) y perfil con su «por qué» desplegado en la lista. */
export type Foco = {
  perfil: number | null; set: (i: number | null) => void; ir: (i: number) => void;
  abierto: number | null; abrir: (i: number | null) => void;
};

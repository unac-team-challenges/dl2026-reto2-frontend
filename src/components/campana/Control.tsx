import "./panel.css";

type Props = {
  id: string; etiqueta: string; valor: number; mostrar: string;
  min: number; max: number; paso: number; cambiar: (v: number) => void;
};

/** Deslizador con etiqueta y valor visible (accesible: label + output). */
export function Control({ id, etiqueta, valor, mostrar, min, max, paso, cambiar }: Props) {
  return (
    <div className="control">
      <label htmlFor={id}>{etiqueta} <output htmlFor={id}>{mostrar}</output></label>
      <input id={id} type="range" min={min} max={max} step={paso} value={valor}
        onChange={(e) => cambiar(+e.target.value)} />
    </div>
  );
}

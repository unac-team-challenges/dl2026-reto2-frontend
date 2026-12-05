import { useMemo, useState } from "react";
import { plan, tasas } from "./nucleo/nucleo_web";

// Contrato que escribe mvp/exportar.py (version 1)
export type Escenario = { forma: string; nivel: number; gamma: number; nombre: string };
export type Datos = {
  version: number;
  perfiles: string[];
  matriz: { filas: string[]; columnas: string[] };
  clientes: number[];
  formas: Record<string, number[]>;
  escenarios: Record<string, Escenario>;
  por_defecto: string;
  evidencia: { agosto: { pct_clientes: number; pct_demanda: number } };
};

const pct = (x: number, d = 0) => `${(100 * x).toFixed(d)} %`;
const fmt = (x: number) => Math.round(x).toLocaleString("en-US");
const cerca = (a: number, b: number) => Math.abs(a - b) < 1e-9;

function color(t: number, lo: number, hi: number) {
  const a = [0xe3, 0xec, 0xef], b = [0x0f, 0x4c, 0x5c];
  const s = Math.max(0, Math.min(1, (t - lo) / (hi - lo || 1)));
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * s)).join(",")})`;
}

export default function App({ d }: { d: Datos }) {
  const inicial = d.escenarios[d.por_defecto];
  const [capacidad, setCapacidad] = useState(0.25);
  const [forma, setForma] = useState(inicial.forma);
  const [nivel, setNivel] = useState(inicial.nivel);
  const [gamma, setGamma] = useState(inicial.gamma);
  const clientes = useMemo(() => new Uint32Array(d.clientes), [d]);
  const total = d.clientes.reduce((a, b) => a + b, 0);

  const t = useMemo(
    () => Array.from(tasas(new Float64Array(d.formas[forma]), clientes, nivel, gamma)),
    [d, clientes, forma, nivel, gamma],
  );
  const p = useMemo(() => plan(new Float64Array(t), clientes, capacidad), [t, clientes, capacidad]);
  const perfiles = Array.from(p.perfiles), partes = Array.from(p.partes), acum = Array.from(p.acum_demanda);
  const paso = new Map(perfiles.map((i, k) => [i, { paso: k + 1, parte: partes[k] }]));
  const lo = Math.min(...t), hi = Math.max(...t);
  const { filas, columnas } = d.matriz;

  const elegir = (e: Escenario) => { setForma(e.forma); setNivel(e.nivel); setGamma(e.gamma); };

  return (
    <main>
      <h1>¿A quién llamamos primero en octubre?</h1>
      <p className="bajada">
        Tasa estimada de clientes que recibirán un crédito de consumo en octubre, en cualquier entidad, para cada
        uno de los 20 perfiles. Elige cuántos clientes puede llamar el equipo y la página marca a qué perfiles
        llamar y en qué orden.
      </p>

      <div className="tablero">
        <section aria-labelledby="t-matriz">
          <h2 id="t-matriz" className="sr">Matriz de perfiles</h2>
          <div className="matriz">
            <div className="cab">Avance de cuotas \ deuda en el banco</div>
            {columnas.map((c) => <div className="cab" key={c}>{c}</div>)}
            {filas.map((f, r) => [
              <div className="fila" key={f}>{f}</div>,
              ...columnas.map((_, c) => {
                const i = r * columnas.length + c, v = t[i], s = paso.get(i)!, llamada = s.parte > 0;
                const oscuro = (v - lo) / (hi - lo || 1) > 0.55;
                return (
                  <div
                    key={i}
                    className={`celda${llamada ? " llamada" : ""}`}
                    style={{ background: color(v, lo, hi), color: oscuro ? "#fff" : "var(--tinta)" }}
                    aria-label={`${d.perfiles[i]}: tasa ${pct(v, 1)}${llamada ? `, llamar en el paso ${s.paso}` : ""}`}
                  >
                    <span className="id">{d.perfiles[i]}</span>
                    <span className="tasa">{(100 * v).toFixed(1)}<small>%</small></span>
                    <span className="orden">{s.paso}</span>
                  </div>
                );
              }),
            ])}
          </div>
          <div className="ejes"><span>Menos deuda en el banco</span><span>Toda la deuda en el banco</span></div>
        </section>

        <section className="panel" aria-labelledby="t-plan">
          <h2 id="t-plan">Plan de la campaña</h2>
          <div className="control">
            <label htmlFor="capacidad">Clientes que podemos llamar <output>{pct(capacidad)}</output></label>
            <input id="capacidad" type="range" min={0.05} max={1} step={0.05} value={capacidad}
              onChange={(e) => setCapacidad(+e.target.value)} />
          </div>
          <div className="finales" role="group" aria-label="Escenarios">
            {Object.entries(d.escenarios).map(([k, e]) => (
              <button type="button" key={k} title={`${e.nombre}: tasa media ${e.nivel.toFixed(3)}, γ ${e.gamma.toFixed(2)}`}
                aria-pressed={e.forma === forma && cerca(e.nivel, nivel) && cerca(e.gamma, gamma)}
                onClick={() => elegir(e)}>
                {k === d.por_defecto ? `${k} · centro` : k}
              </button>
            ))}
          </div>
          <div className="control">
            <label htmlFor="nivel">Tasa media de octubre <output>{pct(nivel, 1)}</output></label>
            <input id="nivel" type="range" min={0.17} max={0.235} step={0.0025} value={nivel}
              onChange={(e) => setNivel(+e.target.value)} />
          </div>
          <div className="control">
            <label htmlFor="gamma">Contraste entre perfiles (γ) <output>{gamma.toFixed(2)}</output></label>
            <input id="gamma" type="range" min={0.8} max={1.2} step={0.05} value={gamma}
              onChange={(e) => setGamma(+e.target.value)} />
          </div>
          <div className="resultado" aria-live="polite">
            <div className="grande">{pct(p.captado)}</div>
            <p>
              de los créditos esperados, llamando al <strong>{pct(p.llamados)}</strong> de los clientes
              ({fmt(p.llamados * total)} de {fmt(total)}).
            </p>
            <div className="kpis">
              <div><b>{(p.captado / Math.max(p.llamados, 1e-9)).toFixed(2)}×</b>lo que se capta al azar</div>
              <div><b>{fmt(p.no_molestados)}</b>clientes sin interés que no se llaman</div>
              <div><b>{fmt(p.demanda)}</b>créditos esperados en total</div>
            </div>
          </div>
        </section>
      </div>

      <section className="lista" aria-labelledby="t-lista">
        <h2 id="t-lista">Orden de llamada</h2>
        <p>
          De mayor a menor tasa estimada. El orden depende solo de la forma del modelo: la tasa media y el contraste
          cambian cuántos créditos se esperan, no a quién se llama primero.
        </p>
        <div className="tabla"><table>
          <thead><tr>
            <th>Paso</th><th>Perfil</th><th>Avance de cuotas</th><th>Deuda en el banco</th>
            <th className="num">Tasa</th><th className="num">Clientes</th><th className="num">Créditos esperados</th>
            <th>Demanda acumulada</th>
          </tr></thead>
          <tbody>
            {perfiles.map((i, k) => (
              <tr key={i} className={partes[k] > 0 ? "llamada" : "fuera"}>
                <td>{k + 1}</td>
                <td>{d.perfiles[i]}{partes[k] > 0 && partes[k] < 1 ? " (en parte)" : ""}</td>
                <td>{filas[Math.floor(i / columnas.length)]}</td>
                <td>{columnas[i % columnas.length]}</td>
                <td className="num">{pct(t[i], 1)}</td>
                <td className="num">{fmt(d.clientes[i])}</td>
                <td className="num">{fmt(t[i] * d.clientes[i])}</td>
                <td><div className="barra" title={pct(acum[k])}><i style={{ width: `${(100 * acum[k]).toFixed(1)}%` }} /></div></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="notas">
        <p>
          <strong>Comprobado:</strong> en agosto, el mismo modelo, entrenado sin ver agosto, captó el{" "}
          {d.evidencia.agosto.pct_demanda.toFixed(1)} % de los créditos reales llamando al{" "}
          {d.evidencia.agosto.pct_clientes} % de los clientes. Al azar se capta el {d.evidencia.agosto.pct_clientes} %.
        </p>
        <p>
          <strong>Estimado:</strong> las cifras de octubre salen de nuestras tasas. Por defecto se muestra el centro
          del modelo ({d.por_defecto}); los demás escenarios son los que cubrimos en los envíos finales.
        </p>
        <p>Datos: solo las tasas por perfil y el número de clientes por perfil. Ningún dato de clientes.</p>
      </section>
    </main>
  );
}

import { invoke, isTauri } from "@tauri-apps/api/core";
import { useState } from "react";
import type { Campana } from "../../campana";
import type { Datos } from "../../datos";

type Exportado = { ruta: string; sha256: string };
type Estado = { ocupado?: boolean; ok?: Exportado; error?: string };

/** Exporta la lista de llamadas a Descargas con el núcleo nativo. Solo existe en la app de escritorio. */
export function ExportarCsv({ d, c }: { d: Datos; c: Campana }) {
  const [estado, setEstado] = useState<Estado>({});
  if (!isTauri()) return null;

  const exportar = async () => {
    setEstado({ ocupado: true });
    try {
      const ok = await invoke<Exportado>("exportar_lista", {
        perfiles: d.perfiles, forma: d.formas[c.forma], clientes: d.clientes,
        nivel: c.nivel, gamma: c.gamma, capacidad: c.capacidad,
      });
      setEstado({ ok });
    } catch (e) {
      setEstado({ error: String(e) }); // el comando devuelve el error ya en español
    }
  };

  return (
    <div className="exportar" aria-live="polite">
      <button type="button" onClick={exportar} disabled={estado.ocupado}>
        Exportar lista para el marcador
      </button>
      {estado.ok && (
        <p>
          Guardada en <code>{estado.ok.ruta}</code>
          <br />
          SHA-256 <code style={{ overflowWrap: "anywhere" }}>{estado.ok.sha256}</code>
        </p>
      )}
      {estado.error && <p role="alert">{estado.error}</p>}
    </div>
  );
}

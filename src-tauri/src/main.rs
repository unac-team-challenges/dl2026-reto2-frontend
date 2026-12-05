// En Windows, sin consola negra detrás de la ventana en release.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod csv;

use sha2::{Digest, Sha256};
use std::io::Write;
use tauri::Manager;

#[derive(serde::Serialize)]
struct Exportado {
    ruta: String,
    sha256: String,
}

/// Calcula el plan con el núcleo nativo y deja el CSV en Descargas; devuelve ruta y SHA-256.
#[tauri::command]
fn exportar_lista(
    app: tauri::AppHandle,
    perfiles: Vec<String>,
    forma: Vec<f64>,
    clientes: Vec<u32>,
    nivel: f64,
    gamma: f64,
    capacidad: f64,
) -> Result<Exportado, String> {
    let texto = csv::armar(&perfiles, &forma, &clientes, nivel, gamma, capacidad)?;
    let carpeta = app
        .path()
        .download_dir()
        .map_err(|e| format!("No encuentro la carpeta de Descargas: {e}"))?;
    let ruta = carpeta.join(format!(
        "campana-{}.csv",
        chrono::Local::now().format("%Y-%m-%d-%H%M%S%3f")
    ));
    // create_new: nunca pisa una exportación anterior
    std::fs::File::create_new(&ruta)
        .and_then(|mut f| f.write_all(texto.as_bytes()))
        .map_err(|e| format!("No pude escribir {}: {e}", ruta.display()))?;
    let sha256 = Sha256::digest(texto.as_bytes())
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect();
    Ok(Exportado {
        ruta: ruta.display().to_string(),
        sha256,
    })
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![exportar_lista])
        .run(tauri::generate_context!())
        .expect("no se pudo abrir la ventana de Campaña");
}

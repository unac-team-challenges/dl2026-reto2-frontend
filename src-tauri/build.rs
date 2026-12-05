fn main() {
    // Solo `exportar_lista` es invocable, y solo con el permiso de capabilities/principal.json.
    tauri_build::try_build(
        tauri_build::Attributes::new()
            .app_manifest(tauri_build::AppManifest::new().commands(&["exportar_lista"])),
    )
    .expect("tauri-build falló");
}

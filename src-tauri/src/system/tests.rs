use super::*;

#[test]
fn ollama_manifest_names_are_parsed() {
    let root = dirs::home_dir()
        .unwrap()
        .join(".ollama/models/manifests/registry.ollama.ai/library");
    assert_eq!(
        ollama_name(&root.join("example/latest")).as_deref(),
        Some("example:latest")
    );
    assert!(ollama_name(&root.join("example")).is_none());
}
#[test]
fn model_extensions_are_restricted() {
    assert!(model_extension(Path::new("model.gguf")));
    assert!(!model_extension(Path::new("credentials.json")));
}
#[test]
#[ignore = "slow local scan"]
fn full_scan_collects_every_section() {
    let scan = full_scan();
    assert!(scan.specs.threads > 0);
    assert!(scan.ram.total > 0);
    assert!(!scan.drives.is_empty());
    println!(
        "drives={} detections={} findings={} models={} cleanup={} residues={} installed={} updates={}",
        scan.drives.len(), scan.detections.len(), scan.findings.len(), scan.models.len(), scan.cleanup.len(), scan.residues.len(), scan.installed, scan.updates
    );
}
#[test]
fn pc_specs_reads_cpu_and_memory() {
    let specs = pc_specs().unwrap();
    assert!(!specs.cpu.is_empty());
    assert!(specs.threads > 0);
    assert!(specs.ram_total > 0);
}
#[test]
fn ram_status_reads_memory() {
    let status = ram_status().unwrap();
    assert!(status.total > 0);
    assert!(status.used_before <= status.total);
}
#[test]
fn duplicate_scan_groups_only_identical_files() {
    let root = std::env::temp_dir().join(format!("cleanx-duplicates-{}", std::process::id()));
    fs::create_dir_all(&root).unwrap();
    for (name, data) in [
        ("a.gguf", b"same".as_slice()),
        ("b.gguf", b"same".as_slice()),
        ("c.gguf", b"else".as_slice()),
    ] {
        fs::write(root.join(name), data).unwrap();
    }
    let candidates = ["a.gguf", "b.gguf", "c.gguf"]
        .into_iter()
        .map(|name| Candidate {
            path: root.join(name).to_string_lossy().into_owned(),
            name: name.into(),
            category: "model".into(),
            bytes: 4,
        })
        .collect();
    let groups = duplicate_groups(candidates);
    assert_eq!(groups.len(), 1);
    assert_eq!(groups[0].len(), 2);
    fs::remove_dir_all(root).unwrap();
}

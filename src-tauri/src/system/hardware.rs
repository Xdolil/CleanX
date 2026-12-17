use super::*;
use sysinfo::{CpuRefreshKind, MemoryRefreshKind, RefreshKind};

#[derive(Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RamStatus {
    pub total: u64,
    pub used_before: u64,
    pub used_after: u64,
    pub trimmed: usize,
    pub skipped: usize,
}

#[derive(Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PcSpecs {
    pub hostname: String,
    pub cpu: String,
    pub cores: usize,
    pub threads: usize,
    pub ram_total: u64,
    pub os: String,
    pub arch: String,
}

pub fn pc_specs() -> Result<PcSpecs, String> {
    let sys = sysinfo::System::new_with_specifics(
        RefreshKind::nothing()
            .with_cpu(CpuRefreshKind::nothing())
            .with_memory(MemoryRefreshKind::nothing().with_ram()),
    )
    .map_err(|e| e.to_string())?;
    let cpu = sys
        .cpus()
        .first()
        .map(|cpu| cpu.brand().trim().to_string())
        .filter(|name| !name.is_empty())
        .unwrap_or_else(|| "CPU".into());
    Ok(PcSpecs {
        hostname: sysinfo::System::host_name().unwrap_or_default(),
        cpu,
        cores: sysinfo::System::physical_core_count().unwrap_or(0),
        threads: sys.cpus().len(),
        ram_total: sys.total_memory(),
        os: sysinfo::System::long_os_version().unwrap_or_else(|_| std::env::consts::OS.to_string()),
        arch: sysinfo::System::cpu_arch(),
    })
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FullScan {
    pub drives: Vec<Drive>,
    pub detections: Vec<crate::scanner::Detection>,
    pub findings: Vec<crate::scanner::Finding>,
    pub models: Vec<Candidate>,
    pub cleanup: Vec<Candidate>,
    pub residues: Vec<Candidate>,
    pub installed: usize,
    pub updates: usize,
    pub ram: RamStatus,
    pub specs: PcSpecs,
}

pub fn full_scan() -> FullScan {
    std::thread::scope(|scope| {
        let drives = scope.spawn(|| drives().unwrap_or_default());
        let detections = scope.spawn(|| crate::scanner::detect().unwrap_or_default());
        let findings = scope.spawn(|| crate::scanner::scan().unwrap_or_default());
        let model_list = scope.spawn(models);
        let cleanup = scope.spawn(cleanup_candidates);
        let residues = scope.spawn(residue_candidates);
        let installed = scope.spawn(|| crate::uninstaller::installed().map(|apps| apps.len()).unwrap_or(0));
        let updates = scope.spawn(|| crate::uninstaller::windows_updates().map(|list| list.len()).unwrap_or(0));
        let ram = scope.spawn(|| ram_status().unwrap_or_default());
        let specs = scope.spawn(|| pc_specs().unwrap_or_default());
        FullScan {
            drives: drives.join().unwrap_or_default(),
            detections: detections.join().unwrap_or_default(),
            findings: findings.join().unwrap_or_default(),
            models: model_list.join().unwrap_or_default(),
            cleanup: cleanup.join().unwrap_or_default(),
            residues: residues.join().unwrap_or_default(),
            installed: installed.join().unwrap_or(0),
            updates: updates.join().unwrap_or(0),
            ram: ram.join().unwrap_or_default(),
            specs: specs.join().unwrap_or_default(),
        }
    })
}

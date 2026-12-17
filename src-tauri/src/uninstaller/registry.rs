use super::*;

pub(crate) fn decode(bytes: &[u8]) -> String {
    if bytes.len() >= 2 && bytes[0] == 0xFF && bytes[1] == 0xFE {
        let units: Vec<u16> = bytes[2..]
            .chunks_exact(2)
            .map(|c| u16::from_le_bytes([c[0], c[1]]))
            .collect();
        return String::from_utf16_lossy(&units);
    }
    String::from_utf8_lossy(bytes)
        .trim_start_matches('\u{feff}')
        .to_string()
}

#[cfg(windows)]
pub(crate) fn reg_query_raw(key: &str, recursive: bool) -> Result<std::process::Output, String> {
    if key.contains('"') || key.contains('\n') || key.contains('\r') || key.contains('%') {
        return Err("Clé de registre invalide".into());
    }
    let mut args = vec!["query", key];
    if recursive {
        args.push("/s");
    }
    std::process::Command::new("reg")
        .args(&args)
        .output()
        .map_err(|e| e.to_string())
}

#[cfg(not(windows))]
pub(crate) fn reg_query_raw(_key: &str, _recursive: bool) -> Result<std::process::Output, String> {
    Err("Windows uniquement".into())
}

#[cfg(windows)]
pub(crate) fn reg_action(args: &[&str]) -> Result<std::process::Output, String> {
    std::process::Command::new("reg")
        .args(args)
        .output()
        .map_err(|e| e.to_string())
}

#[cfg(not(windows))]
pub(crate) fn reg_action(_args: &[&str]) -> Result<std::process::Output, String> {
    Err("Windows uniquement".into())
}
#[cfg(windows)]
pub fn installed() -> Result<Vec<Software>, String> {
    let roots = [
        "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
        "HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
        "HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
        "HKCU\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall",
    ];
    let mut seen = HashSet::new();
    let mut items = Vec::new();
    for root in roots {
        let Ok(output) = reg_query_raw(root, true) else {
            continue;
        };
        if !output.status.success() {
            continue;
        }
        for block in parse_reg_blocks(&decode(&output.stdout)) {
            if let Some(app) = software_from_block(&block) {
                let dedupe = format!("{}|{}", app.name.to_lowercase(), app.version.to_lowercase());
                if seen.insert(dedupe) && !was_uninstalled(&app.key) {
                    remember(&app);
                    items.push(app);
                }
            }
        }
    }
    items.sort_by(|a, b| {
        a.name
            .to_lowercase()
            .cmp(&b.name.to_lowercase())
            .then_with(|| a.key.cmp(&b.key))
    });
    Ok(items)
}

#[cfg(not(windows))]
pub fn installed() -> Result<Vec<Software>, String> {
    Ok(Vec::new())
}

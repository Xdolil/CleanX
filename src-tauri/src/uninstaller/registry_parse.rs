use super::*;

pub(crate) fn parse_reg_blocks(text: &str) -> Vec<RegBlock> {
    let mut blocks = Vec::new();
    let mut current: Option<RegBlock> = None;
    for raw in text.lines() {
        let line = raw.trim_end();
        if line.starts_with("HKEY_") {
            if let Some(block) = current.take() {
                blocks.push(block);
            }
            current = Some(RegBlock {
                key: line.to_string(),
                values: HashMap::new(),
            });
            continue;
        }
        if let Some(block) = current.as_mut() {
            if let Some((name, value)) = parse_reg_value(line) {
                block.values.insert(name.to_lowercase(), value);
            }
        }
    }
    if let Some(block) = current.take() {
        blocks.push(block);
    }
    blocks
}

pub(crate) fn parse_reg_value(line: &str) -> Option<(String, String)> {
    if line.len() == line.trim_start().len() {
        return None;
    }
    let trimmed = line.trim_start();
    let mut parts = trimmed.split_whitespace();
    let name = parts.next()?;
    let kind = parts.next()?;
    if !kind.starts_with("REG_") {
        return None;
    }
    let idx = trimmed.find(kind)? + kind.len();
    let value = trimmed[idx..].trim_start().to_string();
    Some((name.to_string(), value))
}

pub(crate) fn parse_number(value: &str) -> Option<u64> {
    let v = value.trim();
    if let Some(hex) = v.strip_prefix("0x").or_else(|| v.strip_prefix("0X")) {
        u64::from_str_radix(hex, 16).ok()
    } else {
        v.parse::<u64>().ok()
    }
}

pub(crate) fn software_from_block(block: &RegBlock) -> Option<Software> {
    let get = |name: &str| {
        block
            .values
            .get(&name.to_lowercase())
            .map(|s| s.trim().to_string())
            .unwrap_or_default()
    };
    let name = get("DisplayName");
    if name.is_empty() || parse_number(&get("SystemComponent")) == Some(1) {
        return None;
    }
    if !get("ParentKeyDisplayName").is_empty() || !get("ParentDisplayName").is_empty() {
        return None;
    }
    let release = get("ReleaseType").to_lowercase();
    if release.contains("update") || release.contains("hotfix") || release.contains("service pack") {
        return None;
    }
    let uninstall_string = get("UninstallString");
    let quiet_uninstall_string = get("QuietUninstallString");
    if uninstall_string.is_empty() && quiet_uninstall_string.is_empty() {
        return None;
    }
    let estimated_bytes = parse_number(&get("EstimatedSize"))
        .map(|kb| kb.saturating_mul(1024))
        .unwrap_or(0);
    let install_location = get("InstallLocation")
        .trim_matches('"')
        .trim()
        .trim_end_matches(|c| c == '\\' || c == '/')
        .to_string();
    Some(Software {
        key: block.key.clone(),
        name,
        publisher: get("Publisher"),
        version: get("DisplayVersion"),
        install_location,
        uninstall_string,
        quiet_uninstall_string,
        estimated_bytes,
        install_date: get("InstallDate"),
        display_icon: get("DisplayIcon"),
        system_wide: block.key.to_uppercase().starts_with("HKEY_LOCAL_MACHINE"),
    })
}

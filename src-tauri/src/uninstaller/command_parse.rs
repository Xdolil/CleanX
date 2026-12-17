use super::*;

pub(crate) fn uninstall_key_ok(key: &str) -> bool {
    if key.contains('%') || key.contains('"') || key.contains('\n') || key.contains('\r') {
        return false;
    }
    let lower = key.to_lowercase();
    const ROOTS: [&str; 8] = [
        "hkey_local_machine\\software\\microsoft\\windows\\currentversion\\uninstall\\",
        "hkey_local_machine\\software\\wow6432node\\microsoft\\windows\\currentversion\\uninstall\\",
        "hkey_current_user\\software\\microsoft\\windows\\currentversion\\uninstall\\",
        "hkey_current_user\\software\\wow6432node\\microsoft\\windows\\currentversion\\uninstall\\",
        "hklm\\software\\microsoft\\windows\\currentversion\\uninstall\\",
        "hklm\\software\\wow6432node\\microsoft\\windows\\currentversion\\uninstall\\",
        "hkcu\\software\\microsoft\\windows\\currentversion\\uninstall\\",
        "hkcu\\software\\wow6432node\\microsoft\\windows\\currentversion\\uninstall\\",
    ];
    ROOTS
        .iter()
        .any(|root| lower.starts_with(root) && lower.len() > root.len())
}

pub(crate) fn software_for_key(key: &str) -> Result<Software, String> {
    if !uninstall_key_ok(key) {
        return Err("Entrée de désinstallation inconnue".into());
    }
    let output = reg_query_raw(key, false)?;
    if !output.status.success() {
        return Err("Programme installé introuvable dans le registre".into());
    }
    let blocks = parse_reg_blocks(&decode(&output.stdout));
    let block = blocks
        .iter()
        .find(|b| b.key.eq_ignore_ascii_case(key))
        .or_else(|| blocks.first())
        .ok_or("Entrée de désinstallation illisible")?;
    software_from_block(block).ok_or_else(|| "Entrée de désinstallation invalide".into())
}

pub(crate) fn split_args(rest: &str) -> Vec<String> {
    let mut args = Vec::new();
    let mut current = String::new();
    let mut quoted = false;
    for c in rest.chars() {
        match c {
            '"' => quoted = !quoted,
            ' ' | '\t' if !quoted => {
                if !current.is_empty() {
                    args.push(std::mem::take(&mut current));
                }
            }
            _ => current.push(c),
        }
    }
    if !current.is_empty() {
        args.push(current);
    }
    args
}

pub(crate) fn split_command(command: &str) -> (String, Vec<String>) {
    let trimmed = command.trim();
    let (exe, rest) = if let Some(stripped) = trimmed.strip_prefix('"') {
        match stripped.find('"') {
            Some(end) => (stripped[..end].to_string(), &stripped[end + 1..]),
            None => (stripped.to_string(), ""),
        }
    } else {
        let lower = trimmed.to_lowercase();
        if let Some(pos) = lower.find(".exe") {
            let end = pos + 4;
            (trimmed[..end].to_string(), &trimmed[end..])
        } else {
            match trimmed.find(char::is_whitespace) {
                Some(pos) => (trimmed[..pos].to_string(), &trimmed[pos..]),
                None => (trimmed.to_string(), ""),
            }
        }
    };
    (exe, split_args(rest))
}

pub(crate) fn msi_uninstall(command: &str) -> String {
    let lower = command.to_lowercase();
    if !lower.contains("msiexec") {
        return command.to_string();
    }
    command
        .replace("/I{", "/X{")
        .replace("/i{", "/x{")
}

use super::*;

pub(crate) fn exe_lookup(exe: &str, install_location: &str) -> String {
    if !exe.contains('\\') && !exe.contains('/') && !install_location.is_empty() {
        let candidate = Path::new(install_location).join(exe);
        if candidate.is_file() {
            return candidate.to_string_lossy().into_owned();
        }
    }
    exe.to_string()
}

pub(crate) fn exe_missing(exe: &str, install_location: &str) -> bool {
    let path = Path::new(exe);
    if path.is_absolute() {
        return !path.is_file();
    }
    if exe.contains('\\') || exe.contains('/') {
        return install_location.is_empty()
            || !Path::new(install_location).join(path).is_file();
    }
    false
}

pub fn run_uninstaller(key: &str) -> Result<String, String> {
    if !cfg!(windows) {
        return Err("Désinstallation disponible sur Windows uniquement".into());
    }
    let app = snapshot_for(key)
        .or_else(|| software_for_key(key).ok())
        .ok_or_else(|| "Programme introuvable dans le registre".to_string())?;
    remember(&app);
    let raw = if !app.uninstall_string.trim().is_empty() {
        app.uninstall_string.trim()
    } else {
        app.quiet_uninstall_string.trim()
    };
    if raw.is_empty() {
        return Err("Aucun désinstalleur déclaré pour ce programme".into());
    }
    let command = msi_uninstall(raw);
    let (raw_exe, args) = split_command(&command);
    let exe = exe_lookup(&raw_exe, &app.install_location);
    if exe_missing(&exe, &app.install_location) {
        // The vendor uninstaller is already gone (stale registry entry): treat the program as removed.
        mark_uninstalled(&app.key);
        cleaner::log_action("run_uninstaller_missing", &app.key);
        return Ok(app.name);
    }
    let cwd = if !app.install_location.is_empty() && Path::new(&app.install_location).is_dir() {
        app.install_location.as_str()
    } else {
        ""
    };
    let mut cmd = std::process::Command::new(&exe);
    cmd.args(&args);
    if !cwd.is_empty() {
        cmd.current_dir(cwd);
    }
    let output = match cmd.output() {
        Ok(output) => output,
        Err(err) if err.raw_os_error() == Some(740) => {
            let code = shell_execute_runas(&exe, &args, cwd)?;
            if code != 0 && code != 3010 {
                return Err(format!(
                    "Le désinstalleur s’est terminé avec le code {code} (élévation)"
                ));
            }
            mark_uninstalled(&app.key);
            cleaner::log_action("run_uninstaller_elevated", &app.key);
            return Ok(app.name);
        }
        Err(err) => return Err(format!("Impossible de lancer le désinstalleur : {err}")),
    };
    if !output.status.success() {
        let code = output
            .status
            .code()
            .map(|c| c.to_string())
            .unwrap_or_else(|| "?".into());
        let err = decode(&output.stderr).trim().to_string();
        return Err(if err.is_empty() {
            format!("Le désinstalleur s’est terminé avec le code {code}")
        } else {
            format!("Le désinstalleur s’est terminé avec le code {code} : {err}")
        });
    }
    mark_uninstalled(&app.key);
    cleaner::log_action("run_uninstaller", &app.key);
    Ok(app.name)
}

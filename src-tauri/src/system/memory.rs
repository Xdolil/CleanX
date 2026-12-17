use super::*;

pub(crate) fn memory_now() -> Result<(u64, u64), String> {
    let mut sys = sysinfo::System::new().map_err(|e| e.to_string())?;
    sys.refresh_memory();
    Ok((sys.total_memory(), sys.used_memory()))
}

#[cfg(windows)]
pub(crate) fn trim_working_set(pid: u32) -> bool {
    #[link(name = "kernel32")]
    extern "system" {
        fn OpenProcess(access: u32, inherit: i32, pid: u32) -> *mut std::ffi::c_void;
        fn CloseHandle(handle: *mut std::ffi::c_void) -> i32;
        fn K32EmptyWorkingSet(process: *mut std::ffi::c_void) -> i32;
    }
    unsafe {
        let handle = OpenProcess(0x0100 | 0x0400, 0, pid);
        if handle.is_null() {
            return false;
        }
        let ok = K32EmptyWorkingSet(handle) != 0;
        CloseHandle(handle);
        ok
    }
}

pub fn ram_status() -> Result<RamStatus, String> {
    let (total, used) = memory_now()?;
    Ok(RamStatus {
        total,
        used_before: used,
        used_after: used,
        trimmed: 0,
        skipped: 0,
    })
}

pub fn free_ram() -> Result<RamStatus, String> {
    let (total, used_before) = memory_now()?;
    let sys = sysinfo::System::new_with_specifics(
        sysinfo::RefreshKind::nothing()
            .with_processes(sysinfo::ProcessRefreshKind::nothing()),
    )
    .map_err(|e| e.to_string())?;
    let pids: Vec<u32> = sys.processes().keys().map(|pid| pid.as_u32()).collect();
    drop(sys);
    let mut trimmed = 0usize;
    let mut skipped = 0usize;
    let own = std::process::id();
    for pid in pids {
        if pid == own {
            continue;
        }
        #[cfg(windows)]
        {
            if trim_working_set(pid) {
                trimmed += 1;
            } else {
                skipped += 1;
            }
        }
        #[cfg(not(windows))]
        {
            let _ = pid;
            skipped += 1;
        }
    }
    let (_, used_after) = memory_now()?;
    crate::cleaner::log_action("free_ram", &format!("{trimmed} trimmed · {skipped} skipped"));
    Ok(RamStatus {
        total,
        used_before,
        used_after,
        trimmed,
        skipped,
    })
}

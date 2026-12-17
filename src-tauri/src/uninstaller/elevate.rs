#[cfg(windows)]
pub(crate) fn shell_execute_runas(exe: &str, args: &[String], cwd: &str) -> Result<u32, String> {
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;
    use std::ptr;

    #[repr(C)]
    struct ShellExecuteInfoW {
        cb_size: u32,
        f_mask: usize,
        hwnd: *mut core::ffi::c_void,
        lp_verb: *const u16,
        lp_file: *const u16,
        lp_parameters: *const u16,
        lp_directory: *const u16,
        n_show: i32,
        h_inst_app: *mut core::ffi::c_void,
        lp_id_list: *mut core::ffi::c_void,
        lp_class: *const u16,
        hkey_class: *mut core::ffi::c_void,
        dw_hot_key: u32,
        h_icon: *mut core::ffi::c_void,
        h_process: *mut core::ffi::c_void,
    }
    #[link(name = "shell32")]
    extern "system" {
        fn ShellExecuteExW(info: *mut ShellExecuteInfoW) -> i32;
    }
    #[link(name = "kernel32")]
    extern "system" {
        fn WaitForSingleObject(handle: *mut core::ffi::c_void, ms: u32) -> u32;
        fn GetExitCodeProcess(handle: *mut core::ffi::c_void, code: *mut u32) -> i32;
        fn CloseHandle(handle: *mut core::ffi::c_void) -> i32;
    }

    fn wide(text: &str) -> Vec<u16> {
        OsStr::new(text)
            .encode_wide()
            .chain(std::iter::once(0))
            .collect()
    }

    let verb = wide("runas");
    let file = wide(exe);
    let parameters = wide(&args.join(" "));
    let directory = wide(cwd);
    let mut info = ShellExecuteInfoW {
        cb_size: std::mem::size_of::<ShellExecuteInfoW>() as u32,
        f_mask: 0x0000_0040 | 0x0000_0100,
        hwnd: ptr::null_mut(),
        lp_verb: verb.as_ptr(),
        lp_file: file.as_ptr(),
        lp_parameters: if args.is_empty() {
            ptr::null()
        } else {
            parameters.as_ptr()
        },
        lp_directory: if cwd.is_empty() {
            ptr::null()
        } else {
            directory.as_ptr()
        },
        n_show: 1,
        h_inst_app: ptr::null_mut(),
        lp_id_list: ptr::null_mut(),
        lp_class: ptr::null(),
        hkey_class: ptr::null_mut(),
        dw_hot_key: 0,
        h_icon: ptr::null_mut(),
        h_process: ptr::null_mut(),
    };
    let started = unsafe { ShellExecuteExW(&mut info) };
    if started == 0 {
        let code = std::io::Error::last_os_error().raw_os_error().unwrap_or(0);
        return Err(if code == 1223 {
            "Élévation annulée par l’utilisateur".to_string()
        } else {
            format!("Élévation impossible (code {code})")
        });
    }
    if info.h_process.is_null() {
        return Ok(0);
    }
    let code = unsafe {
        WaitForSingleObject(info.h_process, u32::MAX);
        let mut status = 0u32;
        let ok = GetExitCodeProcess(info.h_process, &mut status) != 0;
        CloseHandle(info.h_process);
        if ok {
            status
        } else {
            1
        }
    };
    Ok(code)
}

#[cfg(not(windows))]
pub(crate) fn shell_execute_runas(_exe: &str, _args: &[String], _cwd: &str) -> Result<u32, String> {
    Err("Disponible sur Windows uniquement".into())
}

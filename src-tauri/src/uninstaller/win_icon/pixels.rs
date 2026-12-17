use super::*;

pub(super) unsafe fn pixels(info: &IconInfo) -> Option<(u32, u32, Vec<u8>)> {
    if info.hbm_color.is_null() {
        return None;
    }
    let mut bitmap: Bitmap = zeroed();
    if GetObjectW(
        info.hbm_color,
        size_of::<Bitmap>() as i32,
        &mut bitmap as *mut _ as *mut c_void,
    ) == 0
    {
        return None;
    }
    let (width, height) = (bitmap.bm_width, bitmap.bm_height);
    if width <= 0 || height <= 0 || width > 512 || height > 512 {
        return None;
    }
    let dc = CreateCompatibleDC(null_mut());
    if dc.is_null() {
        return None;
    }
    let mut bytes = vec![0u8; width as usize * height as usize * 4];
    let mut header = dib_header(width, height);
    let lines = GetDIBits(
        dc,
        info.hbm_color,
        0,
        height as u32,
        bytes.as_mut_ptr() as *mut c_void,
        &mut header,
        0,
    );
    if lines == 0 {
        DeleteDC(dc);
        return None;
    }
    let has_alpha = bitmap.bm_bits_pixel == 32
        && bytes.chunks_exact(4).any(|pixel| pixel[3] != 0);
    if !has_alpha {
        if !info.hbm_mask.is_null() {
            let mut mask = vec![0u8; bytes.len()];
            let mut mask_header = dib_header(width, height);
            let mask_lines = GetDIBits(
                dc,
                info.hbm_mask,
                0,
                height as u32,
                mask.as_mut_ptr() as *mut c_void,
                &mut mask_header,
                0,
            );
            if mask_lines == 0 {
                for pixel in bytes.chunks_exact_mut(4) {
                    pixel[3] = 255;
                }
            } else {
                for (pixel, m) in bytes.chunks_exact_mut(4).zip(mask.chunks_exact(4)) {
                    pixel[3] = if m[0] != 0 || m[1] != 0 || m[2] != 0 {
                        0
                    } else {
                        255
                    };
                }
            }
        } else {
            for pixel in bytes.chunks_exact_mut(4) {
                pixel[3] = 255;
            }
        }
    }
    DeleteDC(dc);
    for pixel in bytes.chunks_exact_mut(4) {
        pixel.swap(0, 2);
    }
    Some((width as u32, height as u32, bytes))
}

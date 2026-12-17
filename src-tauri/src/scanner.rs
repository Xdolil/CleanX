use rayon::prelude::*;
use serde::{Deserialize, Serialize};
use std::{
    collections::{HashMap, HashSet},
    fs,
    path::{Path, PathBuf},
    sync::OnceLock,
    time::{Duration, SystemTime},
};
use sysinfo::{ProcessRefreshKind, RefreshKind, System};
use walkdir::WalkDir;

mod model;
mod walk;
mod detect;
mod match_paths;
#[cfg(test)]
mod tests;

pub use model::*;
pub use walk::*;
pub use detect::*;
pub use match_paths::*;

static SIGNATURES: OnceLock<Result<Vec<Signature>, String>> = OnceLock::new();

/// Parsed signature list, cached for the process lifetime. `detect`, `scan`,
/// `matched` and `active_for` all re-read this list, so the YAML is parsed
/// exactly once instead of on every call.
pub fn signatures() -> Result<&'static [Signature], String> {
    SIGNATURES
        .get_or_init(|| serde_yaml::from_str(include_str!("signatures.yaml")).map_err(|e| e.to_string()))
        .as_ref()
        .map(Vec::as_slice)
        .map_err(Clone::clone)
}

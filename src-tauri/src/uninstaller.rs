use crate::{
    cleaner,
    guardian::{self, Alert},
};
use rayon::prelude::*;
use serde::Serialize;
use std::{
    collections::{HashMap, HashSet},
    fs,
    path::{Path, PathBuf},
    sync::{Mutex, OnceLock},
    time::{SystemTime, UNIX_EPOCH},
};
use walkdir::WalkDir;

#[cfg(windows)]
mod win_icon;
mod types;
mod state;
mod registry;
mod registry_parse;
mod icons;
mod png;
mod command_parse;
mod elevate;
mod restore_point;
mod uninstall;
mod updates;
mod matcher_words;
mod matcher;
mod paths;
mod file_candidates;
mod leftover_scan;
mod leftover_remove;
mod registry_backups;
#[cfg(test)]
mod tests;

pub use types::*;
pub(crate) use state::*;
pub use registry::*;
pub(crate) use registry_parse::*;
pub use icons::*;
pub(crate) use png::*;
pub(crate) use command_parse::*;
pub(crate) use elevate::*;
pub use restore_point::*;
pub use uninstall::*;
pub use updates::*;
pub(crate) use matcher_words::*;
pub(crate) use matcher::*;
pub(crate) use paths::*;
pub(crate) use file_candidates::*;
pub use leftover_scan::*;
pub use leftover_remove::*;
pub use registry_backups::*;

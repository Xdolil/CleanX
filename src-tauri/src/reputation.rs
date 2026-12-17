use crate::{cleaner, uninstaller};
use rayon::prelude::*;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::{
    collections::HashMap,
    fs,
    io::{Read, Write},
    path::{Path, PathBuf},
    process::{Command, Stdio},
    time::{SystemTime, UNIX_EPOCH},
};

mod types;
mod virustotal;
mod scan;
#[cfg(test)]
mod tests;

pub use types::*;
pub(crate) use virustotal::*;
pub use scan::*;

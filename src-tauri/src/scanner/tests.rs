use super::*;

#[test]
fn signatures_load_and_include_key_tools() {
    let all = signatures().unwrap();
    for id in [
        "codex",
        "claude-code",
        "kimi-cli",
        "opencode",
        "ollama",
        "cursor",
        "windsurf",
        "cline",
        "copilot",
        "gemini-cli",
        "qwen",
        "amp",
        "crush",
        "openclaw",
        "hermes",
        "magnitude",
        "strata",
    ] {
        assert!(all.iter().any(|s| s.id == id), "missing {id}");
    }
}

#[test]
fn detect_returns_named_entries() {
    let found = detect().unwrap();
    for item in &found {
        assert!(!item.id.is_empty());
        assert!(!item.name.is_empty());
        assert!(item.locations > 0 || item.cli.is_some());
        eprintln!(
            "{} [{}] locations={} running={} cli={:?} root={:?}",
            item.name, item.category, item.locations, item.active, item.cli, item.root
        );
    }
    let sorted = found.windows(2).all(|w| {
        (w[0].category.as_str(), w[0].name.as_str())
            <= (w[1].category.as_str(), w[1].name.as_str())
    });
    assert!(sorted, "detections are not ordered by category then name");
}

#[test]
fn active_any_ignores_paths_no_tool_owns() {
    let dir = std::env::temp_dir().join(format!("cleanx-active-{}", std::process::id()));
    fs::create_dir_all(&dir).unwrap();
    assert!(!active_any(&[]));
    assert!(!active_any(&[dir.clone()]));
    assert!(!active_any(&[dir.clone(), dir.join("missing")]));
    fs::remove_dir_all(dir).unwrap();
}

#[test]
fn shared_process_names_are_not_modelled_as_evidence() {
    let sigs = signatures().unwrap();
    let mut claims: HashMap<String, usize> = HashMap::new();
    for sig in sigs {
        for name in &sig.processes {
            *claims.entry(name.to_lowercase()).or_default() += 1;
        }
    }
    // Claude Desktop and Claude Code both listen for `claude`; Ollama and
    // its model cache both use `ollama`.
    assert!(shared_process(&claims, "Claude"));
    assert!(shared_process(&claims, "claude"));
    assert!(shared_process(&claims, "ollama"));
    // A name owned by a single signature stays usable evidence.
    assert!(!shared_process(&claims, "cursor"));
    assert!(!shared_process(&claims, "not-a-real-process"));
}

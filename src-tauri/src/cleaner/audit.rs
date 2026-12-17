use super::*;

pub fn log_action(action: &str, path: &str) {
    let _ = audit_event(action, "success", path);
    if let Ok(root) = base() {
        if let Ok(db) = rusqlite::Connection::open(root.join("state.db")) {
            let _ = db.execute_batch("CREATE TABLE IF NOT EXISTS actions (id INTEGER PRIMARY KEY, action TEXT NOT NULL, path TEXT NOT NULL, created INTEGER NOT NULL)");
            let _ = db.execute(
                "INSERT INTO actions(action,path,created) VALUES (?1,?2,strftime('%s','now'))",
                (action, path),
            );
        }
    }
}

pub fn audit_path() -> Result<String, String> {
    Ok(base()?.join("audit.jsonl").to_string_lossy().into_owned())
}

pub fn audit_event(action: &str, status: &str, detail: &str) -> Result<(), String> {
    if action.len() > 80 || detail.len() > 2048 || !["start", "success", "error"].contains(&status)
    {
        return Err("Invalid audit event".into());
    }
    let path = base()?.join("audit.jsonl");
    let mut file = fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(path)
        .map_err(|e| e.to_string())?;
    let record = serde_json::json!({"time": SystemTime::now().duration_since(UNIX_EPOCH).map_err(|e| e.to_string())?.as_secs(), "action": action, "status": status, "detail": detail});
    writeln!(file, "{}", record).map_err(|e| e.to_string())
}

pub fn audit_history() -> Result<Vec<AuditItem>, String> {
    let path = base()?.join("audit.jsonl");
    if !path.exists() {
        return Ok(Vec::new());
    }
    let file = fs::File::open(path).map_err(|e| e.to_string())?;
    let mut tail = VecDeque::with_capacity(200);
    for line in BufReader::new(file).lines() {
        let line = line.map_err(|e| e.to_string())?;
        if let Ok(item) = serde_json::from_str::<AuditItem>(&line) {
            if tail.len() == 200 {
                tail.pop_front();
            }
            tail.push_back(item);
        }
    }
    Ok(tail.into_iter().rev().collect())
}

pub fn action_history() -> Result<Vec<ActionItem>, String> {
    let db = rusqlite::Connection::open(base()?.join("state.db")).map_err(|e| e.to_string())?;
    db.execute_batch("CREATE TABLE IF NOT EXISTS actions (id INTEGER PRIMARY KEY, action TEXT NOT NULL, path TEXT NOT NULL, created INTEGER NOT NULL)").map_err(|e| e.to_string())?;
    let mut query = db
        .prepare("SELECT action,path,created FROM actions ORDER BY id DESC LIMIT 200")
        .map_err(|e| e.to_string())?;
    let rows = query
        .query_map([], |r| {
            Ok(ActionItem {
                action: r.get(0)?,
                path: r.get(1)?,
                created: r.get(2)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    Ok(rows)
}

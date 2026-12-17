use super::*;

pub(crate) fn normalize(s: &str) -> String {
    s.chars()
        .filter(|c| c.is_alphanumeric())
        .flat_map(|c| c.to_lowercase())
        .collect()
}

pub(crate) fn tokens_of(s: &str) -> Vec<String> {
    s.split(|c: char| !c.is_alphanumeric())
        .filter(|t| !t.is_empty())
        .map(|t| t.to_lowercase())
        .collect()
}

pub(crate) fn strip_parentheses(s: &str) -> String {
    let mut out = String::new();
    let mut depth = 0usize;
    for c in s.chars() {
        match c {
            '(' | '[' => depth += 1,
            ')' | ']' => depth = depth.saturating_sub(1),
            _ if depth == 0 => out.push(c),
            _ => {}
        }
    }
    out
}

pub(crate) fn is_arch(token: &str) -> bool {
    matches!(
        token,
        "x64" | "x86" | "x32" | "amd64" | "arm64" | "win32" | "win64" | "64bit" | "32bit"
    )
}
pub(crate) struct Matcher {
    aliases: HashSet<String>,
    tokens: Vec<String>,
    vendor_aliases: HashSet<String>,
    vendor_tokens: Vec<String>,
}

impl Matcher {
    pub(crate) fn new(name: &str, publisher: &str) -> Self {
        let mut vendor_tokens: Vec<String> = Vec::new();
        let mut vendor_aliases = HashSet::new();
        for token in tokens_of(publisher) {
            if token.len() >= 3 && !is_generic(&token) && !is_arch(&token) {
                vendor_tokens.push(token);
            }
        }
        let full_publisher = normalize(publisher);
        if full_publisher.len() >= 3 {
            vendor_aliases.insert(full_publisher);
        }
        let raw_tokens = tokens_of(&strip_parentheses(name));
        let cleaned: Vec<String> = raw_tokens
            .iter()
            .enumerate()
            .filter(|(i, t)| *i == 0 || !t.chars().all(|c| c.is_ascii_digit()))
            .map(|(_, t)| t.clone())
            .filter(|t| !is_arch(t))
            .collect();
        let mut aliases = HashSet::new();
        for candidate in [
            normalize(name),
            normalize(&strip_parentheses(name)),
            normalize(&cleaned.join("")),
        ] {
            if candidate.len() >= 3 {
                aliases.insert(candidate);
            }
        }
        let tokens: Vec<String> = cleaned
            .into_iter()
            .filter(|t| {
                t.len() >= 3
                    && !is_generic(t)
                    && !vendor_tokens.contains(t)
                    && !t.chars().all(|c| c.is_ascii_digit())
            })
            .collect();
        Matcher {
            aliases,
            tokens,
            vendor_aliases,
            vendor_tokens,
        }
    }

    pub(crate) fn matches_name(&self, candidate: &str) -> bool {
        let n = normalize(candidate);
        n.len() >= 3 && (self.aliases.contains(&n) || self.tokens.iter().any(|t| t == &n))
    }

    pub(crate) fn matches_vendor(&self, candidate: &str) -> bool {
        let n = normalize(candidate);
        n.len() >= 3
            && (self.vendor_aliases.contains(&n) || self.vendor_tokens.iter().any(|t| t == &n))
    }
}

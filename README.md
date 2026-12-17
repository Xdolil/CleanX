<p align="center">
  <img src="assets/icon.svg" alt="CleanX logo" width="120" />
</p>

<h1 align="center">CleanX</h1>

<p align="center">
  <strong>Detect, measure and clean every AI tool, agent, model and cache on your Windows PC — with a Data Guardian preview before anything moves.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-blue" alt="License"></a>
  <a href="https://github.com/Xdolil/CleanX/releases"><img src="https://img.shields.io/github/v/release/Xdolil/CleanX" alt="GitHub release"></a>
  <img src="https://img.shields.io/badge/platform-Windows%2010%2F11-0078d4" alt="Platform">
  <img src="https://img.shields.io/badge/macOS%2FLinux-untested-critical" alt="macOS/Linux untested">
  <img src="https://img.shields.io/badge/stack-Tauri%202%20·%20Rust%20·%20React-ffc107" alt="Stack">
  <img src="https://img.shields.io/badge/i18n-EN%20FR%20NL%20DE%20ES-555" alt="Languages">
</p>

<p align="center">
  <a href="#what-it-does">What it does</a> ·
  <a href="#features">Features</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#tutorial">Tutorial</a> ·
  <a href="#development">Development</a> ·
  <a href="#releasing">Releasing</a> ·
  <a href="#privacy--data">Privacy &amp; data</a> ·
  <a href="#limits">Limits</a> ·
  <a href="#license">License</a>
</p>

> ⚠️ **Testing status:** Windows 10/11 is the only platform **tested and verified**. The macOS (10.13+) and Linux builds compile but are **not tested** — no Mac or Linux machine has run this app yet, and the Windows-only screens (registry uninstaller, Windows updates, restore points, RAM working-set trim) are stubbed out on those platforms. Use macOS/Linux at your own risk and open an issue if something breaks.

---

## What it does

CleanX is a local desktop utility for Windows that finds the AI you installed — LLM runtimes (Ollama, LM Studio, Hugging Face, **Magnitude**, **Strata**), coding agents (Claude Code, Codex, OpenCode, OpenClaw, Hermes, Gemini CLI, Qwen Code, Amp, Crush, …), AI IDEs and extensions (Cursor, Windsurf, VS Code, JetBrains, Cline, Copilot, …) — then measures exactly what each one holds and lets you review every cleanup before it happens.

Nothing scans or cleans by itself. Every list has its own **Scan / Load** button, every file action starts with a **Data Guardian preview**, and permanent deletion always asks you to type a confirmation phrase. English is the default UI language; French, Dutch, German and Spanish are one click away, and the choice (plus a light/dark theme and five accent colours) is saved locally.

No account. No telemetry. No cloud. The only network call that can happen is an optional VirusTotal hash lookup you start yourself.

---

## Features

| Area | What you get |
| --- | --- |
| 🗂 **Overview** | A single read-only `full_scan` (drives, tools, models, caches, installed programs, updates, RAM, specs) run in parallel worker threads, plus one-click shortcuts to every section. |
| 🧠 **AI detection** | Fast presence detection (signature folders + `PATH` + running processes) and a measured scan of every known tool, agent, IDE and extension. |
| 📦 **LLM models** | Lists GGUF / SafeTensors / ONNX files and Ollama manifests — including Magnitude and Strata models — with per-model delete or quarantine. |
| 🧹 **AI Apps & leftovers** | Inventories user Temp, known AppData caches and allowlisted AI leftovers (Claude, Codex, OpenCode, and local-engine binaries/caches). |
| 🗑 **Uninstall** | Registry-based program uninstall with vendor uninstaller, leftover scan, restore points and registry backups. |
| 🔎 **Reputation** | Local trust score per program + optional VirusTotal SHA-256 lookup (your own API key, hash only, 24 h cache). |
| 🔄 **Updates** | List and uninstall Windows updates, and self-update CleanX from GitHub Releases — with an in-app notification when a new version is ready. |
| 🧮 **RAM** | Read memory usage and trim idle working sets with `EmptyWorkingSet`. |
| 🗄 **Vault & logs** | Restorable quarantine, purge, JSON export and a local JSONL audit log. |
| 🎨 **Appearance** | Light/dark theme and five accent colours, persisted locally. |

### Detect & measure

- **Fast detection** checks known signature folders, executable names on `PATH` and the names of running processes — no slow directory walk, so it stays quick on large disks.
- **Measure sizes** walks each known folder (in parallel with Rayon) and fills in exact bytes, file counts and "forgotten" (idle over 180 days) flags.
- Detected tools include: Ollama, LM Studio, Jan, GPT4All, llama.cpp, **Magnitude**, **Strata**, Codex, Claude Code, OpenCode, Kimi CLI, Aider, Goose, Open Interpreter, Gemini CLI, Qwen Code, Amp, Crush, **OpenClaw / Clawdbot**, **Hermes**, Cursor, Windsurf, Zed, Trae, VS Code, VSCodium, JetBrains, Hugging Face, Cline, Roo Code, Continue, GitHub Copilot, Codeium and Cody.
- Tools with a bundled logo (Magnitude, Strata, OpenClaw) show it inline; Claude, OpenAI/ChatGPT and VS Code use Hugeicons, and every other known tool gets a distinct coloured monogram.

### Safety first

- **Data Guardian** flags secrets, chat history, Git projects, symlinks, active processes, recently modified files and incomplete reads before any action.
- **Quarantine** instead of delete, wherever possible, with a restore path in Vault &amp; logs.
- **Permanent deletion** of a model requires typing `DELETE <exact name>`; the Rust backend re-validates the phrase and the allowed path.

---

## Installation

### Download a release

Get the latest signed installer from [GitHub Releases](https://github.com/Xdolil/CleanX/releases):

- **Windows x64** — `CleanX_0.1.1_x64-setup.exe` (NSIS) or `CleanX_0.1.1_x64_en-US.msi`
- **macOS** — `CleanX_0.1.1_x64.dmg` (Intel) or `CleanX_0.1.1_aarch64.dmg` (Apple Silicon)
- **Linux** — `cleanx_0.1.1_amd64.deb`, `cleanx-0.1.1-1.x86_64.rpm` or `cleanx_0.1.1_amd64.AppImage`

The Windows installer is per-user and needs no administrator rights for normal use. Local builds are unsigned — Windows may show a SmartScreen warning, and macOS gatekeeper requires a right-click → Open on the first launch.

### Build from source

You need Node.js, Rust and the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/):

- **Windows** — WebView2 and the Microsoft C++ Build Tools.
- **macOS** — Xcode Command Line Tools (WebKit ships with macOS).
- **Linux** — `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libayatana-appindicator3-dev`, `librsvg2-dev` (see the [Tauri Linux guide](https://v2.tauri.app/start/prerequisites/)).

```bash
npm ci
npm run tauri dev          # run the app in development
```

Checks and packaging:

```bash
npm run build                                  # type-check + frontend build
cargo test --manifest-path src-tauri/Cargo.toml # Rust unit tests
npm run tauri build                            # bundles for the current OS in src-tauri/target/release/bundle/
```

> `src-tauri/Cargo.toml` sets `debug = 0` for the dev profile, so `target/debug` stays small (no debug symbols). Delete it while the app is closed to reclaim space.
>
> Build each platform on its own OS (macOS on a Mac, Linux on Linux). A universal macOS binary is produced by building both `x86_64-apple-darwin` and `aarch64-apple-darwin` and merging with `lipo`.

### Platform support

CleanX is a Tauri 2 app, so the same Rust + React code builds for Windows, macOS (10.13+) and Linux. Windows-only capabilities — the registry uninstaller, Windows updates, restore points and the RAM working-set trim — degrade gracefully on macOS and Linux: they return empty lists or a "Windows only" message, while detection, measurement, models, caches, Vault & logs, the Hub and appearance work everywhere. **The Windows build is the one tested here; macOS and Linux are prepared but not verified on this machine.**

---

## Tutorial

### 1. First launch

Start CleanX. A short launch overlay covers the window while a **read-only full scan** runs automatically — drives, tools, models, caches, installed programs, Windows updates, RAM and PC specs. Nothing is changed.

The **Home** screen shows the hero (measured space, tools detected, active processes), seven shortcut cards into each section, and a sidebar with the primary drive, quick filters and links.

### 2. Find what's installed

- **Home → Full scan** reruns the whole read-only scan on demand.
- **IDE & Extensions → Scan** lists every detected tool, agent, IDE and extension with its measured size, sorted and filterable by name, size and category (AI IDEs / IDE extensions / Coding agents / LLM runtimes).
- **LLM Models → Scan** lists model files and Ollama manifests. The runtime pill filters now include **Magnitude** and **Strata**, so models downloaded by those local engines appear here too.

### 3. Measure a folder or find leftovers

- **Storage** shows drives, exact byte counts, a category breakdown and the heaviest folders, plus a read-only custom path measure.
- **AI Apps → Scan caches and leftovers** inventories user Temp, AppData caches and known AI leftovers (including Magnitude's CLI folder and caches, and Strata's engine components).

### 4. Clean something — safely

1. Select a row → **Data Guardian preview** opens with the path and any warnings.
2. Read the consequence warning (quarantine / migration / permanent delete).
3. For quarantine, confirm and the item moves to Vault — still on disk, always restorable.
4. For permanent model deletion, type the exact phrase shown.

> **Vault & logs → Load history** lists every quarantined item; **Restore** puts it back, **Purge** (typed `PURGE <id>`) is the step that actually frees disk space.

### 5. Uninstall an app (or an inference engine)

- **Uninstall → Scan installed apps** reads the Windows registry. Desktop apps — including **Magnitude** and **Strata** — appear here with their icon, publisher and version. **Uninstall** runs the vendor uninstaller (optionally creating a restore point first), then proposes leftovers.
- **LLM Models** removes the model files; **AI Apps** cleans the CLI/component leftovers (config, identity and chats are never touched).

### 6. Reputation & updates

- **Uninstall → Check reputation** scores every listed program locally; add a VirusTotal API key in Settings to also look up the SHA-256 of the main executable (hash only — no file is uploaded).
- **Updates** lists installed Windows updates (uninstall via `wusa.exe`). CleanX also checks for its own updates once at launch: when a newer version is on GitHub, an in-app banner appears with **Install update and restart** (the signed installer is downloaded and verified), and the same check stays available under **Settings → Check for updates**.

### 7. Make it yours

**Settings** holds the appearance controls (light/dark + five accent colours), the language selector, the update panel, the CleanX cache panel and the VirusTotal key. A moon/sun button in the top bar toggles dark mode instantly.

---

## Development

```
src/                       React 18 + TypeScript front end (Vite 6, Tailwind 3, GSAP)
  app/                     state, effects, actions, dialogs, row filters
  views/                   one file per screen
  uiText/                  five-language labels
  logos.tsx, BrandIcon.tsx bundled brand marks
src-tauri/                 Rust backend
  scanner/                 fast detection + measured signature scan
  system/                  drives, caches, models, duplicates, RAM, specs
  cleaner/                 quarantine, restore, audit, vault, app cache
  uninstaller/             registry uninstall, leftovers, restore points, updates
  reputation/              local trust + VirusTotal lookup
  guardian.rs              file safety preview
  organizer.rs             model Hub migration + rollback
  signatures.yaml          AI tool and model signatures
```

Every source file stays under 200 lines; each module root re-exports its folder.

### Browser preview without the backend

```bash
npm run dev
```

Open the printed address with `?demo` appended (for example `http://127.0.0.1:1420/?demo`). The page fills its lists with clearly-marked sample paths under `C:\Users\you` so you can review screens and animations in a browser. Sample data exists only in a development build outside Tauri and never ships in a packaged app; actions stop at the audit step.

---

## Releasing

The updater artifacts are enabled, so `npm run tauri build` needs the updater signing key in the environment:

```bash
$env:TAURI_SIGNING_PRIVATE_KEY = "<private key content or path>"
# $env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = "<password>"   # only if the key has one
npm run tauri build
```

To publish a release:

1. Bump the version in `package.json`, `src-tauri/Cargo.toml` and `src-tauri/tauri.conf.json`.
2. Commit, tag and push:

```bash
git tag v0.1.1
git push origin v0.1.1
```

The `.github/workflows/release.yml` workflow builds the NSIS + MSI installers, submits them to SignPath for code signing (when the signing secrets exist) and publishes a GitHub Release with the installers, their `.sig` files and `latest.json`. Installed copies check for updates once at launch: when a newer version is published, CleanX shows an in-app notification with an **Install update and restart** button, and it downloads and verifies the signed installer from `latest.json` before relaunching. The workflow currently publishes Windows x64 only; macOS and Linux bundles are built with `npm run tauri build` on their own OS (or on `macos-latest` / `ubuntu-latest` CI runners) and attached to the release by hand.

See [CHANGELOG.md](CHANGELOG.md) for the release history.

---

## Privacy & data

- **Local only.** All data lives under `%LOCALAPPDATA%\cleanx` (vault, quarantine, `state.db`, `audit.jsonl`). On first launch after the rename, the previous `ai-sweep-vault` folder is moved there by a plain rename — no data is copied or deleted.
- **Vault copies can contain keys or conversations.** Do not publish the data folder or logs to GitHub.
- The audit log records action starts, outcomes and paths — no file content. Keep it private.
- The VirusTotal key is kept only in the app's browser storage and is sent to `curl.exe` on stdin, so it never appears in the process list. Only the SHA-256 hash leaves the machine.

## Limits

- Scanning is limited to known signatures, roots and model extensions. A tool installed somewhere unusual or absent from `signatures.yaml` stays invisible until you measure its path by hand. Registry (Uninstall screen) and Windows updates are read, but Store/UWP packages, Docker and Python environments are not enumerated.
- When two signatures share a process name (Claude Desktop and Claude Code both use `claude`), that name alone does not identify either — the tool must also have a known folder.
- There is no automatic process shutdown, native package uninstall, scheduled cleanup, startup-entry management, structured chat conversion, cross-volume Hub move or cancellation of a long scan.
- Free RAM trims working sets only; it does not purge the standby list or elevate.
- The Windows build is verified with read-only scans, duplicate scan, UI navigation, Rust tests and package builds. Real destructive operations, macOS and Linux remain unverified.

## License

CleanX is released under the [Apache License 2.0](LICENSE). Vulnerability reports go through the private advisory form in [SECURITY.md](SECURITY.md), not public issues.

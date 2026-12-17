# CleanX — design contract

## Product truth

Local desktop utility for Windows. A person starts every scan, preview and file change. Data Guardian previews file actions, quarantine can be restored, permanent deletion needs a typed phrase. Measurements stay exact and plain; recovery stays visible.

## Direction

CleanX — Cartoon Jaune: a warm cream canvas with a bold yellow primary, thick ink outlines and hard offset shadows, like a comic sticker book. Colour carries meaning: yellow for actions and identity, blue for models and storage, teal for IDE and agents, green for safe states, amber for warnings, red for destructive paths. Playfulness lives in the frame (borders, shadows, small pop motion), never in the numbers or the warnings.

Source palette and typography come from the Stitch design package ("CleanX — Cartoon Jaune"). The previous night-instrument console is retired.

## Tokens

- Canvas `#FFFBEB`; surface `#FFFFFF`; surface tint `#FEF9C3`, `#FEF08A`; ink `#1F1B11`.
- Primary `#FACC15` with ink `#1F1B11`; secondary `#006398` / container `#CCE5FF`; tertiary `#006876` / container `#A0EFFF`.
- Success `#15803D` / container `#BBF7D0`; warning `#B45309` / container `#FDE68A`; error `#BA1A1A` / container `#FFDAD6`.
- Borders: 2 px ink `#1F1B11`. Hard shadows: `4px 4px 0 ink` on cards, `3px 3px 0 ink` on small controls; hover lifts the control by 1 px and grows the offset, active presses it down by 2 px.
- Radii 12 / 16 / 20 px and pill (999 px) for filters, badges and switches.
- Type: Fredoka 500/600 for headings and numbers, Capriola 400 for body copy, Source Code Pro 400 for paths and commands. Fonts are self-hosted through `@fontsource` latin subsets and bundled by Vite: no Google Fonts request, no CDN. Sizes are formatted per language.
- Motion: `cubic-bezier(0.34, 1.56, 0.64, 1)` cartoon-pop on page enter, card hover and switch thumbs; GSAP handles page fade, staggered `.pop` reveal and drive bars. Every animation is skipped when `prefers-reduced-motion: reduce` is active. No infinite looping decoration.

## Structure and interaction

A sticky top bar holds the brand mark (ink X with a cream sparkle on the yellow rounded square), the six section tabs — Home, Storage, LLM Models, IDE & Extensions, AI Apps, Uninstall — the language pill group (EN/FR/NL/DE/ES), a status pill and a Settings icon button. Tabs use `role="tablist"`; the active one is filled yellow with an ink border. Home adds a left sidebar (primary drive card with storage track and AI overlay, quick filters, specialized tool links including Uninstall); other screens use the full width.

Each screen opens with a tinted hero: small badge, Fredoka headline, one-line explanation and its main actions on the right. Below, content sits in outlined cards:

- **Home**: hero with measured space and tool count, Detect now / Measure sizes / 1-Click Clean, three category cards (LLM Models, IDE & Extensions, AI Apps) that open their section, then the detected items list with an Advanced mode switch.
- **Storage**: used / measured / found metrics, exact drive cards, category breakdown bars, heaviest folders, read-only custom path measure.
- **LLM Models**: runtime pill filters with counts (All, Ollama, LM Studio, Hugging Face, Other), search and sort, per-model review, SHA-256 duplicate scan panel.
- **IDE & Extensions**: category pill filters (All, AI IDEs, IDE extensions, Coding agents), search and sort, inspect per item.
- **AI Apps**: temp/AppData/residue metrics, cache and leftover list, AI app findings, Windows system cleanup hand-off.
- **Uninstall**: hero with Scan installed apps, searchable list of registry-declared programs (40px program icon box with the Windows icon or a package pictogram, name, publisher, version, size, all users / this user badge, Uninstall button per row), a Registry backups card once a key was exported. Uninstall opens a wide Data Guardian modal: program icon and details, the vendor uninstall command in a warning block, Run uninstaller, then the leftovers list with checkboxes, sizes, Registry key badges, Blocked by Data Guardian badges and alerts, ending with Cancel and Remove checked. Files go to the Vault quarantine; registry keys are exported and restorable.
- **Vault & logs**, **AI Hub**, **Settings**: reached from the sidebar links and the Settings button. Vault lists restorable quarantine items and the audit log, AI Hub holds migration and rollback, Settings only shows what the build really has (language, Windows Storage Settings, log path) and states plainly that there is no scheduler, startup launch, excluded folders or live monitoring.

Advanced mode is off by default: it reveals full Windows paths on list rows and selection checkboxes on the AI Apps cleanup list, where they narrow 1-Click Clean to the picked entries. Lists have their own scroll container; paths wrap on a second line. Destructive actions always go through a modal Data Guardian preview: single item (path, size, alerts, warning, model commands, typed `DELETE <name>`) or batch ("1-Click Clean" lists every allowed cache/residue entry, blocked ones keep their alert text, then quarantines allowed entries one by one and keeps any entry whose quarantine fails). Models keep their copyable command examples.

Icons are lucide-react line icons in the chrome and Hugeicons brands for Claude, ChatGPT, VS Code and the generic machine pictograms. The Uninstall screen shows each program's own Windows icon in a `.app-icon` box, falling back to the lucide package pictogram. The CleanX mark and app icon are a yellow rounded square with an ink X and a cream sparkle (`assets/icon.svg`). Nothing loads from the network.

## OpenDesign provenance

This file is the portable DESIGN.md brand contract described by [OpenDesign](https://github.com/nexu-io/open-design). The visual direction follows the Stitch "CleanX — Cartoon Jaune" package supplied by the user. Design decisions were applied to the React and CSS source directly.

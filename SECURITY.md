# Security policy

CleanX is a local Windows tool that can uninstall programs, remove leftover
files and edit the registry. Treat bug reports that could lead to data loss or
to a privilege escalation as security issues.

## Reporting a vulnerability

Do not open a public issue. Use the private vulnerability report of the
repository: https://github.com/Xdolil/CleanX/security/advisories/new

Include the version, the Windows version, the steps to reproduce and, when
possible, the relevant lines of `audit.jsonl`. Do not send the Vault folder or
your VirusTotal API key.

## Scope

- CleanX never sends files or logs to the network. The only outbound request is
  the optional VirusTotal SHA-256 lookup when a key is saved in Settings, and
  the update check against GitHub Releases when you press the button.
- The updater only installs a release whose signature matches the public key
  compiled into the app.
- Release installers are signed when the SignPath secrets are configured in
  the repository; local builds and builds without those secrets are not
  Authenticode-signed.

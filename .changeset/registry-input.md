---
'@human-kit/design': patch
---

Security: the CLI checks each item that a registry sends before it uses it. An item with a file path outside the folders of the kit, or with a dependency that is not `name@range`, stops the command and nothing is written. The package manager starts without a shell, except on Windows. A project that uses the default registry is not affected.

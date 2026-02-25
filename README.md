# System Explorer — Neutralinojs Native API Research App

A lightweight desktop application built with Neutralinojs as part of Google Summer of Code preparation. The project demonstrates practical usage of Neutralino native APIs and documents exploratory observations about native API coverage, gaps, and design considerations for extending the framework.

---

## Screenshots


![Main view](images/DASHBOARD.png)

---

## Features

- Display system information (username, operating system, environment variables) using native APIs.
- Browse the application directory and list files with type indicators.
- Read and preview file contents in a monospace display area.
- Log application lifecycle events and errors through `Neutralino.debug.log()`.
- Document observed native API coverage gaps with design considerations.

---

## Native APIs Used

| API | Purpose |
|-----|---------|
| `Neutralino.os.getEnv(key)` | Read environment variables (USER, HOME, SHELL) |
| `Neutralino.filesystem.readDirectory(path)` | List directory contents |
| `Neutralino.filesystem.readFile(path)` | Read file contents for preview |
| `Neutralino.debug.log(message, type)` | Log initialization, file access, and errors |
| `NL_OS` | Global constant exposing the operating system identifier |

---

## Security Considerations

Neutralinojs uses a permission model based on `nativeAllowList` defined in `neutralino.config.json`. This application explicitly allows:

```json
"nativeAllowList": [
  "app.*",
  "os.*",
  "filesystem.*",
  "debug.log"
]
```

- Only APIs listed in `nativeAllowList` can be invoked from the frontend.
- Filesystem access is scoped to what the allow list permits; there is no unrestricted disk access.
- `tokenSecurity` is set to `"one-time"` to prevent token reuse across sessions.
- In production, the allow list should be narrowed to only the specific methods the application requires (e.g., `os.getEnv` rather than `os.*`).

---

## Native API Coverage Analysis (Exploratory)

The following is a qualitative assessment of native API coverage based on hands-on usage while building this application. No percentages or synthetic metrics are used.

**Environment**
Environment variable access is well-supported. `Neutralino.os.getEnv()` works reliably across platforms and covers common use cases for reading system configuration.

**Filesystem**
Core filesystem operations — reading files, writing files, listing directories — are available and functional. The API surface is sufficient for basic file management tasks typical of desktop applications.

**System Information**
Basic OS identification is available through global constants (`NL_OS`, `NL_ARCH`). However, deeper system introspection (CPU details, memory usage, disk statistics) is not available through native APIs.

**Process / Memory**
Process and memory inspection APIs are currently minimal or unavailable. There is no built-in way to query memory usage, running processes, or resource consumption from within a Neutralinojs application.

**Network**
No native API exists for querying host network interface information (IP addresses, adapter names, connection status). Network-related APIs are limited to the internal WebSocket communication layer.

---

## Observed Native API Gaps

The following APIs do not exist in Neutralinojs at the time of writing. They represent gaps observed during development that could be useful additions:

| Proposed API | Description |
|-------------|-------------|
| `Neutralino.computer.getArch()` | Return the CPU architecture (x64, arm64, armhf) |
| `Neutralino.filesystem.getCwd()` | Return the current working directory path |
| `Neutralino.computer.getMemoryInfo()` | Return total, free, and used RAM |
| `Neutralino.computer.getDiskUsage()` | Return disk space statistics per mounted volume |
| `Neutralino.computer.getNetworkInterfaces()` | Return a list of network interfaces with addresses |

These are not feature requests. They are observations documented for reference during GSoC proposal preparation.

---

## How to Run

Prerequisites: [Node.js](https://nodejs.org/) and the Neutralinojs CLI.

```bash
# Install the Neutralinojs CLI globally
npm install -g @neutralinojs/neu

# Clone the repository
git clone <repository-url>
cd gsoc-neutralino-app

# Download the Neutralinojs binaries and client library
neu update

# Start the application in development mode
neu run
```

The application opens a native window displaying system information, a file explorer, and the research section.

---

## License

[MIT](LICENSE)

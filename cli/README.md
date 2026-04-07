<div align="center">

# 🧠 Knowledge Hub

### Your Digital Second Brain

A powerful knowledge management application with **knowledge graph visualization** for connected notes, ideas, and insights.

[![npm version](https://badge.fury.io/js/knowledge-hub-second-brain.svg)](https://badge.fury.io/js/knowledge-hub-second-brain)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)

</div>

---

## ✨ Features

- 📝 **Block Editor** - Notion-style rich text editing with slash commands
- 🕸️ **Knowledge Graph** - Visualize connections between your notes
- 🔗 **Wiki Links** - Link pages with `[[page-name]]` syntax
- 📁 **Hierarchical Organization** - Pages, folders, and databases
- 🎨 **Customizable Themes** - Light/dark mode with custom colors
- 💾 **Local-First** - All data stored locally on your machine
- 🔄 **Version Management** - Built-in TUI for updates and rollbacks
- 🔒 **Privacy Focused** - No cloud required, your data stays with you

---

## 🚀 Quick Start

### Using npx (Recommended)

```bash
# Start the app immediately (no installation needed)
npx knowledge-hub-second-brain
```

### Global Installation

```bash
# Install globally
npm install -g knowledge-hub-second-brain

# Start the app
knowledge-hub
```

### Version Manager (TUI)

```bash
# Open the interactive version manager
knowledge-hub manager

# Or with npx
npx knowledge-hub-second-brain manager
```

---

## 📋 Commands

| Command | Description |
|---------|-------------|
| `knowledge-hub` | Start the application |
| `knowledge-hub manager` | Open TUI version manager |
| `knowledge-hub update` | Update to latest version |
| `knowledge-hub rollback` | Rollback to previous version |
| `knowledge-hub status` | Show system status |
| `knowledge-hub --version` | Show current version |
| `knowledge-hub --help` | Show help message |

---

## 🎮 Version Manager (TUI)

The built-in terminal interface for managing versions:

```
╔═══════════════════════════════════════════════════════════╗
║          KNOWLEDGE HUB - VERSION MANAGER                    ║
╚═══════════════════════════════════════════════════════════╝

  Current Version: 1.0.0
  Latest Version:  1.3.0
  Data Location:   ~/.knowledge-hub/

  What would you like to do?
  ┌─────────────────────────────────────────────────────────┐
  │  →  🔄 Check for Updates                                │
  │     📥 Update to Latest (1.3.0)                         │
  │     📜 View Version History                             │
  │     ⏪ Rollback to Previous Version                     │
  │     🗑️  Manage Cached Versions                          │
  │     📊 System Status                                    │
  │     🚪 Exit                                             │
  └─────────────────────────────────────────────────────────┘
```

### Safe Updates

When you update, your data is **never touched**:

```
~/.knowledge-hub/
├── versions/
│   ├── 1.0.0/           # Cached version
│   ├── 1.1.0/
│   ├── 1.2.0/           # Current
│   └── current -> 1.2.0 # Symlink
│
├── data/                # YOUR DATA (preserved during updates)
│   ├── database.sqlite
│   ├── settings.json
│   └── uploads/
│
└── backups/             # Auto-backups before version changes
```

### Rollback Anytime

If a new version causes issues:

```bash
# Quick rollback
knowledge-hub rollback

# Or via TUI
knowledge-hub manager
# Select "Rollback to Previous Version"
```

---

## 📂 Data Storage

All your data is stored locally:

| Platform | Location |
|----------|----------|
| macOS/Linux | `~/.knowledge-hub/` |
| Windows | `%USERPROFILE%\.knowledge-hub\` |

### Directory Structure

```
~/.knowledge-hub/
├── data/
│   ├── database.sqlite    # Main database
│   └── uploads/           # Uploaded files
├── versions/              # Cached app versions
├── backups/               # Database backups
├── config.json            # User settings
└── version-history.json   # Update log
```

---

## ⌨️ Keyboard Shortcuts

### Block Editor
| Shortcut | Action |
|----------|--------|
| `/` | Open slash command menu |
| `[[` | Insert wiki link |
| `Ctrl/Cmd + B` | Bold |
| `Ctrl/Cmd + I` | Italic |
| `Ctrl/Cmd + K` | Insert link |
| `Enter` | New block |
| `Backspace` (empty block) | Delete block |

### Knowledge Graph
| Shortcut | Action |
|----------|--------|
| Click | Select node |
| Double-click | Open page |
| `Ctrl/Cmd + Click` | Multi-select |
| Scroll | Zoom |
| Drag | Pan |
| `Esc` | Deselect |

---

## 🔧 Configuration

### Environment Variables

```bash
# Custom port
export KNOWLEDGE_HUB_PORT=3001

# Custom data directory
export KNOWLEDGE_HUB_DATA=/custom/path
```

### Config File

Located at `~/.knowledge-hub/config.json`:

```json
{
  "version": "1.0.0",
  "port": 3000,
  "theme": "system",
  "autoUpdate": false,
  "language": "en"
}
```

---

## 🔄 Updating

### Via npm

```bash
# Update to latest
npm update -g knowledge-hub-second-brain

# Install specific version
npm install -g knowledge-hub-second-brain@1.2.0
```

### Via TUI

```bash
knowledge-hub manager
# Select "Update to Latest"
```

### Via Command Line

```bash
knowledge-hub-update update           # Latest
knowledge-hub-update update 1.2.0     # Specific version
```

---

## 🛠️ Development

### Prerequisites

- Node.js 18+
- npm or bun

### Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/knowledge-hub-second-brain.git
cd knowledge-hub-second-brain

# Install dependencies
npm install

# Start development server
npm run dev

# Start version manager
npm run manager
```

### Build

```bash
npm run build
```

### Publish

```bash
npm login
npm publish --access public
```

---

## 📝 License

MIT License - see [LICENSE](LICENSE) for details.

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

---

## 📮 Support

- 🐛 [Report Bugs](https://github.com/yourusername/knowledge-hub-second-brain/issues)
- 💡 [Request Features](https://github.com/yourusername/knowledge-hub-second-brain/issues)
- 📖 [Documentation](https://github.com/yourusername/knowledge-hub-second-brain#readme)

---

<div align="center">

**Made with ❤️ for knowledge enthusiasts**

</div>

#!/usr/bin/env node

/**
 * Notion Clone - Main Entry Point
 * 
 * Starts the Next.js application or launches the version manager
 */

const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

// ─────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────

const APP_DIR = __dirname;
const DATA_DIR = path.join(os.homedir(), '.notion-clone');
const DB_PATH = path.join(DATA_DIR, 'data', 'database.sqlite');
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');

// ─────────────────────────────────────────────────────────────
// Utilities
// ─────────────────────────────────────────────────────────────

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  
  const dataDir = path.join(DATA_DIR, 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  
  const uploadsDir = path.join(DATA_DIR, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  // Create default config
  if (!fs.existsSync(CONFIG_PATH)) {
    const pkg = require('../package.json');
    fs.writeFileSync(CONFIG_PATH, JSON.stringify({
      version: pkg.version,
      port: 3000,
      theme: 'system',
      createdAt: new Date().toISOString()
    }, null, 2));
  }
}

function getVersion() {
  try {
    const pkg = require('../package.json');
    return pkg.version;
  } catch {
    return 'unknown';
  }
}

function showHelp() {
  const version = getVersion();
  console.log(`
\x1b[36mNotion Clone\x1b[0m - A knowledge management application

\x1b[1mUsage:\x1b[0m
  npx @z-ai/notion-clone              Start the application
  npx @z-ai/notion-clone manager      Open version manager (TUI)
  npx @z-ai/notion-clone --version    Show version
  npx @z-ai/notion-clone --help       Show this help

\x1b[1mCommands:\x1b[0m
  manager, -m      Open TUI version manager
  --version, -v    Show version
  --help, -h       Show help

\x1b[1mData Location:\x1b[0m
  ${DATA_DIR}

\x1b[1mExamples:\x1b[0m
  # Start the app
  npx @z-ai/notion-clone

  # Open version manager
  npx @z-ai/notion-clone manager

  # Update to latest version
  npm update -g @z-ai/notion-clone
`);
}

function showVersion() {
  console.log(getVersion());
}

function startApp() {
  ensureDataDir();
  
  console.log();
  console.log('\x1b[36m╔════════════════════════════════════════════╗\x1b[0m');
  console.log('\x1b[36m║\x1b[0m\x1b[1m       Notion Clone - Knowledge Graph       \x1b[0m\x1b[36m║\x1b[0m');
  console.log('\x1b[36m╚════════════════════════════════════════════╝\x1b[0m');
  console.log();
  console.log(`  \x1b[90mVersion:\x1b[0m  \x1b[32m${getVersion()}\x1b[0m`);
  console.log(`  \x1b[90mData:\x1b[0m     \x1b[34m${DATA_DIR}\x1b[0m`);
  console.log(`  \x1b[90mURL:\x1b[0m      \x1b[33mhttp://localhost:3000\x1b[0m`);
  console.log();
  console.log('  \x1b[90mPress Ctrl+C to stop\x1b[0m');
  console.log();

  // Set environment
  process.env.DATABASE_URL = `file:${DB_PATH}`;
  process.env.PORT = '3000';
  
  // Find next binary
  const nextPath = path.join(APP_DIR, '..', 'node_modules', 'next', 'dist', 'bin', 'next');
  
  // Start server
  const server = spawn('node', [nextPath, 'start'], {
    cwd: path.join(APP_DIR, '..'),
    env: {
      ...process.env,
      DATABASE_URL: `file:${DB_PATH}`
    },
    stdio: 'inherit'
  });

  server.on('error', (err) => {
    console.error('\x1b[31mFailed to start server:\x1b[0m', err.message);
    process.exit(1);
  });

  server.on('close', (code) => {
    if (code !== 0) {
      console.log(`\x1b[31mServer exited with code ${code}\x1b[0m`);
    }
    process.exit(code || 0);
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log('\x1b[33mShutting down...\x1b[0m');
    server.kill('SIGTERM');
  });
}

async function startManager() {
  ensureDataDir();
  
  console.log('\x1b[36m\n  Starting Version Manager...\x1b[0m\n');
  
  try {
    // Try to use inquirer for interactive TUI
    const inquirer = require('inquirer');
    
    let running = true;
    
    while (running) {
      console.clear();
      
      // Header
      console.log('\x1b[36m╔═══════════════════════════════════════════════════════════╗\x1b[0m');
      console.log('\x1b[36m║\x1b[0m\x1b[1m          NOTION CLONE - VERSION MANAGER                    \x1b[0m\x1b[36m║\x1b[0m');
      console.log('\x1b[36m╚═══════════════════════════════════════════════════════════╝\x1b[0m');
      console.log();
      console.log(`  \x1b[90mCurrent Version:\x1b[0m \x1b[32m${getVersion()}\x1b[0m`);
      console.log(`  \x1b[90mData Location:\x1b[0m  \x1b[34m${DATA_DIR}\x1b[0m`);
      console.log();
      
      const { action } = await inquirer.prompt([
        {
          type: 'list',
          name: 'action',
          message: 'What would you like to do?',
          choices: [
            { name: '🔄  Check for Updates', value: 'check' },
            { name: '📜  View Version History', value: 'history' },
            { name: '📊  System Status', value: 'status' },
            { name: '⚙️  Settings', value: 'settings' },
            { name: '🚪  Exit', value: 'exit' }
          ]
        }
      ]);
      
      switch (action) {
        case 'check':
          console.log('\n\x1b[33m  Checking for updates...\x1b[0m');
          console.log('\x1b[90m  This feature requires npm registry access.\x1b[0m');
          console.log('\n  Run: \x1b[36mnpm update -g @z-ai/notion-clone\x1b[0m');
          await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
          break;
          
        case 'history':
          console.log('\n\x1b[90m  Version history coming soon!\x1b[0m');
          await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
          break;
          
        case 'status':
          console.log('\n\x1b[34m  System Status\x1b[0m');
          console.log('\x1b[90m  ────────────────────────\x1b[0m');
          console.log(`  Application Version: \x1b[32m${getVersion()}\x1b[0m`);
          console.log(`  Data Directory:      \x1b[34m${DATA_DIR}\x1b[0m`);
          console.log(`  Database:            \x1b[34m${DB_PATH}\x1b[0m`);
          console.log(`  Node.js:             \x1b[32m${process.version}\x1b[0m`);
          console.log(`  Platform:            \x1b[32m${os.platform()} ${os.arch()}\x1b[0m`);
          await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
          break;
          
        case 'settings':
          console.log('\n\x1b[90m  Settings coming soon!\x1b[0m');
          await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
          break;
          
        case 'exit':
          running = false;
          console.log('\x1b[90m\n  Goodbye!\x1b[0m\n');
          break;
      }
    }
  } catch (err) {
    console.log('\x1b[31m  Error:\x1b[0m', err.message);
    console.log('\x1b[90m  Make sure inquirer is installed: npm install inquirer\x1b[0m');
    process.exit(1);
  }
}

// ─────────────────────────────────────────────────────────────
// Main
// ─────────────────────────────────────────────────────────────

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  showHelp();
} else if (args.includes('--version') || args.includes('-v')) {
  showVersion();
} else if (args.includes('manager') || args.includes('-m') || args.includes('--manager')) {
  startManager();
} else {
  startApp();
}

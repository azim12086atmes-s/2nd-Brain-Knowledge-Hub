#!/usr/bin/env node

/**
 * Knowledge Hub - Second Brain
 * 
 * A powerful knowledge management application with knowledge graph visualization
 * 
 * Usage:
 *   npx knowledge-hub-second-brain        Start the application
 *   knowledge-hub                         Start the application (if installed globally)
 *   knowledge-hub manager                 Open version manager (TUI)
 *   knowledge-hub --version               Show version
 *   knowledge-hub --help                  Show help
 */

const { spawn, execSync, fork } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const https = require('https');

// ═══════════════════════════════════════════════════════════════
// Configuration
// ═══════════════════════════════════════════════════════════════

const APP_NAME = 'Knowledge Hub - Second Brain';
const PACKAGE_NAME = 'knowledge-hub-second-brain';
const DATA_DIR = path.join(os.homedir(), '.knowledge-hub');
const VERSIONS_DIR = path.join(DATA_DIR, 'versions');
const CURRENT_LINK = path.join(DATA_DIR, 'current');
const DB_PATH = path.join(DATA_DIR, 'data', 'database.sqlite');
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');
const HISTORY_PATH = path.join(DATA_DIR, 'version-history.json');

// ═══════════════════════════════════════════════════════════════
// Utility Functions
// ═══════════════════════════════════════════════════════════════

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  red: '\x1b[31m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getVersion() {
  try {
    const pkgPath = path.join(__dirname, '..', 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    return pkg.version;
  } catch {
    return '1.0.0';
  }
}

function getInstalledVersions() {
  ensureDir(VERSIONS_DIR);
  return fs.readdirSync(VERSIONS_DIR)
    .filter(v => /^\d+\.\d+\.\d+$/.test(v))
    .sort((a, b) => {
      const [aM, aMm, aP] = a.split('.').map(Number);
      const [bM, bMm, bP] = b.split('.').map(Number);
      if (bM !== aM) return bM - aM;
      if (bMm !== aMm) return bMm - aMm;
      return bP - aP;
    });
}

function getCurrentVersion() {
  try {
    const realPath = fs.realpathSync(CURRENT_LINK);
    return path.basename(realPath);
  } catch {
    return null;
  }
}

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function getLatestVersion() {
  try {
    const data = await fetchJSON(`https://registry.npmjs.org/${PACKAGE_NAME}/latest`);
    return data.version;
  } catch {
    return getVersion();
  }
}

function addToHistory(action, fromVersion, toVersion, success = true) {
  ensureDir(DATA_DIR);
  
  let history = [];
  try {
    history = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'));
  } catch {}
  
  history.unshift({
    action,
    from: fromVersion,
    to: toVersion,
    success,
    timestamp: new Date().toISOString(),
  });
  
  fs.writeFileSync(HISTORY_PATH, JSON.stringify(history.slice(0, 100), null, 2));
}

// ═══════════════════════════════════════════════════════════════
// Setup Functions
// ═══════════════════════════════════════════════════════════════

function ensureDataDir() {
  // Main directories
  ensureDir(DATA_DIR);
  ensureDir(path.join(DATA_DIR, 'data'));
  ensureDir(path.join(DATA_DIR, 'uploads'));
  ensureDir(path.join(DATA_DIR, 'backups'));
  ensureDir(VERSIONS_DIR);
  
  // Create default config
  if (!fs.existsSync(CONFIG_PATH)) {
    const config = {
      version: getVersion(),
      port: 3000,
      theme: 'system',
      autoUpdate: false,
      createdAt: new Date().toISOString(),
    };
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  }
  
  // Create empty history
  if (!fs.existsSync(HISTORY_PATH)) {
    fs.writeFileSync(HISTORY_PATH, '[]');
  }
}

// ═══════════════════════════════════════════════════════════════
// Display Functions
// ═══════════════════════════════════════════════════════════════

function showBanner() {
  console.log();
  console.log(`${colors.cyan}╔═══════════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.cyan}║${colors.reset}${colors.bright}${colors.magenta}       Knowledge Hub - Your Digital Second Brain          ${colors.reset}${colors.cyan}║${colors.reset}`);
  console.log(`${colors.cyan}╚═══════════════════════════════════════════════════════════╝${colors.reset}`);
  console.log();
}

function showHelp() {
  showBanner();
  console.log(`${colors.bright}USAGE${colors.reset}
  npx knowledge-hub-second-brain              Start the application
  knowledge-hub                                Start the application (if installed globally)
  knowledge-hub manager                        Open version manager (TUI)
  knowledge-hub update                         Update to latest version
  knowledge-hub rollback                       Rollback to previous version
  knowledge-hub --version                      Show version
  knowledge-hub --help                         Show this help

${colors.bright}COMMANDS${colors.reset}
  start                Start the application (default)
  manager, -m          Open TUI version manager
  update               Update to latest version
  rollback             Rollback to previous version
  status               Show system status
  versions             List cached versions
  clean                Remove old cached versions

${colors.bright}DATA LOCATION${colors.reset}
  ${DATA_DIR}

${colors.bright}ENVIRONMENT VARIABLES${colors.reset}
  KNOWLEDGE_HUB_PORT    Custom port (default: 3000)
  KNOWLEDGE_HUB_DATA    Custom data directory

${colors.bright}EXAMPLES${colors.reset}
  # Start the app
  npx knowledge-hub-second-brain

  # Open version manager
  knowledge-hub manager

  # Update to latest
  knowledge-hub update

  # Rollback if something breaks
  knowledge-hub rollback
`);
}

function showVersion() {
  console.log(`knowledge-hub-second-brain v${getVersion()}`);
}

// ═══════════════════════════════════════════════════════════════
// Core Functions
// ═══════════════════════════════════════════════════════════════

function startApp() {
  ensureDataDir();
  
  const version = getVersion();
  const port = process.env.KNOWLEDGE_HUB_PORT || 3000;
  
  showBanner();
  console.log(`  ${colors.dim}Version:${colors.reset}     ${colors.green}${version}${colors.reset}`);
  console.log(`  ${colors.dim}Data:${colors.reset}       ${colors.blue}${DATA_DIR}${colors.reset}`);
  console.log(`  ${colors.dim}Database:${colors.reset}   ${colors.blue}${DB_PATH}${colors.reset}`);
  console.log(`  ${colors.dim}URL:${colors.reset}        ${colors.yellow}http://localhost:${port}${colors.reset}`);
  console.log();
  console.log(`  ${colors.dim}Press Ctrl+C to stop${colors.reset}`);
  console.log();

  // Set environment
  process.env.DATABASE_URL = `file:${DB_PATH}`;
  process.env.PORT = port;
  
  // Find the app directory
  const possibleAppDirs = [
    path.join(__dirname, '..'),                    // When running from package
    path.join(__dirname, '..', 'app'),             // If app is in subdirectory
    process.cwd(),                                  // Current directory
  ];
  
  let appDir = null;
  for (const dir of possibleAppDirs) {
    if (fs.existsSync(path.join(dir, 'package.json'))) {
      appDir = dir;
      break;
    }
  }
  
  if (!appDir) {
    log('Error: Could not find application directory', 'red');
    process.exit(1);
  }
  
  // Find Next.js binary
  const nextBinPath = path.join(appDir, 'node_modules', 'next', 'dist', 'bin', 'next');
  
  if (!fs.existsSync(nextBinPath)) {
    log('Error: Next.js not found. Please run "npm install" first.', 'red');
    process.exit(1);
  }
  
  // Start Next.js server
  const server = spawn('node', [nextBinPath, 'start'], {
    cwd: appDir,
    env: {
      ...process.env,
      DATABASE_URL: `file:${DB_PATH}`,
    },
    stdio: 'inherit',
  });

  server.on('error', (err) => {
    log(`Failed to start server: ${err.message}`, 'red');
    process.exit(1);
  });

  server.on('close', (code) => {
    if (code !== 0 && code !== null) {
      log(`Server exited with code ${code}`, 'red');
    }
    process.exit(code || 0);
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    log('\nShutting down...', 'yellow');
    server.kill('SIGTERM');
  });
  
  process.on('SIGTERM', () => {
    server.kill('SIGTERM');
  });
}

async function startManager() {
  ensureDataDir();
  
  const inquirer = require('inquirer');
  
  let running = true;
  
  while (running) {
    console.clear();
    showBanner();
    
    const currentVersion = getCurrentVersion() || getVersion();
    const installedVersions = getInstalledVersions();
    
    console.log(`  ${colors.dim}Current Version:${colors.reset} ${colors.green}${currentVersion}${colors.reset}`);
    console.log(`  ${colors.dim}Installed Versions:${colors.reset} ${colors.blue}${installedVersions.length}${colors.reset}`);
    console.log(`  ${colors.dim}Data Location:${colors.reset} ${colors.blue}${DATA_DIR}${colors.reset}`);
    console.log();
    
    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: 'What would you like to do?',
        choices: [
          { name: '🔄  Check for Updates', value: 'check' },
          { name: '📥  Update to Latest Version', value: 'update' },
          { name: '⏪  Rollback to Previous Version', value: 'rollback' },
          new inquirer.Separator(),
          { name: '📜  View Version History', value: 'history' },
          { name: '📊  System Status', value: 'status' },
          { name: '🗑️   Clean Old Versions', value: 'clean' },
          new inquirer.Separator(),
          { name: '🚪  Exit', value: 'exit' },
        ],
        pageSize: 12,
      },
    ]);
    
    switch (action) {
      case 'check': {
        const spinner = require('ora')('Checking for updates...').start();
        try {
          const latest = await getLatestVersion();
          const current = currentVersion;
          spinner.stop();
          
          if (current === latest) {
            log('\n  ✓ You are already on the latest version!', 'green');
          } else {
            log(`\n  ⚠ Update available: ${current} → ${latest}`, 'yellow');
            log(`    Run "knowledge-hub update" to update`, 'dim');
          }
        } catch (err) {
          spinner.fail('Failed to check for updates');
          log(`  Error: ${err.message}`, 'red');
        }
        await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
        break;
      }
      
      case 'update': {
        const { confirm } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'confirm',
            message: 'Update to the latest version?',
            default: true,
          },
        ]);
        
        if (confirm) {
          log('\n  Updating...', 'cyan');
          log('  Run: npm update -g knowledge-hub-second-brain', 'dim');
          log('  Or:  npx knowledge-hub-second-brain@latest', 'dim');
        }
        break;
      }
      
      case 'rollback': {
        const versions = getInstalledVersions();
        const current = getCurrentVersion();
        
        if (versions.length <= 1) {
          log('\n  No previous versions available for rollback', 'yellow');
          await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
          break;
        }
        
        const { version } = await inquirer.prompt([
          {
            type: 'list',
            name: 'version',
            message: 'Select version to rollback to:',
            choices: versions.map(v => ({
              name: `${v} ${v === current ? '(current)' : ''}`,
              value: v,
              disabled: v === current,
            })),
          },
        ]);
        
        const { confirm } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'confirm',
            message: `Rollback to version ${version}? Your data will be preserved.`,
            default: true,
          },
        ]);
        
        if (confirm) {
          const versionDir = path.join(VERSIONS_DIR, version);
          
          if (fs.existsSync(versionDir)) {
            if (fs.existsSync(CURRENT_LINK)) {
              fs.unlinkSync(CURRENT_LINK);
            }
            fs.symlinkSync(versionDir, CURRENT_LINK, 'junction');
            addToHistory('rollback', current, version);
            log(`\n  ✓ Rolled back to version ${version}`, 'green');
          } else {
            log(`\n  ✗ Version ${version} not found locally`, 'red');
          }
        }
        break;
      }
      
      case 'history': {
        console.log();
        log('  Version History', 'cyan');
        log('  ────────────────────────', 'dim');
        
        try {
          const history = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf8'));
          if (history.length === 0) {
            log('  No history yet.', 'dim');
          } else {
            history.slice(0, 10).forEach(entry => {
              const date = new Date(entry.timestamp).toLocaleString();
              log(`  ${colors.dim(date)}${colors.reset} - ${entry.action}: ${entry.from || '?'} → ${entry.to}`, 'reset');
            });
          }
        } catch {
          log('  No history yet.', 'dim');
        }
        
        await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
        break;
      }
      
      case 'status': {
        console.log();
        log('  System Status', 'cyan');
        log('  ────────────────────────', 'dim');
        log(`  Application:      ${colors.green}knowledge-hub-second-brain${colors.reset}`);
        log(`  Version:          ${colors.green}${currentVersion}${colors.reset}`);
        log(`  Node.js:          ${colors.green}${process.version}${colors.reset}`);
        log(`  Platform:         ${colors.green}${os.platform()} ${os.arch()}${colors.reset}`);
        console.log();
        log(`  Data Directory:   ${colors.blue}${DATA_DIR}${colors.reset}`);
        log(`  Database:         ${colors.blue}${DB_PATH}${colors.reset}`);
        log(`  Config:           ${colors.blue}${CONFIG_PATH}${colors.reset}`);
        console.log();
        log(`  Cached Versions:  ${colors.blue}${getInstalledVersions().length}${colors.reset}`);
        
        await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
        break;
      }
      
      case 'clean': {
        const versions = getInstalledVersions();
        const current = getCurrentVersion();
        const toRemove = versions.filter(v => v !== current).slice(2);
        
        if (toRemove.length === 0) {
          log('\n  No old versions to clean.', 'green');
        } else {
          const { confirm } = await inquirer.prompt([
            {
              type: 'confirm',
              name: 'confirm',
              message: `Remove ${toRemove.length} old version(s)?`,
              default: true,
            },
          ]);
          
          if (confirm) {
            for (const v of toRemove) {
              const dir = path.join(VERSIONS_DIR, v);
              fs.rmSync(dir, { recursive: true });
              log(`  Removed version ${v}`, 'dim');
            }
            log(`\n  ✓ Cleaned ${toRemove.length} old version(s)`, 'green');
          }
        }
        
        await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
        break;
      }
      
      case 'exit':
        running = false;
        console.log();
        log('  Goodbye! 👋', 'cyan');
        console.log();
        break;
    }
  }
}

async function updateApp() {
  ensureDataDir();
  
  const spinner = require('ora')('Updating...').start();
  
  try {
    const latest = await getLatestVersion();
    const current = getVersion();
    
    if (current === latest) {
      spinner.succeed('Already on the latest version!');
      return;
    }
    
    spinner.text = `Updating from ${current} to ${latest}...`;
    
    // In a real implementation, download and install the new version
    // For now, instruct the user
    spinner.stop();
    
    log(`\n  Update available: ${current} → ${latest}`, 'yellow');
    log('\n  To update, run:', 'cyan');
    log('    npm update -g knowledge-hub-second-brain', 'dim');
    log('    or', 'dim');
    log('    npx knowledge-hub-second-brain@latest', 'dim');
    
    addToHistory('update-check', current, latest);
    
  } catch (err) {
    spinner.fail('Failed to update');
    log(`  Error: ${err.message}`, 'red');
  }
}

async function rollbackApp() {
  ensureDataDir();
  
  const versions = getInstalledVersions();
  const current = getCurrentVersion();
  
  if (versions.length <= 1) {
    log('No previous versions available for rollback', 'yellow');
    return;
  }
  
  const previousVersion = versions.find(v => v !== current);
  
  if (!previousVersion) {
    log('No previous version found', 'yellow');
    return;
  }
  
  log(`Rolling back from ${current} to ${previousVersion}...`, 'cyan');
  
  const versionDir = path.join(VERSIONS_DIR, previousVersion);
  
  if (fs.existsSync(versionDir)) {
    // Backup database
    const dbPath = path.join(DATA_DIR, 'data', 'database.sqlite');
    if (fs.existsSync(dbPath)) {
      const backupPath = path.join(DATA_DIR, 'backups', `database-${current}-${Date.now()}.sqlite`);
      ensureDir(path.dirname(backupPath));
      fs.copyFileSync(dbPath, backupPath);
      log(`Database backed up to: ${backupPath}`, 'dim');
    }
    
    if (fs.existsSync(CURRENT_LINK)) {
      fs.unlinkSync(CURRENT_LINK);
    }
    fs.symlinkSync(versionDir, CURRENT_LINK, 'junction');
    
    addToHistory('rollback', current, previousVersion);
    log(`Successfully rolled back to version ${previousVersion}!`, 'green');
  } else {
    log(`Version ${previousVersion} not found locally`, 'red');
  }
}

function showStatus() {
  ensureDataDir();
  
  const currentVersion = getCurrentVersion() || getVersion();
  const installedVersions = getInstalledVersions();
  
  showBanner();
  
  log('  Application Status', 'cyan');
  log('  ────────────────────────', 'dim');
  log(`  Name:             ${colors.green}Knowledge Hub - Second Brain${colors.reset}`);
  log(`  Version:          ${colors.green}${currentVersion}${colors.reset}`);
  log(`  Node.js:          ${colors.green}${process.version}${colors.reset}`);
  log(`  Platform:         ${colors.green}${os.platform()} ${os.arch()}${colors.reset}`);
  console.log();
  log('  Data', 'cyan');
  log('  ────────────────────────', 'dim');
  log(`  Directory:        ${colors.blue}${DATA_DIR}${colors.reset}`);
  log(`  Database:         ${colors.blue}${DB_PATH}${colors.reset}`);
  log(`  Config:           ${colors.blue}${CONFIG_PATH}${colors.reset}`);
  console.log();
  log('  Versions', 'cyan');
  log('  ────────────────────────', 'dim');
  log(`  Cached:           ${colors.blue}${installedVersions.length}${colors.reset}`);
  
  if (installedVersions.length > 0) {
    installedVersions.forEach(v => {
      const marker = v === currentVersion ? `${colors.green} (current)${colors.reset}` : '';
      log(`    • ${v}${marker}`, 'dim');
    });
  }
  
  console.log();
}

function listVersions() {
  ensureDataDir();
  
  const versions = getInstalledVersions();
  const current = getCurrentVersion();
  
  log('\n  Cached Versions:', 'cyan');
  
  if (versions.length === 0) {
    log('  No versions cached locally', 'dim');
  } else {
    versions.forEach(v => {
      if (v === current) {
        log(`    ${colors.green}→ ${v} (current)${colors.reset}`, 'green');
      } else {
        log(`      ${v}`, 'dim');
      }
    });
  }
  
  console.log();
}

// ═══════════════════════════════════════════════════════════════
// Main Entry Point
// ═══════════════════════════════════════════════════════════════

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  
  switch (command) {
    case '--help':
    case '-h':
    case 'help':
      showHelp();
      break;
      
    case '--version':
    case '-v':
    case 'version':
      showVersion();
      break;
      
    case 'manager':
    case '-m':
      await startManager();
      break;
      
    case 'update':
    case 'upgrade':
      await updateApp();
      break;
      
    case 'rollback':
    case 'previous':
      await rollbackApp();
      break;
      
    case 'status':
      showStatus();
      break;
      
    case 'versions':
    case 'list':
      listVersions();
      break;
      
    case 'clean':
      ensureDataDir();
      // Quick clean - keep 3 versions
      const versions = getInstalledVersions();
      const current = getCurrentVersion();
      const toRemove = versions.filter(v => v !== current).slice(2);
      
      if (toRemove.length === 0) {
        log('No old versions to clean', 'green');
      } else {
        toRemove.forEach(v => {
          fs.rmSync(path.join(VERSIONS_DIR, v), { recursive: true });
          log(`Removed version ${v}`, 'dim');
        });
        log(`Cleaned ${toRemove.length} old version(s)`, 'green');
      }
      break;
      
    case 'start':
    case undefined:
      startApp();
      break;
      
    default:
      log(`Unknown command: ${command}`, 'red');
      log('Run "knowledge-hub --help" for usage information', 'dim');
      process.exit(1);
  }
}

// Run
main().catch(err => {
  log(`Error: ${err.message}`, 'red');
  process.exit(1);
});

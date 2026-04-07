#!/usr/bin/env node

/**
 * Knowledge Hub - Update Manager
 * 
 * Manages version updates, rollbacks, and caching
 * 
 * Usage:
 *   knowledge-hub-update update [version]    Update to latest or specific version
 *   knowledge-hub-update rollback            Rollback to previous version
 *   knowledge-hub-update list                List cached versions
 *   knowledge-hub-update status              Show current status
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync, spawn } = require('child_process');
const zlib = require('zlib');
const tar = require('tar');

// ═══════════════════════════════════════════════════════════════
// Configuration
// ═══════════════════════════════════════════════════════════════

const PACKAGE_NAME = 'knowledge-hub-second-brain';
const DATA_DIR = path.join(os.homedir(), '.knowledge-hub');
const VERSIONS_DIR = path.join(DATA_DIR, 'versions');
const CURRENT_LINK = path.join(DATA_DIR, 'current');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');
const HISTORY_PATH = path.join(DATA_DIR, 'version-history.json');
const NPM_REGISTRY = 'https://registry.npmjs.org';

// ═══════════════════════════════════════════════════════════════
// Colors
// ═══════════════════════════════════════════════════════════════

const colors = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
};

function log(msg, color = 'reset') {
  console.log(`${colors[color] || ''}${msg}${colors.reset}`);
}

// ═══════════════════════════════════════════════════════════════
// Utility Functions
// ═══════════════════════════════════════════════════════════════

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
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

async function fetchJSON(url) {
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
  const data = await fetchJSON(`${NPM_REGISTRY}/${PACKAGE_NAME}/latest`);
  return data.version;
}

async function getAllVersions() {
  const data = await fetchJSON(`${NPM_REGISTRY}/${PACKAGE_NAME}`);
  return Object.keys(data.versions || {}).sort().reverse();
}

// ═══════════════════════════════════════════════════════════════
// Core Functions
// ═══════════════════════════════════════════════════════════════

async function downloadVersion(version) {
  const versionDir = path.join(VERSIONS_DIR, version);
  
  if (fs.existsSync(versionDir)) {
    log(`Version ${version} already cached`, 'dim');
    return versionDir;
  }
  
  ensureDir(versionDir);
  
  log(`Downloading version ${version}...`, 'cyan');
  
  // Get tarball URL
  const versionData = await fetchJSON(`${NPM_REGISTRY}/${PACKAGE_NAME}/${version}`);
  const tarballUrl = versionData.dist.tarball;
  
  // Download tarball
  const tarballPath = path.join(versionDir, 'package.tgz');
  
  await new Promise((resolve, reject) => {
    const file = fs.createWriteStream(tarballPath);
    https.get(tarballUrl, (res) => {
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', reject);
  });
  
  // Extract
  log('Extracting...', 'dim');
  
  await tar.x({
    file: tarballPath,
    cwd: versionDir,
    strip: 1,
  });
  
  fs.unlinkSync(tarballPath);
  
  log(`Version ${version} downloaded successfully!`, 'green');
  return versionDir;
}

async function switchVersion(version) {
  const currentVersion = getCurrentVersion();
  const versionDir = path.join(VERSIONS_DIR, version);
  
  if (!fs.existsSync(versionDir)) {
    log(`Version ${version} not found locally`, 'red');
    return false;
  }
  
  log(`Switching to version ${version}...`, 'cyan');
  
  // Backup database before switching
  const dbPath = path.join(DATA_DIR, 'data', 'database.sqlite');
  if (fs.existsSync(dbPath)) {
    const backupPath = path.join(BACKUP_DIR, `database-${currentVersion || 'unknown'}-${Date.now()}.sqlite`);
    ensureDir(BACKUP_DIR);
    fs.copyFileSync(dbPath, backupPath);
    log(`Database backed up`, 'dim');
  }
  
  // Update symlink
  if (fs.existsSync(CURRENT_LINK)) {
    fs.unlinkSync(CURRENT_LINK);
  }
  fs.symlinkSync(versionDir, CURRENT_LINK, 'junction');
  
  // Update config
  const config = fs.existsSync(CONFIG_PATH)
    ? JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'))
    : {};
  config.version = version;
  config.lastSwitched = new Date().toISOString();
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  
  addToHistory('switch', currentVersion, version);
  log(`Successfully switched to version ${version}!`, 'green');
  
  return true;
}

async function updateToVersion(targetVersion) {
  const currentVersion = getCurrentVersion();
  const latestVersion = targetVersion || await getLatestVersion();
  
  if (currentVersion === latestVersion) {
    log('Already on the latest version!', 'green');
    return;
  }
  
  log(`Updating from ${currentVersion} to ${latestVersion}...`, 'cyan');
  
  await downloadVersion(latestVersion);
  await switchVersion(latestVersion);
}

async function rollback() {
  const currentVersion = getCurrentVersion();
  const versions = getInstalledVersions();
  
  if (versions.length <= 1) {
    log('No previous versions available for rollback', 'red');
    return;
  }
  
  // Find previous version
  const currentIndex = versions.indexOf(currentVersion);
  const previousVersion = versions[currentIndex + 1];
  
  if (!previousVersion) {
    log('No previous version found', 'red');
    return;
  }
  
  log(`Rolling back from ${currentVersion} to ${previousVersion}...`, 'yellow');
  await switchVersion(previousVersion);
}

function cleanOldVersions(keepCount = 3) {
  const versions = getInstalledVersions();
  const currentVersion = getCurrentVersion();
  
  if (versions.length <= keepCount) {
    log(`Only ${versions.length} versions installed, nothing to clean`, 'dim');
    return;
  }
  
  const toRemove = versions.filter(v => v !== currentVersion).slice(keepCount - 1);
  
  log(`Removing ${toRemove.length} old version(s)...`, 'cyan');
  
  for (const v of toRemove) {
    const dir = path.join(VERSIONS_DIR, v);
    fs.rmSync(dir, { recursive: true });
    log(`  Removed version ${v}`, 'dim');
  }
  
  log(`Cleanup complete. Kept ${keepCount} versions.`, 'green');
}

function showStatus() {
  const currentVersion = getCurrentVersion();
  const versions = getInstalledVersions();
  
  log('\n  Knowledge Hub - Update Status', 'cyan');
  log('  ──────────────────────────────', 'dim');
  log(`  Current Version:   ${currentVersion || 'Not installed'}`, 'green');
  log(`  Data Directory:    ${DATA_DIR}`, 'blue');
  log(`  Cached Versions:   ${versions.length}`, 'blue');
  
  if (versions.length > 0) {
    console.log();
    versions.forEach(v => {
      const marker = v === currentVersion ? '← current' : '';
      log(`    ${v} ${marker}`, marker ? 'green' : 'dim');
    });
  }
  
  console.log();
}

function listVersions() {
  const versions = getInstalledVersions();
  const current = getCurrentVersion();
  
  log('\n  Cached Versions:', 'cyan');
  
  if (versions.length === 0) {
    log('  No versions cached locally', 'dim');
  } else {
    versions.forEach(v => {
      if (v === current) {
        log(`    → ${v} (current)`, 'green');
      } else {
        log(`      ${v}`, 'dim');
      }
    });
  }
  
  console.log();
}

// ═══════════════════════════════════════════════════════════════
// CLI
// ═══════════════════════════════════════════════════════════════

function showHelp() {
  console.log(`
${colors.cyan}Knowledge Hub - Update Manager${colors.reset}

${colors.dim}Usage:${colors.reset}
  knowledge-hub-update <command> [options]

${colors.dim}Commands:${colors.reset}
  update [version]    Update to latest or specific version
  rollback            Rollback to previous version
  download <version>  Download and cache a version
  switch <version>    Switch to a cached version
  clean [count]       Remove old versions (default: keep 3)
  list                List cached versions
  status              Show current status
  help                Show this help

${colors.dim}Examples:${colors.reset}
  knowledge-hub-update update
  knowledge-hub-update update 1.2.0
  knowledge-hub-update rollback
  knowledge-hub-update clean 5

${colors.dim}Data Location:${colors.reset}
  ${DATA_DIR}
`);
}

async function main() {
  const [command, arg] = process.argv.slice(2);
  
  ensureDir(DATA_DIR);
  ensureDir(VERSIONS_DIR);
  
  switch (command) {
    case 'update':
    case 'upgrade':
      await updateToVersion(arg);
      break;
      
    case 'rollback':
    case 'previous':
      await rollback();
      break;
      
    case 'download':
      if (!arg) {
        log('Usage: knowledge-hub-update download <version>', 'red');
        process.exit(1);
      }
      await downloadVersion(arg);
      break;
      
    case 'switch':
      if (!arg) {
        log('Usage: knowledge-hub-update switch <version>', 'red');
        process.exit(1);
      }
      await switchVersion(arg);
      break;
      
    case 'clean':
      cleanOldVersions(arg ? parseInt(arg) : 3);
      break;
      
    case 'list':
    case 'ls':
      listVersions();
      break;
      
    case 'status':
    case undefined:
      showStatus();
      break;
      
    case 'help':
    case '--help':
    case '-h':
      showHelp();
      break;
      
    default:
      log(`Unknown command: ${command}`, 'red');
      log('Run "knowledge-hub-update help" for usage information', 'dim');
      process.exit(1);
  }
}

main().catch(err => {
  log(`Error: ${err.message}`, 'red');
  process.exit(1);
});

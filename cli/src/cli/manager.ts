/**
 * Version Manager - Simple CLI Implementation
 * 
 * Uses Inquirer for interactive prompts
 */

import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs-extra';
import { join } from 'path';
import { execa } from 'execa';
import semver from 'semver';
import fetch from 'node-fetch';

// ─────────────────────────────────────────────────────────────
// Configuration
// ─────────────────────────────────────────────────────────────

const DATA_DIR = join(process.env.HOME || process.env.USERPROFILE, '.notion-clone');
const VERSIONS_DIR = join(DATA_DIR, 'versions');
const CURRENT_LINK = join(DATA_DIR, 'current');
const CONFIG_PATH = join(DATA_DIR, 'config.json');
const HISTORY_PATH = join(DATA_DIR, 'version-history.json');

const REMOTE_URL = 'https://registry.npmjs.org/@z-ai/notion-clone';

// ─────────────────────────────────────────────────────────────
// Utility Functions
// ─────────────────────────────────────────────────────────────

async function ensureDirs() {
  await fs.ensureDir(DATA_DIR);
  await fs.ensureDir(VERSIONS_DIR);
  await fs.ensureDir(join(DATA_DIR, 'data'));
}

async function getCurrentVersion(): Promise<string> {
  try {
    const realPath = await fs.realpath(CURRENT_LINK);
    return realPath.split('/').pop() || 'unknown';
  } catch {
    return 'unknown';
  }
}

async function getInstalledVersions(): Promise<string[]> {
  try {
    const versions = await fs.readdir(VERSIONS_DIR);
    return versions.filter(v => semver.valid(v)).sort(semver.rcompare);
  } catch {
    return [];
  }
}

async function getLatestVersion(): Promise<string> {
  try {
    const res = await fetch(`${REMOTE_URL}/latest`);
    const data = await res.json() as { version: string };
    return data.version || '0.0.0';
  } catch {
    return '0.0.0';
  }
}

async function downloadVersion(version: string): Promise<void> {
  const spinner = ora(`Downloading version ${version}...`).start();
  
  try {
    const versionDir = join(VERSIONS_DIR, version);
    await fs.ensureDir(versionDir);
    
    // In a real implementation, download from npm
    // For now, we'll use npm pack
    await execa('npm', ['pack', `@z-ai/notion-clone@${version}`, '--pack-destination', versionDir]);
    
    // Extract and setup
    // ... implementation details
    
    spinner.succeed(`Downloaded version ${version}`);
  } catch (error) {
    spinner.fail(`Failed to download version ${version}`);
    throw error;
  }
}

async function switchVersion(version: string): Promise<void> {
  const spinner = ora(`Switching to version ${version}...`).start();
  
  try {
    const versionPath = join(VERSIONS_DIR, version);
    
    // Check if version is installed
    if (!await fs.pathExists(versionPath)) {
      spinner.text = `Version ${version} not found locally, downloading...`;
      await downloadVersion(version);
    }
    
    // Update symlink
    await fs.remove(CURRENT_LINK);
    await fs.ensureSymlink(versionPath, CURRENT_LINK);
    
    // Update config
    const config = await fs.readJson(CONFIG_PATH).catch(() => ({}));
    config.version = version;
    config.lastSwitched = new Date().toISOString();
    await fs.writeJson(CONFIG_PATH, config, { spaces: 2 });
    
    // Log to history
    const history = await fs.readJson(HISTORY_PATH).catch(() => []);
    history.unshift({
      action: 'switch',
      from: await getCurrentVersion(),
      to: version,
      timestamp: new Date().toISOString(),
    });
    await fs.writeJson(HISTORY_PATH, history.slice(0, 100), { spaces: 2 });
    
    spinner.succeed(`Switched to version ${version}`);
  } catch (error) {
    spinner.fail(`Failed to switch version`);
    throw error;
  }
}

// ─────────────────────────────────────────────────────────────
// TUI Screens
// ─────────────────────────────────────────────────────────────

function printHeader() {
  console.log();
  console.log(chalk.cyan('╔═══════════════════════════════════════════════════════════╗'));
  console.log(chalk.cyan('║') + chalk.white.bold('          NOTION CLONE - VERSION MANAGER                    ') + chalk.cyan('║'));
  console.log(chalk.cyan('╚═══════════════════════════════════════════════════════════╝'));
  console.log();
}

async function showMainMenu() {
  const currentVersion = await getCurrentVersion();
  const latestVersion = await getLatestVersion();
  const installedVersions = await getInstalledVersions();
  
  console.log(chalk.dim('  Current Version: ') + chalk.green(currentVersion));
  console.log(chalk.dim('  Latest Version:  ') + chalk.blue(latestVersion));
  console.log(chalk.dim('  Data Location:   ') + chalk.gray(DATA_DIR));
  console.log();
  
  const choices = [
    { name: `${chalk.green('🔄')} Check for Updates`, value: 'check' },
    { name: `${chalk.blue('📥')} Update to Latest (${latestVersion})`, value: 'update', disabled: currentVersion === latestVersion },
    { name: `${chalk.yellow('📜')} View Version History`, value: 'history' },
    { name: `${chalk.magenta('⏪')} Rollback to Previous Version`, value: 'rollback', disabled: installedVersions.length <= 1 },
    { name: `${chalk.cyan('🗑️')} Manage Cached Versions`, value: 'manage' },
    { name: `${chalk.gray('📊')} System Status`, value: 'status' },
    { name: `${chalk.red('🚪')} Exit`, value: 'exit' },
  ];
  
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'What would you like to do?',
      choices: choices.filter(c => !c.disabled),
      pageSize: 10,
    },
  ]);
  
  return action;
}

async function showRollbackScreen() {
  const installedVersions = await getInstalledVersions();
  const currentVersion = await getCurrentVersion();
  
  console.log();
  console.log(chalk.yellow('  Installed Versions:'));
  console.log(chalk.dim('  ────────────────────────'));
  
  const choices = installedVersions.map(v => ({
    name: `${v} ${v === currentVersion ? chalk.green('✓ Current') : ''}`,
    value: v,
    disabled: v === currentVersion,
  }));
  
  choices.push({ name: chalk.gray('← Back to Menu'), value: 'back' });
  
  const { version } = await inquirer.prompt([
    {
      type: 'list',
      name: 'version',
      message: 'Select version to rollback to:',
      choices,
      pageSize: 10,
    },
  ]);
  
  return version;
}

async function showStatusScreen() {
  const currentVersion = await getCurrentVersion();
  const latestVersion = await getLatestVersion();
  const installedVersions = await getInstalledVersions();
  
  console.log();
  console.log(chalk.blue('  System Status'));
  console.log(chalk.dim('  ────────────────────────'));
  console.log(chalk.dim('  Application Version: ') + chalk.green(currentVersion));
  console.log(chalk.dim('  Latest Available:    ') + chalk.blue(latestVersion));
  console.log(chalk.dim('  Status:             ') + (currentVersion === latestVersion 
    ? chalk.green('✓ Up to date')
    : chalk.yellow('⚠ Update available')));
  console.log();
  console.log(chalk.dim('  Installed Versions:  ') + chalk.gray(installedVersions.join(', ')));
  console.log(chalk.dim('  Data Directory:     ') + chalk.gray(DATA_DIR));
  console.log(chalk.dim('  Database:           ') + chalk.gray(join(DATA_DIR, 'data', 'database.sqlite')));
  console.log();
  
  await inquirer.prompt([
    {
      type: 'input',
      name: 'continue',
      message: 'Press Enter to continue...',
    },
  ]);
}

async function showHistoryScreen() {
  const history = await fs.readJson(HISTORY_PATH).catch(() => []);
  
  console.log();
  console.log(chalk.cyan('  Version History'));
  console.log(chalk.dim('  ────────────────────────'));
  
  if (history.length === 0) {
    console.log(chalk.gray('  No history yet.'));
  } else {
    history.slice(0, 20).forEach((entry: { action: string; from: string; to: string; timestamp: string }) => {
      const date = new Date(entry.timestamp).toLocaleString();
      console.log(`  ${chalk.gray(date)} - ${entry.action}: ${entry.from} → ${entry.to}`);
    });
  }
  
  console.log();
  await inquirer.prompt([
    {
      type: 'input',
      name: 'continue',
      message: 'Press Enter to continue...',
    },
  ]);
}

// ─────────────────────────────────────────────────────────────
// Main Loop
// ─────────────────────────────────────────────────────────────

export async function launchManager() {
  await ensureDirs();
  
  let running = true;
  
  while (running) {
    console.clear();
    printHeader();
    
    const action = await showMainMenu();
    
    switch (action) {
      case 'check': {
        const spinner = ora('Checking for updates...').start();
        const latest = await getLatestVersion();
        const current = await getCurrentVersion();
        spinner.stop();
        
        if (current === latest) {
          console.log(chalk.green('\n  ✓ You are already on the latest version!'));
        } else {
          console.log(chalk.yellow(`\n  ⚠ Update available: ${current} → ${latest}`));
        }
        
        await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
        break;
      }
      
      case 'update': {
        const latest = await getLatestVersion();
        const { confirm } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'confirm',
            message: `Update to version ${latest}?`,
            default: true,
          },
        ]);
        
        if (confirm) {
          await downloadVersion(latest);
          await switchVersion(latest);
        }
        break;
      }
      
      case 'rollback': {
        const version = await showRollbackScreen();
        
        if (version === 'back') break;
        
        const { confirm } = await inquirer.prompt([
          {
            type: 'confirm',
            name: 'confirm',
            message: `Rollback to version ${version}? Your data will be preserved.`,
            default: true,
          },
        ]);
        
        if (confirm) {
          await switchVersion(version);
        }
        break;
      }
      
      case 'history':
        await showHistoryScreen();
        break;
      
      case 'status':
        await showStatusScreen();
        break;
      
      case 'manage': {
        console.log(chalk.yellow('\n  Version management coming soon!'));
        await inquirer.prompt([{ type: 'input', name: 'continue', message: 'Press Enter to continue...' }]);
        break;
      }
      
      case 'exit':
        running = false;
        console.log(chalk.dim('\n  Goodbye!\n'));
        break;
    }
  }
}

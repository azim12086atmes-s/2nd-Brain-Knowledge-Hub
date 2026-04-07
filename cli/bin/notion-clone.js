#!/usr/bin/env node

/**
 * Notion Clone - Main Entry Point
 * 
 * Starts the Next.js application with local database
 */

import { spawn } from 'child_process';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs-extra';
import chalk from 'chalk';
import ora from 'ora';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Paths
const APP_DIR = join(__dirname, '..', 'src', 'app');
const DATA_DIR = join(process.env.HOME || process.env.USERPROFILE, '.notion-clone');
const DB_PATH = join(DATA_DIR, 'data', 'database.sqlite');

async function ensureDataDir() {
  // Ensure data directory exists
  await fs.ensureDir(join(DATA_DIR, 'data'));
  await fs.ensureDir(join(DATA_DIR, 'uploads'));
  
  // Create config if not exists
  const configPath = join(DATA_DIR, 'config.json');
  if (!await fs.pathExists(configPath)) {
    await fs.writeJson(configPath, {
      version: require('../package.json').version,
      port: 3000,
      theme: 'system',
      createdAt: new Date().toISOString()
    }, { spaces: 2 });
  }
}

async function checkPrerequisites() {
  const spinner = ora('Checking prerequisites...').start();
  
  try {
    // Check Node version
    const nodeVersion = process.version;
    if (parseInt(nodeVersion.slice(1)) < 18) {
      spinner.fail(`Node.js 18+ required, found ${nodeVersion}`);
      process.exit(1);
    }
    
    // Ensure data directory
    await ensureDataDir();
    
    spinner.succeed('Prerequisites checked');
  } catch (error) {
    spinner.fail('Failed to check prerequisites');
    throw error;
  }
}

async function startServer() {
  console.log();
  console.log(chalk.cyan('╔════════════════════════════════════════════╗'));
  console.log(chalk.cyan('║') + chalk.white.bold('       Notion Clone - Knowledge Graph       ') + chalk.cyan('║'));
  console.log(chalk.cyan('╚════════════════════════════════════════════╝'));
  console.log();
  console.log(chalk.gray('  Version:') + '  ' + chalk.green(require('../package.json').version));
  console.log(chalk.gray('  Data:') + '    ' + chalk.blue(DATA_DIR));
  console.log(chalk.gray('  URL:') + '     ' + chalk.yellow('http://localhost:3000'));
  console.log();
  console.log(chalk.gray('  Press Ctrl+C to stop'));
  console.log();

  // Set environment variables
  process.env.DATABASE_URL = `file:${DB_PATH}`;
  process.env.PORT = '3000';
  
  // Start Next.js server
  const nextPath = join(__dirname, '..', 'node_modules', 'next', 'dist', 'bin', 'next');
  
  const server = spawn('node', [nextPath, 'start'], {
    cwd: join(__dirname, '..'),
    env: {
      ...process.env,
      DATABASE_URL: `file:${DB_PATH}`
    },
    stdio: 'inherit'
  });

  server.on('error', (err) => {
    console.error(chalk.red('Failed to start server:'), err);
    process.exit(1);
  });

  server.on('close', (code) => {
    if (code !== 0) {
      console.log(chalk.red(`Server exited with code ${code}`));
    }
    process.exit(code || 0);
  });

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log(chalk.yellow('\nShutting down...'));
    server.kill('SIGTERM');
  });
}

// Main
async function main() {
  const args = process.argv.slice(2);
  
  // Check for manager flag
  if (args.includes('--manager') || args.includes('-m')) {
    // Launch version manager
    const { launchManager } = await import('../src/cli/tui.js');
    await launchManager();
    return;
  }
  
  // Check for version flag
  if (args.includes('--version') || args.includes('-v')) {
    console.log(require('../package.json').version);
    return;
  }
  
  // Check for help flag
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
${chalk.cyan('Notion Clone')} - A knowledge management application

${chalk.bold('Usage:')}
  npx @z-ai/notion-clone          Start the application
  npx @z-ai/notion-clone --manager  Open version manager
  npx @z-ai/notion-clone --help     Show this help

${chalk.bold('Commands:')}
  -m, --manager    Open TUI version manager
  -v, --version    Show version
  -h, --help       Show help

${chalk.bold('Data Location:')}
  ${DATA_DIR}

${chalk.bold('Environment:')}
  DATABASE_URL=${DB_PATH}
`);
    return;
  }
  
  // Start the application
  await checkPrerequisites();
  await startServer();
}

main().catch(console.error);

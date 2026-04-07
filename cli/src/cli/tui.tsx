/**
 * TUI Version Manager
 * 
 * Interactive terminal interface for version management
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Box, Text, useInput, useApp, useStdout } from 'ink';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs-extra';
import { join } from 'path';
import { execa } from 'execa';
import semver from 'semver';
import fetch from 'node-fetch';

// ─────────────────────────────────────────────────────────────
// Constants & Configuration
// ─────────────────────────────────────────────────────────────

const DATA_DIR = join(process.env.HOME || process.env.USERPROFILE, '.notion-clone');
const VERSIONS_DIR = join(DATA_DIR, 'versions');
const CURRENT_LINK = join(DATA_DIR, 'current');
const CONFIG_PATH = join(DATA_DIR, 'config.json');
const HISTORY_PATH = join(DATA_DIR, 'version-history.json');

const REMOTE_URL = 'https://registry.npmjs.org/@z-ai/notion-clone';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

interface VersionInfo {
  version: string;
  date: string;
  description?: string;
  changes?: string[];
  installed: boolean;
  current: boolean;
}

interface AppState {
  currentVersion: string;
  latestVersion: string;
  installedVersions: string[];
  remoteVersions: VersionInfo[];
  loading: boolean;
  error: string | null;
  selectedIndex: number;
  screen: 'menu' | 'rollback' | 'update' | 'settings' | 'status';
  statusMessage: string;
}

// ─────────────────────────────────────────────────────────────
// Utility Functions
// ─────────────────────────────────────────────────────────────

async function getLocalPackageVersion(): Promise<string> {
  try {
    const pkgPath = join(process.cwd(), 'package.json');
    const pkg = await fs.readJson(pkgPath);
    return pkg.version || '0.0.0';
  } catch {
    return '0.0.0';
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

async function getCurrentVersion(): Promise<string | null> {
  try {
    const realPath = await fs.realpath(CURRENT_LINK);
    return realPath.split('/').pop() || null;
  } catch {
    return null;
  }
}

async function fetchRemoteVersions(): Promise<VersionInfo[]> {
  try {
    const res = await fetch(REMOTE_URL);
    const data = await res.json() as { versions: Record<string, { version: string; time?: string; description?: string }> };
    const versions = Object.entries(data.versions || {})
      .map(([version, info]) => ({
        version,
        date: info.time || 'Unknown',
        description: info.description,
        installed: false,
        current: false
      }))
      .sort((a, b) => semver.rcompare(a.version, b.version));
    return versions;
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

// ─────────────────────────────────────────────────────────────
// Components
// ─────────────────────────────────────────────────────────────

interface MenuProps {
  state: AppState;
  onSelect: (index: number) => void;
}

const Menu: React.FC<MenuProps> = ({ state, onSelect }) => {
  const items = [
    { icon: '🔄', label: 'Check for Updates', action: 'check' },
    { icon: '📥', label: `Update to Latest (${state.latestVersion})`, action: 'update', disabled: state.currentVersion === state.latestVersion },
    { icon: '📜', label: 'View Version History', action: 'history' },
    { icon: '⏪', label: 'Rollback to Previous Version', action: 'rollback', disabled: state.installedVersions.length <= 1 },
    { icon: '🗑️', label: 'Manage Cached Versions', action: 'manage' },
    { icon: '📊', label: 'System Status', action: 'status' },
    { icon: '⚙️', label: 'Settings', action: 'settings' },
    { icon: '🚪', label: 'Exit', action: 'exit' },
  ];

  useInput((input, key) => {
    if (key.upArrow) {
      onSelect(Math.max(0, state.selectedIndex - 1));
    } else if (key.downArrow) {
      onSelect(Math.min(items.length - 1, state.selectedIndex + 1));
    } else if (key.return) {
      // Action handled by parent
    }
  });

  return (
    <Box flexDirection="column">
      <Box marginBottom={1}>
        <Text bold color="cyan">
          {'  Available Actions:'}
        </Text>
      </Box>
      
      {items.map((item, index) => (
        <Box key={item.action} marginBottom={0}>
          <Box width={3}>
            <Text color={state.selectedIndex === index ? 'green' : 'gray'}>
              {state.selectedIndex === index ? '→ ' : '   '}
            </Text>
          </Box>
          <Text
            color={item.disabled ? 'gray' : (state.selectedIndex === index ? 'green' : 'white')}
            dimColor={item.disabled}
          >
            {item.icon} {item.label}
          </Text>
          {item.disabled && <Text color="gray"> (unavailable)</Text>}
        </Box>
      ))}
      
      <Box marginTop={1}>
        <Text dimColor>
          {'  [↑↓] Navigate    [Enter] Select    [q] Quit'}
        </Text>
      </Box>
    </Box>
  );
};

interface HeaderProps {
  state: AppState;
}

const Header: React.FC<HeaderProps> = ({ state }) => (
  <Box flexDirection="column" borderStyle="round" borderColor="cyan" paddingX={1}>
    <Box justifyContent="center" marginBottom={1}>
      <Text bold color="cyan">
        NOTION CLONE VERSION MANAGER
      </Text>
    </Box>
    
    <Box>
      <Box width={20}>
        <Text dimColor>Current Version:</Text>
      </Box>
      <Text color="green" bold>{state.currentVersion}</Text>
      {state.currentVersion !== state.latestVersion && (
        <Text color="yellow"> (update available)</Text>
      )}
    </Box>
    
    <Box>
      <Box width={20}>
        <Text dimColor>Latest Version:</Text>
      </Box>
      <Text color="blue">{state.latestVersion}</Text>
    </Box>
    
    <Box>
      <Box width={20}>
        <Text dimColor>Data Location:</Text>
      </Box>
      <Text color="blue">{DATA_DIR}</Text>
    </Box>
    
    <Box>
      <Box width={20}>
        <Text dimColor>Installed Versions:</Text>
      </Box>
      <Text color="blue">{state.installedVersions.length} versions</Text>
    </Box>
  </Box>
);

interface RollbackScreenProps {
  state: AppState;
  onBack: () => void;
  onRollback: (version: string) => void;
  selectedIndex: number;
  onSelect: (index: number) => void;
}

const RollbackScreen: React.FC<RollbackScreenProps> = ({
  state,
  onBack,
  onRollback,
  selectedIndex,
  onSelect,
}) => {
  useInput((input, key) => {
    if (key.upArrow) {
      onSelect(Math.max(0, selectedIndex - 1));
    } else if (key.downArrow) {
      onSelect(Math.min(state.installedVersions.length - 1, selectedIndex + 1));
    } else if (key.escape || input.toLowerCase() === 'q') {
      onBack();
    } else if (key.return && state.installedVersions[selectedIndex]) {
      onRollback(state.installedVersions[selectedIndex]);
    }
  });

  const selectedVersion = state.installedVersions[selectedIndex];

  return (
    <Box flexDirection="column">
      <Box marginBottom={1}>
        <Text bold color="yellow">ROLLBACK VERSION</Text>
      </Box>
      
      <Box marginBottom={1}>
        <Text dimColor>Installed Versions:</Text>
      </Box>
      
      {state.installedVersions.map((version, index) => (
        <Box key={version}>
          <Box width={4}>
            <Text color={selectedIndex === index ? 'green' : 'gray'}>
              {selectedIndex === index ? '→ ' : '   '}
            </Text>
          </Box>
          <Text
            color={selectedIndex === index ? 'green' : 'white'}
            bold={selectedIndex === index}
          >
            [{version}]
          </Text>
          {version === state.currentVersion && (
            <Text color="green"> ✓ Current</Text>
          )}
        </Box>
      ))}
      
      {selectedVersion && selectedVersion !== state.currentVersion && (
        <Box flexDirection="column" marginTop={1} borderStyle="round" borderColor="gray" paddingX={1}>
          <Text dimColor>Version {selectedVersion} Details:</Text>
          <Text dimColor>  ────────────────────────</Text>
          <Text color="yellow">  Warning: Rolling back will switch to this version.</Text>
          <Text color="yellow">  Your data will be preserved.</Text>
        </Box>
      )}
      
      <Box marginTop={1}>
        <Text dimColor>
          [Enter] Rollback    [Esc] Back
        </Text>
      </Box>
    </Box>
  );
};

interface StatusScreenProps {
  state: AppState;
  onBack: () => void;
}

const StatusScreen: React.FC<StatusScreenProps> = ({ state, onBack }) => {
  useInput((input) => {
    if (input.toLowerCase() === 'q' || input === '\x1b') {
      onBack();
    }
  });

  const dataPath = join(DATA_DIR, 'data');
  const dbPath = join(dataPath, 'database.sqlite');

  return (
    <Box flexDirection="column">
      <Box marginBottom={1}>
        <Text bold color="blue">SYSTEM STATUS</Text>
      </Box>
      
      <Box flexDirection="column" borderStyle="round" borderColor="gray" paddingX={1}>
        <Text bold>Application</Text>
        <Text dimColor>  Version: <Text color="green">{state.currentVersion}</Text></Text>
        <Text dimColor>  Versions Installed: <Text color="blue">{state.installedVersions.length}</Text></Text>
        
        <Box marginTop={1}>
          <Text bold>Data</Text>
        </Box>
        <Text dimColor>  Location: <Text color="blue">{DATA_DIR}</Text></Text>
        <Text dimColor>  Database: <Text color="blue">{dbPath}</Text></Text>
        
        <Box marginTop={1}>
          <Text bold>Updates</Text>
        </Box>
        <Text dimColor>  Latest Available: <Text color="blue">{state.latestVersion}</Text></Text>
        <Text dimColor>  Status: {state.currentVersion === state.latestVersion 
          ? <Text color="green">Up to date ✓</Text>
          : <Text color="yellow">Update available</Text>
        }</Text>
      </Box>
      
      <Box marginTop={1}>
        <Text dimColor>[q] Back to menu</Text>
      </Box>
    </Box>
  );
};

// ─────────────────────────────────────────────────────────────
// Main Program Component
// ─────────────────────────────────────────────────────────────

export const Program: React.FC = () => {
  const { exit } = useApp();
  const { stdout } = useStdout();
  
  const [state, setState] = useState<AppState>({
    currentVersion: '0.0.0',
    latestVersion: '0.0.0',
    installedVersions: [],
    remoteVersions: [],
    loading: true,
    error: null,
    selectedIndex: 0,
    screen: 'menu',
    statusMessage: '',
  });

  // Load initial data
  useEffect(() => {
    async function loadData() {
      try {
        const [current, latest, installed] = await Promise.all([
          getCurrentVersion() || getLocalPackageVersion(),
          getLatestVersion(),
          getInstalledVersions(),
        ]);

        setState(prev => ({
          ...prev,
          currentVersion: current,
          latestVersion: latest,
          installedVersions: installed,
          loading: false,
        }));
      } catch (error) {
        setState(prev => ({
          ...prev,
          error: error instanceof Error ? error.message : 'Unknown error',
          loading: false,
        }));
      }
    }
    loadData();
  }, []);

  // Global input handler
  useInput((input, key) => {
    if (input.toLowerCase() === 'q' && state.screen === 'menu') {
      exit();
    }
    
    if (key.return && state.screen === 'menu') {
      handleMenuAction(state.selectedIndex);
    }
  });

  const handleMenuAction = useCallback(async (index: number) => {
    const actions = ['check', 'update', 'history', 'rollback', 'manage', 'status', 'settings', 'exit'];
    const action = actions[index];

    switch (action) {
      case 'check':
        setState(prev => ({ ...prev, loading: true }));
        const latest = await getLatestVersion();
        setState(prev => ({
          ...prev,
          latestVersion: latest,
          loading: false,
          statusMessage: latest === prev.currentVersion
            ? 'Already up to date!'
            : `Update available: ${latest}`,
        }));
        break;
        
      case 'update':
        // TODO: Implement update
        setState(prev => ({ ...prev, statusMessage: 'Update feature coming soon!' }));
        break;
        
      case 'rollback':
        setState(prev => ({ ...prev, screen: 'rollback', selectedIndex: 0 }));
        break;
        
      case 'status':
        setState(prev => ({ ...prev, screen: 'status' }));
        break;
        
      case 'exit':
        exit();
        break;
        
      default:
        setState(prev => ({ ...prev, statusMessage: `${action} feature coming soon!` }));
    }
  }, [exit]);

  const handleBack = useCallback(() => {
    setState(prev => ({ ...prev, screen: 'menu', selectedIndex: 0 }));
  }, []);

  const handleRollback = useCallback(async (version: string) => {
    setState(prev => ({ ...prev, loading: true, statusMessage: `Rolling back to ${version}...` }));
    
    try {
      // Update symlink
      const versionPath = join(VERSIONS_DIR, version);
      await fs.remove(CURRENT_LINK);
      await fs.ensureSymlink(versionPath, CURRENT_LINK);
      
      setState(prev => ({
        ...prev,
        currentVersion: version,
        loading: false,
        screen: 'menu',
        statusMessage: `Successfully rolled back to ${version}`,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        statusMessage: `Rollback failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      }));
    }
  }, []);

  if (state.loading) {
    return (
      <Box flexDirection="column" alignItems="center" justifyContent="center" height={10}>
        <Text color="cyan">Loading...</Text>
      </Box>
    );
  }

  if (state.error) {
    return (
      <Box flexDirection="column">
        <Text color="red">Error: {state.error}</Text>
        <Text dimColor>Press q to exit</Text>
      </Box>
    );
  }

  return (
    <Box flexDirection="column" padding={1}>
      <Header state={state} />
      
      <Box marginTop={1}>
        {state.screen === 'menu' && (
          <>
            <Menu
              state={state}
              onSelect={(index) => setState(prev => ({ ...prev, selectedIndex: index }))}
            />
            {state.statusMessage && (
              <Box marginTop={1}>
                <Text color="yellow">{state.statusMessage}</Text>
              </Box>
            )}
          </>
        )}
        
        {state.screen === 'rollback' && (
          <RollbackScreen
            state={state}
            onBack={handleBack}
            onRollback={handleRollback}
            selectedIndex={state.selectedIndex}
            onSelect={(index) => setState(prev => ({ ...prev, selectedIndex: index }))}
          />
        )}
        
        {state.screen === 'status' && (
          <StatusScreen state={state} onBack={handleBack} />
        )}
      </Box>
    </Box>
  );
};

// ─────────────────────────────────────────────────────────────
// CLI Entry Point
// ─────────────────────────────────────────────────────────────

export async function launchManager() {
  console.log(chalk.cyan('\n  Starting Version Manager...\n'));
  
  const { render } = await import('ink');
  const { default: React } = await import('react');
  
  render(React.createElement(Program));
}

#!/usr/bin/env node

/**
 * Notion Clone - Version Manager TUI
 * 
 * Interactive terminal interface for managing versions
 */

import React from 'react';
import { render } from 'ink';
import { Program } from '../src/cli/components/App.js';

// Launch the TUI
render(React.createElement(Program));

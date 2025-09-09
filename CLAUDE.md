# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Playwright-based automation project specifically designed to download call logs from PressOne (pressone.africa). The project contains end-to-end test automation scripts that handle user authentication and call log export functionality.

## Development Commands

### Running Tests
- `npx playwright test` - Run all Playwright tests
- `npx playwright test --headed` - Run tests with browser visible
- `npx playwright test --debug` - Run tests in debug mode
- `npx playwright test tests/download_call_logs_pressone.spec.js` - Run specific test file

### Test Reports and Results
- `npx playwright show-report` - Open the HTML test report
- Test results are stored in `test-results/` directory
- HTML reports are generated in `playwright-report/` directory

### Development Tools
- `npx playwright codegen` - Launch Playwright test generator
- `npx playwright install` - Install browser binaries

## Architecture

### Test Structure
- **Test Directory**: `tests/` contains all test specifications
- **Main Test File**: `tests/download_call_logs_pressone.spec.js` - Contains the core automation flow for PressOne call log downloading

### Test Configuration
- **Configuration File**: `playwright.config.js` - Defines test settings, browser configurations, and reporting options
- **Browser Support**: Currently configured for Chromium only (Firefox and WebKit are commented out)
- **Test Mode**: Fully parallel execution enabled
- **Reporting**: HTML reporter configured for test results

### Key Test Flow
The main automation test performs the following sequence:
1. Navigates to PressOne website
2. Handles user login authentication
3. Navigates to connected devices section
4. Accesses call logs functionality
5. Exports call logs as CSV for the last 7 days
6. Handles confirmation dialogs

### Project Dependencies
- `@playwright/test` - Core Playwright testing framework
- `@types/node` - TypeScript definitions for Node.js

## Important Notes
- The project uses hardcoded credentials in the test file (`tests/download_call_logs_pressone.spec.js:8-10`) which should be externalized to environment variables for security
- Tests include explicit waits and timeouts to handle PressOne's application loading times
- The test ends with `page.pause()` for manual verification of the download process
# Warehouse Desktop Application

This is a specialized desktop application for warehouse staff, built with Electron, React, and Material UI.

## Features

- **Inventory Management**: View and adjust stock levels.
- **Stock Movements**: Track all warehouse operations (IN/OUT/ADJUST).
- **Order Preparation**: Manage pending orders and prepare them for delivery.
- **Barcode Support**: Integration points for barcode scanning.
- **Keyboard Shortcuts**:
  - `Ctrl + S`: Scan Product
  - `Ctrl + F`: Quick Search (Inventory)
  - `Ctrl + O`: Open Orders

## Tech Stack

- **Framework**: Electron
- **Frontend**: React + Vite + TypeScript
- **UI**: Material UI
- **State Management**: Redux Toolkit
- **API**: Axios

## Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run in development mode**:
   ```bash
   npm run electron:dev
   ```

3. **Build for production**:
   ```bash
   npm run electron:build
   ```

## Security

Only users with the `admin` or `stock_manager` roles can access this application.

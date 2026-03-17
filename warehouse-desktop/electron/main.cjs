const { app, BrowserWindow, ipcMain, globalShortcut } = require('electron');
const path = require('path');
const isDev = !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    title: "Warehouse Management System",
  });

  if (isDev) {
    win.loadURL('http://localhost:5174');
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Register global shortcuts
  app.whenReady().then(() => {
    globalShortcut.register('CommandOrControl+S', () => {
      win.webContents.send('shortcut-scan');
    });
    globalShortcut.register('CommandOrControl+F', () => {
      win.webContents.send('shortcut-search');
    });
    globalShortcut.register('CommandOrControl+O', () => {
      win.webContents.send('shortcut-orders');
    });
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// Barcode scanner mock/integration
ipcMain.handle('scan-barcode', async () => {
  // In a real app, this might trigger a physical scanner or a camera overlay
  // For now, we return a mock or signal the UI to expect input
  return { success: true };
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  scanBarcode: () => ipcRenderer.invoke('scan-barcode'),
  onShortcut: (channel, callback) => {
    const validChannels = ['shortcut-scan', 'shortcut-search', 'shortcut-orders'];
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (event, ...args) => callback(...args));
    }
  },
  removeListener: (channel) => {
    ipcRenderer.removeAllListeners(channel);
  }
});

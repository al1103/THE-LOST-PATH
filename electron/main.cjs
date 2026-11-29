const { app, BrowserWindow } = require('electron');
const path = require('node:path');

app.setAppUserModelId('vn.chubay.twelvenights');
let window;
app.whenReady().then(() => {
  window = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1024, minHeight: 640,
    title: 'Chú Bảy - Mười Hai Đêm', backgroundColor: '#10171a',
    icon: path.join(__dirname, '..', 'build', 'uncle-bay-icon.png'),
    show: false, autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  window.removeMenu();
  window.once('ready-to-show', () => window.show());
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    const local = /^http:\/\/127\.0\.0\.1:(5173|5174)(\/|$)/.test(url);
    if (!url.startsWith('file:') && !local) event.preventDefault();
  });
  window.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      window.setFullScreen(!window.isFullScreen()); event.preventDefault();
    }
  });
  const devUrl = process.env.UNCLE_BAY_DEV_URL || process.env.TWELVE_DEV_URL;
  if (!app.isPackaged && devUrl && /^http:\/\/127\.0\.0\.1:(5173|5174)(\/|$)/.test(devUrl)) {
    void window.loadURL(devUrl);
  } else {
    void window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
});
app.on('window-all-closed', () => app.quit());

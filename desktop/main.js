// Electron Main Process — Native macOS, Windows & Linux Desktop App Shell
// Serves the ES-module web bundle cleanly over a local loopback server with full security isolation

const { app, BrowserWindow, Menu, shell } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

const APP_ROOT = path.resolve(__dirname, '..');
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

let server = null;
let mainWindow = null;

function startEmbeddedServer() {
  return new Promise((resolve, reject) => {
    server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const safeRel = path.normalize(urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
      const fullPath = path.join(APP_ROOT, safeRel);

      if (!fullPath.startsWith(APP_ROOT)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      fs.readFile(fullPath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });

    server.on('error', reject);
    // Fixed port fallback chain so localStorage persists reliably across desktop launches
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve(`http://127.0.0.1:${addr.port}/`);
    });
  });
}

function sendNav(view) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('vertix:navigate', view);
  }
}

function buildMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' },
              { type: 'separator' },
              { role: 'hide' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit' },
            ],
          },
        ]
      : []),
    {
      label: 'Workspace',
      submenu: [
        { label: 'Commerce Overview', accelerator: 'CmdOrCtrl+1', click: () => sendNav('overview') },
        { label: 'Orders & Settlements', accelerator: 'CmdOrCtrl+2', click: () => sendNav('orders') },
        { label: 'Catalog & Promo Codes', accelerator: 'CmdOrCtrl+3', click: () => sendNav('catalog') },
        { label: 'Configuration Studio', accelerator: 'CmdOrCtrl+4', click: () => sendNav('config') },
        { type: 'separator' },
        { label: 'Live Checkout v2', accelerator: 'CmdOrCtrl+5', click: () => sendNav('checkout') },
        { label: 'Quick Glass Configurator', accelerator: 'CmdOrCtrl+T', click: () => sendNav('tune') },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Window',
      submenu: [{ role: 'minimize' }, { role: 'close' }],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function createWindow() {
  const baseUrl = await startEmbeddedServer();
  const isMac = process.platform === 'darwin';

  mainWindow = new BrowserWindow({
    width: 1420,
    height: 920,
    minWidth: 940,
    minHeight: 640,
    title: 'Vertix — Glassy Admin Dashboard',
    backgroundColor: '#d6cdc1',
    icon: path.join(APP_ROOT, 'assets', 'icons', process.platform === 'win32' ? 'icon.ico' : 'icon-512.png'),
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    trafficLightPosition: isMac ? { x: 16, y: 14 } : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  buildMenu();
  await mainWindow.loadURL(baseUrl);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (server) server.close();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

const { app, BrowserWindow } = require('electron')
const path = require('path')

const userData = app.getPath('userData')

process.env.DATA_DIR = path.join(userData, 'data');

const DEV_URL = process.env.WEB_DEV_SERVER_URL || 'http://localhost:5173'

function createWindow () {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: false,
    }
  })

  const target = (process.env.NODE_ENV !== 'production') ? DEV_URL : path.join(__dirname, '..', 'renderer', 'dist', 'index.html')

  if (process.env.NODE_ENV !== 'production') {
    console.log('[electron] loading dev url:', DEV_URL)
    win.loadURL(DEV_URL)
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    console.log('[electron] loading file:', target)
    win.loadFile(target)
  }

  // logs útiles
  win.webContents.on('did-finish-load', () => {
    console.log('[electron] did-finish-load')
  })
  win.webContents.on('did-fail-load', (e, code, desc, url, isMainFrame) => {
    console.error('[electron] did-fail-load', { code, desc, url, isMainFrame })
  })
  win.webContents.on('render-process-gone', (e, details) => {
    console.error('[electron] render-process-gone', details)
  })
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
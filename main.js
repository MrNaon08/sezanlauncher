const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { Client, Authenticator } = require('minecraft-launcher-core');

const launcher = new Client();
let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 960,
        height: 580,
        resizable: false,
        title: 'SezanMC Launcher',
        icon: path.join(__dirname, 'img', 'favicon.png'),
        autoHideMenuBar: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    mainWindow.loadFile('index.html');
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

ipcMain.on('launch-game', async (event, data) => {
    const gameDir = path.join(app.getPath('appData'), '.sezanmc');
    if (!fs.existsSync(gameDir)) fs.mkdirSync(gameDir, { recursive: true });

    const opts = {
        clientPackage: null,
        authorization: Authenticator.getAuth(data.username),
        root: gameDir,
        version: {
            number: "1.20.1",
            type: "release"
        },
        memory: {
            max: data.ram + "G",
            min: "1G"
        },
        server: {
            host: "91.197.6.134",
            port: "22396"
        }
    };

    event.reply('launch-status', 'Oyun dosyaları kontrol ediliyor ve indiriliyor...');

    launcher.launch(opts);

    launcher.on('debug', (e) => console.log(e));
    launcher.on('data', (e) => {
        event.reply('launch-status', 'Oyun başlatıldı! Sunucuya bağlanılıyor...');
    });
    launcher.on('progress', (e) => {
        const percent = Math.round((e.task / e.total) * 100);
        event.reply('launch-progress', { type: e.type, percent: percent });
    });
    launcher.on('close', () => {
        event.reply('launch-closed');
    });
});

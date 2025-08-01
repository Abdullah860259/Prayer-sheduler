const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const schedule = require('node-schedule');
const { exec } = require('child_process');
const timingManager = require('./timingManager');
const { Tray, Menu, Notification } = require('electron');
let win;
// const appAutoLauncher = new AutoLaunch({
//   name: 'Prayer Scheduler',
//   path: app.getPath('exe'),  // Electron executable path
// });

// appAutoLauncher.isEnabled()
//   .then((isEnabled) => {
//     if (!isEnabled) appAutoLauncher.enable();
//   })
//   .catch(err => console.error(err));

let tray = null;

ipcMain.handle('give-timings', () => {
  const timings = timingManager.loadTimings();
  return timings;
});


function createWindow() {
  if (win) {
    win.show();
    win.focus();
    return;
  }
  win = new BrowserWindow({
    width: 400,
    height: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    }
  });
  win.loadFile('index.html');
  win.on('closed', () => {
    win = null;
  })
  win.maximize();
}

function clearPreviousJobs() {
  for (const jobName in schedule.scheduledJobs) {
    schedule.scheduledJobs[jobName].cancel();
  }
  console.log("All scheduled shutdowns have been cleared.");
}

app.setLoginItemSettings({
  openAtLogin: true,
  path: process.execPath,
});


app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
  tray = new Tray(path.join(__dirname, 'assets', 'tray.ico')); // 16x16 or 32x32 icon
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show App', click: () => createWindow() },
    { label: 'Quit', click: () => app.quit() }
  ]);
  tray.setContextMenu(contextMenu);
  tray.setToolTip('Prayer Scheduler');
  tray.on('click', () => {
    createWindow();
  });


});

app.on('window-all-closed', (e) => {
  e.preventDefault();
});

// Receive time from frontend and schedule shutdown
ipcMain.on('schedule-shutdown', (event, { data }) => {
  clearPreviousJobs();
  timingManager.writeTimings({ data });
  for (const key in data) {
    const element = data[key];
    console.log(key.slice(0, -4), element);
    const prayer = key.slice(0, -4);
    const [hour, minute] = element.split(':').map(Number);
    const rule = new schedule.RecurrenceRule();
    rule.hour = hour;
    rule.minute = minute;

    schedule.scheduleJob(rule, () => {
      console.log(`Shutting down for ${prayer} prayer.`);
      exec('C:\\Windows\\System32\\shutdown.exe /s /t 0', (err) => {
        if (err) console.error('Failed to shutdown:', err);
      });
    });

    let popupMin = minute - 10;
    let popupHour = hour;
    if (popupMin < 0) {
      popupMin += 60;
      popupHour -= 1;
    }

    const popupJob = new schedule.RecurrenceRule();
    popupJob.hour = popupHour;
    popupJob.minute = popupMin;
    schedule.scheduleJob(popupJob, () => {
      console.log(`Popup for ${prayer} prayer in 10 minutes.`);
      const windows = BrowserWindow.getAllWindows();
      new Notification({
        title: 'Prayer Reminder',
        body: `${prayer} prayer in 10 minutes.`,
        icon: path.join(__dirname, 'assets', 'tray.ico')

      }).show();
      if (windows.length > 0) {
        windows[0].webContents.send('show-popup', `Get ready for ${prayer} prayer in 10 minutes.`);
      }
    });

  }
});

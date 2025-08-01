const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    scheduleShutdown: (data) => ipcRenderer.send('schedule-shutdown', data),
    onPopup: (callback) => ipcRenderer.on('show-popup', (event, msg) => callback(msg)),
    giveTimings: () => ipcRenderer.invoke('give-timings')
});

//https://www.electron.build/auto-update
//https://www.cnblogs.com/qirui/p/8328069.html
// Do not call setFeedURL. electron-builder automatically creates app-update.yml file for you on build in the resources (this file is internal, you don’t need to be aware of it).
import { AppImageUpdater, MacUpdater, NsisUpdater } from "electron-updater"
function appAutoUpate(){
    //arguments[0]: ipcMain
    //arguments[1]: mainWindow

    const options = {  }

    if (process.platform === "win32") {
        autoUpdater = new NsisUpdater(options)
    }
    else if (process.platform === "darwin") {
        autoUpdater = new MacUpdater(options)
    }
    else {
        autoUpdater = new AppImageUpdater(options)
    }
    arguments[0].on('checking-for-update',()=>{

    })
    appUpdater.checkForUpdatesAndNotify();
    //event
    autoUpdater.on('error',()=>{
        
    })
    autoUpdater.on('checking-for-update',()=>{
        
    })
    autoUpdater.on('update-available',()=>{
        
    })
    autoUpdater.on('update-not-available',()=>{
        
    })
    autoUpdater.on('download-progress',()=>{
        
    })
    autoUpdater.on('update-downloaded',()=>{
        
    })
}
module.exports = appAutoUpate
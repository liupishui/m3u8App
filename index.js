const electron = require('electron');
const fs = require('fs');
const path = require('path');
let got = require('got');
let process = require('process');
const {
    app,
    BrowserWindow,
    ipcMain,
    Tray,
    Menu
} = electron;
//console.log(ocrcheckcode)
let newWin = '';
let tray = null;
app.disableHardwareAcceleration();//解决32位系统黑屏问题
app.on('ready', () => {
    loadMainProgram();
})

// Quit when all windows are closed.
app.on('window-all-closed', () => {
    // On OS X it is common for applications and their menu bar
    // to stay active until the user quits explicitly with Cmd + Q
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (newWin == '') {
        loadMainProgram();
    }
});
//设置开机启动开始
const exeName = path.basename(process.execPath)
if (app.isPackaged) {
    //设置开机启动
    app.setLoginItemSettings({
        openAtLogin: true
    });
}
// app.setLoginItemSettings({
//   openAtLogin: true,
//   openAsHidden:false,
//   path: process.execPath,
//   args: [
//     '--processStart', `"${exeName}"`,
//   ]
// })
app.allowRendererProcessReuse = false;
//设置开机启动结束
function loadMainProgram() {
    //创建窗口
    createWindow(__dirname + `/app/index.html`);
    //createWindow(`http://192.168.1.200:5698/index.html`);
    //createWindow(`http://a.zbjiaheng.cn/caiji/default.aspx`);
}

// ipcMain.on('openHistory', (evt, txt) => {
//     createWindow(__dirname + `/app/history.html`);
// });
let windowsAll = [];
function createWindow(URL) {
    let newWin = new BrowserWindow({
        title: 'm3u8下载器',
        webPreferences: {
            enableRemoteModule: true,
            contextIsolation: false,
            nodeIntegration: true,
            nodeIntegrationInSubFrames: true,
            'Content-Security-Policy': '*',
            nodeIntegrationInWorker: true,
            webviewTag: true,
            webSecurity: false,
            allowRunningInsecureContent: true,
            allowRunningInsecureContent: true
        },
        frame: true,
        width: 818,
        resizable: true,
        height: 585,
        center: true,
        movable: true,
        show: true,
        backgroundColor: '#f2f2f2',
        icon: __dirname + '/app/img/icon.png'
    })
    newWin.setMenu(null);

    newWin.webContents.on('did-finish-load', function () {
        newWin.show();
    });
    newWin.on('closed', () => {
        newWin = null;
    })
    newWin.on('close', function (event) {//阻止默认关闭事件，最小化到托盘
        newWin.hide();
        newWin.setSkipTaskbar(true);
        event.preventDefault();
    });
    newWin.on('show', function () {
        //tray.setHighlightMode('always');
    });
    newWin.on('hide', function () {
        //tray.setHighlightMode('never');
    });
    let tray = new Tray(path.join(__dirname, '/app/img/icon.ico'));
    const contextMenu = Menu.buildFromTemplate([
        {
            label: '退出', click: () => {
                newWin.destroy()
                tray.destroy();
            }
        },//我们需要在这里有一个真正的退出（这里直接强制退出）
    ])
    tray.setToolTip('qk6080下载器')
    tray.setContextMenu(contextMenu)
    tray.on('click', () => { //我们这里模拟桌面程序点击通知区图标实现打开关闭应用的功能
        newWin.isVisible() ? newWin.hide() : newWin.show()
        newWin.isVisible() ? newWin.setSkipTaskbar(false) : newWin.setSkipTaskbar(true);
    })
    newWin.loadURL(URL);
    newWin.webContents.openDevTools();
    windowsAll.push(newWin);
}
ipcMain.on('downloadInfo',(evt,args)=>{
    let fork = require('child_process').fork;
    let child = fork('./child.js');
    //console.log('fork return pid: ' + child.pid);
    child.on('message', function(msg){
        windowsAll[0].send('process',JSON.stringify(msg));       
    });
    // child.send({m3u8Url: 'https://v4.cdtlas.com/20211113/20urU8bN/index.m3u8',destPath:'D:\\m3u81'});
    child.send(JSON.parse(args));
});

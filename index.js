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

//如果软件已经启动，则直接显示已经启动的软件
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
    app.exit && app.exit();
    app.quit && app.quit();
    // if(Y.electron.remote.dialog.showMessageBoxSync({type:'warning',buttons:['确定'],title:'提示',message:'软件已经在运行，请从屏幕右下角托盘启动!'})==0){
    //     // Y.electron.remote.app && Y.electron.remote.app.exit();
    //     // Y.electron.remote.app.quit && Y.electron.remote.app.quit();
    // };
} else {
    app.on('second-instance', (event, argv, workingDirectory) => {
        if(typeof(windowsAll[0])!=='undefined'){
            if(windowsAll[0].isVisible()){
                windowsAll[0].show();
                windowsAll[0].focus();
            };
            if(windowsAll[0].isMinimized()){
                windowsAll[0].restore();
                windowsAll[0].focus();
            };
        }
    })

}
//如果软件已经启动，则直接显示已经启动的软件

ipcMain.on('downloadInfo', (evt, args) => {
    let fork = require('child_process').fork;
    let child = fork('./child.js');
    child.on('message', function (msg) {
        windowsAll[0].send('process', JSON.stringify(msg));
    });
    child.send(JSON.parse(args));
});

ipcMain.on('convertInfo', (evt, args) => {
    let fork = require('child_process').fork;
    let child = fork('./child_convert.js');
    child.on('message', function (msg) {
        windowsAll[0].send('convert', JSON.stringify(msg));
    });
    child.send(JSON.parse(args));
});

ipcMain.on('play', (evt, args) => {
    //启动http服务后打开窗口
    const http = require('http');

    // 创建 HTTP 服务器
    let url = require('url');
    const URLParse = require('url-parse');
    const server = http.createServer(async (req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        if (req.url.indexOf('favicon.ico') == -1) {
            
        }
        res.end();
    })
    server.listen('8999', '127.0.0.1')
});



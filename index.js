const electron = require('electron');
const fs = require('fs');
const path = require('path');
const http = require('http');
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
        app.exit();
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
function createWindow(URL,config) {
    config||(config={});
    let defaultConfig = {
        title:'m3u8下载器',
        width:818,
        height:585
    }
    var config = {...defaultConfig,...config}
    let newWin = new BrowserWindow({
        title: config.title,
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
        width: config.width,
        resizable: true,
        height: config.height,
        center: true,
        movable: true,
        show: true,
        backgroundColor: '#f2f2f2',
        icon: __dirname + '/app/img/icon.png'
    })
    newWin.setMenu(null);
    let tray = new Tray(path.join(__dirname, '/app/img/icon.ico'));
    newWin.webContents.on('did-finish-load', function () {
        newWin.show();
    });
    newWin.on('closed', () => {
        tray.destroy();
        newWin.destroy();
        tray = null;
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

//下载
ipcMain.on('downloadInfo', (evt, args) => {
    let fork = require('child_process').fork;
    let child = fork('./child.js');
    child.on('message', function (msg) {
        windowsAll[0].send('process', JSON.stringify(msg));
        if(msg.over == msg.total){
           process.kill(child.pid);
        }
    });
    child.send(JSON.parse(args));
});

//视频转换mp4
ipcMain.on('convertInfo', (evt, args) => {
    let fork = require('child_process').fork;
    let child = fork('./child_convert.js');
    child.on('message', function (msg) {
        windowsAll[0].send('convert', JSON.stringify(msg));
        process.kill(child.pid);
    });
    child.send(JSON.parse(args));
});

//播放视频
ipcMain.on('play', (evt, args) => {
    //启动http服务后打开窗口
    let movieInfo = JSON.parse(args);
    let serverPathRoot = movieInfo.downloadPath+'/'+movieInfo.name;
    let server = http.createServer(async(req,res)=>{
            let isTs = true;
            if (req.url.indexOf('favicon.ico') !== -1) {
                isTs = false;
                res.end();       
            }
            if(req.url=='/'){
                isTs = false;
                res.writeHead(200, { "Content-Type": "text/html" });
                res.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body,html{margin:0;padding:0;}
                    </style>
                    <link href="https://cdn.bootcdn.net/ajax/libs/dplayer/1.9.1/DPlayer.min.css" rel="stylesheet">   
                </head>
                <body>
                <div id="nihao" style="width:100%;height:100%;position:absolute;background:#000;z-index:1;">
                </div>
                <script src="https://cdn.bootcdn.net/ajax/libs/hls.js/1.0.8-0.canary.7807/hls.min.js"></script>
                <script src="https://cdn.bootcdn.net/ajax/libs/dplayer/1.26.0/DPlayer.min.js"></script>
                <script type="text/javascript">
                    new DPlayer({
                        container: document.getElementById('nihao'),
                        autoplay:true,
                        theme:'#01dc1c',
                        type:'normal',
                        video: {
                            url: '/index.m3u8'
                        }
                    });
                </script>
                </body>
                </html>
                `);
                res.end();
            }
            if(req.url.indexOf('.m3u8')!==-1){
                isTs = false;
                res.writeHead(200, { "Content-Type": "application/vnd.apple.mpegURL" });
                res.write(fs.readFileSync(serverPathRoot+'/index.m3u8'));
                res.end();
            }
            if(isTs){
                res.writeHead(200, { "Content-Type": "video/mp2t" });
                res.write(fs.readFileSync(serverPathRoot+'/' + req.url));
                res.end();
            }
        });
    // 创建 HTTP 服务器
    server.listen({
        host : '127.0.0.1',
        port : 0,
        exclusive:false
    },(err)=>{
        address = server.address();
        createWindow('http://'+address.address+':'+address.port+'/',{title:movieInfo.name,width:1200,height:parseInt(9/16*1200)});
    });
});



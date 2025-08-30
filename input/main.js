const electron = require('electron');
const fs = require('fs-extra')
const path = require('path');
const http = require('http');
let process = require('process');
let electronRemote = require('@electron/remote/main');
const { resolve } = require('path');
const { rejects } = require('assert');
const {
    app,
    BrowserWindow,
    ipcMain,
    Tray,
    Menu
} = electron;
//render支持remote
electronRemote.initialize();
//console.log(ocrcheckcode)
let newWin = '';
let tray = null;
let arch = process.arch === 'x64' || process.env.hasOwnProperty('PROCESSOR_ARCHITEW6432') ? 'x64' : 'ia32';
if(arch=='ia32'){
    app.disableHardwareAcceleration();//解决32位系统黑屏问题
}
app.whenReady().then(() => {
    electron.shell.openExternal('http://www.lpsjj.cn/?from=m3u8App');
    loadMainProgram();
    app.on('activate', function () {
        // On macOS it's common to re-create a window in the app when the
        // dock icon is clicked and there are no other windows open.
        if (BrowserWindow.getAllWindows().length === 0) createWindow()
      })    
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

// app.on('activate', () => {
//     // On OS X it's common to re-create a window in the app when the
//     // dock icon is clicked and there are no other windows open.
//     if (newWin == '') {
//         loadMainProgram();
//     }
// });
//设置开机启动开始 不需要开机启动注释掉
// const exeName = path.basename(process.execPath)
// if (app.isPackaged) {
//     //设置开机启动
//     app.setLoginItemSettings({
//         openAtLogin: true
//     });
// }
// // app.setLoginItemSettings({
// //   openAtLogin: true,
// //   openAsHidden:false,
// //   path: process.execPath,
// //   args: [
// //     '--processStart', `"${exeName}"`,
// //   ]
// // })
app.allowRendererProcessReuse = false;
//设置开机启动结束
function loadMainProgram() {
    //创建窗口
    let mainWindow = createWindow(__dirname + `/app/index.html`, {width:961, easyClose:false, openDevTools:true });
    //createWindow(`http://192.168.1.200:5698/index.html`);
    //createWindow(`http://a.zbjiaheng.cn/caiji/default.aspx`);
    
    //APP自动升级
    let appAutoUpate = require(__dirname + '/lib/appAutoUpdate.js');
    new appAutoUpate(ipcMain,mainWindow);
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
        height:585,
        easyClose:true,// 默认点击窗口右上角的按钮可以关闭
        setAlwaysOnTop:false,//默认不置顶
        openDevTools:false,//是否启用调试工具
        backgroundColor:'#fff',
        preload:`${__dirname}/preload/preload.js`,
        isNeverShow:false,//永远不显示窗口
    }
    var config = {...defaultConfig,...config}
    let newWin = new BrowserWindow({
        title: config.title,
        webPreferences: {
            contextIsolation: false,
            nodeIntegration: true,
            nodeIntegrationInSubFrames: true,
            'Content-Security-Policy': '*',
            nodeIntegrationInWorker: true,
            webviewTag: true,
            webSecurity: false,
            allowRunningInsecureContent: true,
            allowRunningInsecureContent: true,
            preload:config.preload,
        },
        frame: true,
        width: config.width,
        resizable: true,
        height: config.height,
        center: true,
        movable: true,
        show: false,//默认不显示
        backgroundColor: config.backgroundColor,
        icon: __dirname + '/app/img/icon.png'
    })
    electronRemote.enable(newWin.webContents);
    newWin.setMenu(null);
    // newWin.webContents.once('did-finish-load', function () {
    //     newWin.show();
    // });    
    // newWin.webContents.once('dom-ready', function () {
    //     newWin.show();
    // });
    if(!config.isNeverShow){
        newWin.once('ready-to-show', () => {
            newWin.show()
        })
    }
    let tray = new Tray(path.join(__dirname, '/app/img/icon.ico'));
    if(config.easyClose){
        newWin.on('closed', () => {
            newWin.destroy();
            tray.destroy();
        })
    }else{
        newWin.on('close', function (event) {//阻止默认关闭事件，最小化到托盘
            newWin.hide();
            newWin.setSkipTaskbar(true);
            event.preventDefault();
        });
    }
    if (config.setAlwaysOnTop){
        newWin.setAlwaysOnTop(true);
    };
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
    tray.setToolTip('m3u8下载器')
    tray.setContextMenu(contextMenu)
    tray.on('click', () => { //我们这里模拟桌面程序点击通知区图标实现打开关闭应用的功能
        newWin.isVisible() ? newWin.hide() : newWin.show()
        newWin.isVisible() ? newWin.setSkipTaskbar(false) : newWin.setSkipTaskbar(true);
    })
    if(URL.indexOf('http')===0){
        newWin.loadURL(URL);
    }else{
        newWin.loadFile(URL);
    }
    if(config.openDevTools){
        newWin.webContents.openDevTools();
    }
    windowsAll.push(newWin);
    return newWin;
}

//如果软件已经启动，则直接显示已经启动的软件
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
    app.exit && app.exit();
    app.quit && app.quit();
    // if(Y.electronRemote.dialog.showMessageBoxSync({type:'warning',buttons:['确定'],title:'提示',message:'软件已经在运行，请从屏幕右下角托盘启动!'})==0){
    //     // Y.electronRemote.app && Y.electronRemote.app.exit();
    //     // Y.electronRemote.app.quit && Y.electronRemote.app.quit();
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
let childDownloadProcess = [];
//如果软件已经启动，则直接显示已经启动的软件
ipcMain.on('deleteProcess',async (evt,args)=>{
    let deleteId = JSON.parse(args).id;
    childDownloadProcess.forEach((item,index)=>{
        if(item.downloadId == deleteId){
            if (typeof(item.pid)==='number') {
                try{
                    process.kill(item.pid);
                }catch(e){
                    
                }
                childDownloadProcess.splice(index,1);
            }    
        }
    });
});
//下载
ipcMain.on('downloadInfo', async (evt, args) => {
    let fork = require('child_process').fork;
    let child = fork(`${__dirname}/childprocess/child.js`);
    child.on('message', function (msg) {
        try{
            if(msg.errorInfo.code){
                if(msg.errorInfo.code == 'ENOSPC'){
                    electron.dialog.showErrorBox('磁盘空间不足,请检查磁盘!');
                }
            }
            windowsAll[0].send('process', JSON.stringify(msg));
            // if(msg.over<5){
            //     console.log(msg)
            // }
            if (msg.over + msg.error == msg.total) {
                process.kill(child.pid);
            }
        }catch(e){

        }
    });
    windowsAll[0].on('close',()=>{
        try {
            process.kill(child.pid);
        } catch (e) { }
    })
    child.downloadId = JSON.parse(args).id;
    childDownloadProcess.push(child);
    child.send(JSON.parse(args));
});

//视频转换mp4
ipcMain.on('convertInfo', async (evt, args) => {
    let fork = require('child_process').fork;
    let child = fork(`${__dirname}/childprocess/child_convert.js`);
    child.on('message', function (msg) {
        try {
            windowsAll[0].send('convert', JSON.stringify(msg));
            if (msg.over == msg.total) {
                process.kill(child.pid);
            }
        } catch (e) {

        }
    });
    //主进程关闭同时关闭子进程
    windowsAll[0].on('close', () => {
        try{
            process.kill(child.pid);
        }catch(e){}
    })
    child.send(JSON.parse(args));
});

//读取资源
let getLocalData = function (dataPath) {
    return new Promise((resolve, rejects) => {
        let count = 0;
        if (fs.existsSync(dataPath)) {
            let data = '';
            try{
                data = fs.readFileSync(dataPath);
            }catch(e){
            }
            if(data){
                resolve(data);
            }
        }
        let timmer = setInterval(() => {
            count++;
            if (count===100) {
                rejects(false);
            }else{
                if (fs.existsSync(dataPath)) {
                    let data = '';
                    try{
                        data = fs.readFileSync(dataPath);
                    }catch(e){
                    }
                    if(data){
                        resolve(data);
                        clearInterval(timmer);
                    }
                }
    
            }
        }, 100)
    })
}
//播放视频
let m3u8utils = require('m3u8utils');
const { ChildProcess } = require('child_process');
ipcMain.on('play', async (evt, args) => {
    //启动http服务后打开窗口
    let movieInfo = JSON.parse(args);
    let serverPathRoot = movieInfo.downloadPath+'/'+movieInfo.name;
    let m3u8Path = fs.existsSync(serverPathRoot+'/index_new.m3u8')?serverPathRoot+'/index_new.m3u8':serverPathRoot+'/index.m3u8';

    let DataM3u8 = await m3u8utils.parseM3u8(m3u8Path);
    // console.log(DataM3u8.segments);
    let server = http.createServer(async(req,res)=>{
            let isTs = true;
            if (req.url.indexOf('favicon.ico') !== -1) {
                isTs = false;
                res.end();       
            }
            if (req.url == '/') {
                isTs = false;
                res.writeHead(200, { "Content-Type": "text/html" });
                res.write(fs.readFileSync(`${__dirname}/app/player/index.html`));
                res.end();
            }
            if (req.url.indexOf('static') !== -1) {
                isTs = false;
                let contentType = 'text/html';
                if (req.url.indexOf('.js') !== -1) {
                    contentType = 'application/x-javascript';
                }
                if (req.url.indexOf('.css') !== -1) {
                    contentType = 'text/css';
                }
                if(fs.existsSync(`${__dirname}/app/player/${req.url}`)){
                    res.writeHead(200, { "Content-Type": contentType });
                    try{
                        let rstData = await getLocalData(`${__dirname}/app/player/${req.url}`);
                        res.write(rstData);
                        res.end();    
                    }catch(e){

                    }
                }else{
                    res.writeHead(404, { "Content-Type": contentType });
                    res.end();
                };
            }
            if(req.url.indexOf('.m3u8')!==-1){
                isTs = false;
                res.writeHead(200, { "Content-Type": "application/vnd.apple.mpegURL" });
                if(fs.existsSync(serverPathRoot+'/index_new.m3u8')){
                    res.write(fs.readFileSync(serverPathRoot+'/index_new.m3u8'));
                }else{
                    res.write(fs.readFileSync(serverPathRoot+'/index.m3u8'));
                }
                res.end();
            }
            if(isTs){
                res.writeHead(200, { "Content-Type": "video/mp2t" });
                let tsPathCurr = serverPathRoot + '/' + req.url;
                let rstData = '';
                // // 如果文件不存在或者大小为0字节，则看下一个文件是否存在，如果存在则返回，如果不存在则等待。
                // let hasNext = false;
                // //console.log((fs.existsSync(tsPathCurr)&&fs.statSync(tsPathCurr).size===0))
                // try{
                //     if((fs.existsSync(tsPathCurr)&&fs.statSync(tsPathCurr).size===0)||!fs.existsSync(tsPathCurr)){
                //         if(fs.existsSync(DataM3u8.segments[DataM3u8.segments.findIndex(function(val){return val.uri.indexOf(req.url)!==-1;})+1].uri)){
                //             hasNext = true;
                //             res.write(fs.readFileSync(DataM3u8.segments[DataM3u8.segments.findIndex(function(val){return val.uri.indexOf(req.url)!==-1;})+1].uri));
                //         }
                //     }
                // }catch(e){

                // }
                // if(hasNext === false){
                //     rstData = await getLocalData(tsPathCurr);
                //     //DataM3u8.segments
                //     res.write(rstData);
                // }
                if(fs.existsSync(tsPathCurr)&&fs.statSync(tsPathCurr).size!==0){
                    //如果存在则直接输出
                    //rstData = await getLocalData(tsPathCurr);
                    rstData = fs.readFileSync(tsPathCurr);
                    res.write(rstData);
                }else{
                    //如果不存在，则直接读取下一个存在的帧
                    let currIndex = DataM3u8.segments.findIndex(function(val){return val.uri.indexOf(path.parse(req.url).base)!==-1;});
                    var isWrite = false;
                    for(let i=currIndex;i<DataM3u8.segments.length;i++){
                        if (isWrite === false) {
                            if(fs.existsSync(DataM3u8.segments[i]?.uri)&&fs.statSync(DataM3u8.segments[i].uri).size!==0){
                                isWrite = true;
                                res.write(fs.readFileSync(DataM3u8.segments[i].uri));
                            }
                        }
                    }
                }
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
        createWindow('http://' + address.address + ':' + address.port + '/', { title: movieInfo.name, width: 860, height: parseInt(9 / 16 * 860), setAlwaysOnTop:true,backgroundColor:'#000',openDevTools:false});
    });
});

//http页面请求代理
ipcMain.on('getPageContent',async(event,args)=>{
   let win = createWindow(args,{preload:`${__dirname}/preload/background_getPageContent.js`,openDevTools:false, isNeverShow:true});
   win.webContents.once('did-fail-load',function(err){
        event.sender.send('getPageContentRst',JSON.stringify({isErr:true,url:args,data:''}));
        try{
            win && win.close && win.close();
        }catch(e){
            
        }
    })
   win.webContents.once('crashed',function(err){
        event.sender.send('getPageContentRst',JSON.stringify({isErr:true,url:args,data:''}));
        try{
            win && win.close && win.close();
        }catch(e){
            
        }
    })
    ipcMain.on('getPageContentEnd',(eventInner,argsInner)=>{
        event.sender.send('getPageContentRst',JSON.stringify({isErr:false,url:args,data:argsInner}));
        try{
            win && win.close && win.close();
        }catch(e){

        }
    })
})


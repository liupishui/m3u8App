// 这个文件可以直接用 electron 命令运行。

const fs = require('fs-extra');
const path = require('path');
const rimraf = require('rimraf');
const { BrowserWindow, app, ipcMain } = require('electron');
const { compile } = require('./bytecode');
let electronRemote = require('@electron/remote/main');
let mkLoaderJscFile = require('./mkLoaderJscFile');
//返回文件夹下所有文件信息
var getFiles=function(filePath){
    var files=[];
    var getFilesLoop=function(filePath){
        var filesCurrent=fs.readdirSync(filePath);
        for(let i=0;i<filesCurrent.length;i++){
            var fileStatCurrent={};
            fileStatCurrent.path=path.join(filePath,filesCurrent[i]);
            try{
                fileStatCurrent.stats=fs.statSync(fileStatCurrent.path);
                files.push(fileStatCurrent);
                if(fileStatCurrent.stats.isDirectory()){
                    if(fileStatCurrent.path.indexOf('.asar')!=(fileStatCurrent.path.length-5)){//.asar做为文件处理
                        getFilesLoop(fileStatCurrent.path);
                    }
                }
            }catch(e){
                //console.log(e)
            }
        }
    }
    getFilesLoop(filePath);
    return files;
}
// 输入目录，用于存放待编译的 js bundle
const inputPath = path.resolve(__dirname, '../input');
// 输出目录，用于存放编译产物，也就是字节码，文件名对应关系：main.js -> main.bin
const outputPath = path.resolve(__dirname, '../output');
// 清理并重新创建输出目录
rimraf.sync(outputPath);
//获取所有输入目录文件
let filesAll = getFiles(path.resolve(__dirname,'../input'));
// console.log(filesAll);

//分包
let filesCat = {};
filesCat.mainFiles = [];
filesCat.childprocessFiles = [];
filesCat.preloadFiles = [];
filesCat.libFiles =[];
filesCat.appFiles =[];
let extraFiles = [
  'app/js',
  'app/player',
  'app/img',
  'app/css',
  'runbyte/',
  'childprocess/httpServices.js'
];
let isExtraFilesFun = function(filepath){
  //filepath是相对于input目录的路径
  let isExtraFiles = false;
  filepath = filepath.replace(/\\/g,'/');
  extraFiles.forEach(item=>{
    if(filepath.indexOf(item)===0){
      isExtraFiles = true;
    }
  });
  return isExtraFiles;
};
filesAll.forEach((item)=>{
  let isCompileFile = false;
  if(path.extname(item.path)==='.js'){
    let relativePath = path.relative(inputPath,item.path);
    if (!isExtraFilesFun(relativePath)) {
      isCompileFile = true;
      if (relativePath===path.basename(item.path)) {
          filesCat.mainFiles.push(item.path);
      }
      if (relativePath.indexOf('childprocess')===0) {
          filesCat.childprocessFiles.push(item.path);
      }
      if (relativePath.indexOf('preload')===0) {
          filesCat.preloadFiles.push(item.path);
      }
      if (relativePath.indexOf('app')===0) {
          filesCat.appFiles.push(item.path);
      }
      if (relativePath.indexOf('lib')===0) {
          filesCat.libFiles.push(item.path);
      }  
    }
  }
  if(isCompileFile === false){
    try{
      let destPath = path.resolve(outputPath,path.relative(inputPath,item.path));
      if(item.stats.isDirectory()){
        fs.mkdirSync(destPath,{recursive:true});
        return;
      }
      if (item.stats.isFile()) {
        fs.copyFileSync(item.path,destPath);
        return;
      }      
    }catch(e){
      console.log(e);
    }
  }
});
async function main() {
  await app.whenReady();
  //分类打包
  //inputPath+xxx.js //用electron主进程环境打包
  //inputPath+'/childprocess/用fork子进程打包
  //inputPath+'/preload/用renderer窗口打包
  //以上三个都可以用/runbyte/加载jsc
  //inputPath+'/app'用待定打包
  let fork = require('child_process').fork;
  let childProcessCompile = fork(__dirname + '/electron-childprocess');
  let CompileChildProcess = function(options){
  return new Promise((resolve,reject)=>{  
      let timmer = setTimeout(()=>{
        //console.log('CompileChildProcess',options.orgPath);
        resolve(false);
      },10*1000)
      childProcessCompile.on('message',()=>{
        clearTimeout(timmer);
        resolve(true)
      })
      childProcessCompile.send(options);
    });
  }

  let compileRendererWin = new BrowserWindow({
    show:false,
    webPreferences: {
      // 我们通过 preload 在 renderer 执行 js，这样就不需要一个 html 文件了。
      preload: __dirname + '/electron-renderer.js',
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
    }
  });
  electronRemote.enable(compileRendererWin.webContents);
  compileRendererWin.loadURL('about:blank');
  let compileRenderer = function(options){
    return new Promise((resolve,reject)=>{
      //win.webContents.openDevTools();
      //win.show();//隐藏，调试时开启
      options.compileId = new Date().getTime() + Math.random().toString().substr(2);
      compileRendererWin.webContents.send('compileOption',options);
      let timmer = setTimeout(()=>{
        //console.log('compileRenderer',options);
        compileRendererWin.reload();
        resolve(false);
      },10*1000)
      ipcMain.on(options.compileId,(event,args)=>{
        clearTimeout(timmer);
        resolve(true);
      })
    });
  }

  let compileRendererAppWin = new BrowserWindow({
    show:false,
    webPreferences: {
      // 我们通过 preload 在 renderer 执行 js，这样就不需要一个 html 文件了。
      preload:'',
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
    }
  });
  electronRemote.enable(compileRendererAppWin.webContents);
  // compileRendererAppWin.webContents.openDevTools();
  compileRendererAppWin.loadURL(__dirname+'/electron-renderer-app.html');
  //compileRendererAppWin.show();//隐藏，调试的时候开启
  let compileRendererApp = function(options){
    return new Promise((resolve,reject)=>{
      options.compileId = new Date().getTime() + Math.random().toString().substr(2);
      compileRendererAppWin.webContents.send('compileOption',options);
      let timmer = setTimeout(()=>{
        //console.log('compileRendererApp',options.orgPath);
        compileRendererAppWin.reload();
        resolve(false);
      },10*1000)
      ipcMain.on(options.compileId,(event,args)=>{
        clearTimeout(timmer);
        resolve(true);
      })
    });

  }

  // 读取原始 js 并生成字节码
  for(let i=filesCat.mainFiles.length-1; i>-1; i--){
    if(filesCat.mainFiles[i]){
      let destJscPath = path.resolve(outputPath, path.relative(inputPath,filesCat.mainFiles[i])).replace(/\.js/,'.jsc');
      fs.writeFileSync(destJscPath, compile(filesCat.mainFiles[i],inputPath,filesCat));
      mkLoaderJscFile(destJscPath,filesCat.mainFiles[i],outputPath);
      filesCat.mainFiles.splice(i,1);
    }
  }

  for(let i = filesCat.libFiles.length-1; i>-1; i--){
    if(filesCat.libFiles[i]){
      let destJscPath = path.resolve(outputPath, path.relative(inputPath,filesCat.libFiles[i])).replace(/\.js/,'.jsc');
      let orgPath = filesCat.libFiles[i];
      let rst = await CompileChildProcess({destJscPath, orgPath, inputPath, outputPath,filesCat});
      if(rst){
        filesCat.libFiles.splice(i,1);
      }  
    }
  }

  for(let i=filesCat.childprocessFiles.length-1; i>-1; i--){
    if(filesCat.childprocessFiles[i]){
      let destJscPath = path.resolve(outputPath, path.relative(inputPath,filesCat.childprocessFiles[i])).replace(/\.js/,'.jsc');
      let orgPath = filesCat.childprocessFiles[i];
      let rst = await CompileChildProcess({destJscPath, orgPath, inputPath, outputPath,filesCat});
      if(rst){
        filesCat.childprocessFiles.splice(i,1);
      }  
    }
  }
  // 启动一个浏览器窗口用于渲染进程字节码的编译
  for(let i=filesCat.preloadFiles.length-1; i>-1; i--){
    if(filesCat.preloadFiles[i]){
      let destJscPath = path.resolve(outputPath, path.relative(inputPath,filesCat.preloadFiles[i])).replace(/\.js/,'.jsc');
      let orgPath = filesCat.preloadFiles[i];
      let rst = await compileRenderer({destJscPath, orgPath, inputPath, outputPath,filesCat});
      if(rst){
        filesCat.preloadFiles.splice(i,1);
      }  
    }
  }
  for(let i=filesCat.appFiles.length-1; i>-1; i--){
    if(filesCat.appFiles[i]){
      let destJscPath = path.resolve(outputPath, path.relative(inputPath,filesCat.appFiles[i])).replace(/\.js/,'.jsc');
      let orgPath = filesCat.appFiles[i];
      let rst = await compileRendererApp({destJscPath, orgPath, inputPath, outputPath,filesCat});
      if(rst){
        filesCat.appFiles.splice(i,1);
      }  
    }
  }
  console.error('可能未成功编译为jsc的文件',JSON.stringify(filesCat));
  BrowserWindow.getAllWindows().forEach(item=>{
    try{
      item.close();
    }catch(e){
      console.log(e);
    }
  });
 process.exit();
}
main();

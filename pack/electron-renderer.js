// 这个文件是在 electorn-main.js 创建的浏览器窗口中运行的。

const fs = require('fs')
const path = require('path')
let {ipcRenderer} = require('electron');
const { compile } = require('./bytecode');
let mkLoaderJscFile = require('./mkLoaderJscFile');
ipcRenderer.on('compileOption',(event,args)=>{
  fs.writeFileSync(args.destJscPath, compile(args.orgPath, args.inputPath, args.filesCat));
  mkLoaderJscFile(args.destJscPath, args.orgPath,args.outputPath);
  // console.log(args);
  ipcRenderer.send(args.compileId,'编译结束');
  // window.close();
})


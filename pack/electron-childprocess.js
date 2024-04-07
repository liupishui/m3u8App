// 这个文件是在 electorn-main.js 创建的浏览器窗口中运行的。

const fs = require('fs')
const { compile } = require('./bytecode');
let mkLoaderJscFile = require('./mkLoaderJscFile');
// 执行完成后需要关闭浏览器窗口，以便通知主进程编译已完成
process.on('message',async (arg)=>{
    let {destJscPath,orgPath,outputPath,inputPath,filesCat} = arg
    fs.writeFileSync(destJscPath, compile(orgPath,inputPath,filesCat));
    mkLoaderJscFile(destJscPath,orgPath,outputPath);
    process.send('compoleOver');
    // process.exit();
})

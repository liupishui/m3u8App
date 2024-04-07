const vm = require('vm');
const v8 = require('v8');
const _module = require('module');
let fs = require('fs');
let path = require('path');
// 这两个参数非常重要，保证字节码能够被运行。
v8.setFlagsFromString('--no-lazy');
v8.setFlagsFromString('--no-flush-bytecode');

function encode(buf) {
  // 这里可以做一些混淆逻辑，比如异或。
  return buf;
  // return buf.map(b => b ^ 12345);
}
exports.compile = function compile(filename,inputPath,filesCat) {
  let code = fs.readFileSync(filename);
  // if(filename.indexOf('childprocess')!==-1){
  //   const script = new vm.Script(code);
  //   const raw = script.createCachedData();
  //   return encode(raw);
  
  // }else{
    // console.log(path.relative(inputPath,filename));
    if(path.relative(inputPath,filename).indexOf('app')===0){
      // console.log('app',filename);
      try{
        const script = new vm.Script(code);
        const raw = script.createCachedData({ produceCachedData: true, source: 'my-cache-directory' });
        return encode(raw);  
      }catch(e){
        console.log(filename,inputPath,e);
      }
    }else{
      try{
        const script = new vm.Script(_module.wrap(code));
        const raw = script.createCachedData({ produceCachedData: true, source: 'my-cache-directory' });
        return encode(raw);    
      }catch(e){
        console.log(filename,inputPath,e);
      }
    }
  // }
};

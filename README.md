# m3u8App

# 环境

npm 8.3.0

electron: 29.1.6

node 20.9.0

### node-gyp

10.1.0

安装

```
npm install node-gyp -g

```
### better-sqlite3 报错处理


进入better-sqlite3目录 /node_modules/better-sqlite3后执行下面的命令 (可跳过，直接看“解决abi版本不一致”的问题)

```
node-gyp rebuild --target=16.0.5 --arch=x64 --target_platform=win32-x64 --dist-url=https://atom.io/download/atom-shell --module_name=node_sqlite3 --module_path=../lib/binding/electron-v16.0.5-win32-x64

```

### 如下错误此次处理

CUSTOMBUILD : error : Cannot find module 'E:\node\m3u8App\node_modules\better-sqlite3\build\deps\extract.js' 

```
npm install node-gyp -g

```

###  toDo

添加本地已经下载文件

本地m3u8文件读取下载

转换完成打开文件夹

###  说明

electron升级


解决abi版本不一致


https://nodejs.org/en/download/releases/#ref-1

https://www.npmjs.com/package/electron-releases

("the node release vision require abi 76")

npm rebuild --runtime=electron --target=<electron version> --disturl=https://atom.io/download/atom-shell --abi=76

rebuild因为网络失败后，可重试或修改参数--disturl --disturl=https://npmmirror.com/mirrors/atom-shell

https://cdn.npmmirror.com/binaries/atom-shell

终极命令，统一所有包的abi版本

(类似 ” This version of Node.js requires
NODE_MODULE_VERSION 93.“ 错误),则运行如下命令：

`

npm rebuild   --dist-url=https://npmmirror.com/mirrors/atom-shell --abi=93

`



### 记录一个打包后，软件打开就关闭的Bug

原因是将package.json里build.win.requestedExecutionLevel设置为"requireAdministrator";修改为highestAvailable	

相关文档：https://newsn.net/say/electron-builder-execution-level.html

### 打包教程

https://www.cnblogs.com/qirui/p/8328069.html[https://www.cnblogs.com/qirui/p/8328069.html]


### npm config edit

`
msbuild_path=C:\Program Files\Microsoft Visual Studio\2022\Professional\Msbuild\Current\Bin\MSBuild.exe
msvs_version=2022
ELECTRON_MIRROR=http://npmmirror.com/mirrors/electron/
ELECTRON_BUILDER_BINARIES_MIRROR=http://npmmirror.com/mirrors/electron-builder-binaries/
REGISTRY=https://registry.npmmirror.com/
sharp_binary_host=https://npm.taobao.org/mirrors/sharp
sharp_libvips_binary_host=https://npm.taobao.org/mirrors/sharp-libvips

`

npm run env 通过npm run-script命令执行的脚本，可以读取.npmrc里的配置。如 npm run-script start,里就可以


### powershell

`
set-ExecutionPolicy RemoteSigned

`

### electron下载到C:\Users\Administrator\AppData\Local\electron\Cache

`
C:\Users\Administrator\AppData\Local\electron\Cache

`


node version v20.9.0

##单个module编译，如better-sqlite3

```npm install @electron/rebuild```安装最新@electron/rebuild并将node-gyp更新到最新

切换到项目根目录```./node_modules/.bin/electron-rebuild -m ./node_modules/better-sqlite3```

##better-sqlite3编译

切换到 better-sqlite3模块目录,执行下面的命令
```npx --no-install prebuild -r electron -t 16.0.0 -t 17.0.0 -t 18.0.0 -t 19.0.0 -t 20.0.0 -t 21.0.0 -t 22.0.0 -t 23.0.0 -t 24.0.0 -t 25.0.0 -t 26.0.0 -t 27.0.0 -t 28.0.0 -t 29.0.0 --include-regex 'better_sqlite3.node$'```


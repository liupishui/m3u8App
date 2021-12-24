# m3u8App

# 环境

npm 8.3.0

electron 16.0.5 

node 16.9.1

### node-gyp

安装

```
npm install node-gyp -g

```
### better-sqlite3 报错处理

进入better-sqlite3目录 /node_modules/better-sqlite3后执行下面的命令 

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

npm rebuild --runtime=electron --target=<electron version> --disturl=https://atom.io/download/atom-shell --abi=76

### 记录一个打包后，软件打开就关闭的Bug

原因是将package.json里build.win.requestedExecutionLevel设置为"requireAdministrator";修改为highestAvailable	

相关文档：https://newsn.net/say/electron-builder-execution-level.html

### 打包教程

https://www.cnblogs.com/qirui/p/8328069.html[https://www.cnblogs.com/qirui/p/8328069.html]
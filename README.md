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


###  toDo

添加本地已经下载文件

本地m3u8文件读取下载

转换完成打开文件夹

###  说明

electron升级

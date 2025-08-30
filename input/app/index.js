        //读取历史信息
        let sqlite = nodeRequire('../lib/sqlite.js');
        let sqliteDB = new sqlite();
        let dataList = sqliteDB.movieGetAll();
        let currentWebContents = Y.electronRemote.getCurrentWebContents();
        $(window,document).on('keyup',function(e){
            if(e.keyCode==123){
                if (currentWebContents.isDevToolsOpened()) {
                    currentWebContents.closeDevTools();
                }else{
                    currentWebContents.openDevTools()
                }
            };
        });
        let m3u8App = {
            data(){
                return {
                    addName:'',
                    addM3u8Address:'',
                    addDownloadPath:'',
                    list: dataList
                    //[
                    //     {
                    //         name: '霍元甲',
                    //         m3u8Address: 'https://v4.cdtlas.com/20211113/20urU8bN/index.m3u8',
                    //         progress: '20.00%',
                    //         downloadPath: '',
                    //         over: '20',
                    //         total: '200',
                    //         time: '2021-11-29'
                    //     }
                    // ]
                }
            },
            mounted() {
            },
            methods: {
                openItemInfolder(item){
                    Y.electronRemote.shell.openPath(Y.path.join(item.downloadPath,item.name));
                    //Y.electronRemote.shell.showItemInFolder(movieInfo[0].downloadPath + '\\' + movieInfo[0].name + '\\' + movieInfo[0].name + '.mp4');
                },
                // async thunderDownload(item){
                //     let Err = null;
                //     let data = '';
                //     try{
                //         data = await Y.m3u8utils.parseM3u8(item.m3u8Address);
                //     }catch(e){
                //         Err = e;
                //     }
                //     if(Err){
                //         alert('地址获取失败');
                //         return;
                //     }
                //     let tasks = [];
                //     for(let x in data.segments){
                //         // fetch(data.segments[x].uri);
                //         tasks.push({
                //             url:data.segments[x].uri
                //         });
                //     }
                //     thunderLink.newTask({
                //         downloadDir: item.downloadPath.substr(item.downloadPath.indexOf(':')+1), // 指定批量任务的下载目录名称，迅雷会在用户剩余空间最大的磁盘根目录中创建这个目录。【若不填此项，会下载到用户默认下载目录】
                //         taskGroupName: item.name, // 指定任务组名称，可将批量任务合并成类似BT任务的【任务组】，迅雷将在下载目录中创建同名子文件夹保存所有下载文件。【推荐填写。若不填此项，迅雷下载列表会显示所有本次创建的下载任务，可能会使用户的下载列表显得杂乱】
                //         excludePath: '', // 如果您希望批量下载的文件在用户本地保持与服务器上相同的文件目录结构，可以指定排除URL的前缀，迅雷会根据被排除前缀后的URL路径，创建文件夹保存对应的文件。【本项需配合taskGroupName使用，通常用于下载绿色版游戏或程序。若不填此项，将把所有文件都放置于同一层下载目录中】
                //         installFile: '', // 指定批量任务中的安装程序或主程序，该任务组下载完成后，用户在迅雷中双击此任务组，将运行指定的文件。该任务组的图标也将变成指定文件的图标。【本项需配合taskGroupName使用，通常用于下载绿色版游戏或程序。若不填此项，下载完成后，用户双击此任务，将打开下载文件所在的文件夹】
                //         runParams: '',  // 指定打开安装程序或主程序时的启动参数【视需求填写】
                //         // createShortcut: { // 下载完成后创建桌面快捷方式。【本项需配合taskGroupName使用，通常用于下载绿色版游戏或程序。若不填此项，将不在桌面创建快捷方式】
                //         //     name: '', // 快捷方式的名称【必填】
                //         //     targetFile: '', // 快捷方式指向的任务组内的文件相对路径【必填】
                //         //     runParams: '', // 运行参数【选填】
                //         //     startIn: '', // 起始位置[选填]
                //         // },
                //         threadCount:'5', // 指定原始地址线程数【一般不必填写，但某些下载地址的服务器会限制单个IP的最大同时连接数，例如部分“网盘、在线视频”网站等，此时可将此项数值设为1，从而避免被服务器断开连接】
                //         hideYunPan: '0', // 是否隐藏下载到云盘入口
                //         referer:'', // 指定迅雷发起下载请求时上报的引用页【一般不必填写，除非某些下载地址的服务器会判断引用页】
                //         userAgent:'', // 指定迅雷发起下载请求时上报的UA【一般不必填写，除非某些下载地址的服务器会判断UA】
                //         tasks: tasks,
                //         // [
                //         //     {
                //         //     //name: 'www.txt', // 指定下载文件名（含扩展名）。【若不填此项，将根据下载 URL 自动获取文件名】
                //         //     url: 'http://www.baidu.com', // 指定下载地址【必填项】
                //         //     dir: '' //指定文件的下载目录,相对于当前的downloadDir目录【一般不必填写，除非某些文件的下载地址的路径不符合你的需求】
                //         //     },
                //         //     {
                //         //     //name: 'ffff.txt', // 指定下载文件名（含扩展名）。
                //         //     url: 'http://www.sogou.com', // 指定下载地址
                //         //     dir: '' //指定文件的下载目录,相对于当前的downloadDir目录
                //         //     }
                //         // ]
                //     });

                // },
                clearlist:function(){
                    if(confirm('确定要删除吗?')){
                        this.$data.list = [];
                        sqliteDB.exec('delete from list');
                    }
                },
                play:function(item){
                    //播放视频
                    Y.electron.ipcRenderer.send('play', JSON.stringify(item));
                },
                delItem:function(item){
                    //从数据库里删除
                    let rst = confirm('确定要删除吗？',['删除文件及任务','仅删除任务']);
                    Y.electron.ipcRenderer.send('deleteProcess',JSON.stringify(item));
                    if(rst==1){
                        sqliteDB.deleteMovieItem(item);
                        let rst = this.list.splice(_.findIndex(this.list, { m3u8Address: item.m3u8Address }), 1);
                        let path = rst[0].downloadPath+'/'+rst[0].name+'/';
                        if(Y.fs.existsSync(path)){
                            files = Y.fs.readdirSync(path);
                            //删除Ts文件
                            files.forEach(function(file,index){
                                var curPath = path + "/" + file;
                                if(curPath.indexOf('.ts')!==-1){
                                    Y.fs.unlinkSync(curPath);
                                }
                            });
                        }
                    }
                    if(rst==2){
                        sqliteDB.deleteMovieItem(item);
                        this.list.splice(_.findIndex(this.list, { m3u8Address: item.m3u8Address }), 1);
                    }                
                },
                convertItem:function(item){
                    //格式转换
                    // console.log(item)
                    // if(item.over!=item.total){
                    //     layer.msg('请下载完后进行转换!');
                    // }else if(item.isConvert!=0 && item.isConvert!=null){
                    //     layer.msg('已经转换过!');
                    //     Y.electronRemote.shell.showItemInFolder(item.downloadPath+'\\'+item.name+'\\'+item.name+'.mp4');
                    // } else 
                    if (item.isConverting!=true){
                        item.isConverting = true;
                        Y.electron.ipcRenderer.send('convertInfo', JSON.stringify({ name: item.name, m3u8Url: item.m3u8Address, destPath: item.downloadPath }));
                    }else{
                        layer.msg('转换进行中，请稍后重试!');
                    }
                },
                redownload:function(item){
                    //重新下载
                    let m3u8LocalPath = item.downloadPath + '/' + item.name + '/index.m3u8';
                    if(Y.fs.existsSync(m3u8LocalPath)){
                        Y.electron.ipcRenderer.send('downloadInfo', JSON.stringify({ id:item.id, name: item.name, m3u8Url: m3u8LocalPath, destPath: item.downloadPath }));
                    }else{
                        Y.electron.ipcRenderer.send('downloadInfo', JSON.stringify({ id:item.id, name: item.name, m3u8Url: item.m3u8Address, destPath: item.downloadPath }));
                    }
                },
                addDownloadItem:function(){
                            // name: '霍元甲',
                            // m3u8Address: 'https://v4.cdtlas.com/20211113/20urU8bN/index.m3u8',
                            // progress: '20.00%',
                            // downloadPath: '',
                            // over: '20',
                            // total: '200',
                            // time: '2021-11-29'
                    if (this.addName == '') {
                        layer.msg('请输入电影名字');
                        return;
                    }
                    if (this.addM3u8Address == '') {
                        layer.msg('请输入m3u8文件地址');
                        return;
                    }
                    if (this.addDownloadPath == '') {
                        layer.msg('请输入下载目录');
                        return;
                    }
                    let hasDownloadArray = _.filter(this.list, { m3u8Address: this.addM3u8Address });
                    if(hasDownloadArray.length>0){
                        layer.msg(hasDownloadArray[0].name+':'+ hasDownloadArray[0].m3u8Address+' 已经在下载列表中，请勿重复下载');
                        return;
                    };
                    let movieInfo = {
                        name: this.addName,
                        m3u8Address: this.addM3u8Address,
                        progress: '0%',
                        downloadPath: this.addDownloadPath,
                        over: 0,
                        total: 0,
                        time: new Date().toLocaleString('chinese', { hour12: false }),
                        isConvert:0,
                        isConverting:false
                    };
                    //写入数据库
                    movieInfo.id = sqliteDB.movieInsert(movieInfo);
                    this.list.unshift(movieInfo);
                    Y.electron.ipcRenderer.send('downloadInfo',JSON.stringify({id:movieInfo.id, name:this.addName, m3u8Url: this.addM3u8Address, destPath:this.addDownloadPath}));
                    this.addName == '';
                    this.addM3u8Address == '';
                },
                selectDownloadPath:function(){
                    let that = this;
                    Y.electronRemote.dialog.showOpenDialog('',{properties :['openDirectory']}).then(result => {
                        if(!result.canceled){
                            that.addDownloadPath = result.filePaths[0];
                        }
                    }).catch(err => {
                    })
                    //Y.electron.dialog.showOpenDialog();
                }
            },
        }
        let appM3u8 = Vue.createApp(m3u8App).mount('#app');
        Y.api = {
                    addDownloadItem:function(movieInfo){
                        let movieInfoDefault = {
                            name: '',
                            m3u8Address: '',
                            downloadPath: '',
                            progress: '0%',
                            over: 0,
                            total: 0,
                            time: new Date().toLocaleString('chinese', { hour12: false }),
                            isConvert:0,
                            isConverting:false,
                            autoDownLoad:false
                        }
                        var movieInfo = {...movieInfoDefault,...movieInfo};
                        if (movieInfo.name == '') {
                            layer.msg('请输入电影名字');
                            return;
                        }
                        if (movieInfo.m3u8Address == '') {
                            layer.msg('请输入m3u8文件地址');
                            return;
                        }
                        if (movieInfo.downloadPath == '') {
                            layer.msg('请输入下载目录');
                            return;
                        }
                        let hasDownloadArray = _.filter(appM3u8.$data.list, { m3u8Address: movieInfo.m3u8Address });
                        if(hasDownloadArray.length>0){
                            layer.msg(hasDownloadArray[0].name+':'+ hasDownloadArray[0].m3u8Address+' 已经在下载列表中，请勿重复下载');
                            return;
                        };
                        //写入数据库
                        movieInfo.id = sqliteDB.movieInsert(movieInfo);
                        appM3u8.$data.list.unshift(movieInfo);
                        if(movieInfo.autoDownLoad){ //开启下载
                            Y.electron.ipcRenderer.send('downloadInfo',JSON.stringify({id:movieInfo.id, name:movieInfo.name, m3u8Url: movieInfo.m3u8Address, destPath:movieInfo.downloadPath}));
                        }
                    },
                    redownload:function(item){
                        //重新下载
                        let m3u8LocalPath = item.downloadPath + '/' + item.name + '/index.m3u8';
                        if(Y.fs.existsSync(m3u8LocalPath)){
                            Y.electron.ipcRenderer.send('downloadInfo', JSON.stringify({id:item.id, name: item.name, m3u8Url: m3u8LocalPath, destPath: item.downloadPath }));
                        }else{
                            Y.electron.ipcRenderer.send('downloadInfo', JSON.stringify({id:item.id, name: item.name, m3u8Url: item.m3u8Address, destPath: item.downloadPath }));
                        }
                    }

                }

        //Y.electron.ipcRenderer.send('downloadInfo',JSON.stringify({m3u8Url: 'https://v4.cdtlas.com/20211113/20urU8bN/index.m3u8',destPath:'D:\\m3u81'}));
        window.movieInfoCurr = {};
        movieUpdateFun = _.throttle(function () {
                // console.log(window.movieInfoCurr);
                sqliteDB.movieUpdate(window.movieInfoCurr);
            }, 100);

        Y.electron.ipcRenderer.on('process', (event, args) => {
                //更新下载进度
                var receiveData = JSON.parse(args);
                //D:\\m3u8/测试4/index.m3u8"
                var movieInfo = _.filter(appM3u8.$data.list, function(item){ return item.m3u8Address == JSON.parse(args).m3u8Url || (item.downloadPath + '/' + item.name + '/index.m3u8') == JSON.parse(args).m3u8Url; });
                if (movieInfo.length > 0) {
                    movieInfo[0].error = receiveData.error;
                    movieInfo[0].over = receiveData.over;
                    movieInfo[0].total = receiveData.total;
                    movieInfo[0].progress = ((receiveData.over / receiveData.total) * 100).toFixed(2) + '%';
                    window.movieInfoCurr = movieInfo[0];
                    // console.log(args,movieInfo[0].over, movieInfo[0].total);
                    movieUpdateFun();
                    if(movieInfo[0].error+movieInfo[0].over==movieInfo[0].total){
                        //如果下载结束,有失败的，则重新下载
                        if(movieInfo[0].error){
                            let needRetry = true;
                            if(movieInfo[0].retry && movieInfo[0].retry>5 && movieInfo[0].retry<11){ //重新下载5次,最多不超过10次
                                if(movieInfo[0].over/movieInfo[0].total>0.99){
                                    needRetry = false;
                                }
                            }
                            if(needRetry){
                                Y.api.redownload(movieInfo[0]);
                            }
                            movieInfo[0].retry||(movieInfo[0].retry=0);
                            movieInfo[0].retry++;
                        }
                    }
                    if(movieInfo[0].over=== movieInfo[0].total){
                        sqliteDB.movieUpdate(movieInfo[0]);
                    }
                };
            })
            Y.electron.ipcRenderer.on('convert', (event, args) => {
                //更新是否已经转换
                var receiveData = JSON.parse(args);
                var movieInfo = _.filter(appM3u8.$data.list, { m3u8Address: JSON.parse(args).m3u8Url });
                if (movieInfo.length > 0) {
                    Y.electronRemote.shell.showItemInFolder(movieInfo[0].downloadPath + '\\' + movieInfo[0].name + '\\' + movieInfo[0].name + '.mp4');
                    movieInfo[0].isConvert = 1;
                    movieInfo[0].isConverting = 0;
                    // console.logconsole.log(movieInfo[0]);
                    sqliteDB.movieUpdate(movieInfo[0]);
                };
            })
            $(document).on({
                'drop': function (e) {
                    e.preventDefault();
                },
                'dragleave': function (e) {
                    e.preventDefault();
                },
                'dragenter': function (e) {
                    e.preventDefault();
                },
                'dragover': function (e) {
                    e.preventDefault();
                }
            })
            $("body").on('drop',function(e){
                //                       
                        //  name: this.addName,
                        // m3u8Address: this.addM3u8Address,
                        // progress: '0%',
                        // downloadPath: this.addDownloadPath,
                        // over: 0,
                        // total: 0,
                        // time: new Date().toLocaleString('chinese', { hour12: false }),
                        // isConvert:0,
                        // isConverting:false
                //文件夹内是否有.m3u8文件//
                //console.log(e.originalEvent.dataTransfer.files[0]);
                let filesSelect = [];
                for(let i=0;i< e.originalEvent.dataTransfer.files.length;i++){
                    filesSelect.push(e.originalEvent.dataTransfer.files[i]);
                }
                filesSelect.sort(function (param1, param2) {
                    var num1 = '', num2 = '';
                    if (param1.name.match(/\d+/)) {
                        num1 = param1.name.match(/\d+/)[0] * 1
                    }
                    if (param2.name.match(/\d+/)) {
                        num2 = param2.name.match(/\d+/)[0] * 1
                    }
                    let rst = 0;
                    if(num1!='' && num2!=''){
                        rst = num2 - num1;
                    }else{
                        rst = param1.name.localeCompare(param2.name, "zh");
                    }
                    return rst;
                });
                for(let i=0;i< filesSelect.length;i++){
                    if(Y.fs.statSync(filesSelect[i].path).isDirectory()){
                        let files = Y.fs.readdirSync(filesSelect[i].path);
                        let m3u8FileArray = _.filter(files,function(val){
                                return val.indexOf('index.m3u8')!==-1;
                            });
                            if(m3u8FileArray.length>0){
                                let movieInfo = {
                                    name: Y.path.basename(filesSelect[i].path),
                                    m3u8Address: filesSelect[i].path+'/index.m3u8',
                                    progress: '0%',
                                    downloadPath: Y.path.dirname(filesSelect[i].path),
                                    over:0,
                                    total:0,
                                    time:new Date().toLocaleString('chinese', {hour12: false}),
                                    isConvert:0,
                                    isConverting:0
                                }
                                let overMovie = _.filter(appM3u8.$data.list, { m3u8Address: filesSelect[i].path + '/index.m3u8' });
                                if(overMovie.length>0){//如果已经存在勿重复添加
                                    layer.msg(overMovie[0].name + ':' + overMovie[0].m3u8Address + ' 已经在下载列表中，请勿重复下载');
                                }else{
                                    movieInfo.id = sqliteDB.movieInsert(movieInfo);
                                    appM3u8.$data.list.unshift(movieInfo);
                                }
                            }else{
                                layer.msg('文件夹内没有.m3u8文件');
                            }
                    }else{
                        if(Y.path.basename(filesSelect[i].path).indexOf('.m3u8')!==-1){
                            appM3u8.$data.addM3u8Address = filesSelect[i].path;
                            layer.msg('请继续输入电影名字和选择下载路径',function(){
                                $("[placeholder=请输入电影名字]").focus();
                            });
                        }else{
                            layer.msg('请拖入正确的m3u8文件');
                        };
                    }
                }
            })
            console.log('Y:',Y);
            Y.api.showDemo = function(){
                console.log(['单个添加示例：\n', `Y.api.addDownloadItem({
                        name: '电影名字',
                        m3u8Address: 'http://xxx.com/fdsafa.m3u8',
                        downloadPath: 'E:\\电影\\狂神魔尊',
                        })`
                    , '批量添加示例：\n', `Y.m3u8utils.undiciRequest('http://www.kudian20.com/index.php/vod/detail/id/11462.html').then(res=>{
                        //获取全部视频资源地址
                        let movies = $(res.data.toString()).find('a[href*=m3u8]');
                        movies.each((key,movieCurr)=>{
                            //将视频资源添加进列表
                            Y.api.addDownloadItem({
                                name:'狂神魔尊_'+$(movieCurr).attr('title'),
                                m3u8Address:$(movieCurr).attr('href'),
                                downloadPath:'E:/电影/狂神魔尊',
                                autoDownLoad:false //添加完成后是否自动开启下载，默认不开启
                            })
                        })
                        alert('添加成功');
                    })`
                    ,'二次解析批量添加示例:',` Y.m3u8utils.undiciRequest('http://fqzy.cc/index.php/vod/detail/id/89605.html').then(async (res) => {
                        //获取全部视频资源地址
                        let movies = $(res.data.toString()).find('[name=copy_sel]').parent();
                        console.log(movies);
                        let Promise
                        for (let i = 0; i < movies.length; i++) {
                            let res = await Y.m3u8utils.undiciRequest('https://dp.8b5q.cn/dplayer/?url=' + $(movies[i]).text().split('$')[1]);
                            res.data.toString().replace(/https.*.m3u8/, function (a, b) {
                                //将视频资源添加进列表
                                Y.api.addDownloadItem({
                                    name: '天龙八部_' + $(movies[i]).text().split('$')[0],
                                    m3u8Address: a,
                                    downloadPath: 'H:/电影/天龙八部',
                                    autoDownLoad: false //添加完成后是否自动开启下载，默认不开启
                                })

                            })
                        }
                    })`
                    ,`网址大全：番茄资源：http://fqzy.cc/
                    百度帮助中心：http://help.apibdzy.com/
                    88资源：http://zy.88jiexi.com/
                    605资源：http://www.765zy.com/
                    8090资源：http://zy.yilans.net:8090/help/
                    2A资源： https://zy.zcocc.com/
                    最新资源：https://www.zuixzy.com/help/
                    6u资源网：http://zy.ataoju.com
                    无尽资源网：http://wujinzy.com/
                    无尽资源网帮助中心：https://help.wujinapi.com/#SeaCms
                    无尽api：https://api.wujinapi.com/api.php/provide/vod/at/xmlsea/
                    KK资源：https://www.kkzy5.com/ 
                    KK资源api：https://kkzy.me/api.php/provide/vod/at/xmlsea/
                    酷点：http://kudian20.com/
                    酷点api：https://api.kuapi.cc/api.php/provide/vod/at/xml/
                    `
                ].join('\n'));
            }
                Y.api.gotProxy = async function(url){
                    //'https://api.web.360kan.com/v1/query/addef?ver=2&fmt=jsonp&t=2731472'
                    Y.electron.ipcRenderer.send('getPageContent',url);
                    let rst = async function(){
                        return new Promise((resolve,reject)=>{
                            Y.electron.ipcRenderer.on('getPageContentRst',(event,args)=>{
                                let rst = JSON.parse(args);
                                if(rst.isErr){
                                    reject(false)
                                }
                                if(!rst.isErr){
                                    resolve(rst.data)
                                }
                            })
                        });
                    }
                    return rst();
                }
                // fetchProxy('https://api.web.360kan.com/v1/query/addef?ver=2&fmt=jsonp&t=2731472').then((err,data)=>{
                //     console.log(err,data);
                // }).catch(err=>{
                //     console.log(err);
                // });

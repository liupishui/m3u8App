let Database = nodeRequire('better-sqlite3');
let fs = nodeRequire('fs');
let electronRemote = nodeRequire('@electron/remote');
let path = nodeRequire('path');

// 建议不要将数据放在exe文件夹内，防止升级时数据被删除.
// const DB_PATH = path.dirname(electronRemote.app.getPath('exe')) + '/data/';

var crypto = nodeRequire('crypto');
var md5 = crypto.createHash("md5");
md5.update(path.dirname(electronRemote.app.getPath('exe')));
var str=md5.digest('hex');
const DB_PATH = nodeRequire('os').homedir() + '/'+str+'/';

if(!fs.existsSync(DB_PATH)){
    fs.mkdirSync(DB_PATH, { recursive: true });
}

let createTable = function(){
    // console.log(this.exec('SELECT * FROM "main"."sqlite_master"'));
    // const stmt = this.prepare('ANALYZE foo.db;');
    // console.log(stmt.run());
    var sql = `
    CREATE TABLE if not exists "list" (
        "id" INTEGER NOT NULL,
        "name" TEXT,
        "m3u8Address" TEXT,
        "progress" TEXT,
        "downloadPath" TEXT,
        "over" TEXT,
        "total" TEXT,
        "time" TEXT,
        "isConvert" TEXT,
        PRIMARY KEY ("id")
        );
      `;
      this.exec(sql);
      return true;
}
//新增影片
let movieInsert = function(movieInfo){
    const stmt = this.prepare('INSERT INTO list (name, m3u8Address, progress, downloadPath, over, total, time, isConvert) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    return stmt.run(movieInfo.name, movieInfo.m3u8Address, movieInfo.progress, movieInfo.downloadPath, movieInfo.over, movieInfo.total, movieInfo.time, movieInfo.isConvert).lastInsertRowid;
};
//更新影片
//UPDATE "main"."list" SET "downloadPath" = '2' WHERE rowid = '1'
let movieUpdate = function (movieUpdateInfo){
    const stmt = this.prepare('UPDATE list set "progress" = ?, "over" = ?, "total" = ?, "isConvert" = ? where "m3u8Address" = ?');
    return stmt.run(movieUpdateInfo.progress, movieUpdateInfo.over, movieUpdateInfo.total, movieUpdateInfo.isConvert, movieUpdateInfo.m3u8Address).changes;
}
//查询所有信息
let movieGetAll = function(){
    return this.prepare('select * from list order by id desc').all();
}
//删除指定信息
let deleteMovieItem = function(movieInfo){
    // DELETE FROM "main"."list" WHERE rowid = 2
    const stmt = this.prepare('DELETE from list where "m3u8Address" = ?');
    return stmt.run(movieInfo.m3u8Address).changes;
}
function my_Database(options_input){
    options_input || (options_input={});
    let options_default={
        DB : DB_PATH+'/data.db',
    };
    options = {...options_default,...options_input};
    let ReturnDB = new Database(options.DB,options);
    ReturnDB.pragma('journal_mode = WAL');

    //创建基础表
    // ReturnDB.__proto__.createTable = function () {
    //     createTable.call(ReturnDB, arguments[0]);
    // };
    createTable.call(ReturnDB);
    //日志插入
    ReturnDB.__proto__.movieInsert = function(){
        return movieInsert.call(ReturnDB,arguments[0]);
    };
    ReturnDB.__proto__.movieUpdate = function () {
        return movieUpdate.call(ReturnDB, arguments[0]);
    }
    ReturnDB.__proto__.movieGetAll = function () {
        return movieGetAll.call(ReturnDB, arguments[0]);
    }
    ReturnDB.__proto__.deleteMovieItem = function(){
        return deleteMovieItem.call(ReturnDB,arguments[0]);
    }
    return ReturnDB;
}

module.exports = my_Database
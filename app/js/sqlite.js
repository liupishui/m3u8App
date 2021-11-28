let Database = nodeRequire('better-sqlite3');
let fs = nodeRequire('fs');
const DB_PATH = nodeRequire('os').homedir()+'/jiahengData/';

if(!fs.existsSync(DB_PATH)){
    fs.mkdirSync(Y.os.homedir()+'/jiahengData/');
}

let createTable = function(){
    // console.log(this.exec('SELECT * FROM "main"."sqlite_master"'));
    // const stmt = this.prepare('ANALYZE foo.db;');
    // console.log(stmt.run());
    var sql = `CREATE TABLE if not exists "log" (
        "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        "time" text NOT NULL,
        "msg" text NOT NULL DEFAULT NULL,
        "error" integer NOT NULL DEFAULT 0,
        "type" TEXT
      );
      CREATE TABLE if not exists "guanzhuang" (
        "id" integer NOT NULL PRIMARY KEY AUTOINCREMENT,
        "type" text,
        "Code" TEXT,
        "device_id" text,
        "CustomerNum" text,
        "UseNum" text,
        "FillMODE" TEXT,
        "FillErrMODE" TEXT,
        "actualJingZweight" text,
        "actualnetweight" text,
        "actualbottleweight" text,
        "actualtotalweight" text,
        "actualSetweight" text,
        "TimeStart" TEXT,
        "Time" text,
        "token" TEXT
      );
      `;
      this.exec(sql);
      return true;
}
let logInsert = function(logObj){
    const stmt = this.prepare('INSERT INTO log (time, msg, error, type) VALUES (?, ?, ?, ?)');
    return stmt.run(logObj.time, logObj.msg, logObj.error, logObj.type).changes;
};
function my_Database(options_input){
    options_input || (options_input={});
    let options_default={
        DB : DB_PATH+'/foo.db',
    };
    options = {...options_default,...options_input};
    let ReturnDB = new Database(options.DB,options);

    //创建基础表
    ReturnDB.__proto__.createTable = function(){
        createTable.call(ReturnDB,arguments[0]);
    };

    //日志插入
    ReturnDB.__proto__.logInsert = function(){
        logInsert.call(ReturnDB,arguments[0]);
    };
    return ReturnDB;
}

module.exports = my_Database
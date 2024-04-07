let m3u8Utils = require('m3u8utils');
process.on('message', function (msg) {
    m3u8Utils.m3u8Convert(msg.destPath + '\\' + msg.name + '\\input.txt', msg.destPath + '\\' + msg.name + '\\' + msg.name + '.mp4').then(destPath => {
        process.send(msg);
    });
});

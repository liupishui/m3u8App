// console.log('child pid: ' + process.pid);
let m3u8Utils = require('m3u8utils');
// console.log(m3u8Utils);

process.on('message', function(msg){
    let downloadNum = 0;
    let errNum = 0;
    m3u8Utils.downloadM3u8(msg.m3u8Url, msg.destPath+'/'+msg.name+'/', function (mediaData, TsInfo, pathTarget, segmentsOrder, parseM3u8RstSegmentsOrg, TsInfoKeyMethod, cryptoKey, cryptoIv) {
        let errorCurr = {};
        if(mediaData.error){
            errNum++;
            // if(downloadNum<10){
            //     console.log('downloadNum:'+downloadNum);
            // }    
            // var str_next = '░', str_over ='█' ,total = 80;
            // var str_over_length = parseInt(downloadNum / parseM3u8RstSegmentsOrg.length * 80);
            // log((downloadNum / parseM3u8RstSegmentsOrg.length * 100).toFixed(2)+'%' + str_over.repeat(str_over_length) + str_next.repeat(80 - str_over_length) + downloadNum + '/' + parseM3u8RstSegmentsOrg.length);
            if(TsInfoKeyMethod){//加密的情况解密失败从成功的里面减去一个(因为会解密的时候会走这个方法)
                downloadNum--;
            }
            errorCurr = mediaData.error;
        }else{
            downloadNum++;
        }
        process.send({error:errNum, errorInfo:errorCurr, over: downloadNum, total: parseM3u8RstSegmentsOrg.length, m3u8Url: msg.m3u8Url });
        return mediaData;
    })
    
    // console.log('child get message: ' + JSON.stringify(msg));
});

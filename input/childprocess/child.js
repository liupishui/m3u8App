// console.log('child pid: ' + process.pid);
let m3u8Utils = require('m3u8utils');
// console.log(m3u8Utils);
let CryptoJS = require('crypto-js');
let BASE64 = require('../lib/base64.js');
let undici = require('undici');
function decrypt(text,base64) {//非常重要
      var decrypt = CryptoJS.TripleDES.decrypt(text, base64, {
          mode: CryptoJS.mode.ECB,
          padding: CryptoJS.pad.Pkcs7
      });
      var parseData = decrypt.toString(CryptoJS.enc.Utf8);
      return BASE64.decoder(parseData)
  }

process.on('message', function(msg){
    let downloadNum = 0;
    let errNum = 0;
    m3u8Utils.downloadM3u8(msg.m3u8Url, msg.destPath+'/'+msg.name+'/', function (mediaData, TsInfo, pathTarget, segmentsOrder, parseM3u8RstSegmentsOrg, TsInfoKeyMethod, cryptoKey, cryptoIv) {
        //解密示例开始
        //解密示例1，视频网站https://xchina.co/
        // if(TsInfo.uri.indexOf('playhls.com')!==-1){
        //     let options={
        //         retry:3,//重试次数
        //         bodyTimeout:30000,
        //         headersTimeout:30000,
        //         maxRedirections:3,//最大跳转次数,如301
        //         headers:{
        //             "user-agent":"Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.5359.95 Safari/537.36",
        //             "Referer":"https://xchina.co",
        //             "Origin":"https://xchina.co",
        //             "Host":"s1.playhls.com",
        //         }
        //     };
        //     try{
        //         let response = await undici.request(TsInfo.key.uri,options);
        //         if(response.statusCode===200){
        //             let dataAll = [];
        //             for await (const data of response.body) {
        //                 dataAll.push(data);
        //             }
        //             let BufferDataAll = Buffer.concat(dataAll);
        //             console.log(BufferDataAll.length);
        //         }
    
        //     }catch(e){
        //         console.log(e);
        //     }
        // }
        // 视频网站https://k.cnki.net/
        if(cryptoKey){
            if(cryptoKey.length!==16){
                //如果不等于16
                var key = "YUVQc1JtUy9XMXR1WkVta3RkV3RDN0FMY0U4VkJHSVY=";
                    key = BASE64.decoder(key);
                    var base64 = CryptoJS.enc.Utf8.parse(key);
                    let cryptoKeyTrue = decrypt(Buffer.from(cryptoKey).toString(),base64);//真正的cryptoKey
                    mediaData.cryptoKey = new Uint8Array(Buffer.from(cryptoKeyTrue));
            }
        }
        //解密示例结束
        return mediaData;
    },
    function(mediaData, TsInfo, pathTarget, segmentsOrder, parseM3u8RstSegmentsOrg, TsInfoKeyMethod, cryptoKey, cryptoIv){
        let errorCurr = {};
        if(mediaData.error){
            errNum++;
            // if(downloadNum<10){
            //     console.log('downloadNum:'+downloadNum);
            // }    
            // var str_next = '░', str_over ='█' ,total = 80;
            // var str_over_length = parseInt(downloadNum / parseM3u8RstSegmentsOrg.length * 80);
            // log((downloadNum / parseM3u8RstSegmentsOrg.length * 100).toFixed(2)+'%' + str_over.repeat(str_over_length) + str_next.repeat(80 - str_over_length) + downloadNum + '/' + parseM3u8RstSegmentsOrg.length);
            errorCurr = mediaData.error;
        }else{
            downloadNum++;
        }
        process.send({error:errNum, errorInfo:errorCurr, over: downloadNum, total: parseM3u8RstSegmentsOrg.length, m3u8Url: msg.m3u8Url });
    })
    
    // console.log('child get message: ' + JSON.stringify(msg));
});

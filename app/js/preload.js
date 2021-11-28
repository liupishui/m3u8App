window.$ = require('./jquery.js');
const ipcRenderer = require('electron').ipcRenderer;
let urlParse = require('url-parse');
let querystring = require('querystring');
let URLOBJ = urlParse(window.location.href,true);
window.onload = function(){
    $('html,body').animate({scrollTop:10000},2000);
    setTimeout(()=>{
        if (window.location.href.indexOf('dianshi/list') !== -1 || window.location.href.indexOf('dianying/list') !== -1 || window.location.href.indexOf('zongyi/list') !== -1 || window.location.href.indexOf('dongman/list') !== -1) {
            let data = { screen: [], list: [], page: '' };
            $(".filter-row-wrap").each(function () {
                let screenCurr = {};
                screenCurr.type = $(".filter-label", this).text();
                screenCurr.item = [];
                $(".filter-item", this).each(function () {
                    screenCurr.item.push({
                        active: $(this).hasClass('active') ? 1 : 0,
                        text: $.trim($(this).text()),
                        link: '?m=' + encodeURIComponent($(this).prop('href').replace(/https:\/\/www\.360kan\.com\//, ''))
                    });
                });
                data.screen.push(screenCurr);
            });
            $(".videos .feature-column").each(function () {
                var item = {};
                item.name = $.trim($(".title", this).text());
                item.link = '?m=' + encodeURIComponent($("a", this).prop('href').replace(/https:\/\/www\.360kan\.com\//, '')),
                    item.note = $.trim($(".right-down-text", this).text());
                item.img = $("img", this).prop('src');
                data.list.push(item);
            })
            $('.pagination button').each(function () {
                if ($.trim($(this).text()).indexOf('上一页') !== -1) {
                    URLOBJ.query.pageno = URLOBJ.query.pageno - 1;
                    let urlCurr = URLOBJ.pathname + '?' + querystring.stringify(URLOBJ.query);
                    data.page += "<a href='?m=" + encodeURIComponent(urlCurr) + "'>上一页<a>"
                } else if ($.trim($(this).text()).indexOf('下一页') !== -1) {
                    URLOBJ.query.pageno = URLOBJ.query.pageno - 0 + 1;
                    let urlCurr = URLOBJ.pathname + '?' + querystring.stringify(URLOBJ.query);
                    data.page += "<a href='?m=" + encodeURIComponent(urlCurr) + "'>上一页</a>"
                } else {
                    URLOBJ.query.pageno = $.trim($(this).text());
                    let urlCurr = URLOBJ.pathname + '?' + querystring.stringify(URLOBJ.query);
                    if ($(this).hasClass('active')) {
                        data.page += "<span>" + $.trim($(this).text()) + "</span>"
                    } else {
                        data.page += "<a href='?m=" + encodeURIComponent(urlCurr) + "'>" + $.trim($(this).text()) + "</a>"
                    }
                }
            });
            $('html,body').animate({scrollTop:0},1);
            ipcRenderer.sendToHost('currentHtml', JSON.stringify(data));
        }
    },2000);
    if(window.location.href.indexOf('/tv/')!==-1){
        //电视剧
        //https://www.360kan.com/tv/QLNsan7kTz0sN3.html
        console.log('/v1/detail?cat=2&id='+ window.location.href.substr(window.location.href.lastIndexOf('/')+1).split('.')[0] +'&callback=__jp0');
        $.get('https://api.web.360kan.com/v1/detail?cat=2&id='+ window.location.href.substr(window.location.href.lastIndexOf('/')+1).split('.')[0] +'&callback=__jp0',function(data){
            console.log(data);
        });
    }
    if(window.location.href.indexOf('/m/')!==-1){
        //电影
        //https://www.360kan.com/m/hqTnYRH6RXP2Tx.html
    }
    if(window.location.href.indexOf('/va/')!==-1){
        //综艺
        //https://www.360kan.com/va/Zc5pbnNz8ZYCET.html
    }
    if(window.location.href.indexOf('/et/')!==-1){
        //动漫
        //https://www.360kan.com/et/OkXsbcKkLoO2CT.html
    }
}

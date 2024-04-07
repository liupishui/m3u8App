let path = require('path'),fs=require('fs');
let __dirname_app = path.dirname(__dirname).replace(/\\/g,'/')+'/';
require('electron').webFrame.executeJavaScript('window.__dirname_app = "' + __dirname_app + '"');

//解决页面内alert/confirm后 input无法获得焦点
window.alert = function (message) {
    var options = {
        type: 'warning',
        buttons: ["确定"],
        defaultId: 0,
        cancelId: 0,
        detail: message,
        message: ''
    }
    Y.electronRemote.dialog.showMessageBoxSync(null, options)
}
window.confirm = function (message,buttons) {
    var buttonDefault = ['取消'];
    let buttonsRst = ['取消','确定'];
    if(buttons){
        buttonsRst = [...buttonDefault,...buttons];
    }
    const buttonIdx = Y.electronRemote.dialog.showMessageBoxSync(null, {
        type: 'question',
        buttons: buttonsRst,
        defaultId: 1,
        cancelId: 0,
        detail: message,
        message: ''
    });
    return buttonIdx;
};

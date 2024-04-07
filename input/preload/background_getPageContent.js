const ipcRenderer = require('electron').ipcRenderer;
var isSend = false;
window.requestAnimationFrame(function(){
    if(isSend===false){
        if(document && document.addEventListener){
            isSend = true;
            document.addEventListener('DOMContentLoaded', function(){
                ipcRenderer.send('getPageContentEnd','<html>'+document.documentElement.innerHTML+'</html>');
            }, false)
        }
    }
    
});

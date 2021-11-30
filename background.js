//解决页面内alert/confirm后 input无法获得焦点
window.alert = function (message) {
    var options = {
        type: 'warning',
        buttons: ["Ok"],
        defaultId: 0,
        cancelId: 0,
        detail: message,
        message: ''
    }
    Y.electron.remote.dialog.showMessageBoxSync(null, options)
}
window.confirm = function (message) {
    const buttonIdx = Y.electron.remote.dialog.showMessageBoxSync(null, {
        type: 'question',
        buttons: ['OK', 'Cancel'],
        defaultId: 0,
        cancelId: 1,
        detail: message,
        message: ''
    });
    return buttonIdx === 0;
};

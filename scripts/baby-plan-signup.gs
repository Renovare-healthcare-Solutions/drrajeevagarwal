function doPost(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    sh.appendRow([
      Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm'),
      String(d.name || '').slice(0, 100),
      String(d.email || '').slice(0, 200),
      d.updates || 'no',
      d.anonymous_answers || 'no',
      d.page || '',
      String(d.source || '').slice(0, 300)
    ]);
    return ContentService.createTextOutput('ok');
  } finally { lock.releaseLock(); }
}

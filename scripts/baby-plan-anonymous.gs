function doPost(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var row = [d.anon_id, d.date, d.when, d.stage, d.children, d.her_age, d.his_age, d.her_bmi, d.his_bmi,
               d.miscarriages, d.regular, d.done, d.not_applicable, d.steps_done, d.steps_na];
    var n = sh.getLastRow() - 1, i = -1;
    if (n > 0) { i = sh.getRange(2, 1, n, 1).getValues().map(function (r) { return r[0]; }).indexOf(d.anon_id); }
    if (i > -1) sh.getRange(i + 2, 1, 1, row.length).setValues([row]); else sh.appendRow(row);
    return ContentService.createTextOutput('ok');
  } finally { lock.releaseLock(); }
}

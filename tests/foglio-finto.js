/* Un finto Google Sheets con lo script del foglio (apps-script/Rachide.gs) caricato:
   serve ai test dello script e a quelli che provano il giro app -> foglio -> app. */
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function finto(segreto) {
  const fogli = {};
  function Foglio(nome) { this.nome = nome; this.d = []; this.formati = 0; }
  Foglio.prototype.getLastRow = function () { return this.d.length; };
  Foglio.prototype.getLastColumn = function () { return this.d.reduce((m, r) => Math.max(m, r.length), 0); };
  Foglio.prototype.clearContents = function () { this.d = []; };
  Foglio.prototype.deleteRow = function (r) { this.d.splice(r - 1, 1); };
  Foglio.prototype.getRange = function (r, c, nr, nc) {
    const f = this;
    return {
      getDisplayValues() { const o = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) { const v = (f.d[r - 1 + i] || [])[c - 1 + j]; row.push(v === undefined ? '' : String(v)); } o.push(row); } return o; },
      setValues(v) { v.forEach((row, i) => { f.d[r - 1 + i] = f.d[r - 1 + i] || []; row.forEach((x, j) => { f.d[r - 1 + i][c - 1 + j] = x; }); }); },
      setNumberFormat() { f.formati++; }
    };
  };
  const ss = { getSheetByName: n => fogli[n] || null, insertSheet: n => (fogli[n] = new Foglio(n)) };
  const props = {}; if (segreto !== undefined) props.SEGRETO = segreto;
  const cartelle = {};
  function iter(a) { let i = 0; return { hasNext: () => i < a.length, next: () => a[i++] }; }
  const ctx = {
    SpreadsheetApp: { getActive: () => ss },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = v; }, getProperties: () => Object.assign({}, props) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json', JAVASCRIPT: 'js', TEXT: 'text' }, createTextOutput: s => ({ s, setMimeType(m) { this.m = m; return this; } }) },
    Utilities: { getUuid: () => 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', formatDate: () => '01/11/2026' },
    Logger: { log() {} }, Session: { getScriptTimeZone: () => 'Europe/Rome' },
    DriveApp: { getFilesByName: () => ({ hasNext: () => false }), getFoldersByName: n => iter(cartelle[n] ? [cartelle[n]] : []) }, MimeType: { GOOGLE_DOCS: 'doc' }, DocumentApp: {},
    ScriptApp: { getService: () => ({ getUrl: () => 'https://script.google.com/macros/s/X/exec' }) },
    JSON, Object, Array, String
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'apps-script', 'Rachide.gs'), 'utf8'), ctx);
  ctx.__fogli = fogli; ctx.__props = props;
  ctx.__cartella = (nome, files) => { cartelle[nome] = { getFiles: () => iter(files) }; };
  return ctx;
}
const post = (ctx, body) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(body) } }).s);
const get = (ctx, p) => ctx.doGet({ parameter: p });

module.exports = { finto, post, get };

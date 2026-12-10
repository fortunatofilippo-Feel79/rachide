const test = require('node:test');
const assert = require('node:assert/strict');
const { carica } = require('./carica');

/* 5.7 (10/12/2026): il Coach tiene il lavoro col coach (proposta, collegamento,
   briefing, aggiornamenti del piano). Le impostazioni stanno dietro l'ingranaggio. */

test('il Coach mostra il lavoro col coach, non le impostazioni', () => {
  const c = carica();
  const h = c.viewCoach();
  assert.match(h, /class="ingr" data-a="cimp"/);
  assert.match(h, /Collegamento al foglio/);
  assert.match(h, /data-a="brief"/);
  assert.match(h, /Aggiornamenti del piano/);
  for (const via of ['Congelamento', 'Dischi di casa', 'Gradino di carico', 'Ultimo backup', 'Versione dell\'app'])
    assert.ok(!h.includes(via), via + ' non deve stare nella pagina principale');
  assert.ok(!/undefined|NaN/.test(h));
});

test('l\'ingranaggio apre le impostazioni, il tasto Coach torna indietro', () => {
  const c = carica();
  c.COACH_IMP = true;
  const h = c.viewCoach();
  for (const ci of ['Come funziona', 'Congelamento', 'Gradino di carico', 'Dischi di casa', 'Ultimo backup', 'Salvataggio', 'Versione dell\'app'])
    assert.ok(h.includes(ci), ci);
  assert.match(h, /data-a="cimp" aria-label="Torna al Coach">‹ Coach/);
  for (const a of ['freeze', 'passo1', 'dischi', 'tsv', 'dlj', 'imp', 'stest', 'aggiorna']) assert.match(h, new RegExp('data-a="' + a + '"'));
  assert.ok(!/undefined|NaN/.test(h));
});

test('backup scaduto: l\'avviso resta visibile nel Coach e porta alle impostazioni', () => {
  const c = carica();
  c.S.lastBackup = null; c.S.installed = '01/09/2026';
  assert.ok(c.backupState().due);
  assert.match(c.viewCoach(), /class="flag stop mt12 w100 ta-l" data-a="cimp"><b>!<\/b><div><b>Backup da fare<\/b> \(mai fatto\)/);
  c.S.lastBackup = c.today();
  assert.ok(!/Backup da fare/.test(c.viewCoach()));
});

test('storico modifiche: le ultime 3, poi «Mostra tutte»', () => {
  const c = carica();
  c.S.patches = Array.from({ length: 5 }, (_, i) => ({ nota: 'modifica ' + i, ts: '0' + (i + 1) + '/12/2026', ops: [{}] }));
  let h = c.viewCoach();
  assert.match(h, /Storico modifiche · 5/);
  assert.ok(h.includes('modifica 4') && h.includes('modifica 2') && !h.includes('modifica 1'));
  assert.match(h, /data-a="csto">Mostra tutte \(5\)/);
  c.COACH_STO = true;
  h = c.viewCoach();
  assert.ok(h.includes('modifica 0'));
  assert.match(h, /Mostra solo le ultime 3/);
});

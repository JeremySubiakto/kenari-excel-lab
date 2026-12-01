#!/usr/bin/env node
/*
 * Kicau, end to end, in a private headless Chrome with the real engine from the CDN:
 *   1. every mission's answer battery (solutions and alternatives pass, traps and typed answers fail, each with its own code)
 *   2. a full week one on a phone: first run, a wrong answer, hints, every request, the macro, the promotion
 *   3. the laptop layout of the desk, a chat, notes and career
 * Screenshots go to KENARI_SHOTS (default: the system temp folder).
 *   node --no-warnings scripts/dev/kicau-e2e.mjs
 * Serves on port 8766 for the length of the run, and closes only the browser it started.
 */
import { launch, BASE, OUT, sleep } from './cdp.mjs';
import { startServer } from './serve.mjs';

const stop = await startServer(8766);
const b = await launch();
let fails = 0, passes = 0;
const ok = (c, name, extra) => { if (c) passes++; else { fails++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 400)); } };
const ready = async (p) => { for (let i = 0; i < 450; i++) { if (await p.ev(`document.documentElement.dataset.engine || ''`)) return p.ev(`document.documentElement.dataset.engine`); await sleep(100); } return 'timeout'; };
const until = async (p, expr, ms = 8000) => { for (let i = 0; i < ms / 50; i++) { if (await p.ev(expr)) return true; await sleep(50); } return false; };
const tap = async (p, sel) => {
  const pos = await p.ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!pos) return false;
  await sleep(40);
  await p.clickAt(pos.x, pos.y);
  await sleep(80);
  return true;
};
const openK = async (p, path) => { await p.go(BASE + path, 300); await until(p, `!!document.querySelector('#app') && document.querySelector('#app').children.length > 0`, 15000); await sleep(150); };
/* After a request closes, the finished sheet waits for Continue. checkStill also proves nothing moves on by itself. */
const pressContinue = async (p, name, checkStill) => {
  const held = await p.ev(`window.__kicau.ST.hold`);
  if (!held) return;
  const from = await p.ev(`window.__kicau.LIST.find((x) => x.id === window.__kicau.ST.hold).from`);
  if ((await p.ev(`location.hash`)) !== '#chat-' + from) await p.ev(`location.hash = '#chat-${from}'`);
  ok(await until(p, `!!document.querySelector('.dock.review [data-continue]')`), name + ': the finished sheet waits for Continue', held);
  if (checkStill) {
    await sleep(2500);
    ok(await p.ev(`window.__kicau.ST.hold === ${JSON.stringify(held)} && !!document.querySelector('.dock.review')`), name + ': nothing moves on without Continue');
  }
  await tap(p, '.dock.review [data-continue]');
  ok(await until(p, `!window.__kicau.ST.hold`), name + ': Continue moves on');
};
/* The Request closed card keeps its full height and its bottom can be scrolled into view. */
const doneWhole = `(() => { const d = [...document.querySelectorAll('.done')].pop(); const w = document.getElementById('wall'); if (!d || !w) return false; w.scrollTop = w.scrollHeight; const a = d.getBoundingClientRect(), b = w.getBoundingClientRect(); return d.clientHeight >= d.scrollHeight - 1 && a.bottom <= b.bottom + 1; })()`;
const locked = async (p, name) => { const s = await p.scrollInfo(); ok(s.doc <= s.vh + 1 && s.sw <= s.cw + 1, name + ': the page itself does not scroll', s); };
const inView = async (p, sel, name) => {
  const r = await p.ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, vh: innerHeight, vw: innerWidth }; })()`);
  ok(r && r.top >= -1 && r.bottom <= r.vh + 1 && r.left >= -1 && r.right <= r.vw + 1, name + ': ' + sel + ' is on screen', r);
};

/* ---------- 1. The answer battery ---------- */
{
  const p = await b.page();
  await p.viewport(1366, 768, { mobile: false, dpr: 1 });
  await openK(p, '/index.html?fast&reset');
  ok(await ready(p) === 'ready', 'the engine loads');
  const report = await p.ev(`(async () => {
    const K = window.__kicau; await K.engine;
    const out = [];
    for (const m of K.LIST.filter((x) => x.kind === 'formula')) {
      const run = K.run(m), J = (f) => K.Check.judge(m, f, run);
      const solved = run(m.solution, 'base');
      out.push({ id: m.id, what: 'solution', f: m.solution, v: J(m.solution), solved });
      for (const a of m.alts || []) out.push({ id: m.id, what: 'alt', f: a, v: J(a) });
      for (const t of m.traps || []) out.push({ id: m.id, what: 'trap', want: t.code, f: t.formula, v: J(t.formula) });
      out.push({ id: m.id, what: 'typed', want: 'typed', f: String(solved), v: J(String(solved)) });
      if (!m.fill && !m.spill) { const frozen = typeof solved === 'number' ? '=' + solved : '="' + solved + '"'; out.push({ id: m.id, what: 'frozen', want: 'frozen', f: frozen, v: J(frozen) }); }
      if (m.frozenTry) out.push({ id: m.id, what: 'frozen try', want: 'frozen', f: m.frozenTry, v: J(m.frozenTry) });
      if (m.cells.B1 && m.solution.includes(',B1)')) { const named = m.solution.replace(/,B1\\)/, ',"' + m.cells.B1 + '")'); out.push({ id: m.id, what: 'frozen name', want: 'frozen', f: named, v: J(named) }); }
    }
    return out;
  })()`);
  for (const r of report) {
    if (r.what === 'solution') { ok(r.v.state === 'pass', `${r.id} solution passes`, r); ok(typeof r.solved === 'number' || typeof r.solved === 'string', `${r.id} solution has a value`, r); }
    else if (r.what === 'alt') ok(r.v.state === 'pass', `${r.id} alternative passes: ${r.f}`, r);
    else ok(r.v.state === 'wrong' && r.v.code === r.want, `${r.id} ${r.what} gives ${r.want}: ${r.f}`, r.v);
  }
  const extra = await p.ev(`(() => {
    const K = window.__kicau, m = K.LIST[0], J = (f) => K.Check.judge(m, f, K.run(m));
    const long = '=' + Array.from({ length: 20 }, (_, i) => 'D' + (5 + i)).join('+');
    return { long: J(long), open: J('=SUM(D5:D24'), typo: J('=SUMM(D5:D24)'), empty: J('=') };
  })()`);
  ok(extra.long.code === 'technique', '1.1 adding cells one by one asks for SUM', extra.long);
  ok(extra.open.state === 'error' && extra.open.fix, 'an open bracket comes with a fix', extra.open);
  ok(extra.typo.state === 'error' && /SUM/.test(extra.typo.fix && extra.typo.fix.formula), 'a typo comes with a fix', extra.typo);
  ok(extra.empty.state === 'empty', 'an empty formula is caught', extra.empty);
  ok(p.errors.length === 0, 'no console errors in the battery', p.errors);
}

/* ---------- 2. Week one on a phone ---------- */
{
  const N = 'phone';
  const p = await b.page();
  await p.viewport(390, 720, { mobile: true, dpr: 2 });
  await p.android();
  await openK(p, '/index.html?fast&reset');
  ok(await p.ev(`!!document.querySelector('.welcome')`), 'first run opens the welcome');
  ok(await p.ev(`document.getElementById('go').disabled`), 'the desk waits for a name');
  ok(await p.ev(`document.documentElement.dataset.v`) === 'b' && await p.ev(`document.querySelector('[data-mood="b"]').getAttribute('aria-pressed')`) === 'true', 'Kenari Yellow is the default mood');
  await locked(p, N + ' welcome');
  await p.shot('kicau-phone-welcome');
  await p.ev(`(() => { const i = document.getElementById('wname'); i.value = 'Rani'; i.dispatchEvent(new Event('input')); })()`);
  await tap(p, '[data-mood="a"]');
  ok(!(await p.ev(`document.getElementById('go').disabled`)), 'a name and a mood unlock the desk');
  await tap(p, '#go');
  await sleep(150);
  ok(await p.ev(`location.hash`) === '#desk', 'the desk opens');
  ok(/Rani/.test(await p.ev(`document.querySelector('.hello h1').textContent`)), 'the desk greets the learner by name');
  ok(await p.ev(`!!document.querySelector('.toast')`), 'Tika’s first message arrives as a notification');
  await ready(p);
  await locked(p, N + ' desk');
  await p.shot('kicau-phone-home');

  await p.ev(`location.hash = '#chat-tika'`);
  ok(await until(p, `!window.__kicau.ST.missions['1.1'] || !document.querySelector('.typingb') && document.querySelectorAll('.mentor.lesson').length > 0`), 'Tika’s request and Sari’s lesson play in');
  await sleep(150);
  await locked(p, N + ' chat');
  await inView(p, '#send', N + ' chat');
  await inView(p, '#fx', N + ' chat');
  const small = await p.ev(`[...document.querySelectorAll('#keys button, #chips button, .send, .coffee, thead button, .chathd a')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 38 || r.width < 38); }).map((e) => e.textContent.trim() + ':' + Math.round(e.getBoundingClientRect().height))`);
  ok(small.length === 0, 'tap targets are large enough', small);
  ok(await p.ev(`document.getElementById('fx').getAttribute('inputmode')`) === 'none', 'tapping the grid does not raise the phone keyboard');
  ok(await p.ev(`[...document.querySelectorAll('#keys button:not(.wd)')].every((b) => getComputedStyle(b).fontVariantLigatures === 'none')`), 'formula chips show <= as typed, not as one sign');
  ok(await p.ev(`document.getElementById('fx').value`) === '=SUM(', 'the formula starts with SUM(');
  /* Build the wrong answer by tapping, as a learner would. */
  await tap(p, 'button[data-col="E"]');
  await tap(p, '#keys button[data-key=")"]');
  ok(await p.ev(`document.getElementById('fx').value`) === '=SUM(E5:E24)', 'tapping a column letter inserts its range', await p.ev(`document.getElementById('fx').value`));
  ok(await p.ev(`document.querySelector('#gw td[data-ref="E10"]').className.includes('k0')`), 'the range lights up in the grid');
  ok(await p.ev(`!!document.querySelector('#paint .p0')`), 'the reference is colored in the formula bar');
  await p.shot('kicau-phone-task');
  /* Full screen sheet: the small chat floats over it. */
  await tap(p, '#dockbig');
  ok(await until(p, `document.getElementById('dock').classList.contains('full') && getComputedStyle(document.getElementById('mini')).display !== 'none'`), 'phone: the full screen sheet has a small chat button');
  await tap(p, '#minipill');
  ok(await until(p, `/Request 1\.1/.test(document.getElementById('miniask').textContent) && document.querySelectorAll('#minilog .mm').length > 0`), 'phone: the small chat shows the request and Tika’s messages');
  await inView(p, '#miniclose', 'phone small chat');
  await sleep(400);
  await p.shot('kicau-phone-mini');
  await tap(p, '#miniclose');
  await tap(p, '#dockbig');
  ok(await until(p, `!document.getElementById('dock').classList.contains('full')`), 'phone: the sheet goes back to its usual size');
  await tap(p, '#send');
  ok(await until(p, `[...document.querySelectorAll('.b.them')].some((b) => /Net \\(Rp\\)/.test(b.textContent) && /cartons\\?/i.test(b.textContent))`), 'Tika replies in character to the rupiah mistake');
  ok(await until(p, `!!document.querySelector('.mentor.warn')`), 'Sari explains the mistake');
  ok(await p.ev(`document.querySelector('#gw td[data-ref="B2"]').className`) === 'miss', 'the answer cell shows the wrong value');
  await p.shot('kicau-phone-notyet');
  /* A coffee. */
  await tap(p, '#coffee');
  ok(await until(p, `[...document.querySelectorAll('.mentor')].some((m) => /Coffee with Mbak Sari/.test(m.textContent))`), 'a coffee brings a hint');
  ok(await p.ev(`document.querySelector('#coffee i').textContent`) === '2', 'a coffee is used');
  /* An open bracket is caught before it is sent. */
  await p.ev(`window.__kicau.setFormula('=SUM(D5:D24')`);
  await tap(p, '#send');
  ok(await until(p, `[...document.querySelectorAll('.mentor.warn')].some((m) => /before you send/.test(m.textContent))`), 'an open bracket is caught before sending');
  await tap(p, '[data-fix]');
  ok(await p.ev(`document.getElementById('fx').value`) === '=SUM(D5:D24)', 'the fix closes the bracket');
  await tap(p, '#send');
  ok(await until(p, `!!document.querySelector('.done')`), 'the right answer closes the request');
  ok(await p.ev(`window.__kicau.ST.closed.includes('1.1')`), '1.1 is saved as closed');
  await sleep(300);
  ok(await p.ev(doneWhole), 'phone: the Request closed card is shown whole');
  await p.shot('kicau-phone-pass');
  ok(await until(p, `!!document.querySelector('.dock.review .fxro')`), 'phone: the finished sheet stays up after 1.1 closes');
  ok(/SUM\(D5:D24\)/.test(await p.ev(`document.querySelector('.dock.review .fxro').textContent`)), 'phone: the review shows the formula that solved it');
  await p.shot('kicau-phone-review');
  await pressContinue(p, 'phone 1.1', true);

  /* The rest of the week. */
  for (let guard = 0; guard < 200; guard++) {
    const m = await p.ev(`(() => { const c = window.__kicau.current(); return c ? { id: c.id, from: c.from, kind: c.kind, solution: c.solution, want: c.want, steps: c.solutionSteps, line: c.solutionLine, choices: c.choices, valuesOnly: !!c.valuesOnly, pivotCheck: !!c.pivotCheck, pairs: !!c.pairs, gpd: !!c.gpd, altInputs: !!c.altInputs, inputs: c.inputs } : null; })()`);
    if (!m) break;
    await pressContinue(p, 'phone ' + m.id, false);
    if ((await p.ev(`location.hash`)) !== '#chat-' + m.from) await p.ev(`location.hash = '#chat-${m.from}'`);
    ok(await until(p, `!document.querySelector('.typingb') && [...document.querySelectorAll('.mentor.lesson')].length > 0 && !!document.querySelector('#dock')`), `${m.id}: the request plays in`);
    await sleep(120);
    if (m.kind === 'vbafix') {
      const wrong = m.choices.find((c) => c !== m.line);
      /* 9.1 to 9.10 share one chat, so an earlier nudge is still on screen: this send must add one. */
      const nudges = () => p.ev(`[...document.querySelectorAll('.mentor')].filter((x) => /Read the lines around the blank|could not run/.test(x.textContent)).length`);
      const nudgesBefore = await nudges();
      await p.ev(`window.__kicau.setLine(${JSON.stringify(wrong)})`);
      await p.ev(`window.__kicau.sendVba()`);
      ok(await until(p, `!window.__kicau.UI.busy['${m.from}'] && !document.querySelector('.typingb')`) && await nudges() === nudgesBefore + 1, `${m.id}: a wrong line gets a nudge`, [nudgesBefore, await nudges()]);
      ok(await p.ev(`!window.__kicau.ST.closed.includes('${m.id}')`), `${m.id}: a wrong line does not pass`);
      if (m.id === '9.2') await p.shot('kicau-phone-vbafix');
      if (m.altInputs) {
        /* A limit typed into the macro matches the first answer, and the second answer catches it. */
        const quiet = () => until(p, `!window.__kicau.UI.busy['${m.from}'] && !document.querySelector('.typingb')`);
        await quiet();
        const never = () => p.ev(`[...document.querySelectorAll('.b.them')].filter((b) => /never asked me/.test(b.textContent)).length`);
        const before = await never();
        await p.ev(`window.__kicau.setLine('limit = ${m.inputs[0]}')`);
        await p.ev(`window.__kicau.sendVba()`);
        await sleep(150); await quiet();
        ok(await never() === before + 1, `${m.id}: a limit typed into the macro is told it never asked`, [before, await never()]);
        ok(await p.ev(`!window.__kicau.ST.closed.includes('${m.id}')`), `${m.id}: a typed-in limit does not pass`);
        /* It asks, but ignores what was typed: right for 60 by luck, and the second answer (90) shows it. */
        await p.ev(`window.__kicau.setLine('limit = Len(InputBox("Days?")) * 30')`);
        await p.ev(`window.__kicau.sendVba()`);
        ok(await until(p, `[...document.querySelectorAll('.b.them')].some((b) => /when I typed/.test(b.textContent))`), `${m.id}: a line that ignores the answer is caught by a second answer`);
        ok(await p.ev(`!window.__kicau.ST.closed.includes('${m.id}')`), `${m.id}: ignoring the answer does not pass`);
        await quiet();
        /* A line Kicau cannot run is Kicau's limit, never "Excel says". */
        await p.ev(`window.__kicau.setLine('limit = Sqr(InputBox("Days?"))')`);
        await p.ev(`window.__kicau.sendVba()`);
        ok(await until(p, `[...document.querySelectorAll('.mentor')].some((x) => /Kicau could not run that line/.test(x.textContent))`), `${m.id}: a line the demo cannot run is Kicau's limit`);
        ok(await p.ev(`![...document.querySelectorAll('.b.them')].some((b) => /Excel says/.test(b.textContent))`), `${m.id}: and nobody says Excel raised it`);
        await quiet();
        await p.ev(`window.__kicau.setLine(${JSON.stringify(m.line)})`);
        await p.ev(`document.getElementById('vline').value = ${JSON.stringify(m.line)}; document.getElementById('vrun').click()`);
        ok(await until(p, `/InputBox: .* typed ${m.inputs[0]}/.test((document.getElementById('vsum') || {}).textContent || '')`), `${m.id}: Run it shows what the InputBox was answered`, await p.ev(`(document.getElementById('vsum') || {}).textContent`));
        await p.shot('kicau-phone-inputbox');
      }
      if (m.id === '9.9') {
        await until(p, `!window.__kicau.UI.busy['${m.from}'] && !document.querySelector('.typingb')`);
        ok(await p.ev(`[...document.querySelectorAll('.b.them')].some((b) => /crashed again/.test(b.textContent) && /Run-time error '13': Type mismatch/.test(b.textContent) && !/whole number/.test(b.textContent))`), '9.9: the colleague quotes only what Excel\'s box says');
        ok(await p.ev(`[...document.querySelectorAll('.mentor')].some((x) => /holds a whole number/.test(x.textContent))`), '9.9: Mbak Sari gives the explanation');
        ok(await p.ev(`/^OK/.test((document.querySelector('#mgw tbody tr:nth-child(2) td:nth-child(5)') || {}).textContent || '')`), '9.9: row 2 (0 days) was marked OK before the stop, as in Excel', await p.ev(`(document.querySelector('#mgw tbody tr:nth-child(2)') || {}).textContent`));
        await p.shot('kicau-phone-vba-stopped');
        ok(await p.ev(`![...document.querySelectorAll('#pin, #miniask, #minitext, .mm, [aria-live]')].some((x) => /&(#39|quot|amp|lt|gt);/.test(x.textContent))`), '9.9: no raw entities in the pinned line, the small chat or the screen-reader line');
        /* A natural answer that is not the listed one, and is right in real Excel. */
        await p.ev(`window.__kicau.setLine('If Cells(r, 3).Value <> "n/a" Then')`);
        await p.ev(`window.__kicau.sendVba()`);
        ok(await until(p, `window.__kicau.ST.closed.includes('${m.id}')`), '9.9: comparing with "n/a" also closes it');
        continue;
      }
      if (m.id === '9.3') {
        /* The line from the request before fits today's list (0, 94, 95 days) and is still wrong. */
        await until(p, `!window.__kicau.UI.busy['${m.from}'] && !document.querySelector('.typingb')`);
        await p.ev(`window.__kicau.setLine('If Cells(r, 3).Value > 30 Then')`);
        await p.ev(`window.__kicau.sendVba()`);
        await until(p, `!window.__kicau.UI.busy['${m.from}'] && !document.querySelector('.typingb')`);
        ok(await p.ev(`[...document.querySelectorAll('.b.them')].some((b) => /last month/.test(b.textContent))`) && await p.ev(`!window.__kicau.ST.closed.includes('9.3')`), '9.3: more than 30 fits today\'s list and is caught by a second list');
      }
      if (m.id === '9.2') {
        /* Bottom to top fills the same cells: the order of writing does not matter. */
        await until(p, `!window.__kicau.UI.busy['${m.from}'] && !document.querySelector('.typingb')`);
        await p.ev(`window.__kicau.setLine('For r = lastRow To 2 Step -1')`);
        await p.ev(`window.__kicau.sendVba()`);
        ok(await until(p, `window.__kicau.ST.closed.includes('9.2')`), '9.2: a loop from the last row up closes it too');
        continue;
      }
      if (m.id === '9.10') {
        const calm = () => until(p, `!window.__kicau.UI.busy['${m.from}'] && !document.querySelector('.typingb')`);
        await calm();
        ok(await p.ev(`[...document.querySelectorAll('.b.them')].some((b) => /hides the bad row/.test(b.textContent))`), '9.10: On Error Resume Next is told it hides the bad row');
        await p.ev(`window.__kicau.setLine('On Error GoTo 0')`);
        await p.ev(`window.__kicau.sendVba()`);
        await calm();
        ok(await p.ev(`[...document.querySelectorAll('.b.them')].some((b) => /grey error box again/.test(b.textContent) && /Run-time error '13': Type mismatch/.test(b.textContent))`), '9.10: On Error GoTo 0 brings the error box back, in Excel\'s words');
        ok(await p.ev(`!window.__kicau.ST.closed.includes('9.10')`), '9.10: neither wrong choice passes');
      }
      await p.ev(`window.__kicau.setLine(${JSON.stringify(m.line)})`);
      await p.ev(`window.__kicau.sendVba()`);
      ok(await until(p, `window.__kicau.ST.closed.includes('${m.id}')`), `${m.id}: the right line closes it`);
    } else if (m.kind === 'query') {
      if (m.id === '7.1') {
        await tap(p, '[data-g="qop"][data-v="promote"]');
        ok(await p.ev(`/Date/.test(document.querySelector('#bprev table.pt tr').textContent)`), 'a step changes the preview at once');
        await tap(p, '#bsend');
        ok(await until(p, `[...document.querySelectorAll('.b.them')].some((b) => /empty lines/.test(b.textContent))`), 'Bayu still sees blank lines');
        await until(p, `!document.querySelector('.typingb')`);
        await p.shot('kicau-phone-query');
      }
      await p.ev(`window.__kicau.setSteps(${JSON.stringify(m.steps)})`);
      await p.ev(`window.__kicau.sendBuild()`);
      ok(await until(p, `window.__kicau.ST.closed.includes('${m.id}')`), `${m.id}: the right steps close it`);
      if (m.id === '7.6') { await sleep(300); await p.shot('kicau-phone-pass-7-6'); }
    } else if (['pivot', 'chart', 'rule', 'goal'].includes(m.kind)) {
      if (m.id === '6.1') {
        await tap(p, '[data-g="field"][data-v="Distributor"]');
        await tap(p, '[data-g="put"][data-v="rows"]');
        await tap(p, '[data-g="field"][data-v="Cartons"]');
        await tap(p, '[data-g="put"][data-v="val"]');
        ok(await p.ev(`document.querySelectorAll('#bprev table.pt tbody tr').length`) >= 5, 'tapping fields builds a live PivotTable');
        await p.shot('kicau-phone-pivot-build');
        await tap(p, '#bsend');
        ok(await until(p, `[...document.querySelectorAll('.b.them')].some((b) => /not rupiah/.test(b.textContent))`), 'Tika says the values are not rupiah');
        await until(p, `!document.querySelector('.typingb')`);
      }
      await p.ev(`window.__kicau.setCfg(${JSON.stringify(m.want)})`);
      await p.ev(`window.__kicau.sendBuild()`);
      ok(await until(p, `window.__kicau.ST.closed.includes('${m.id}')`), `${m.id}: the right ${m.kind} closes it`);
      if (m.id === '6.3' || m.id === '6.8' || m.id === '6.9') { await sleep(300); await p.shot('kicau-phone-pass-' + m.id.replace('.', '-')); }
    } else if (m.pivotCheck) {
      /* A workbook laid out the way Excel saves a PivotTable: labels in A, numbers in B. extra(ws) adds a cell. */
      const pivotFile = (totals, extra) => p.ev(`(async () => {
        const K = window.__kicau, m = K.current();
        const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await (await K.buildXlsx(m)).arrayBuffer());
        const ws = wb.addWorksheet('Pivot'); ws.getCell('A3').value = 'Row Labels'; ws.getCell('B3').value = 'Sum of Net (Rp)';
        const t = ${totals === 'pairs' ? 'm.pairs' : 'K.MS.DATA_TOTALS'};
        Object.entries(t).forEach(([k, v], i) => { ws.getCell('A' + (4 + i)).value = k; ws.getCell('B' + (4 + i)).value = v; });
        ${extra || ''}
        await K.uploadBuffer(await wb.xlsx.writeBuffer(), 'laporan.xlsx');
        return K.ST.closed.includes(m.id);
      })()`);
      const settle = () => until(p, `!window.__kicau.UI.busy['${m.from}'] && !document.querySelector('.typingb')`);
      const said = (re) => p.ev(`[...document.querySelectorAll('.b.them')].filter((b) => ${re}.test(b.textContent)).length`);
      if (m.pairs) {
        ok(await pivotFile('all') === false, `${m.id}: the unfiltered totals do not pass`);
        await sleep(150); await settle();
        ok(await said('/not Sambal/') === 1, `${m.id}: Anton says he can still see sales that are not Sambal`);
        /* Category above Distributor in Rows: the Sambal totals are all there, among every other category's. */
        const nested = `let r = 4; const put = (k, v) => { ws.getCell('A' + r).value = k; ws.getCell('B' + r).value = v; r++; };
          ws.getCell('A3').value = 'Row Labels'; ws.getCell('B3').value = 'Sum of Net (Rp)';
          for (const c of [...new Set(m.data.map((d) => d.Category))].sort()) { const rows = m.data.filter((d) => d.Category === c); put(c, rows.reduce((a, d) => a + d.Net, 0)); for (const k of [...new Set(rows.map((d) => d.Distributor))].sort()) put(k, rows.filter((d) => d.Distributor === k).reduce((a, d) => a + d.Net, 0)); }`;
        ok(await p.ev(`(async () => { const K = window.__kicau, m = K.current(); const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await (await K.buildXlsx(m)).arrayBuffer()); const ws = wb.addWorksheet('Pivot'); ${nested} await K.uploadBuffer(await wb.xlsx.writeBuffer(), 'laporan.xlsx'); return K.ST.closed.includes(m.id); })()`) === false, `${m.id}: Category as an outer Rows field, with no filter, does not pass`);
        await sleep(150); await settle();
        ok(await said('/not Sambal/') === 2, `${m.id}: and Anton says so again`);
        ok(await pivotFile('pairs') === true, `${m.id}: the Sambal-only totals pass`);
        await sleep(300); await p.shot('kicau-phone-slicer-pass');
      } else if (m.gpd) {
        const kep = `const row = 4 + Object.keys(t).indexOf('CV Kepodang Niaga');`;
        ok(await pivotFile('all', kep + ` ws.getCell('E2').value = { formula: 'B' + row, result: t['CV Kepodang Niaga'] };`) === false, `${m.id}: a plain cell link does not pass`);
        await sleep(150); await settle();
        ok(await said('/plain cell address/') === 1, `${m.id}: Tika explains why a plain link breaks`);
        ok(await pivotFile('all', kep + ` ws.getCell('E2').value = { formula: 'SUMIFS(Sheet1!F5:F24,Sheet1!B5:B24,"CV Kepodang Niaga")', result: t['CV Kepodang Niaga'] };`) === false, `${m.id}: a SUMIFS with the right number does not pass`);
        await sleep(150); await settle();
        ok(await said('/worked out from the data/') === 1 && await said('/plain cell address/') === 1, `${m.id}: and it is not called a plain cell address`);
        ok(await pivotFile('all', kep + ` ws.getCell('E2').value = { formula: 'GETPIVOTDATA("Net (Rp)",$A$3,"Distributor","CV Nuri Makmur")', result: t['CV Nuri Makmur'] };`) === false, `${m.id}: GETPIVOTDATA for another distributor does not pass`);
        await sleep(150); await settle();
        ok(await said('/gives another number/') === 1, `${m.id}: Tika says it gives another number`);
        /* Filled down from the cell above: Excel saves that as a shared formula, which only points at its first cell. */
        ok(await pivotFile('all', kep + ` ws.getCell('D2').value = 'CV Nuri Makmur'; ws.getCell('D3').value = 'CV Kepodang Niaga';
          ws.getCell('E2').value = { formula: 'GETPIVOTDATA("Net (Rp)",$A$3,"Distributor",D2)', result: t['CV Nuri Makmur'], shareType: 'shared', ref: 'E2:E3' };
          ws.getCell('E3').value = { sharedFormula: 'E2', result: t['CV Kepodang Niaga'] };`) === true, `${m.id}: a GETPIVOTDATA cell filled down from the one above passes`);
        await sleep(300); await p.shot('kicau-phone-gpd-pass');
      } else {
        ok(await pivotFile('all') === true, 'a workbook with a real PivotTable layout passes');
        await sleep(300);
        await p.shot('kicau-phone-pivot-excel');
      }
    } else if (m.kind === 'excel') {
      await p.shot('kicau-phone-excel');
      const blobOk = await p.ev(`(async () => { const b = await window.__kicau.buildXlsx(); const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await b.arrayBuffer()); const m = window.__kicau.current(); const ws = wb.getWorksheet(m.sheetName || 'Sheet1'); const h = m.spill ? 'G4' : m.fill ? m.fill.col + (m.fill.first - 1) : 'A1'; return { size: b.size, head: ws.getCell(h).value, want: m.cells[h], req: !!wb.getWorksheet('Request') }; })()`);
      ok(blobOk.size > 4000 && blobOk.head === blobOk.want && blobOk.req, 'the request downloads as a real .xlsx', blobOk);
      /* A file with typed grades first, then one with formulas. */
      const upload = (withFormulas) => p.ev(`(async () => {
        const K = window.__kicau, m = K.current();
        const want = m.wantValues || (m.fill || m.spill ? K.fillValues(m, m.solution, 'base') : [K.run(m)(m.solution, 'base')]);
        const wb = new ExcelJS.Workbook(); await wb.xlsx.load(await (await K.buildXlsx(m)).arrayBuffer());
        const ws = wb.getWorksheet(m.sheetName || 'Sheet1');
        if (m.spill) {
          want.forEach((v, i) => { const ref = String.fromCharCode(71 + (i % m.spill.cols)) + (5 + Math.floor(i / m.spill.cols)); ws.getCell(ref).value = i === 0 && ${withFormulas} ? { formula: m.solution.slice(1), result: v } : (v === '' ? null : v); });
        } else if (!m.fill) { ws.getCell(m.answerCell).value = ${withFormulas} ? { formula: m.solution.slice(1), result: want[0] } : want[0];
        } else want.forEach((v, i) => { const r = m.fill.first + i; ws.getCell(m.fill.col + r).value = ${withFormulas} ? { formula: K.Check.shiftRows(m.solution, i).slice(1), result: v } : v; });
        await K.uploadBuffer(await wb.xlsx.writeBuffer(), 'koleksi_oktober.xlsx');
        return K.ST.closed.includes(m.id);
      })()`);
      if (m.valuesOnly) { ok(await upload(false) === true, 'a macro\'s results pass as plain values'); continue; }
      ok(await upload(false) === false, 'typed grades in the upload are refused');
      ok(await until(p, `[...document.querySelectorAll('.b.them')].some((b) => /typed in, not formulas/.test(b.textContent))`), 'the colleague says the answers are typed');
      await until(p, `!document.querySelector('.typingb') && [...document.querySelectorAll('.mentor')].some((x) => /upload again/.test(x.textContent))`);
      await sleep(100);
      ok(await upload(true) === true, 'a file with formulas passes');
      await sleep(300);
      await p.shot('kicau-phone-excel-pass');
    } else if (m.kind === 'formula') {
      if (m.id === '1.6') await p.shot('kicau-phone-task-1-6');
      if (m.id === '2.2') { await p.ev(`window.__kicau.setFormula('=E5*B1')`); await tap(p, '#send'); ok(await until(p, `[...document.querySelectorAll('.b.them')].some((b) => /Pin it with/.test(b.textContent))`), 'Citra explains the missing $'); await p.shot('kicau-phone-nodollar'); }
      if (m.id === '2.5') await p.shot('kicau-phone-task-2-5');
      if (m.id === '4.3') { await p.ev(`window.__kicau.setFormula('=UPPER(B5)')`); await tap(p, '#send'); ok(await until(p, `[...document.querySelectorAll('.b.them')].some((b) => /extra spaces are still there/.test(b.textContent))`), 'Bayu spots the untrimmed spaces'); await until(p, `!document.querySelector('.typingb')`); await p.shot('kicau-phone-notrim'); }
      if (m.id === '4.8') { await sleep(100); await p.shot('kicau-phone-task-4-8'); }
      if (m.id === '5.3') { await sleep(100); await p.shot('kicau-phone-task-5-3'); }
      if (m.id === '3.1') { await p.ev(`window.__kicau.setFormula('=VLOOKUP(C5,$G$5:$K$16,2,FALSE')`); await sleep(100); await p.shot('kicau-phone-task-3-1'); }
      if (m.id === '3.1') {
        /* Copy for AI: the message carries the request, the sheet as a table and the formula so far. */
        const ai = await p.ev(`(() => { const K = window.__kicau, t = K.aiText(K.current()); return { t, len: t.length }; })()`);
        ok(/VLOOKUP\(C5,\$G\$5:\$K\$16,2,FALSE/.test(ai.t) && /\t/.test(ai.t) && ai.len > 400, '3.1: Copy for AI holds the formula and the sheet as a table', ai.t.slice(0, 200));
        ok(!/@file|<[a-z\/]|&[#a-z0-9]+;/i.test(ai.t), '3.1: Copy for AI is plain text, no markup or entities');
        /* A name with an apostrophe is stored escaped; the copied text must show it as typed. */
        const apos = await p.ev(`(() => { const K = window.__kicau, old = K.ST.name; K.ST.name = "Ma'ruf"; const t = K.aiText(K.LIST[0]); K.ST.name = old; return t; })()`);
        ok(/Ma'ruf/.test(apos) && !/&#39;|&amp;/.test(apos), 'Copy for AI shows a name with an apostrophe as typed', apos.slice(0, 160));
        /* Kicau's verdict on another task is never quoted. */
        const cross = await p.ev(`(() => { const K = window.__kicau; window.__lastVerdict = { mid: 'somewhere-else', title: 'STALE VERDICT' }; const a = K.aiText(K.current()); window.__lastVerdict = { mid: K.current().id, title: 'FRESH VERDICT' }; const b = K.aiText(K.current()); window.__lastVerdict = null; return { a: /STALE VERDICT/.test(a), b: /Kicau said: FRESH VERDICT/.test(b) }; })()`);
        ok(!cross.a && cross.b, 'Copy for AI quotes only this task\'s verdict', cross);
        /* Clipboard allowed: a short confirmation. */
        await p.ev(`window.__clip = ''; navigator.clipboard.writeText = (t) => { window.__clip = t; return Promise.resolve(); }`);
        await tap(p, '#cpai');
        ok(await until(p, `[...document.querySelectorAll('[role=status]')].some((x) => /Copied/.test(x.textContent))`), '3.1: Copy for AI confirms the copy');
        ok(await p.ev(`window.__clip === window.__kicau.aiText(window.__kicau.current()) && !document.querySelector('.aicopy')`), '3.1: and the clipboard holds the whole message');
        /* Clipboard refused (some app views do): the text is shown, selected, to copy by hand. */
        await p.ev(`navigator.clipboard.writeText = () => Promise.reject(new Error('refused'))`);
        await tap(p, '#cpai');
        ok(await until(p, `!!document.querySelector('.aicopy textarea')`), '3.1: when the clipboard is refused, the text is shown to copy');
        const modal = await p.ev(`(() => { const a = document.querySelector('.aicopy textarea'); return a ? { same: a.value === window.__kicau.aiText(window.__kicau.current()), sel: a.selectionEnd - a.selectionStart } : null; })()`);
        ok(modal && modal.same && modal.sel > 0, '3.1: the copy box holds the whole message, selected', modal);
        await p.shot('kicau-phone-copy-ai');
        await p.ev(`document.querySelector('.aicopy button').click()`);
        ok(await until(p, `!document.querySelector('.aicopy')`), '3.1: the copy box closes');
      }
      if (m.id === '3.4') { await p.ev(`window.__kicau.setFormula('=XLOOKUP(C5,$G$5:$G$16,$H$5:$H$16)')`); await tap(p, '#send'); ok(await until(p, `[...document.querySelectorAll('.b.them')].some((b) => /Not in list/.test(b.textContent) && /N\\/A/.test(b.textContent))`), 'Bayu asks for Not in list'); await until(p, `!document.querySelector('.typingb')`); await p.shot('kicau-phone-notfound'); }
      await p.ev(`window.__kicau.setFormula(${JSON.stringify(m.solution)})`);
      await tap(p, '#send');
      ok(await until(p, `window.__kicau.ST.closed.includes('${m.id}')`), `${m.id}: the solution closes it`);
      if (m.id === '1.6') { await sleep(300); await p.shot('kicau-phone-pass-1-6'); }
      if (m.id === '2.5') { await sleep(300); await p.shot('kicau-phone-pass-2-5'); }
      if (m.id === '5.3') { await sleep(300); await p.shot('kicau-phone-pass-5-3'); }
    } else {
      await p.shot('kicau-phone-macro');
      for (let i = 0; i < 6; i++) await tap(p, '#mstep');
      ok(await p.ev(`window.__vba && window.__vba.steps`) >= 6, 'the macro steps line by line');
      await p.shot('kicau-phone-macro-mid');
      await locked(p, N + ' macro');
      ok(await p.ev(`Math.round(document.querySelector('.chathd').getBoundingClientRect().top)`) >= 0, 'the macro keeps the chat header on screen', await p.ev(`document.querySelector('.chathd').getBoundingClientRect().top`));
      await inView(p, '#mstep', N + ' macro');
      await tap(p, '#mend');
      ok(await until(p, `!document.getElementById('mmsg').hidden`), 'the macro ends with its message box');
      ok(await p.ev(`document.querySelector('#mmsg small').textContent`) === 'Message box', 'the message box has a neutral title');
      await tap(p, '#mok');
      ok(await until(p, `!!document.querySelector('[data-pick]')`), 'Bu Lestari asks how many need review');
      const answer = await p.ev(`window.__kicau.LIST.find((x) => x.id === '1.8').answer`);
      const wrong = await p.ev(`[...document.querySelectorAll('[data-pick]')].map((b) => +b.dataset.pick).find((n) => n !== ${answer})`);
      await tap(p, `[data-pick="${wrong}"]`);
      ok(await until(p, `[...document.querySelectorAll('.mentor')].some((x) => /F1/.test(x.textContent))`), 'a wrong count gets a nudge toward F1');
      await tap(p, `[data-pick="${answer}"]`);
      ok(await until(p, `window.__kicau.ST.closed.includes('1.8')`, 12000), '1.8 closes');
      ok(!(await p.ev(`!!document.querySelector('.promo')`)), 'the promotion waits for Continue');
      await pressContinue(p, 'phone 1.8', false);
      ok(await until(p, `!!document.querySelector('.promo')`, 12000), 'the promotion appears');
      await sleep(600);
      await p.shot('kicau-phone-promo');
      await tap(p, '#promook');
      ok(await until(p, `location.hash === '#chat-citra'`), 'the promotion opens Bank Kenari’s chat');
      await sleep(200);
      await p.shot('kicau-phone-bank');
      ok(await p.ev(`[...document.querySelectorAll('.row b')].filter((b) => /^Citra/.test(b.textContent)).length <= 1`), 'Citra is listed once');
    }
  }
  ok(!(await p.ev(`!!document.querySelector('.promo')`)), 'the graduation waits for Continue');
  await pressContinue(p, 'phone last request', false);
  ok(await until(p, `!!document.querySelector('.promo')`), 'the graduation screen appears');
  await sleep(500); await p.shot('kicau-phone-finale');
  await p.ev(`document.querySelector('.promo') && document.querySelector('.promo').remove()`);
  ok(await p.ev(`window.__kicau.ST.closed.length === window.__kicau.LIST.length`), 'every request closed', await p.ev(`window.__kicau.ST.closed`));
  ok(await p.ev(`window.__kicau.ST.promoted`) === true, 'promoted to Analyst');
  await p.ev(`location.hash = '#notes'`); await sleep(200);
  ok(await p.ev(`document.querySelectorAll('.note:not(.locked)').length === window.__kicau.LIST.length`), 'a note for every request');
  await locked(p, N + ' notes');
  await p.shot('kicau-phone-notes');
  await p.ev(`location.hash = '#career'`); await sleep(200);
  ok(await p.ev(`document.querySelectorAll('.badge:not(.off)').length`) >= 8, 'badges earned', await p.ev(`document.querySelectorAll('.badge:not(.off)').length`));
  await locked(p, N + ' career');
  await p.shot('kicau-phone-career');
  await p.ev(`location.hash = '#desk'`); await sleep(200);
  await p.shot('kicau-phone-home-after');
  /* Progress survives a reload. */
  await openK(p, '/index.html?fast#notes');
  ok(await p.ev(`document.querySelectorAll('.note:not(.locked)').length === window.__kicau.LIST.length`), 'progress survives a reload');
  /* The other moods render. */
  for (const v of ['b', 'c']) {
    await p.ev(`(() => { const s = JSON.parse(localStorage.getItem('kicau.v1')); s.mood = '${v}'; localStorage.setItem('kicau.v1', JSON.stringify(s)); })()`);
    await openK(p, `/index.html?fast&mood=${v}#desk`);
    ok(await p.ev(`document.documentElement.dataset.v`) === v, `mood ${v} applies`);
    await p.shot(`kicau-phone-home-${v}`);
  }
  ok(p.errors.length === 0, 'no console errors on the phone run', p.errors);
}

/* ---------- 3. The laptop ---------- */
{
  const N = 'laptop';
  const p = await b.page();
  await p.viewport(1366, 768, { mobile: false, dpr: 1 });
  await openK(p, '/index.html?fast&reset');
  await p.ev(`(() => { const i = document.getElementById('wname'); i.value = 'Rani'; i.dispatchEvent(new Event('input')); })()`);
  await p.shot('kicau-laptop-welcome');
  await tap(p, '[data-mood="a"]');
  await tap(p, '#go');
  await ready(p);
  await sleep(200);
  await locked(p, N + ' desk');
  await p.shot('kicau-laptop-home');
  for (const id of ['1.1', '1.2', '1.3', '1.4', '1.5']) {
    await p.ev(`window.__kicau.ST.hold && window.__kicau.cont()`);
    const m = await p.ev(`(() => { const c = window.__kicau.current(); return { from: c.from, solution: c.solution }; })()`);
    await p.ev(`location.hash = '#chat-${m.from}'`);
    await until(p, `!document.querySelector('.typingb') && !!document.querySelector('#fx')`);
    await p.ev(`window.__kicau.setFormula(${JSON.stringify(m.solution)})`);
    await p.ev(`document.getElementById('send').click()`);
    ok(await until(p, `window.__kicau.ST.closed.includes('${id}')`), `${N} ${id} closes`);
  }
  await p.ev(`window.__kicau.ST.hold && window.__kicau.cont()`);
  await p.ev(`location.hash = '#chat-tika'`);
  await until(p, `!document.querySelector('.typingb') && !!document.querySelector('#fx')`);
  /* Drag across cells to make a range, as with a mouse in Excel. */
  await p.ev(`window.__kicau.setFormula('=SUMIFS(')`);
  /* The data columns fit; the empty Excel columns after them may run past the edge. */
  const fit = await p.ev(`(() => { const g = document.getElementById('gw'), t = g.querySelector('table'); const ths = [...t.tHead.rows[0].cells].filter((c) => !c.classList.contains('pad')); const last = ths[ths.length - 1]; return { table: last.offsetLeft + last.offsetWidth, room: g.clientWidth }; })()`);
  ok(fit.table <= fit.room + 1, 'all five columns fit the laptop workbook', fit);
  const a = await p.ev(`(() => { const r = document.querySelector('#gw td[data-ref="E5"]').getBoundingClientRect(); return { x: r.left + 10, y: r.top + 10 }; })()`);
  const z = await p.ev(`(() => { const e = document.querySelector('#gw td[data-ref="E12"]'); const r = e.getBoundingClientRect(); return { x: r.left + 10, y: r.top + 10 }; })()`);
  await p.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: a.x, y: a.y });
  await p.s('Input.dispatchMouseEvent', { type: 'mousePressed', x: a.x, y: a.y, button: 'left', buttons: 1, clickCount: 1 });
  await p.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: z.x, y: z.y, button: 'left', buttons: 1 });
  await p.s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: z.x, y: z.y, button: 'left', buttons: 0, clickCount: 1 });
  await sleep(100);
  ok(await p.ev(`document.getElementById('fx').value`) === '=SUMIFS(E5:E12', 'dragging across cells inserts a range', await p.ev(`document.getElementById('fx').value`));
  await p.ev(`window.__kicau.setFormula('=SUMIFS(E5:E24,B5:B24,B1')`);
  await locked(p, N + ' chat');
  await inView(p, '#send', N);
  await p.shot('kicau-laptop-task');
  await p.ev(`window.__kicau.setFormula('=SUMIFS(D5:D24,B5:B24,B1)')`);
  await p.ev(`document.getElementById('send').click()`);
  ok(await until(p, `!!document.querySelector('.mentor.warn')`), `${N}: Tika answers the cartons mistake`);
  await p.shot('kicau-laptop-notyet');
  await p.ev(`window.__kicau.setFormula('=SUMIFS(E5:E24,B5:B24,B1)')`);
  await p.ev(`document.getElementById('send').click()`);
  ok(await until(p, `window.__kicau.ST.closed.includes('1.6')`), `${N} 1.6 closes`);
  await sleep(400);
  ok(await p.ev(doneWhole), `${N}: the Request closed card is shown whole in a long chat`);
  await p.shot('kicau-laptop-pass');
  await p.ev(`location.hash = '#notes'`); await sleep(200);
  await p.shot('kicau-laptop-notes');
  await p.ev(`location.hash = '#career'`); await sleep(200);
  await p.shot('kicau-laptop-career');
  await p.ev(`location.hash = '#desk'`); await sleep(200);
  await p.shot('kicau-laptop-home-after');
  ok(p.errors.length === 0, 'no console errors on the laptop run', p.errors);
}

/* ---------- 3b. Chapter 11 on a laptop: several workbooks, review before Continue, the maximized sheet ---------- */
{
  const N = 'workbooks';
  const p = await b.page();
  await p.viewport(1366, 768, { mobile: false, dpr: 1 });
  await openK(p, '/index.html?fast&reset');
  await p.ev(`(() => { const i = document.getElementById('wname'); i.value = 'Rani'; i.dispatchEvent(new Event('input')); })()`);
  await tap(p, '#go');
  await ready(p);
  /* Jump to Chapter 11: everything before it closed. */
  await p.ev(`(() => { const K = window.__kicau; K.ST.closed = K.LIST.filter((m) => m.chapter !== 11).map((m) => m.id); K.ST.promoted = true; K.ST.hold = null; })()`);
  const first = await p.ev(`window.__kicau.current().id`);
  ok(first === '11.1', 'Chapter 11 starts at 11.1', first);
  await p.ev(`location.hash = '#chat-bayu'`);
  ok(await until(p, `!document.querySelector('.typingb') && !!document.querySelector('#fx')`, 15000), `${N}: 11.1 plays in`);
  ok(await p.ev(`document.querySelectorAll('#bktabs .bk').length`) === 2, `${N}: one tab per open workbook`, await p.ev(`document.querySelectorAll('#bktabs .bk').length`));
  await p.ev(`window.__kicau.setFormula('=D5*VLOOKUP(C5,')`);
  await tap(p, '#bktabs [data-book="1"]');
  ok(await until(p, `/SKU/.test(document.querySelector('#gw td[data-ref="A4"]').textContent)`), `${N}: the product master shows when its tab is tapped`);
  ok(await p.ev(`document.getElementById('fx').value`) === '=D5*VLOOKUP(C5,', `${N}: switching workbooks keeps the formula`);
  await p.shot('workbooks-other-book');
  /* Drag across the price table, as with a mouse. */
  const a = await p.ev(`(() => { const r = document.querySelector('#gw td[data-ref="A5"]').getBoundingClientRect(); return { x: r.left + 8, y: r.top + 8 }; })()`);
  const z = await p.ev(`(() => { const r = document.querySelector('#gw td[data-ref="D16"]').getBoundingClientRect(); return { x: r.left + 8, y: r.top + 8 }; })()`);
  await p.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: a.x, y: a.y });
  await p.s('Input.dispatchMouseEvent', { type: 'mousePressed', x: a.x, y: a.y, button: 'left', buttons: 1, clickCount: 1 });
  await p.s('Input.dispatchMouseEvent', { type: 'mouseMoved', x: z.x, y: z.y, button: 'left', buttons: 1 });
  await p.s('Input.dispatchMouseEvent', { type: 'mouseReleased', x: z.x, y: z.y, button: 'left', buttons: 0, clickCount: 1 });
  await sleep(120);
  ok(await p.ev(`document.getElementById('fx').value`) === '=D5*VLOOKUP(C5,[master_produk.xlsx]Produk!$A$5:$D$16', `${N}: a range in another workbook is written as Excel writes it`, await p.ev(`document.getElementById('fx').value`));
  ok(await p.ev(`document.querySelector('#gw td[data-ref="B9"]').className.includes('k')`), `${N}: the range lights up in the other workbook`);
  await tap(p, '#bktabs [data-book="0"]');
  ok(await until(p, `/Date/.test(document.querySelector('#gw td[data-ref="A4"]').textContent)`), `${N}: back to the sales lines`);
  ok(!(await p.ev(`document.querySelector('#gw td[data-ref="B9"]').className.includes('k1')`)), `${N}: the other workbook's range is not drawn on this sheet`);
  await tap(p, '#gw td[data-ref="D5"]');
  /* Column letters in another workbook insert its whole column, pinned. */
  await p.ev(`window.__kicau.setFormula('=')`);
  await tap(p, '#bktabs [data-book="1"]');
  await tap(p, '#gw button[data-col="D"]');
  ok(await p.ev(`document.getElementById('fx').value`) === '=[master_produk.xlsx]Produk!$D$5:$D$16', `${N}: a column in another workbook`, await p.ev(`document.getElementById('fx').value`));
  await tap(p, '#bktabs [data-book="0"]');
  const files = await p.ev(`(async () => (await window.__kicau.buildBooks()).map((f) => f.filename + ':' + f.blob.size))()`);
  ok(files.length === 2 && /^penjualan_q4\.xlsx:/.test(files[0]) && /^master_produk\.xlsx:/.test(files[1]), `${N}: Download for Excel gives both workbooks, with their real names`, files);
  /* Maximize the sheet, then bring the chat back. */
  const w0 = await p.ev(`document.getElementById('gw').getBoundingClientRect().width`);
  await tap(p, '#dockmax');
  ok(await p.ev(`document.querySelector('.lap').classList.contains('max') && getComputedStyle(document.querySelector('.chatcol')).display === 'none'`), `${N}: maximize hides the chat`);
  const w1 = await p.ev(`document.getElementById('gw').getBoundingClientRect().width`);
  ok(w1 > w0 + 400, `${N}: the maximized sheet is much wider`, [w0, w1]);
  await p.ev(`window.__kicau.setFormula('=VLOOKUP(C5,[master_produk.xlsx]Produk!$A$5:$D$16,4,FALSE)')`);
  await p.ev(`document.getElementById('send').click()`);
  ok(await until(p, `document.getElementById('mini').classList.contains('unread') && /^(Bayu|Mbak Sari): /.test(document.getElementById('minitext').textContent)`), `${N}: while maximized, the newest reply shows on the small chat button`, await p.ev(`document.getElementById('minitext').textContent`));
  await p.shot('workbooks-max');
  await tap(p, '#minipill');
  ok(await until(p, `document.getElementById('mini').classList.contains('open')`), `${N}: the small chat opens over the sheet`);
  ok(await p.ev(`/Request 11\.1/.test(document.getElementById('miniask').textContent)`), `${N}: the small chat pins the request`);
  ok(await p.ev(`[...document.querySelectorAll('#minilog .mm.me code')].some((c) => /VLOOKUP/.test(c.textContent)) && document.querySelectorAll('#minilog .mm:not(.me)').length > 0`), `${N}: the small chat shows the sent formula and the replies`);
  await p.shot('workbooks-mini');
  await tap(p, '#miniclose');
  ok(await p.ev(`!document.getElementById('mini').classList.contains('open')`), `${N}: the small chat closes`);
  await tap(p, '#dockmax');
  ok(await p.ev(`!document.querySelector('.lap').classList.contains('max')`), `${N}: the chat comes back`);
  await p.ev(`window.__kicau.setFormula(window.__kicau.current().solution)`);
  await p.ev(`document.getElementById('send').click()`);
  ok(await until(p, `window.__kicau.ST.closed.includes('11.1')`), `${N}: 11.1 closes`);
  ok(await until(p, `!!document.querySelector('.dock.review .fxro')`), `${N}: the finished sheet stays up`);
  await sleep(2200);
  ok(await p.ev(`window.__kicau.ST.hold === '11.1' && !!document.querySelector('.dock.review')`), `${N}: nothing moves on without Continue`);
  await p.shot('workbooks-review');
  ok(p.errors.length === 0, `${N}: no console errors`, p.errors);
}

/* ---------- 3c. The opening: once per visit, skippable, calm with reduced motion ---------- */
for (const [N, w, h, mobile] of [['opening phone', 390, 844, true], ['opening laptop', 1366, 768, false]]) {
  const p = await b.page();
  await p.viewport(w, h, { mobile, dpr: 1 });
  if (mobile) await p.android();
  const t0 = Date.now();
  await p.go(BASE + '/index.html?reset', 0);
  ok(await until(p, `!!document.getElementById('kc-intro')`, 3000), `${N}: the opening plays when the app opens`);
  await sleep(1200);
  await p.shot(N.replace(' ', '-') + '-mid');
  ok(await until(p, `!document.getElementById('kc-intro')`, 7000), `${N}: the opening ends by itself`);
  const took = Date.now() - t0;
  ok(took < 6500, `${N}: the opening is short`, took);
  ok(await until(p, `!!document.querySelector('.welcome')`), `${N}: it hands over to the welcome screen`);
  await locked(p, N + ' after');
  await p.go(BASE + '/index.html', 600);
  ok(await p.ev(`!document.getElementById('kc-intro')`), `${N}: a reload in the same visit does not play it again`);
  await p.go(BASE + '/index.html?intro', 0);
  ok(await until(p, `!!document.getElementById('kc-intro')`, 3000), `${N}: ?intro plays it again`);
  await sleep(700);
  if (mobile) await tap(p, '#kc-intro'); else await p.s('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  ok(await until(p, `!document.getElementById('kc-intro')`, 900), `${N}: ${mobile ? 'a tap' : 'a key'} skips it`);
  await p.s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const r0 = Date.now();
  await p.go(BASE + '/index.html?intro', 0);
  ok(await until(p, `!!document.getElementById('kc-intro')`, 3000), `${N}: reduced motion still shows the logo`);
  ok(await until(p, `!document.getElementById('kc-intro')`, 4000) && Date.now() - r0 < 3500, `${N}: reduced motion is a short fade`, Date.now() - r0);
  ok(p.errors.length === 0, `${N}: no console errors`, p.errors);
}

/* ---------- 3d. Practice: 500 problems, easy to hard, judged on a hidden test too ---------- */
for (const [N, w, h, mobile] of [['practice laptop', 1366, 768, false], ['practice phone', 390, 844, true]]) {
  const p = await b.page();
  await p.viewport(w, h, { mobile, dpr: mobile ? 2 : 1 });
  if (mobile) await p.android();
  await openK(p, '/index.html?fast&reset');
  await p.ev(`(() => { const i = document.getElementById('wname'); i.value = 'Rani'; i.dispatchEvent(new Event('input')); })()`);
  await tap(p, '#go');
  await ready(p);
  await p.ev(`location.hash = '#practice'`);
  ok(await until(p, `document.querySelectorAll('#plist .pr-row').length === 500`, 15000), `${N}: the list shows 500 problems`, await p.ev(`document.querySelectorAll('#plist .pr-row').length`));
  ok(await p.ev(`[...document.querySelectorAll('#plist .pr-row .pt')].every((t) => !/^Problem \d+$/.test(t.textContent))`), `${N}: every problem has its title`);
  const order = await p.ev(`[...document.querySelectorAll('#plist .pr-row .pd')].map((d) => d.textContent)`);
  const rank = { Easy: 0, Medium: 1, Hard: 2 };
  ok(order.every((d, i) => i === 0 || rank[d] >= rank[order[i - 1]]), `${N}: the list runs from easy to hard`);
  await locked(p, N + ' list');
  await p.shot(N.replace(' ', '-') + '-list');
  await tap(p, '[data-f="d"][data-v="Hard"]');
  ok(await p.ev(`document.querySelectorAll('#plist .pr-row').length`) === 120, `${N}: the Hard filter shows 120`, await p.ev(`document.querySelectorAll('#plist .pr-row').length`));
  await tap(p, '[data-f="d"][data-v="All"]');
  await p.ev(`(() => { const q = document.getElementById('pq'); q.value = 'VLOOKUP'; q.dispatchEvent(new Event('input')); })()`);
  ok(await p.ev(`document.querySelectorAll('#plist .pr-row').length > 0 && document.querySelectorAll('#plist .pr-row').length < 500`), `${N}: search narrows the list`);
  for (const n of [1, 210, 500]) {
    await p.ev(`location.hash = '#p-${n}'`);
    ok(await until(p, `!!document.getElementById('fx') && window.__kicau.UI.prac && window.__kicau.UI.prac.n === ${n}`), `${N}: problem ${n} opens`);
    await p.ev(`window.__kicau.setFormula('=1')`);
    await p.ev(`document.getElementById('send').click()`);
    ok(await until(p, `!!document.querySelector('#pres .verdict.bad')`), `${N}: problem ${n} refuses a wrong answer`);
    await p.ev(`window.__kicau.setFormula(window.__kicau.UI.prac.solution)`);
    await p.ev(`document.getElementById('send').click()`);
    ok(await until(p, `!!document.querySelector('#pres .verdict.ok') && !!document.querySelector('#psol pre.code')`), `${N}: problem ${n} accepts its solution and shows the explanation`);
    if (n === 210) { await locked(p, N + ' problem'); await inView(p, '#send', N + ' problem'); await p.shot(N.replace(' ', '-') + '-problem'); }
  }
  ok(await p.ev(`Object.keys(window.__kicau.PR().solved).length`) === 3, `${N}: three problems saved as solved`);
  await p.ev(`location.hash = '#practice'`);
  await until(p, `!!document.getElementById('pq')`);
  ok(await p.ev(`document.getElementById('pq').value`) === 'VLOOKUP', `${N}: the list keeps your search when you come back`);
  await p.ev(`(() => { const q = document.getElementById('pq'); q.value = ''; q.dispatchEvent(new Event('input')); })()`);
  ok(await until(p, `document.querySelectorAll('#plist .pr-row.done').length === 3`), `${N}: the list ticks the solved ones`);
  ok(p.errors.length === 0, `${N}: no console errors`, p.errors);
}

/* ---------- 3e. The sheet fills its panel like Excel, cards fold out visibly, practice across workbooks ---------- */
{
  const N = 'fill';
  const p = await b.page();
  await p.viewport(1366, 768, { mobile: false, dpr: 1 });
  await openK(p, '/index.html?fast&reset');
  await p.ev(`(() => { const i = document.getElementById('wname'); i.value = 'Rani'; i.dispatchEvent(new Event('input')); })()`);
  await tap(p, '#go');
  await ready(p);
  await p.ev(`location.hash = '#chat-tika'`);
  ok(await until(p, `!!document.getElementById('fx') && !document.querySelector('.typingb')`), `${N}: request 1.1 opens`);
  const fit = async (label) => {
    await sleep(250);
    const r = await p.ev(`(() => { const gw = document.getElementById('gw'), t = gw.querySelector('table'); return { gw: gw.clientWidth, gh: gw.clientHeight, tw: t.offsetWidth, th: t.offsetHeight, pads: t.querySelectorAll('th.pad').length }; })()`);
    ok(r.tw >= r.gw - 2 && r.th >= r.gh - 2, `${N}: ${label}: the sheet fills its panel`, r);
    return r;
  };
  const a = await fit('beside the chat');
  await tap(p, '#dockmax');
  const z = await fit('maximized');
  ok(z.pads > a.pads, `${N}: maximizing adds empty columns, as Excel shows more of the sheet`, [a.pads, z.pads]);
  await tap(p, '#dockmax');
  const chev = await p.ev(`getComputedStyle(document.querySelector('.lesson details summary'), '::after').content`);
  ok(chev && chev !== 'none', `${N}: the lesson's fold-out shows an arrow`, chev);
  /* Practice across workbooks: the first problem that opens three or more workbooks. */
  await p.ev(`location.hash = '#practice'`);
  ok(await until(p, `document.querySelectorAll('#plist .pr-row').length === 500`, 15000), `${N}: Practice lists 500`);
  const n = await p.ev(`(async () => { const P = await window.__kicau.loadPractice(); const L = P.list(); for (const x of L) { const m = P.get(x.id); if (m.books && m.books.length >= 3) return x.n; } return 0; })()`);
  ok(n > 0, `${N}: some practice problems use three or more workbooks`, n);
  await p.ev(`location.hash = '#p-${n}'`);
  ok(await until(p, `!!document.getElementById('fx') && window.__kicau.UI.prac && window.__kicau.UI.prac.n === ${n}`), `${N}: problem ${n} opens`);
  ok(await p.ev(`document.querySelectorAll('#bktabs .bk').length`) >= 3, `${N}: problem ${n} shows a tab per workbook`);
  await p.ev(`window.__kicau.setFormula('=')`);
  await tap(p, '#bktabs [data-book="1"]');
  await tap(p, '#gw button[data-col="A"]');
  ok(/^=\[[a-z0-9_]+\.xlsx\][A-Za-z]+!\$A\$\d+:\$A\$\d+$/.test(await p.ev(`document.getElementById('fx').value`)), `${N}: a column in another workbook is written as Excel writes it`, await p.ev(`document.getElementById('fx').value`));
  await tap(p, '#bktabs [data-book="0"]');
  await p.ev(`window.__kicau.setFormula(window.__kicau.UI.prac.solution)`);
  await p.ev(`document.getElementById('send').click()`);
  ok(await until(p, `!!document.querySelector('#pres .verdict.ok')`), `${N}: problem ${n} accepts its solution across workbooks`);
  await p.shot('practice-multibook');
  ok(p.errors.length === 0, `${N}: no console errors`, p.errors);
}

/* ---------- 4. The published artifact build: the engine from its own folder ---------- */
{
  const p = await b.page();
  await p.viewport(390, 720, { mobile: true, dpr: 2 });
  await p.android();
  await openK(p, '/dist/kicau/preview.html?fast&reset');
  ok(await p.ev(`!!document.querySelector('.welcome')`), 'the artifact build opens the welcome');
  ok(await ready(p) === 'ready', 'the artifact build loads the engine');
  ok(await p.ev(`window.KENARI_ENGINE_BASE.endsWith('/dist/kicau/vendor/')`), 'it points the engine at its own folder', await p.ev(`window.KENARI_ENGINE_BASE`));
  ok(await p.ev(`performance.getEntriesByType('resource').some((r) => r.name.endsWith('/dist/kicau/vendor/formualizer_wasm_bg.wasm')) && !performance.getEntriesByType('resource').some((r) => /jsdelivr/.test(r.name))`), 'the engine comes from the bundle, not the CDN');
  await p.ev(`(() => { const i = document.getElementById('wname'); i.value = 'Rani'; i.dispatchEvent(new Event('input')); })()`);
  await tap(p, '[data-mood="b"]');
  await tap(p, '#go');
  await p.ev(`location.hash = '#chat-tika'`);
  await until(p, `!document.querySelector('.typingb') && !!document.querySelector('#fx')`);
  await p.ev(`window.__kicau.setFormula('=SUM(D5:D24)')`);
  await tap(p, '#send');
  ok(await until(p, `window.__kicau.ST.closed.includes('1.1')`), 'the artifact build passes a request');
  await p.ev(`location.hash = '#you'`); await sleep(150);
  ok(await p.ev(`/not affiliated with Microsoft/.test((document.querySelector('.about') || {}).textContent || '')`), 'the You page says the site is not affiliated with Microsoft');
  await tap(p, '#wipe');
  ok(await p.ev(`window.__kicau.ST.closed.length`) === 1, 'one tap on start again does not clear');
  await tap(p, '#wipe');
  ok(await p.ev(`window.__kicau.ST.closed.length`) === 0, 'a second tap clears progress');
  ok(p.errors.length === 0, 'no console errors in the artifact build', p.errors);
}

console.log(`${passes} passed, ${fails} failed. Screenshots in ${OUT}`);
await b.close();
await stop();
process.exit(fails ? 1 : 0);

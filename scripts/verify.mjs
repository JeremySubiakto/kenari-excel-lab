#!/usr/bin/env node
/*
 * Fast checks with no browser: the data story, the macro stepper, the answer checker and the copy.
 *   node --no-warnings scripts/verify.mjs
 * The real engine runs in scripts/dev/kicau-e2e.mjs, in a real browser.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const Data = require(path.join(ROOT, 'assets/js/core/data.js'));
const Check = require(path.join(ROOT, 'assets/js/core/check.js'));
const VBA = require(path.join(ROOT, 'assets/js/core/vba.js'));

let fails = 0, passes = 0;
const ok = (cond, name, extra) => { if (cond) passes++; else { fails++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); } };

/* ---------- Data ---------- */
const d = Data.build();
const hash = (o) => { let h = 0; const s = JSON.stringify(o); for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return h; };
const fresh = require('node:child_process').execFileSync(process.execPath, ['-e', `const D=require(${JSON.stringify(path.join(ROOT, 'assets/js/core/data.js'))});const o=D.build();let h=0;const s=JSON.stringify(o);for(let i=0;i<s.length;i++)h=(Math.imul(h,31)+s.charCodeAt(i))|0;console.log(h)`]).toString().trim();
ok(String(hash(d)) === fresh, 'the generator gives the same rows in a fresh process', [hash(d), fresh]);
ok(d.products.length === 12, '12 products');
ok(d.distributors.length === 14, '14 distributors');
ok(d.sales.length > 300, 'enough sales rows', d.sales.length);
ok(d.facilities.length >= 14, 'every distributor has a facility', d.facilities.length);
ok(d.snapshots.length === d.facilities.length * Data.MONTHS.length, 'one snapshot per facility per month');
ok(d.sales.every((s) => s.net > 0 && s.cartons > 0 && s.date <= Data.AS_OF), 'sales rows are sane');
ok(d.sales.every((s) => !s.paid_date || s.paid_date <= Data.AS_OF), 'nothing is paid after the data date');
ok(d.snapshots.every((s) => s.kol === Data.kol(s.dpd)), 'Kol follows days past due');
ok(d.facilities.every((f) => f.outstanding <= f.limit), 'outstanding stays within the limit');

/* Names that are real brands must never appear. Most of these are the big Indonesian FMCG names. */
const REAL = ['indomie', 'sedaap', 'sedap', 'sarimi', 'supermi', 'lemonilo', 'gaga', 'kapal api', 'good day', 'indocafe', 'torabika', 'luwak', 'top coffee', 'abc', 'nescafe', 'kenangan', 'gadjah', 'indofood', 'wings', 'unilever', 'mayora', 'belibis', 'bango', 'uleg', 'lifebuoy', 'giv', 'nuvo', 'dettol', 'shinzui', 'lux', 'harmony', 'medicare', 'jelita', 'bu rudy', 'kecap kenari', 'rasa group'];
const allNames = [...d.products.map((p) => p.name), ...d.distributors.map((x) => x.name), ...d.outlets.map((o) => o.outlet)];
for (const n of allNames) for (const r of REAL) {
  ok(!new RegExp('\\b' + r + '\\b', 'i').test(n), 'not a real brand: ' + n + ' / ' + r);
}

/* Words that must not appear anywhere. The list is kept outside this repo, one word per line.
   Without that file the scan is skipped. */
const WORDS_FILE = path.join(process.env.HOME || '', '.config/kenari/private-words.txt');
const PRIVATE_WORDS = fs.existsSync(WORDS_FILE) ? fs.readFileSync(WORDS_FILE, 'utf8').split('\n').map((w) => w.trim()).filter((w) => w && !w.startsWith('#')) : [];
if (!PRIVATE_WORDS.length) console.log('Skipped the private-word scan: no ' + WORDS_FILE);
const siteFiles = [];
const walk = (dir) => { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) { if (f !== 'node_modules' && f !== 'dist' && f !== '.git') walk(p); } else if (/\.(html|js|mjs|py|css|md|json)$/.test(f)) siteFiles.push(p); } };
walk(ROOT);
ok(siteFiles.length > 15, 'the private-word scan covers the repository', siteFiles.length);
for (const f of siteFiles) {
  const text = fs.readFileSync(f, 'utf8');
  for (const w of PRIVATE_WORDS) ok(!new RegExp('\\b' + w + '\\b', 'i').test(text), 'a private word in ' + path.relative(ROOT, f));
}

/* The early-warning story the course ends on. */
const ew = Data.earlyWarning();
const trouble = ew.filter((x) => x.trouble);
ok(trouble.length === 3, 'three planted distributors');
for (const t of trouble) { ok(t.net_oct < t.net_may, 'sales fall for ' + t.distributor, t); ok(t.dpd_oct > 60, 'DPD rises for ' + t.distributor, t); }
ok(ew.filter((x) => !x.trouble).every((x) => x.dpd_oct < 30), 'the healthy ones are not overdue');

const ms = Data.missionSales();
const cnt = (n) => ms.rows.filter((r) => r.distributor === n).length;
ok(ms.rows.length === 20, 'mission sheet has 20 rows');
ok(cnt(ms.target) >= 3, 'the target distributor has at least 3 rows', cnt(ms.target));
ok(cnt(ms.other) >= 2 && ms.target !== ms.other, 'the second distributor differs', cnt(ms.other));
ok(ms.example && ms.example !== ms.target, 'the example uses another distributor');

/* ---------- VBA stepper ---------- */
const APP_SRC = fs.readFileSync(path.join(ROOT, 'assets/js/kicau/app.js'), 'utf8');
const MACRO = APP_SRC.match(/const MACRO = `([\s\S]*?)`;/)[1];
/* The site is independent of Microsoft, says so, and does not dress its own boxes as Excel's. */
ok(/not affiliated with Microsoft/.test(APP_SRC) && /trademark of the Microsoft group of companies/.test(APP_SRC), 'the You page says the site is not affiliated with Microsoft');
ok(!/<small>Microsoft Excel<\/small>/.test(APP_SRC), 'no box of ours is titled Microsoft Excel');
ok(/not affiliated with Microsoft/.test(fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8')), 'the README says so too');
const rows = Data.macroSheet();
const sheet = { A1: 'Distributor', B1: 'Outstanding', C1: 'DPD', D1: 'Status', E1: 'To review' };
rows.forEach((r, i) => { const n = i + 2; sheet['A' + n] = r.distributor; sheet['B' + n] = r.outstanding; sheet['C' + n] = r.dpd; });
const m = VBA.create(MACRO, sheet);
const st = m.runToEnd();
ok(!st.error, 'the macro runs to the end', st.error);
const expectReview = rows.filter((r) => r.dpd > 30).length;
ok(expectReview > 0 && expectReview < rows.length, 'the demo data has both kinds of row', expectReview);
ok(st.sheet.F1 === expectReview, 'F1 counts the flagged rows', [st.sheet.F1, expectReview]);
rows.forEach((r, i) => {
  const n = i + 2;
  ok(st.sheet['D' + n] === (r.dpd > 30 ? 'REVIEW' : 'OK'), 'status on row ' + n);
  ok((st.fill['D' + n] === 'yellow') === (r.dpd > 30), 'color on row ' + n);
});
ok(st.msgs[0] === expectReview + ' distributors need review', 'the message box text', st.msgs);
m.reset();
ok(m.state.steps === 0 && m.state.sheet.D2 === undefined, 'reset goes back to the start');
m.step(); m.step(); m.step();
const before = m.state.pc;
m.step(); m.back();
ok(m.state.pc === before, 'back undoes one line');
/* The current line never lands on a blank or comment line. */
m.reset();
for (let i = 0; i < 100 && !m.state.done; i++) { const line = m.lines[m.state.pc]; ok(line.trim() && !line.trim().startsWith("'"), 'step lands on code', line); m.step(); }
/* It says so plainly when it meets something outside its subset. */
let threw = '';
try { VBA.create('Sub x()\nActiveSheet.PivotTables(1).RefreshTable\nEnd Sub', {}); } catch (e) { threw = e.message; }
ok(/Line 2/.test(threw), 'an unknown statement names its line', threw);
const noDim = VBA.create('Sub x()\ny = 1\nEnd Sub', {}); const r2 = noDim.runToEnd();
ok(/has not been declared/.test(r2.error || ''), 'an undeclared variable is explained', r2.error);
const stuck = VBA.create('Sub x()\nDim i As Long\nDo While i < 1\ni = 0\nLoop\nEnd Sub', {}); const r3 = stuck.runToEnd();
ok(/ran more than/.test(r3.error || ''), 'an endless loop stops', r3.error);
const elseIf = VBA.create('Sub x()\nDim a As Long\na = 2\nIf a = 1 Then\nRange("A1").Value = "one"\nElseIf a = 2 Then\nRange("A1").Value = "two"\nElse\nRange("A1").Value = "other"\nEnd If\nRange("B1").Value = "after"\nEnd Sub', {}).runToEnd();
ok(elseIf.sheet.A1 === 'two' && elseIf.sheet.B1 === 'after', 'ElseIf takes the right branch', elseIf.sheet);
/* VBA's own errors, the way Excel raises them, and the statements that catch them. */
const vrun = (src, sh, o) => VBA.create(src.join('\n'), sh || {}, o).runToEnd();
const ib = vrun(['Sub x()', 'Dim limit As Long', 'limit = InputBox("Days?")', 'Range("A1").Value = limit', 'End Sub'], {}, { inputs: ['60'], who: 'Bu Lestari' });
ok(ib.sheet.A1 === 60 && ib.asked[0].answer === '60', 'InputBox takes the typed answer, and a Long makes it a number', [ib.sheet, ib.asked]);
const ibNamed = vrun(['Sub x()', 'Dim limit As Long', 'limit = InputBox(Title:="Limit", Prompt:="Days?")', 'Range("A1").Value = limit', 'End Sub'], {}, { inputs: ['45'] });
ok(ibNamed.sheet.A1 === 45 && ibNamed.asked[0].prompt === 'Days?', 'named arguments are read: InputBox(Prompt:=...)', [ibNamed.sheet, ibNamed.asked, ibNamed.error]);
const ibLong = vrun(['Sub x()', 'Dim n As Long', 'n = InputBox("n?")', 'End Sub'], {}, { inputs: [] });
ok(/Run-time error 13/.test(ibLong.error || ''), 'Cancel ("") put in a Long is Type mismatch', ibLong.error);
const emptyLong = vrun(['Sub x()', 'Dim n As Long', 'n = Range("A1").Value', 'Range("B1").Value = n', 'End Sub']);
ok(!emptyLong.error && emptyLong.sheet.B1 === 0, 'an empty cell put in a Long is 0', emptyLong);
const ibCancel = vrun(['Sub x()', 'Dim t As String', 't = InputBox("Name?")', 'Range("A1").Value = "[" & t & "]"', 'End Sub'], {}, { inputs: [] });
ok(ibCancel.sheet.A1 === '[]', 'no answer is Cancel, which gives ""', ibCancel.sheet);
const tm = vrun(['Sub x()', 'Dim d As Long', 'd = Range("A1").Value', 'End Sub'], { A1: 'n/a' });
ok(/Run-time error 13: Type mismatch/.test(tm.error || ''), 'text put in a Long is Type mismatch', tm.error);
const cmpText = vrun(['Sub x()', 'If Range("A1").Value > 30 Then', 'Range("B1").Value = 1', 'End If', 'End Sub'], { A1: 'n/a' });
ok(/Type mismatch/.test(cmpText.error || ''), 'comparing a number with text is Type mismatch', cmpText.error);
const cmpNumText = vrun(['Sub x()', 'If Range("A1").Value = 45 Then', 'Range("B1").Value = 1', 'End If', 'If Range("A1").Value > 30 Then', 'Range("B2").Value = 1', 'End If', 'End Sub'], { A1: '45' });
ok(cmpNumText.sheet.B1 === 1 && cmpNumText.sheet.B2 === 1, 'text that is a number compares as a number', cmpNumText);
/* VBA compares by kind: a cell (Variant) against a String is a text comparison, never an error. */
const cmpKinds = vrun(['Sub x()', 'Range("B1").Value = (Range("A1").Value <> "n/a")', 'Range("B2").Value = (Range("A2").Value <> "n/a")', 'Range("B3").Value = (Range("A1").Value <> "")', 'Range("B4").Value = (Range("A4").Value <> "")', 'Range("B5").Value = (Range("A1").Value < Range("A2").Value)', 'Range("B6").Value = (Range("A4").Value = 0)', 'Range("B7").Value = (5 = "5")', 'End Sub'], { A1: 0, A2: 'n/a' });
ok(!cmpKinds.error && cmpKinds.sheet.B1 === true && cmpKinds.sheet.B2 === false, 'a cell against a text literal compares as text', cmpKinds);
ok(cmpKinds.sheet.B3 === true && cmpKinds.sheet.B4 === false, '0 <> "" is True and an empty cell <> "" is False', cmpKinds.sheet);
ok(cmpKinds.sheet.B5 === true, 'two cells: a number is less than text, with no error', cmpKinds.sheet);
ok(cmpKinds.sheet.B6 === true && cmpKinds.sheet.B7 === true, 'an empty cell equals 0, and 5 = "5"', cmpKinds.sheet);
ok(/Type mismatch/.test(vrun(['Sub x()', 'Range("B1").Value = (5 = "")', 'End Sub']).error || ''), 'a number against "" typed as text is Type mismatch');
const plus = vrun(['Sub x()', 'Range("B1").Value = Range("A1").Value + " - REVIEW"', 'Range("B2").Value = "34" + "6"', 'Range("B3").Value = 1 + "2"', 'Range("B4").Value = Range("A9").Value + "x"', 'Range("B5").Value = Range("A9").Value + 2', 'End Sub'], { A1: 'CV Nuri Makmur' });
ok(!plus.error && plus.sheet.B1 === 'CV Nuri Makmur - REVIEW' && plus.sheet.B2 === '346' && plus.sheet.B3 === 3 && plus.sheet.B4 === 'x' && plus.sheet.B5 === 2, '+ joins two texts and adds when a number is involved', plus);
ok(/Run-time error 13/.test(vrun(['Sub x()', 'Range("B1").Value = Range("A1").Value + 1', 'End Sub'], { A1: 'n/a' }).error || ''), 'text plus a number is Type mismatch');
const letters = vrun(['Sub x()', 'Cells(2, "D").Value = Cells(2, "C").Value & "!"', 'Cells(3, "a").Interior.Color = vbYellow', 'End Sub'], { C2: 'ok' });
ok(!letters.error && letters.sheet.D2 === 'ok!' && letters.fill.A3 === 'yellow' && Object.keys(letters.sheet).every((k) => /^[A-Z]+\d+$/.test(k)), 'Cells(r, "C") takes a column letter, for reading and writing', letters);
const brackets = vrun(['Sub x()', 'If (Range("A1").Value > 90) Then', 'Range("B1").Value = "yes"', 'End If', 'End Sub'], { A1: 95 });
ok(!brackets.error && brackets.sheet.B1 === 'yes', 'an If with brackets around its condition runs', brackets);
const askOnce = vrun(['Sub x()', 'Dim t As String', 'If InputBox("Go?") = "yes" Then', 't = InputBox("Second?")', 'Range("B1").Value = t', 'End If', 'End Sub'], {}, { inputs: ['yes', 'second'] });
ok(askOnce.sheet.B1 === 'second' && askOnce.asked.length === 2, 'an InputBox inside an If asks once', askOnce.asked);
const conv = vrun(['Sub x()', 'Range("A1").Value = CLng("60") + 1', 'Range("A2").Value = CInt(2.5)', 'Range("A3").Value = CDbl("1.5") * 2', 'Range("A4").Value = CStr(7) & "x"', 'Range("A5").Value = Val("12 days")', 'Range("A6").Value = Val("n/a")', 'End Sub']);
ok(!conv.error && conv.sheet.A1 === 61 && conv.sheet.A2 === 2 && conv.sheet.A3 === 3 && conv.sheet.A4 === '7x' && conv.sheet.A5 === 12 && conv.sheet.A6 === 0, 'CLng, CInt, CDbl, CStr and Val', conv);
ok(/Run-time error 13/.test(vrun(['Sub x()', 'Range("A1").Value = CLng("n/a")', 'End Sub']).error || ''), 'CLng of text is Type mismatch');
/* Excel's own errors carry a number; the demo's limits do not, so nobody is told "Excel says" for them. */
const own = VBA.create('Sub x()\nDim d As Long\nd = Range("A1").Value\nEnd Sub', { A1: 'n/a' }); const ownSt = own.runToEnd();
ok(ownSt.vba === 13 && ownSt.vbaDesc === 'Type mismatch' && /whole number/.test(ownSt.vbaMore), 'a VBA error keeps its number, Excel\'s words and the explanation apart', [ownSt.vba, ownSt.vbaDesc, ownSt.vbaMore]);
const limitSt = VBA.create('Sub x()\nDim d As Long\nd = Sqr(4)\nEnd Sub', {}).runToEnd();
ok(limitSt.error && limitSt.vba === 0, 'something the demo cannot run is not a VBA error', [limitSt.error, limitSt.vba]);
own.back(); ok(!own.state.error && own.state.vba === 0, 'back() clears the stop', [own.state.error, own.state.vba]);
ok(/Run-time error 11/.test(vrun(['Sub x()', 'Dim d As Double', 'd = 1 / 0', 'End Sub']).error || ''), 'dividing by zero is error 11');
ok(/Run-time error 1004/.test(vrun(['Sub x()', 'Range("A1").Value = Cells(0, 3).Value', 'End Sub']).error || ''), 'row 0 is outside the sheet, error 1004');
const isn = vrun(['Sub x()', 'Range("B1").Value = IsNumeric(Range("A1").Value) & "|" & IsNumeric("12") & "|" & IsNumeric(7)', 'End Sub'], { A1: 'n/a' });
ok(isn.sheet.B1 === 'False|True|True', 'IsNumeric', isn.sheet);
const half = vrun(['Sub x()', 'Dim a As Long', 'a = 2.5', 'Range("A1").Value = a', 'a = 3.5', 'Range("A2").Value = a', 'End Sub']);
ok(half.sheet.A1 === 2 && half.sheet.A2 === 4, 'a Long rounds half to even, like CLng', half.sheet);
const caught = vrun(['Sub x()', 'Dim d As Long', 'On Error GoTo Bad', 'd = Range("A1").Value', 'Range("B1").Value = "after"', 'Exit Sub', 'Bad:', 'MsgBox "Err " & Err.Number & " " & Err.Description', 'End Sub'], { A1: 'n/a' });
ok(!caught.error && caught.msgs[0] === 'Err 13 Type mismatch' && caught.sheet.B1 === undefined, 'On Error GoTo jumps to the label with Err set', caught);
const clean = vrun(['Sub x()', 'Dim d As Long', 'On Error GoTo Bad', 'd = Range("A1").Value', 'Range("B1").Value = d', 'Exit Sub', 'Bad:', 'MsgBox "bad"', 'End Sub'], { A1: 7 });
ok(clean.sheet.B1 === 7 && clean.msgs.length === 0, 'Exit Sub keeps a clean run out of the handler', clean);
const fallThrough = vrun(['Sub x()', 'Dim d As Long', 'On Error GoTo Bad', 'd = Range("A1").Value', 'Bad:', 'MsgBox "bad"', 'End Sub'], { A1: 7 });
ok(fallThrough.msgs[0] === 'bad', 'without Exit Sub a clean run falls into the handler', fallThrough.msgs);
const resume = vrun(['Sub x()', 'Dim d As Long', 'On Error Resume Next', 'd = 5', 'd = Range("A1").Value', 'Range("B1").Value = d', 'End Sub'], { A1: 'n/a' });
ok(!resume.error && resume.sheet.B1 === 5, 'Resume Next skips the failing line and keeps the old value', resume);
const off = vrun(['Sub x()', 'Dim d As Long', 'On Error Resume Next', 'On Error GoTo 0', 'd = Range("A1").Value', 'End Sub'], { A1: 'n/a' });
ok(/Type mismatch/.test(off.error || ''), 'On Error GoTo 0 turns catching off', off.error);
const inHandler = vrun(['Sub x()', 'Dim d As Long', 'On Error GoTo Bad', 'd = Range("A1").Value', 'Exit Sub', 'Bad:', 'd = Range("A1").Value', 'End Sub'], { A1: 'n/a' });
ok(/Type mismatch/.test(inHandler.error || ''), 'an error inside the handler still stops the macro', inHandler.error);
let noLabel = ''; try { VBA.create('Sub x()\nOn Error GoTo Nowhere\nEnd Sub', {}); } catch (e) { noLabel = e.message; }
ok(/no label called Nowhere/.test(noLabel), 'a missing label is named before running', noLabel);

/* Every macro request: the right line runs clean, and every other choice gives another result or stops. */
const MSN = require(path.join(ROOT, 'assets/js/kicau/missions.js'));
const fullCode = (mm, line) => mm.code.map((l) => (l.trim() === '___' ? l.replace('___', line) : l)).join('\n');
const runM = (mm, line, inputs) => { try { const s2 = VBA.create(fullCode(mm, line), JSON.parse(JSON.stringify(mm.sheet)), { inputs: inputs || mm.inputs || [] }).runToEnd(); const flat = (o) => Object.keys(o).sort().map((k) => [k, o[k]]); return { key: JSON.stringify([flat(s2.sheet), flat(s2.fill), s2.msgs]), stopped: s2.error || '', vba: s2.vba };  } catch (e) { return { error: e.message }; } };
for (const mm of MSN.LIST.filter((x) => x.kind === 'vbafix')) {
  const want = runM(mm, mm.solutionLine);
  ok(!want.error && !want.stopped, mm.id + ' the solution runs to the end', want);
  ok(mm.choices.filter((c) => c === mm.solutionLine).length === 1, mm.id + ' the solution is one of the choices');
  for (const c of mm.choices.filter((x) => x !== mm.solutionLine)) { const r = runM(mm, c); ok(r.error || r.stopped || r.key !== want.key, mm.id + ' a wrong choice does not pass: ' + c); }
  if (mm.altInputs) {
    const typedIn = mm.code.join('\n').match(/(\w+) As Long/g) && 'limit = ' + mm.inputs[0];
    ok(runM(mm, typedIn).key === want.key, mm.id + ' a typed-in limit matches on the first answer (so the second answer is needed)');
    ok(runM(mm, typedIn, mm.altInputs).key !== runM(mm, mm.solutionLine, mm.altInputs).key, mm.id + ' the second answer catches a typed-in limit');
    ok(runM(mm, mm.solutionLine, mm.altInputs).key !== want.key, mm.id + ' the second answer changes the result');
  }
}
/* Lines a learner may well type instead of the listed solution: real Excel accepts them, so Kicau must. */
const ALSO = { '9.1': ['total = total + Range("B" & r).Value'], '9.2': ['For r = lastRow To 2 Step -1'], '9.3': ['If (Cells(r, 3).Value > 90) Then', 'If Cells(r, "C").Value > 90 Then', 'If Cells(r, 3) > 90 Then'], '9.4': ['Range("D" & r).Value = Range("A" & r).Value & " - REVIEW"', 'Cells(r, 4).Value = Cells(r, 1).Value + " - REVIEW"', 'Cells(r, "D").Value = Cells(r, "A").Value & " - REVIEW"'], '9.5': ['Do While Cells(r, 3).Value <> ""', 'Do While Cells(r, 1) <> ""', 'Do While Cells(r, 1).Value <> vbNullString', 'Do While Not Cells(r, 1).Value = ""'], '9.6': ['Cells(r, "A").Interior.Color = vbYellow', 'Cells(r, 1).Interior.Color = 65535', 'Range("A" & r).Interior.Color = vbYellow'], '9.10': ['On Error GoTo BadValue:'], '9.8': ['limit = CLng(InputBox("How many days?"))', 'limit = Val(InputBox("How many days?"))', 'limit = InputBox(Prompt:="How many days?")', 'limit = InputBox("How many days?", "Limit")'], '9.9': ['If Cells(r, 3).Value <> "n/a" Then', 'If IsNumeric(Cells(r, "C").Value) Then', 'If IsNumeric(Cells(r, 3)) Then'] };
for (const [id, lines] of Object.entries(ALSO)) {
  const mm = MSN.LIST.find((x) => x.id === id), want = runM(mm, mm.solutionLine);
  for (const line of lines) {
    const got = runM(mm, line);
    ok(!got.error && !got.stopped && got.key === want.key, id + ' also accepts: ' + line, got.error || got.stopped || 'another result');
    if (mm.altInputs) ok(runM(mm, line, mm.altInputs).key === runM(mm, mm.solutionLine, mm.altInputs).key, id + ' and on the second answer: ' + line);
    if (mm.altSheet) ok(runM(Object.assign({}, mm, { sheet: mm.altSheet }), line).key === runM(Object.assign({}, mm, { sheet: mm.altSheet }), mm.solutionLine).key, id + ' and on the second list: ' + line);
  }
}
/* A limit that only fits today's numbers passes on the list shown, so the second list has to catch it. */
for (const line of ['If Cells(r, 3).Value > 30 Then', 'If Cells(r, 3).Value >= 90 Then', 'If Cells(r, 3).Value > 93 Then']) {
  const mm = MSN.LIST.find((x) => x.id === '9.3'), alt = Object.assign({}, mm, { sheet: mm.altSheet });
  ok(runM(mm, line).key === runM(mm, mm.solutionLine).key || line.includes('93'), '9.3 fits the list shown: ' + line);
  ok(runM(alt, line).key !== runM(alt, mm.solutionLine).key && !!mm.replies.fixed, '9.3 the second list catches: ' + line);
}
/* Lines that are wrong in real Excel must not pass here either, and must be told why in the right words. */
const R = (id, line) => runM(MSN.LIST.find((x) => x.id === id), line);
ok(/Type mismatch/.test(R('9.5', 'Do While Cells(r, 1).Value').stopped || '') && R('9.5', 'Do While Cells(r, 1).Value').vba === 13, '9.5 a text cell is not a True or False test');
ok(/Type mismatch/.test(R('9.6', 'Cells(r, 1).Interior.Color = "yellow"').stopped || ''), '9.6 the word "yellow" is not a color');
ok(/needs Then/.test(R('9.3', 'If Cells(r, 3).Value > 90').error || ''), '9.3 a forgotten Then is named', R('9.3', 'If Cells(r, 3).Value > 90'));
for (const [id, line] of [['9.8', 'limit = Application.InputBox("Days?")'], ['9.9', 'If WorksheetFunction.IsNumber(Cells(r, 3).Value) Then'], ['9.1', 'total = total + ActiveSheet.Cells(r, 2).Value'], ['9.5', 'Do While Cells(r, 1).Value <> xlNone']]) {
  const got = R(id, line);
  ok(/It may be right in real Excel/.test(got.error || got.stopped || '') && !/Dim line/.test(got.error || got.stopped || '') && !got.vba, id + ' real VBA the demo lacks is not blamed on the learner: ' + line, got);
}
const emptyNum = vrun(['Sub x()', 'Range("B1").Value = IsNumeric(Range("A1").Value)', 'Range("B2").Value = IsNumeric("")', 'Range("B3").Value = (Range("A1").Value = Empty)', 'End Sub']);
ok(emptyNum.sheet.B1 === true && emptyNum.sheet.B2 === false && emptyNum.sheet.B3 === true, 'IsNumeric of an empty cell is True, of "" is False; Empty is known', emptyNum.sheet);
const paint = vrun(['Sub x()', 'Range("A1").Interior.Color = vbYellow', 'Range("A2").Interior.Color = 255', 'Range("A3").Value = vbYellow', 'End Sub']);
ok(paint.fill.A1 === 'yellow' && paint.fill.A2 === 'red' && paint.sheet.A3 === 65535, 'colors are numbers with names: vbYellow is 65535', paint);
/* Wording that has to stay true as chapters grow. */
const byId = (id) => MSN.LIST.find((x) => x.id === id);
for (const ch of MSN.CHAPTERS) ch.ids.slice(0, -1).forEach((id) => ok(!/^Last one/.test(byId(id).intro[0]), id + ' does not say "Last one" when more requests follow', byId(id).intro[0]));
ok(byId('9.8').replies.noask && byId('9.8').replies.fixed, '9.8 has a reply for a macro that never asks, and for one that ignores the answer');
ok(byId('9.11').lesson.teach.includes(byId('9.8').solutionLine.replace(/"/g, '"')) && /Sub MarkLateBy/.test(byId('9.11').lesson.teach), '9.11 gives the whole MarkLateBy macro to paste');
ok(/Sub MarkLate\(\)/.test(byId('9.7').lesson.teach), '9.7 gives the whole MarkLate macro to paste');
ok(!/record/i.test(byId('8.8').after), 'Chapter 9 is not announced as teaching recording');
ok(byId('7.8').xstep && /Group By/.test(byId('7.8').pivotHint), '7.8 talks about Power Query, not PivotTables');
ok(!/Windows:/.test(JSON.stringify(byId('6.13').gpd)) && byId('6.13').gpd.calc, '6.13 gives one path for Generate GetPivotData, and has a reply for a SUMIFS answer');
/* ---------- How people talk ---------- */
require(path.join(ROOT, 'assets/js/kicau/people.js'));
const CAST = globalThis.KicauPeople.PEOPLE;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2701}-\u{2712}\u{2714}-\u{27BF}\u{2B50}]/u;
for (const f of ['assets/js/kicau/missions.js', 'assets/js/kicau/people.js', 'assets/js/kicau/app.js', 'index.html']) ok(!EMOJI.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), 'no emojis in ' + f);
for (const [k, c] of Object.entries(CAST)) {
  if (c.group) { ok(c.members.every((x) => CAST[x] && !CAST[x].group) && c.members.includes(c.lead), k + ': a team chat has real members, and its lead is one of them'); ok(/and (you|\d+ others)$/.test(c.role), k + ' says who is in it', c.role); }
  else if (k !== 'me' && k !== 'sari') ok(/\{value\}/.test(c.off || ''), k + ' has a line of their own for a wrong number');
  if (!c.group && k !== 'me') {
    ok(c.about && c.pic && /^#[0-9A-F]{6}$/.test(c.bg), k + ' has a line about themselves, a tint and words for the large picture');
    for (const [size, max] of [['small', 12], ['big', 70]]) { const f = path.join(ROOT, 'assets/people', size + '-' + k + '.webp'), kb = fs.existsSync(f) ? fs.statSync(f).size / 1024 : 0; ok(kb > 1 && kb < max, k + ' has a ' + size + ' picture that loads fast', Math.round(kb) + ' KB'); }
  }
}
/* Side requests open together after the first week, so each one has a title and a line for the list, and leans on no other. */
const sides = MSN.LIST.filter((x) => x.side);
ok(sides.length === 12 && sides.every((x) => x.job && x.job.length === 2 && x.job[1].length < 90), 'the side requests have a title and a line in the list');
ok(MSN.LIST.slice(-sides.length).every((x) => x.side) && MSN.LIST.slice(0, 8).every((x) => !x.side), 'they stand apart from the main story');
ok(sides.every((x) => !/chapter \d|request \d|last time you/i.test(JSON.stringify([x.intro, x.lesson, x.replies, x.hints]))), 'and none of them refers to another request');
const plainOf = (l) => (typeof l === 'string' ? l : l.t || l.sys || '').replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
const openings = new Map();
for (const mm of MSN.LIST) {
  const chat = CAST[mm.from], lead = mm.lead || chat.lead || mm.from;
  ok(chat && CAST[lead] && !CAST[lead].group, mm.id + ' comes from someone who exists');
  ok(mm.intro.filter((l) => l === '@file').length === 1, mm.id + ' sends its workbook once');
  const said = mm.intro.filter((l) => l !== '@file').concat(mm.replies.pass);
  for (const l of said) if (typeof l === 'object') {
    ok(l.sys || !l.who || (chat.group && chat.members.includes(l.who)), mm.id + ': ' + l.who + ' is in that chat');
    ok(!l.vn || /^\d:\d\d$/.test(l.vn), mm.id + ' a voice note has a length');
    ok(l.sys || l.gone || l.t || l.idle || (l.st && globalThis.KicauPeople.STICKERS[l.st]), mm.id + ' a line has words', l);
  }
  const lines = said.map(plainOf).concat(Object.entries(mm.replies).filter(([k]) => k !== 'pass').map(([, v]) => plainOf(v)), (mm.traps || []).map((t) => plainOf(t.reply || '')));
  const banned = lines.find((t) => /\b(just|simply|obviously|easily|basically|clearly|of course|trivial)\b/i.test(t) || /\u2014/.test(t));
  ok(!banned, mm.id + ' keeps to the house wording', banned);
  /* A name is for a greeting or a call: once in the opening of a chat, or as an @mention. Never at the end of a sentence. */
  const named = lines.filter((t) => t.includes('{name}'));
  ok(named.length <= 1 && lines.slice(mm.intro.length - 1).every((t) => !t.includes('{name}')), mm.id + ' says the name at most once, and only when asking', named);
  ok(!/\b(Mas|Mbak|Pak|Bu) \{name\}/i.test(lines.join('\n')), mm.id + ' does not guess who the learner is');
  const first = plainOf(said.find((l) => typeof l === 'string' || !l.sys)).toLowerCase().replace(/\{name\}/g, '').replace(/[^a-z ]+/g, ' ').split(/\s+/).filter((w) => w && !['pagi', 'siang', 'sore', 'halo', 'hai', 'hi', 'hey', 'selamat'].includes(w)).slice(0, 4).join(' ');
  ok(!openings.has(first), mm.id + ' opens like nobody else', [first, openings.get(first)]);
  openings.set(first, mm.id);
  ok(!/^(last one|one more|quick one|next one|next\.|for the )/i.test(plainOf(said[0])), mm.id + ' has a real opening', plainOf(said[0]));
}
/* ---------- Talk in the team chats that is nobody's request ---------- */
{
  await import('../assets/js/kicau/banter.js');
  const B = globalThis.KicauBanter, PP = globalThis.KicauPeople.PEOPLE, LIST = MSN.LIST, main = LIST.filter((m) => !m.side).map((m) => m.id);
  const from = Object.fromEntries(LIST.map((m) => [m.id, m.from]));
  let before = -9;
  for (const [n, b] of B.id.entries()) {
    const N = 'banter ' + b.id, at = main.indexOf(b.after), twin = B.en[n];
    ok(at >= 0 && at >= before + 3, N + ' follows a main request, three or more after the last one', b.after);
    before = at;
    ok(PP[b.from] && PP[b.from].group && (!PP[b.from].bank || at >= main.indexOf('1.8')), N + ' is in a team chat', b.from);
    ok(from[main[at + 1]] !== b.from, N + ' does not walk into the next request', b.from);
    ok(/^\d\d:\d\d$/.test(b.t) && b.lines.length >= 2 && b.lines.length <= 10, N + ' has a time and two to ten bubbles', b.lines.length);
    ok(twin && twin.id === b.id && twin.after === b.after && twin.from === b.from && twin.lines.length === b.lines.length, N + ' is the same thread in English');
    for (const [L, x] of [['', b], [' in English', twin]]) for (const [k, l] of ((x && x.lines) || []).entries()) {
      ok(l.sys || PP[b.from].members.includes(l.who), N + L + ' is written by people in that chat', l);
      ok(l.sys || l.gone || l.idle || l.t || (l.st && globalThis.KicauPeople.STICKERS[l.st]), N + L + ' has words in every bubble', l);
      ok(!/[\u2013\u2014]|\p{Extended_Pictographic}/u.test(JSON.stringify(l)), N + L + ' has no emoji or long dash', l);
      ok(!twin || !!l.sys === !!b.lines[k].sys && (l.who || '') === (b.lines[k].who || ''), N + L + ' has the same people in the same places', l);
    }
  }
}

/* ---------- The same requests in Bahasa ----------
   talk-id.js may tell another story and make another joke, but the work has to stay the same: every cell, column, rate
   and limit in the English messages is in the Bahasa ones too, and nobody mentions a cell the task does not have. */
require(process.env.KENARI_TALK || path.join(ROOT, 'assets/js/kicau/talk-id.js'));
const TALK = globalThis.KicauTalk;
const flat = (v) => (v === undefined ? [] : Array.isArray(v) ? v.flatMap(flat) : typeof v === 'string' ? [v] : v && (v.t || v.sys) ? [v.t || v.sys] : []);
const words = (v) => flat(v).map(plainOf).join('\n');
const cellsIn = (t) => new Set((t.match(/(?<![A-Za-z0-9])\$?[A-Z]{1,2}\$?\d{1,3}(?![A-Za-z0-9])/g) || []).map((x) => x.replace(/\$/g, '')));
const slots = (t) => new Set((t.match(/\{\w+\}/g) || []).filter((x) => x !== '{name}'));
const marked = (v) => new Set(flat(v).flatMap((t) => [...t.matchAll(/<b>([^<]*)<\/b>/g)].map((x) => x[1])).flatMap((t) => (/^[A-Z][A-Za-z]* ?\((Rp|%)\)$/.test(t) ? [t] : !/^\$?[A-Z]{1,2}\$?\d+$|[:=(]/.test(t) && t.match(/\d[\d.,]*%?/g) || [])).map((x) => x.replace(/[.,]$/, '')));
const less = (a, b) => [...a].filter((x) => !b.has(x));
let told = 0;
for (const mm of MSN.LIST) {
  const t = TALK.requests[mm.id];
  if (!t) continue;
  told++;
  const chat = CAST[mm.from], N = mm.id + ' (Bahasa)';
  ok(Array.isArray(t.intro) && t.intro.filter((l) => l === '@file').length === 1, N + ' sends its workbook once');
  ok(JSON.stringify(Object.keys(mm.replies).sort()) === JSON.stringify(Object.keys(t.replies || {}).sort()), N + ' answers every case', [Object.keys(mm.replies), Object.keys(t.replies || {})]);
  const codes = (mm.traps || []).filter((x) => x.reply).map((x) => x.code);
  ok(codes.every((c) => (t.traps || {})[c]) && Object.keys(t.traps || {}).every((c) => codes.includes(c)), N + ' answers every known mistake', [codes, Object.keys(t.traps || {})]);
  ok(!(mm.requires && mm.requires[0] && mm.requires[0].reply) || t.requires, N + ' has a reply for the right number by the wrong way');
  ok(!mm.rowReply || t.rowReply, N + ' has a reply for a wrong row'); ok(!mm.after || t.after, N + ' keeps Mbak Sari\'s last line'); ok(!mm.job || (t.job && t.job.length === 2 && t.job[1].length < 95), N + ' has a title and a line for the list');
  ok(Object.entries(mm.gpd || {}).every(([k, v]) => !v || !v.reply || (t.gpd || {})[k]), N + ' has the GETPIVOTDATA replies');
  /* The facts. The task line stands above the sheet in both languages, so a cell may also come from there. */
  const en = words(mm.intro), id = words(t.intro), task = plainOf(mm.ask);
  ok(!less(cellsIn(en), cellsIn(id)).length, N + ' names every cell the English messages name', less(cellsIn(en), cellsIn(id)));
  ok(!less(cellsIn(id), new Set([...cellsIn(en), ...cellsIn(task)])).length, N + ' names no other cell', less(cellsIn(id), new Set([...cellsIn(en), ...cellsIn(task)])));
  const loose = new Set([...marked(t.intro), ...(id.match(/\d[\d.,]*%?/g) || []).map((x) => x.replace(/[.,]$/, ''))]);
  ok(!less(marked(mm.intro), loose).length, N + ' keeps every marked amount and column', less(marked(mm.intro), loose));
  for (const [k, v] of Object.entries(mm.replies)) ok(JSON.stringify([...slots(words(v))].sort()) === JSON.stringify([...slots(words((t.replies || {})[k]))].sort()), N + ' ' + k + ' shows the same values', [words(v), words((t.replies || {})[k])]);
  for (const c of codes) ok(!less(slots(words((t.traps || {})[c])), new Set(['{value}', ...slots(words(mm.traps.find((x) => x.code === c).reply))])).length, N + ' ' + c + ' uses only the values it has', (t.traps || {})[c]);
  /* The manners. */
  const said = t.intro.filter((l) => l !== '@file').concat(t.replies && t.replies.pass || []);
  for (const l of said) if (typeof l === 'object') { ok(l.sys || !l.who || (chat.group && chat.members.includes(l.who)), N + ': ' + l.who + ' is in that chat'); ok(!l.vn || /^\d:\d\d$/.test(l.vn), N + ' a voice note has a length'); ok(l.sys || l.gone || l.t || l.idle || (l.st && globalThis.KicauPeople.STICKERS[l.st]), N + ' a line has words', l); }
  const all = flat([t.intro.filter((l) => l !== '@file'), Object.values(t.replies || {}), Object.values(t.traps || {}), t.requires, t.rowReply, Object.values(t.gpd || {}), t.job, t.after]);
  ok(!all.some((x) => EMOJI.test(x) || /\u2014/.test(x)), N + ' has no emoji and no long dash', all.find((x) => EMOJI.test(x) || /\u2014/.test(x)));
  ok(all.filter((x) => x.includes('{name}')).length <= 1 && !all.some((x) => /\{name\}(<\/b>)?[\s.!?]*$/.test(x) && !/^((selamat )?(pagi|siang|sore|malam|halo|hai|hi)[ ,]*)?(<b>)?@?\{name\}/i.test(x)) && !/\b(Mas|Mbak|Bang|Pak|Bu) (<b>)?\{name\}/i.test(all.join('\n')), N + ' says the name at most once, never at the end, and does not guess who the learner is');
  ok(all.every((x) => (x.match(/<b>/g) || []).length === (x.match(/<\/b>/g) || []).length), N + ' closes its bold text');
}
ok(told === 0 || told === MSN.LIST.length, 'either every request is told in Bahasa or none', told + ' of ' + MSN.LIST.length);
ok(told === 0 || Object.entries(CAST).every(([k, c]) => c.group || k === 'me' || ((TALK.people[k] || {}).about && (k === 'sari' || /\{value\}/.test(TALK.people[k].off || '')))), 'everyone has their own Bahasa lines');
ok(new Set(MSN.LIST.map((mm) => mm.from)).size >= 14, 'the requests come from many different chats', new Set(MSN.LIST.map((mm) => mm.from)).size);
/* The slicer and GETPIVOTDATA requests check numbers that really differ from the plain totals. */
const slicer = MSN.LIST.find((x) => x.pairs);
ok(slicer && Object.keys(slicer.pairs).every((k) => Math.abs(slicer.pairs[k] - MSN.DATA_TOTALS[k]) >= 1), 'every filtered total differs from the unfiltered one', slicer && slicer.pairs);
const gpd = MSN.LIST.find((x) => x.gpd);
ok(gpd && gpd.gpd.want > 0 && ['link', 'calc', 'other', 'none'].every((k) => gpd.gpd[k].reply && gpd.gpd[k].hint), 'GETPIVOTDATA has a number and a reply for each way it can go wrong');
ok(slicer && Object.keys(MSN.DATA_TOTALS).some((k) => !(k in slicer.pairs)), 'some distributors have no sales in the slicer\'s category, so a PivotTable showing them is not filtered');
ok(!MSN.LIST.some((x) => /next build/.test(x.after || '')), 'no request says a built chapter arrives in the next build');

/* ---------- Answer checker, with a stand-in engine ---------- */
const mission = { solution: '=S', precision: 2, msgs: { typed: { title: 't', plain: 'p' }, value: { title: 'v', plain: 'p' }, frozen: { title: 'f', plain: 'p' } }, variants: [{ id: 'other' }], requires: [{ re: /SUMIFS/, title: 'r', plain: 'p' }], traps: [{ code: 'cartons', formula: '=C', title: 'c', plain: 'p' }] };
const values = { base: { '=S': 100, '=SUMIFS(E,B,B1)': 100, '=SUMIF(B,B1,E)': 100, '=SUMIFS(E,B,"x")': 100, '=C': 7, '=SUMIFS(D,B,B1)': 7, '=SUMIFS(A,B,B1)': 55, '=SUMIFS(BAD)': '#NAME?' }, other: { '=S': 40, '=SUMIFS(E,B,B1)': 40, '=SUMIF(B,B1,E)': 40, '=SUMIFS(E,B,"x")': 100, '=C': 7, '=SUMIFS(D,B,B1)': 7, '=SUMIFS(A,B,B1)': 55, '=SUMIFS(BAD)': '#NAME?' } };
const run = (f, v) => values[v][f];
ok(Check.judge(mission, '=SUMIFS(E,B,B1)', run).state === 'pass', 'a good formula passes');
ok(Check.judge(mission, '=SUMIFS(E;B;B1)', run).state === 'pass', 'semicolons pass, as on Indonesian settings');
ok(Check.judge(mission, '100', run).code === 'typed', 'a typed number is refused');
ok(Check.judge(mission, '=SUMIFS(E,B,"x")', run).code === 'frozen', 'a typed name fails the second sheet');
ok(Check.judge(mission, '=SUMIF(B,B1,E)', run).code === 'technique', 'the right number with the wrong tool is nudged');
ok(Check.judge(mission, '=SUMIFS(D,B,B1)', run).code === 'cartons', 'a known wrong column gets its own message');
ok(Check.judge(mission, '=SUMIFS(A,B,B1)', run).code === 'value', 'any other wrong number');
ok(Check.judge(mission, '=SUMIFS(E,B,B1', run).state === 'error', 'an open bracket stays on Task');
ok(Check.judge(mission, '=SUMIFS(E,B,B1', run).fix.formula === '=SUMIFS(E,B,B1)', 'an open bracket offers the fix');
ok(Check.judge(mission, '=SUMIFS(BAD)', run).state === 'error', 'an error value stays on Task');
ok(Check.judge(mission, '=', run).state === 'empty', 'an empty bar is noticed');
ok(Check.explain('=SUMIFZ(E,B,B1)', '#NAME?').fix.formula === '=SUMIFS(E,B,B1)', 'a typo gets a one-tap fix');
ok(Check.normalize('=IF(A1="a;b";1;2)') === '=IF(A1="a;b",1,2)', 'semicolons inside text stay');
ok(Check.explain('=IF(OR(F5>30,E5/D5>0.9),"Review","OK")', '#VALUE!').title === 'Something here is not a number', 'a #VALUE! in IF is explained as text where a number belongs');
ok(Check.explain('=SUMIFS(E5:E20,B5:B24,B1)', '#VALUE!').title === 'The ranges do not line up', 'a #VALUE! in SUMIFS is explained as ranges of different sizes');
ok(Check.explain('=INDEX(A5:A9,SEQUENCE(3))', '#VALUE!').title === 'The practice sheet cannot do this one yet', 'INDEX with a list of rows is explained as an engine gap');

/* ---------- Wording ---------- */
const copyFiles = ['assets/js/core/check.js', 'index.html', 'README.md'];
const BANNED = /\b(simply|just|obviously|easy|easily|basically|trivial|of course|clearly)\b/i;
for (const f of copyFiles) {
  const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
  ok(!/—/.test(text), 'no em dash in ' + f);
  const strings = f.endsWith('.js') ? (text.match(/'(?:[^'\\]|\\.)*'/g) || []).join(' ') : text.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  const hit = strings.match(BANNED);
  ok(!hit, 'no discouraging word in ' + f, hit && hit[0]);
}

/* ---------- Several workbooks: Excel's [file]Sheet! form, rewritten for the engine ---------- */
const { toEngine } = await import(path.join(ROOT, 'assets/js/core/engine.js'));
ok(toEngine('=VLOOKUP(C5,[master_produk.xlsx]Produk!$A$5:$D$16,4,FALSE)') === "=VLOOKUP(C5,'master_produk.xlsx|Produk'!$A$5:$D$16,4,FALSE)", 'an external reference is rewritten for the engine');
ok(toEngine("='[rate card.xlsx]Tarif'!B5") === "='rate card.xlsx|Tarif'!B5", 'a quoted external reference is rewritten');
ok(toEngine('=Diskon!B5+SUM(A1:A3)') === '=Diskon!B5+SUM(A1:A3)', 'a same-workbook sheet reference is left alone');
ok(Check.shiftRows('=VLOOKUP(C5,[master_produk.xlsx]Produk!$A$5:$D$16,4,FALSE)+Diskon!B5', 2) === '=VLOOKUP(C7,[master_produk.xlsx]Produk!$A$5:$D$16,4,FALSE)+Diskon!B7', 'filling down moves relative references on other sheets and keeps pinned ones');

/* ---------- The answer battery, run on the real engine in Node ---------- */
const battery = require('node:child_process').spawnSync(process.execPath, ['--no-warnings', path.join(ROOT, 'scripts/dev/check-missions.mjs')], { encoding: 'utf8' });
const last = (battery.stdout || '').trim().split('\n').pop();
ok(battery.status === 0, 'every formula request passes the answer battery: ' + last, (battery.stdout || '').split('\n').filter((l) => l.startsWith('FAIL')).slice(0, 5));

/* ---------- The 500 practice problems, on the real engine ---------- */
const practice = require('node:child_process').spawnSync(process.execPath, ['--no-warnings', path.join(ROOT, 'scripts/dev/check-practice.mjs')], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const plast = (practice.stdout || '').trim().split('\n').pop();
ok(practice.status === 0, 'every practice problem passes its checks: ' + plast, (practice.stdout || '').split('\n').filter((l) => l.startsWith('FAIL')).slice(0, 5));

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);

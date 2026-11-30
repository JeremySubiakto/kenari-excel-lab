/*
 * A small VBA stepper for teaching. It runs a macro one line at a time on a fake sheet.
 * It covers the first macros a learner meets. It is NOT a full interpreter:
 *   Sub, Dim, assignment, For/Next, If/ElseIf/Else, Do While/Loop, MsgBox, InputBox, IsNumeric, comments,
 *   Cells(r, c).Value, Range("A1").Value, .Interior.Color, Cells(Rows.Count, c).End(xlUp).Row,
 *   On Error GoTo label / Resume Next / GoTo 0, labels, GoTo, Exit Sub, Err.Number, Err.Description
 * Typed variables behave like VBA: text that is not a number put in a Long is a Type mismatch (error 13),
 * and so is comparing a number with such text. Dividing by zero is error 11. On Error can catch both.
 * InputBox does not open anything: it takes the next answer from opts.inputs, as if a colleague typed it.
 * Also: CLng, CInt, CDbl, CStr, Val, Len, UCase, LCase, Trim, Round; + joins two texts; Cells(r, "C").
 * state.error is why a run stopped. state.vba is VBA's error number, or 0 when the demo itself gave up;
 * state.vbaDesc is what Excel's own box says ("Type mismatch"), state.vbaMore is this demo's explanation.
 * Named arguments are read too: InputBox(Prompt:="Days?").
 * Anything else stops with a plain message naming the line. There is no eval here.
 *
 * Classic script in the browser (window.KenariVBA), CommonJS in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KenariVBA = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CONSTANTS = { vbyellow: 65535, vbred: 255, vbgreen: 65280, vbwhite: 16777215, vbnullstring: '', true: true, false: false, xlup: 'xlUp' };
  /** A color is a number in VBA. The sheet and the step's words use its name. */
  const COLOR_NAME = { 65535: 'yellow', 255: 'red', 65280: 'green', 16777215: 'white' };
  const colName = (n) => { let s = ''; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = (n - r - 1) / 26; } return s; };
  const colNum = (s) => s.toUpperCase().split('').reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0);
  /** A run-time error VBA itself would raise. On Error can catch these; the demo's own limits it cannot. */
  const runtime = (number, desc, more) => { const e = new Error('Run-time error ' + number + ': ' + desc + '.' + (more ? ' ' + more : '')); e.vba = number; e.desc = desc; e.more = more || ''; return e; };
  const isNumText = (v) => typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v.trim()));
  /** CLng and friends round half to even: 2.5 becomes 2, 3.5 becomes 4. */
  const bankers = (n) => { const f = Math.floor(n), d = n - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1); };
  /** How VBA turns a value into text: Booleans read True and False. */
  const text = (v) => (v === true ? 'True' : v === false ? 'False' : v == null ? '' : String(v));
  const show0 = (v) => (typeof v === 'string' ? '"' + v + '"' : String(v));
  /** The kind (see evaluate) of a variable with this declared type. */
  const kindOfType = (type) => { const t = String(type || 'Variant').toLowerCase(); return /^(long|integer|byte|double|single|currency|boolean)$/.test(t) ? 'num' : t === 'string' ? 'str' : 'var'; };
  /** Put a value into a typed variable the way VBA does, or raise Type mismatch. kind: see evaluate. */
  function coerce(v, type, name, kind) {
    const t = String(type || 'Variant').toLowerCase();
    const whole = /^(long|integer|byte)$/.test(t), real = /^(double|single|currency)$/.test(t);
    if (whole || real) {
      let n;
      if (typeof v === 'number') n = v;
      else if (typeof v === 'boolean') n = v ? -1 : 0;
      else if ((v === '' || v == null) && kind === 'str') throw runtime(13, 'Type mismatch', '"" is empty text, and ' + name + ' holds ' + (whole ? 'a whole number' : 'a number') + ' (' + type + ').');
      else if (v === '' || v == null) n = 0; /* An empty cell is Empty, which is 0. */
      else if (isNumText(v)) n = Number(v.trim());
      else throw runtime(13, 'Type mismatch', show0(v) + ' is text, and ' + name + ' holds ' + (whole ? 'a whole number' : 'a number') + ' (' + type + ').');
      return whole ? bankers(n) : n;
    }
    if (t === 'string') return v === true ? 'True' : v === false ? 'False' : v == null ? '' : String(v);
    if (t === 'boolean') return typeof v === 'string' ? (/^true$/i.test(v) ? true : /^false$/i.test(v) ? false : (() => { if (isNumText(v)) return Number(v) !== 0; throw runtime(13, 'Type mismatch', show0(v) + ' is not True or False.'); })()) : !!v;
    return v;
  }

  /** What If, Do While, And, Or and Not make of a value: True or False, or a Type mismatch for text.
      An empty cell is Empty, which is False. kind: see evaluate. */
  const truth = (v, kind) => ((v === '' || v == null) && kind !== 'str' ? false : coerce(v, 'Boolean'));

  /* ---------- Expressions ---------- */
  function tokenize(src) {
    const out = [];
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === '"') { let j = i + 1, s = ''; while (j < src.length) { if (src[j] === '"') { if (src[j + 1] === '"') { s += '"'; j += 2; continue; } break; } s += src[j++]; } out.push({ t: 'str', v: s }); i = j + 1; continue; }
      const num = /^\d+(\.\d+)?/.exec(src.slice(i));
      if (num) { out.push({ t: 'num', v: Number(num[0]) }); i += num[0].length; continue; }
      const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
      if (id) { out.push({ t: 'id', v: id[0] }); i += id[0].length; continue; }
      const two = src.slice(i, i + 2);
      if (two === '<>' || two === '<=' || two === '>=' || two === ':=') { out.push({ t: 'op', v: two }); i += 2; continue; }
      if ('+-*/\\^&=<>(),.'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
      throw new Error('This demo cannot read the character ' + c);
    }
    return out;
  }

  /**
   * Parses and evaluates at once, since the sheet can change between lines anyway.
   * VBA compares and adds by the KIND of each side, not only by its value, so every value carries one:
   *   'num' a typed number: a literal, arithmetic, a Long or Double variable
   *   'str' a typed String: a literal, the result of &, InputBox, a String variable
   *   'var' a Variant: a cell read, or a variable with no type
   * st.kind holds the kind of the whole expression when it returns.
   */
  function evaluate(src, st) {
    const toks = tokenize(src);
    let p = 0, kind = 'num';
    const peek = () => toks[p];
    const isOp = (v) => peek() && peek().t === 'op' && peek().v === v;
    const isWord = (v) => peek() && peek().t === 'id' && peek().v.toLowerCase() === v;
    const expect = (v) => { if (!isOp(v)) throw new Error('Expected ' + v); p++; };
    const isN = (v) => typeof v === 'number' || typeof v === 'boolean';
    const asN = (v) => (typeof v === 'boolean' ? (v ? -1 : 0) : v);
    /* An empty cell is Empty: 0 next to a number, "" next to text. A "" literal is text and stays text. */
    const empty = (v, k) => k === 'var' && (v === '' || v == null);
    const toNumber = (v, k, what) => { if (isN(v)) return asN(v); if (empty(v, k)) return 0; if (isNumText(v)) return Number(v.trim()); throw runtime(13, 'Type mismatch', what(v)); };

    function orE() { let a = andE(), ka = kind; while (isWord('or')) { p++; const b = andE(), x = truth(a, ka), y = truth(b, kind); a = x || y; ka = kind = 'num'; } return a; }
    function andE() { let a = notE(), ka = kind; while (isWord('and')) { p++; const b = notE(), x = truth(a, ka), y = truth(b, kind); a = x && y; ka = kind = 'num'; } return a; }
    function notE() { if (isWord('not')) { p++; const v = !truth(notE(), kind); kind = 'num'; return v; } return cmp(); }
    function cmp() {
      let a = concat(), ka = kind;
      while (peek() && peek().t === 'op' && ['=', '<>', '<', '>', '<=', '>='].includes(peek().v)) {
        const op = toks[p++].v, b = concat(), kb = kind;
        a = compare(op, a, ka, b, kb);
        ka = kind = 'num';
      }
      return a;
    }
    function compare(op, a, ka, b, kb) {
      let x = a, y = b;
      if (ka === 'var' && kb === 'var') {
        /* Two Variants: Empty takes the other side's type, and a number is always less than text. */
        if (empty(a, ka) && empty(b, kb)) { x = 0; y = 0; }
        else if (empty(a, ka)) x = isN(b) ? 0 : '';
        else if (empty(b, kb)) y = isN(a) ? 0 : '';
        else if (isN(a) && typeof b === 'string') { x = 0; y = 1; }
        else if (typeof a === 'string' && isN(b)) { x = 1; y = 0; }
      } else if ((ka === 'str' && kb !== 'num') || (kb === 'str' && ka !== 'num')) {
        /* A String with a String or a Variant: compared as text, so 0 <> "" is True and "n/a" is no error. */
        x = text(a); y = text(b);
      } else {
        /* A typed number is involved: the other side must be a number, or text that reads as one. */
        const what = (t) => 'A number cannot be compared with the text ' + show0(t) + '.';
        x = toNumber(a, ka, what); y = toNumber(b, kb, what);
      }
      x = typeof x === 'boolean' ? asN(x) : x; y = typeof y === 'boolean' ? asN(y) : y;
      return op === '=' ? x === y : op === '<>' ? x !== y : op === '<' ? x < y : op === '>' ? x > y : op === '<=' ? x <= y : x >= y;
    }
    function concat() { let a = add(); while (isOp('&')) { p++; const b = add(); a = text(a) + text(b); kind = 'str'; } return a; }
    function add() {
      let a = mul(), ka = kind;
      while (isOp('+') || isOp('-')) {
        const op = toks[p++].v, b = mul(), kb = kind;
        if (op === '+' && typeof a === 'string' && typeof b === 'string' && !(empty(a, ka) && empty(b, kb))) {
          /* + joins two texts, like &. An empty cell plus text gives the text. */
          a = a + b; ka = kind = ka === 'var' && kb === 'var' ? 'var' : 'str';
        } else { a = op === '+' ? num(a) + num(b) : num(a) - num(b); ka = kind = 'num'; }
      }
      return a;
    }
    function mul() {
      let a = pow();
      for (;;) {
        if (isOp('*')) { p++; a = num(a) * num(pow()); kind = 'num'; }
        else if (isOp('/')) { p++; const d = num(pow()); if (d === 0) throw runtime(11, 'Division by zero'); a = num(a) / d; kind = 'num'; }
        else if (isOp('\\')) { p++; const d = bankers(num(pow())); if (d === 0) throw runtime(11, 'Division by zero'); a = Math.trunc(bankers(num(a)) / d); kind = 'num'; }
        else if (isWord('mod')) { p++; const d = bankers(num(pow())); if (d === 0) throw runtime(11, 'Division by zero'); a = bankers(num(a)) % d; kind = 'num'; }
        else return a;
      }
    }
    function pow() { const a = unary(); if (isOp('^')) { p++; const v = Math.pow(num(a), num(pow())); kind = 'num'; return v; } return a; }
    function unary() { if (isOp('-')) { p++; const v = -num(unary()); kind = 'num'; return v; } return prim(); }
    function num(v) { if (v === '' || v == null) return 0; if (typeof v === 'boolean') return v ? -1 : 0; const n = Number(v); if (Number.isNaN(n)) throw runtime(13, 'Type mismatch', '"' + v + '" is text, so it cannot be used as a number here.'); return n; }
    /** The values between brackets. args().kinds holds each one's kind. */
    function args() {
      expect('(');
      const a = [], ks = [], named = {};
      const one = () => {
        /* Prompt:="Days?" is a named argument: the same value, found by name instead of position. */
        const nm = peek() && peek().t === 'id' && toks[p + 1] && toks[p + 1].t === 'op' && toks[p + 1].v === ':=' ? toks[p].v.toLowerCase() : '';
        if (nm) p += 2;
        const v = orE();
        if (nm) named[nm] = v;
        a.push(v); ks.push(kind);
      };
      if (!isOp(')')) { one(); while (isOp(',')) { p++; one(); } }
      expect(')');
      a.kinds = ks; a.named = named;
      return a;
    }
    /** A column is a number, or a letter in quotes: Cells(r, 3) and Cells(r, "C") are the same cell. */
    const column = (c) => (typeof c === 'string' && /^[A-Za-z]{1,3}$/.test(c.trim()) ? colNum(c.trim()) : num(c));
    function prim() {
      const t = toks[p];
      if (!t) throw new Error('This line stops too early');
      if (t.t === 'num' || t.t === 'str') { p++; kind = t.t; return t.v; }
      if (t.t === 'op' && t.v === '(') { p++; const v = orE(); expect(')'); return v; }
      if (t.t === 'id') {
        p++;
        const low = t.v.toLowerCase();
        const done = (v, k) => { kind = k; return v; };
        if (low === 'rows' && isOp('.')) { p++; if (!isWord('count')) throw new Error('This demo only knows Rows.Count'); p++; return done(1048576, 'num'); }
        if (low === 'cells') {
          const [r, c] = args();
          const rr = num(r), cc = column(c);
          if (rr < 1 || cc < 1) throw runtime(1004, 'Application-defined or object-defined error', 'Cells(' + rr + ', ' + cc + ') is outside the sheet: rows and columns start at 1.');
          return afterCell(colName(cc) + rr, cc);
        }
        if (low === 'range') {
          const [a] = args();
          const ref = String(a).toUpperCase();
          return afterCell(ref, colNum(ref.replace(/\d+/g, '')));
        }
        if (low === 'len') return done(text(args()[0]).length, 'num');
        if (low === 'ucase') return done(text(args()[0]).toUpperCase(), 'str');
        if (low === 'lcase') return done(text(args()[0]).toLowerCase(), 'str');
        if (low === 'trim') return done(text(args()[0]).trim(), 'str');
        if (low === 'round') { const [x, d] = args(); const k = Math.pow(10, d || 0); return done(Math.round(num(x) * k) / k, 'num'); }
        if (low === 'isnumeric') { const a = args(), v = a[0]; return done(typeof v === 'number' || typeof v === 'boolean' || isNumText(v) || empty(v, a.kinds[0]), 'num'); }
        if (low === 'clng' || low === 'cint' || low === 'cdbl') {
          const a = args();
          const n = toNumber(a[0], a.kinds[0], (v) => t.v + ' cannot turn ' + show0(v) + ' into a number.');
          return done(low === 'cdbl' ? n : bankers(n), 'num');
        }
        if (low === 'cstr') return done(text(args()[0]), 'str');
        if (low === 'val') { const m = /^[-+]?(\d+\.?\d*|\.\d+)/.exec(text(args()[0]).replace(/\s+/g, '')); return done(m ? Number(m[0]) : 0, 'num'); }
        if (low === 'inputbox') {
          const a = args();
          const ask = text('prompt' in a.named ? a.named.prompt : a[0]);
          const answer = st.inputs[st.inputAt] === undefined ? '' : String(st.inputs[st.inputAt]);
          st.inputAt++;
          st.asked.push({ prompt: ask, answer });
          st.note = 'An input box asks "' + ask + '". ' + (answer === '' ? st.who + ' presses Cancel, so InputBox gives "".' : st.who + ' types ' + answer + '. InputBox always gives text: "' + answer + '".');
          return done(answer, 'str');
        }
        if (low === 'err' && isOp('.')) {
          p++;
          if (isWord('number')) { p++; return done(st.err ? st.err.number : 0, 'num'); }
          if (isWord('description')) { p++; return done(st.err ? st.err.description : '', 'str'); }
          throw new Error('This demo only knows Err.Number and Err.Description');
        }
        if (Object.prototype.hasOwnProperty.call(CONSTANTS, low)) return done(CONSTANTS[low], typeof CONSTANTS[low] === 'string' ? 'str' : 'num');
        if (Object.prototype.hasOwnProperty.call(st.vars, low)) { const vr = st.vars[low]; return done(vr.v, kindOfType(vr.type)); }
        if (low === 'empty') return done('', 'var');
        /* A name with a bracket or a dot after it, or one of VBA's own objects and constants, is real VBA that this
           demo does not have. The learner did nothing wrong, so no "add a Dim line". */
        if (isOp('(') || isOp('.')) throw new Error('This demo does not know ' + t.v + (isOp('(') ? '()' : '') + '. It may be right in real Excel, so try another way here');
        if (/^(?:vb|xl)[a-z]/i.test(t.v) || /^(?:application|activesheet|activecell|activeworkbook|thisworkbook|worksheetfunction|selection)$/i.test(t.v)) throw new Error('This demo does not know ' + t.v + '. It may be right in real Excel, so try another way here');
        throw new Error(t.v + ' has not been declared. Add a Dim line for it, or check the spelling');
      }
      throw new Error('This demo cannot read ' + t.v + ' here');
    }
    /* .Value is optional in VBA. .End(xlUp).Row finds the last filled row of the column. */
    function afterCell(ref, col) {
      if (isOp('.')) {
        p++;
        if (isWord('value')) { p++; kind = 'var'; return st.sheet[ref] === undefined ? '' : st.sheet[ref]; }
        if (isWord('end')) {
          p++; args(); expect('.');
          if (!isWord('row')) throw new Error('This demo only knows .End(xlUp).Row');
          p++;
          let last = 1;
          for (const k of Object.keys(st.sheet)) {
            const m = /^([A-Z]+)(\d+)$/.exec(k);
            if (m && colNum(m[1]) === col && st.sheet[k] !== '' && +m[2] > last) last = +m[2];
          }
          kind = 'num';
          return last;
        }
        throw new Error('This demo only reads .Value and .End(xlUp).Row');
      }
      kind = 'var';
      return st.sheet[ref] === undefined ? '' : st.sheet[ref];
    }
    const v = orE();
    if (p < toks.length) throw new Error('This demo cannot read "' + (toks[p].v) + '" here');
    st.kind = kind;
    return v;
  }

  /* ---------- Compile: every code line becomes one step ---------- */
  function compile(source) {
    const lines = source.replace(/\r/g, '').split('\n');
    const ops = lines.map((raw, i) => classify(raw, i));
    const stack = [];
    ops.forEach((op, i) => {
      if (!op) return;
      if (op.k === 'for' || op.k === 'do') stack.push(i);
      if (op.k === 'next') { const s = stack.pop(); if (s === undefined || ops[s].k !== 'for') throw new SyntaxError('Line ' + (i + 1) + ': Next has no For'); ops[s].end = i; op.start = s; }
      if (op.k === 'loop') { const s = stack.pop(); if (s === undefined || ops[s].k !== 'do') throw new SyntaxError('Line ' + (i + 1) + ': Loop has no Do'); ops[s].end = i; op.start = s; }
      if (op.k === 'if') stack.push(i);
      if (op.k === 'elseif' || op.k === 'else') {
        const s = stack[stack.length - 1];
        if (s === undefined || ops[s].k !== 'if') throw new SyntaxError('Line ' + (i + 1) + ': Else has no If');
        (ops[s].arms = ops[s].arms || []).push(i);
      }
      if (op.k === 'endif') {
        const s = stack.pop();
        if (s === undefined || ops[s].k !== 'if') throw new SyntaxError('Line ' + (i + 1) + ': End If has no If');
        ops[s].end = i;
        (ops[s].arms || []).forEach((a) => { ops[a].end = i; });
      }
    });
    if (stack.length) throw new SyntaxError('Line ' + (stack[stack.length - 1] + 1) + ' is not closed');
    const labels = {};
    ops.forEach((op, i) => { if (op && op.k === 'label') labels[op.name.toLowerCase()] = i; });
    ops.forEach((op, i) => { if (op && op.label && !(op.label.toLowerCase() in labels)) throw new SyntaxError('Line ' + (i + 1) + ': there is no label called ' + op.label + ' in this macro'); });
    return { lines, ops, labels };
  }

  /** A line that starts with Cells(...) or Range(...): the cell, up to its own closing bracket, and what follows.
      Brackets are matched, so a second cell on the right of the = is never taken for the target. */
  function cellTarget(line) {
    const m = /^(Cells|Range)\s*\(/i.exec(line);
    if (!m) return null;
    let depth = 0, inStr = false;
    for (let i = m[0].length - 1; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') inStr = !inStr;
      else if (!inStr && ch === '(') depth++;
      else if (!inStr && ch === ')' && --depth === 0) return { target: line.slice(0, i + 1), rest: line.slice(i + 1) };
    }
    return null;
  }
  function classify(raw, i) {
    const line = raw.replace(/'.*$/, (m, off) => (raw.slice(0, off).split('"').length % 2 ? '' : m)).trim();
    if (!line) return null;
    let m;
    if (/^Sub\s+/i.test(line)) return { k: 'sub', name: line.replace(/^Sub\s+/i, '').replace(/\(.*/, '') };
    if (/^End\s+Sub$/i.test(line)) return { k: 'endsub' };
    if (/^Exit\s+Sub$/i.test(line)) return { k: 'exitsub' };
    if (/^On\s+Error\s+GoTo\s+0$/i.test(line)) return { k: 'onerr', mode: 'off' };
    if (/^On\s+Error\s+Resume\s+Next$/i.test(line)) return { k: 'onerr', mode: 'next' };
    if ((m = /^On\s+Error\s+GoTo\s+([A-Za-z_]\w*)\s*:?$/i.exec(line))) return { k: 'onerr', mode: 'goto', label: m[1] };
    if ((m = /^GoTo\s+([A-Za-z_]\w*)\s*:?$/i.exec(line))) return { k: 'goto', label: m[1] };
    if ((m = /^([A-Za-z_]\w*):$/.exec(line))) return { k: 'label', name: m[1] };
    if (/^Dim\s+/i.test(line)) return { k: 'dim', names: line.replace(/^Dim\s+/i, '').split(',').map((p) => { const q = p.trim().split(/\s+/); return { name: q[0], type: (q[2] || 'Variant') }; }) };
    if ((m = /^For\s+(\w+)\s*=\s*(.+?)\s+To\s+(.+?)(?:\s+Step\s+(.+))?$/i.exec(line))) return { k: 'for', v: m[1], from: m[2], to: m[3], step: m[4] || '1' };
    if (/^Next\b/i.test(line)) return { k: 'next' };
    if ((m = /^Do\s+While\s+(.+)$/i.exec(line))) return { k: 'do', cond: m[1] };
    if (/^Loop$/i.test(line)) return { k: 'loop' };
    if ((m = /^If\s+(.+?)\s+Then$/i.exec(line))) return { k: 'if', cond: m[1] };
    if ((m = /^ElseIf\s+(.+?)\s+Then$/i.exec(line))) return { k: 'elseif', cond: m[1] };
    if (/^Else$/i.test(line)) return { k: 'else' };
    if (/^End\s+If$/i.test(line)) return { k: 'endif' };
    if (/^MsgBox\b/i.test(line)) return { k: 'msg', expr: line.replace(/^MsgBox\s*/i, '') };
    const ct = cellTarget(line);
    if (ct && (m = /^\.Interior\.Color\s*=\s*(.+)$/i.exec(ct.rest))) return { k: 'color', target: ct.target, expr: m[1] };
    if (ct && (m = /^(?:\.Value)?\s*=\s*(.+)$/i.exec(ct.rest))) return { k: 'setcell', target: ct.target, expr: m[1] };
    if ((m = /^(\w+)\s*=\s*(.+)$/.exec(line))) return { k: 'setvar', v: m[1], expr: m[2] };
    if (/^(?:If|ElseIf)\b/i.test(line) && !/\bThen\b/i.test(line)) throw new SyntaxError('Line ' + (i + 1) + ': an If line needs Then at the end');
    throw new SyntaxError('Line ' + (i + 1) + ': this demo cannot run "' + line + '" yet');
  }

  function targetRef(target, st) {
    let m;
    if ((m = /^Cells\s*\((.+),(.+)\)$/i.exec(target))) {
      const r = Number(evaluate(m[1], st)), cv = evaluate(m[2], st);
      const c = typeof cv === 'string' && /^[A-Za-z]{1,3}$/.test(cv.trim()) ? colNum(cv.trim()) : Number(cv);
      if (!Number.isFinite(r) || !Number.isFinite(c)) throw new Error('This demo cannot find the cell ' + target);
      if (r < 1 || c < 1) throw runtime(1004, 'Application-defined or object-defined error', 'Cells(' + r + ', ' + c + ') is outside the sheet: rows and columns start at 1.');
      return colName(c) + r;
    }
    if ((m = /^Range\s*\((.+)\)$/i.exec(target))) { const a = String(evaluate(m[1], st)).trim().toUpperCase(); if (/^[A-Z]{1,3}\d+$/.test(a)) return a; }
    throw new Error('This demo cannot write to ' + target);
  }
  const show = (v) => (typeof v === 'string' ? '"' + v + '"' : v === true ? 'True' : v === false ? 'False' : String(v));
  const clone = (st) => ({ pc: st.pc, done: st.done, sheet: Object.assign({}, st.sheet), fill: Object.assign({}, st.fill), vars: JSON.parse(JSON.stringify(st.vars)), loops: JSON.parse(JSON.stringify(st.loops)), msgs: st.msgs.slice(), say: st.say, changed: st.changed, line: st.line, steps: st.steps, inputs: st.inputs, inputAt: st.inputAt, asked: st.asked.slice(), who: st.who, onErr: st.onErr, err: st.err, handling: st.handling, note: st.note, vba: st.vba, vbaDesc: st.vbaDesc, vbaMore: st.vbaMore });

  /**
   * machine = create(source, sheet, opts). machine.state is a plain object.
   * opts.inputs: the answers InputBox gets, in order. opts.who: who types them (for the step's words).
   * step() runs the current line. back() returns to the state before it. reset() starts again.
   */
  function create(source, sheet, opts) {
    opts = opts || {};
    const prog = compile(source);
    const next = (i) => { let j = i + 1; while (j < prog.ops.length && !prog.ops[j]) j++; return j < prog.ops.length ? j : -1; };
    const first = () => { let j = 0; while (j < prog.ops.length && !prog.ops[j]) j++; return j; };
    const initial = () => ({ pc: first(), line: first(), done: false, sheet: Object.assign({}, sheet), fill: {}, vars: {}, loops: {}, msgs: [], say: 'Ready. Nothing has run yet.', changed: [], steps: 0, inputs: (opts.inputs || []).slice(), inputAt: 0, asked: [], who: opts.who || 'Your colleague', onErr: null, err: null, handling: false, note: '', vba: 0, vbaDesc: '', vbaMore: '' });
    /* Moving on from a branch that ran: the next Else or ElseIf of the same If is skipped. */
    const land = (pc, fromKind) => (pc !== -1 && prog.ops[pc] && (prog.ops[pc].k === 'else' || prog.ops[pc].k === 'elseif') && fromKind !== 'if' && fromKind !== 'elseif' ? prog.ops[pc].end : pc);
    let st = initial();
    const history = [];
    const STEP_LIMIT = 5000;

    function exec() {
      const i = st.pc, op = prog.ops[i];
      st.changed = [];
      st.note = '';
      st.line = i;
      st.steps++;
      if (st.steps > STEP_LIMIT) throw new Error('This macro ran more than ' + STEP_LIMIT + ' lines, so the demo stopped it. Check that the loop can end.');
      const setv = (name, v, kind) => { const old = st.vars[name.toLowerCase()] || {}; const type = old.type || 'Variant'; st.vars[name.toLowerCase()] = { name: old.name || name, v: coerce(v, type, old.name || name, kind), type }; };
      switch (op.k) {
        case 'sub': st.say = 'The macro ' + op.name + ' starts.'; st.pc = next(i); break;
        case 'endsub': st.say = 'The macro is finished.'; st.done = true; break;
        case 'exitsub': st.say = 'Exit Sub ends the macro here, so the lines below it do not run.'; st.done = true; break;
        case 'label': st.say = op.name + ': is a label. It only marks a place the macro can jump to.'; st.pc = next(i); break;
        case 'goto': st.say = 'GoTo jumps to the label ' + op.label + '.'; st.pc = prog.labels[op.label.toLowerCase()]; break;
        case 'onerr':
          st.onErr = op.mode === 'off' ? null : { mode: op.mode, label: op.label };
          st.err = null;
          st.say = op.mode === 'goto' ? 'From here on, if a line fails, the macro jumps to ' + op.label + ' instead of stopping.' : op.mode === 'next' ? 'From here on, a line that fails is skipped and the macro carries on. Mistakes pass in silence, so use it with care.' : 'From here on, an error stops the macro again.';
          st.pc = next(i); break;
        case 'dim':
          op.names.forEach((d) => { const number = /long|integer|double|single|currency|byte/i.test(d.type); st.vars[d.name.toLowerCase()] = { name: d.name, type: d.type, v: number ? 0 : /boolean/i.test(d.type) ? false : '' }; });
          st.say = 'Excel sets aside ' + op.names.length + (op.names.length === 1 ? ' variable, ' : ' variables, ') + op.names.map((d) => d.name).join(' and ') + '. Numbers start at 0.';
          st.pc = next(i); break;
        case 'setvar': { const v = evaluate(op.expr, st); const vk = st.kind; if (!Object.prototype.hasOwnProperty.call(st.vars, op.v.toLowerCase())) throw new Error(op.v + ' has not been declared. Add a Dim line for it, or check the spelling'); setv(op.v, v, vk); const now = st.vars[op.v.toLowerCase()].v; st.say = op.v + ' is now ' + show(now) + (now !== v ? ', a ' + st.vars[op.v.toLowerCase()].type + ' made from ' + show(v) : '') + '.'; st.pc = next(i); break; }
        case 'setcell': { const ref = targetRef(op.target, st); const v = evaluate(op.expr, st); st.sheet[ref] = v; st.changed = [ref]; st.say = ref + ' now holds ' + show(v) + '.'; st.pc = next(i); break; }
        case 'color': {
          const ref = targetRef(op.target, st); const v = evaluate(op.expr, st);
          const n = typeof v === 'number' ? v : isNumText(v) ? Number(v.trim()) : v === '' && st.kind === 'var' ? 0 : null;
          if (n === null) throw runtime(13, 'Type mismatch', show(v) + ' is not a color. A color is a number, and vbYellow is the name of one.');
          const c = COLOR_NAME[n] || n;
          st.fill[ref] = c; st.changed = [ref]; st.say = ref + ' is now colored ' + c + '.'; st.pc = next(i); break;
        }
        case 'msg': { const v = evaluate(op.expr, st); st.msgs.push(text(v)); st.say = 'A message box opens: ' + v; st.pc = next(i); break; }
        case 'for': {
          const from = Number(evaluate(op.from, st)), to = Number(evaluate(op.to, st)), step = Number(evaluate(op.step, st));
          st.loops[i] = { to, step };
          setv(op.v, from);
          if ((step > 0 && from > to) || (step < 0 && from < to)) { st.say = op.v + ' starts past the end, so the loop is skipped.'; st.pc = next(op.end); }
          else { st.say = 'The loop starts with ' + op.v + ' = ' + from + '. It runs until ' + op.v + ' passes ' + to + '.'; st.pc = next(i); }
          break;
        }
        case 'next': {
          const f = prog.ops[op.start], lp = st.loops[op.start];
          const v = st.vars[f.v.toLowerCase()].v + lp.step;
          setv(f.v, v);
          if ((lp.step > 0 && v > lp.to) || (lp.step < 0 && v < lp.to)) { st.say = f.v + ' is now ' + v + ', past ' + lp.to + ', so the loop ends.'; st.pc = next(i); }
          else { st.say = f.v + ' is now ' + v + '. Back to the top of the loop.'; st.pc = next(op.start); }
          break;
        }
        case 'do': { const c = truth(evaluate(op.cond, st), st.kind); st.say = op.cond + ' is ' + show(!!c) + (c ? ', so the loop runs.' : ', so the loop ends.'); st.pc = c ? next(i) : next(op.end); break; }
        case 'loop': st.say = 'Back to the Do line.'; st.pc = op.start; break;
        case 'if': case 'elseif': {
          const c = truth(evaluate(op.cond, st), st.kind);
          st.say = describe(op.cond, st, c) + (c ? ', so this branch runs.' : ', so this branch is skipped.');
          if (c) { st.pc = next(i); break; }
          const owner = op.k === 'if' ? op : prog.ops.find((o, n) => o && o.k === 'if' && (o.arms || []).includes(i));
          const arms = owner.arms || [];
          const after = arms.find((a) => a > i);
          st.pc = after !== undefined ? after : next(op.end) === -1 ? op.end : op.end;
          break;
        }
        case 'else': st.say = 'No earlier branch ran, so the Else branch runs.'; st.pc = next(i); break;
        case 'endif': st.say = 'The If block ends.'; st.pc = next(i); break;
        default: throw new Error('Unknown step');
      }
      /* A branch that has run skips the rest of its If when it reaches the next arm. */
      if (!st.done) st.pc = land(st.pc, op.k);
      if (st.note) st.say = st.note + ' ' + st.say;
    }

    /** Words for an If line. c is the result already worked out: the condition is not run again as a whole,
        and its two halves are only shown when they can be read on their own without asking or failing. */
    function describe(cond, s, c) {
      const m = /^(.+?)\s*(<>|<=|>=|=|<|>)\s*(.+)$/.exec(cond);
      if (!m || /inputbox/i.test(cond)) return cond + ' is ' + show(!!c);
      try { return show(evaluate(m[1], s)) + ' ' + m[2] + ' ' + show(evaluate(m[3], s)) + ' is ' + show(!!c); } catch (e) { return cond + ' is ' + show(!!c); }
    }

    return {
      lines: prog.lines,
      get state() { return st; },
      get canBack() { return history.length > 0; },
      step() {
        if (st.done || st.error) return st;
        history.push(clone(st));
        try { exec(); } catch (e) {
          const h = st.onErr;
          if (e.vba && h && !st.handling) {
            /* VBA's own errors can be caught. An error inside the handler, or the demo's limits, still stop it. */
            st.err = { number: e.vba, description: e.desc };
            const failed = st.line;
            if (h.mode === 'next') { st.pc = land(next(failed), 'resume'); st.say = 'Line ' + (failed + 1) + ' failed (' + e.desc + '). On Error Resume Next skips it and carries on.'; }
            else { st.handling = true; st.pc = prog.labels[h.label.toLowerCase()]; st.say = 'Line ' + (failed + 1) + ' failed (' + e.desc + '). On Error sends the macro to ' + h.label + '. Err.Number is now ' + e.vba + '.'; }
            if (st.note) st.say = st.note + ' ' + st.say;
            if (st.pc === -1) st.done = true;
          } else { st.error = e.message; st.vba = e.vba || 0; st.vbaDesc = e.desc || ''; st.vbaMore = e.more || ''; st.say = (st.note ? st.note + ' ' : '') + 'The macro stopped here: ' + e.message; st.done = true; }
        }
        return st;
      },
      back() { if (history.length) st = history.pop(); return st; },
      reset() { history.length = 0; st = initial(); return st; },
      runToEnd() { while (!st.done) this.step(); return st; }
    };
  }

  return { create, compile, colName, colNum };
});

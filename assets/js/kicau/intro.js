/*
 * The opening: "Added to the group". First day, 07:52, a phone on a wooden desk. Tika adds you to a team chat, Bu Ratna
 * asks for numbers, everybody points at you, and the file Tika sends unfolds into a workbook.
 *
 * Everything is written as plain functions of time: where is this thing at t? Before it plays, those functions are
 * sampled into keyframes for the Web Animations API, so the browser's compositor does all the moving. Only transform
 * and opacity change, nothing is laid out while it plays, and there is one timeline for all of it.
 *
 * window.kcIntro(onDone)  builds #kc-intro, plays it once, removes it, then calls onDone exactly once.
 *                         The Skip button, any key or a tap ends it early. Reduced motion (or ?reduce=1) gets a still.
 * window.kcSeek(ms)       freezes the opening at a moment, for looking at one frame. Resolves when the frame is set.
 *
 * How it ends depends on the screen underneath:
 *   chat beside a sheet (laptop)   the phone's chat settles over .chatcol and a copy of .dock unfolds in its place
 *   chat over a low sheet (phone)  the copy unfolds larger, slides down onto .dock, then everything dissolves
 *   no sheet (welcome, desk)       the workbook unfolds beside the phone, then everything dissolves
 *
 * The desk and the photo are in assets/intro/. Faces come from window.KicauPeople.
 */
(function () {
  'use strict';

  var root0 = document.documentElement;
  var here = document.currentScript && document.currentScript.src;
  var DIR = here ? new URL('../../intro/', here).href : 'assets/intro/';
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  var PATIENCE = 850;                         // how long the first frame may wait for pictures, faces and fonts

  /* ---------- The words, in the language colleagues write in ---------- */
  var SAY = {
    id: {
      desk: '-id', date: 'Senin, 2 November', now: 'sekarang', added: 'Tika menambahkan kamu', to: 'ke Closing Oktober',
      alarm: 'Hari pertama. Jangan telat.', snooze: 'Alarm, udah di snooze 3 kali',
      who: 'Tika, Maria, Bu Ratna dan 3 lainnya', typing: ['Bayu mengetik...', 'Bu Ratna mengetik...', '4 orang mengetik...'],
      t1: 'eh kenalin', t2: 'analis baru kita, hari pertama', t3: 'jangan digalakin ya wkwk', m1: 'Siapa yang galak.',
      gone: 'Pesan ini telah dihapus', sorry: 'Maaf salah kamar...', bye: 'Thx, Anton', rn: 'Angkanya?', seen: 'Dibaca', at: '@Kamu', y3: '... Thx, Anton',
      file: '20 baris, ditunggu hari ini', from: 'dari Closing Oktober', message: 'Ketik pesan', skip: 'Lewati',
      story: 'Hari pertama, 07:52. Tika menambahkan kamu ke grup Closing Oktober. Bu Ratna minta angkanya, dan semua orang nunjuk kamu.'
    },
    en: {
      desk: '', date: 'Monday 2 November', now: 'now', added: 'Tika added you', to: 'to Closing Oktober',
      alarm: 'First day. Do not be late.', snooze: 'Alarm, snoozed 3 times',
      who: 'Tika, Maria, Bu Ratna and 3 others', typing: ['Bayu is typing...', 'Bu Ratna is typing...', '4 people are typing...'],
      t1: 'eh everyone', t2: 'our new analyst, first day', t3: 'be nice wkwk', m1: 'I am always nice.',
      gone: 'This message was deleted', sorry: 'Sorry wrong group...', bye: 'Thx, Anton', rn: 'Numbers?', seen: 'Seen by', at: '@You', y3: '... Thx, Anton',
      file: '20 rows, needed today', from: 'from Closing Oktober', message: 'Message', skip: 'Skip',
      story: 'First day, 07:52. Tika added you to the team chat Closing Oktober. Bu Ratna asks for the numbers, and everybody points at you.'
    }
  };
  var W = (function () { try { var q = /[?&]lang=(\w+)/.exec(location.search); if (q) return SAY[q[1] === 'en' ? 'en' : 'id']; return SAY[JSON.parse(localStorage.getItem('kicau.v1') || '{}').lang] || SAY.id; } catch (e) { return SAY.id; } })();

  /* ---------- The script: when everything happens, in ms ---------- */
  var T = {
    on: 160,                                  // the screen lights up
    note: 430,                                // "Tika added you to Closing Oktober"
    tap: 1220, lean: 1150, leaned: 2040,      // the notification opens, we lean in
    t1: 1790, t2: 2010, t3: 2270,             // a burst of three
    m1: 2790,                                 // "I am always nice."
    by0: 3170, by1: 3590,                     // Bayu types, gives up
    vn: 3780,                                 // and sends a voice note
    ph: 4170, gone: 4790, so: 5010,           // the wrong picture
    rt: 5360, rn: 5760,                       // Bu Ratna is typing... "Numbers?"
    seen: [5990, 6070, 6200, 6440],           // everybody has seen it
    flip: 6530,                               // a whole minute passes
    ty: [6860, 6930, 7020, 7110],             // everybody types at once
    at: [7240, 7360, 7470, 7610],             // and it all turns to you
    file: 7800, lift: 8060,
    open: 8910                                // the workbook is flat
  };

  /* ---------- Small maths ---------- */
  var STEP = 1000 / 60;
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function pr(t, a, b) { return cl((t - a) / (b - a)); }
  function mix(a, b, p) { return a + (b - a) * p; }
  function outCubic(p) { return 1 - Math.pow(1 - p, 3); }
  function outQuint(p) { return 1 - Math.pow(1 - p, 5); }
  function inOut(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function sine(p) { return .5 - Math.cos(Math.PI * p) / 2; }
  /* a small, well damped spring: 0 to 1 with about 5% over */
  function spring(p) { return p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6.2 * p) * (Math.cos(6.4 * p) + .97 * Math.sin(6.4 * p)); }

  /* ---------- Drawings ---------- */
  var IC = {
    back: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 4 6.5 10l6 6"/></svg>',
    play: '<svg viewBox="0 0 12 12"><path d="M3 1.4v9.2c0 .5.5.8.9.5l7-4.6c.4-.2.4-.8 0-1l-7-4.6c-.4-.3-.9 0-.9.5z" fill="currentColor"/></svg>',
    gone: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M3.9 3.9l8.2 8.2"/></svg>',
    send: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3 9 11M17 3l-5 14-3-6-6-3z"/></svg>',
    chat: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3.6 2h8.8A2.6 2.6 0 0 1 15 4.6v4.6a2.6 2.6 0 0 1-2.6 2.6H7.2L4 14.4v-2.6h-.4A2.6 2.6 0 0 1 1 9.2V4.6A2.6 2.6 0 0 1 3.6 2z"/></svg>',
    alarm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 8.8V13l2.8 1.8M4 5.5 6.8 3M20 5.5 17.2 3"/></svg>',
    stat: '<svg viewBox="0 0 48 13" fill="currentColor"><rect x="0" y="8" width="3" height="5" rx="1"/><rect x="4.5" y="5.5" width="3" height="7.5" rx="1"/><rect x="9" y="3" width="3" height="10" rx="1"/><rect x="13.5" y="0" width="3" height="13" rx="1" opacity=".3"/><rect x="23.5" y="1" width="20" height="11" rx="3.2" fill="none" stroke="currentColor" stroke-opacity=".5"/><rect x="25.2" y="2.7" width="9" height="7.6" rx="1.8"/><rect x="45" y="4.5" width="1.6" height="4" rx=".8" opacity=".5"/></svg>'
  };
  /* the lock screen picture: a morning over the hills */
  var HILLS = '<svg viewBox="0 0 390 840" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="ko-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23464B"/><stop offset=".3" stop-color="#4C7470"/><stop offset=".55" stop-color="#B4AF8C"/><stop offset=".68" stop-color="#EBC68E"/></linearGradient></defs><rect width="390" height="840" fill="url(#ko-sky)"/><circle cx="286" cy="534" r="34" fill="#FFE9BC"/><path d="M0 588c46-22 82-58 124-60 38-2 58 40 96 44 44 4 76-32 170-20v288H0z" fill="#8FA083"/><path d="M0 640c60-30 116-34 176-14 66 22 128 20 214-26v240H0z" fill="#5E7F68"/><path d="M0 700c74-38 142-30 206-8 62 21 120 14 184-12v160H0z" fill="#3B6152"/><g fill="none" stroke="#5E8470" stroke-width="2" opacity=".7"><path d="M8 716c70-34 134-26 196-5 62 21 118 15 180-10"/><path d="M4 736c72-34 136-26 200-5 62 21 120 15 184-10"/><path d="M0 758c74-34 140-27 206-5 62 20 122 14 184-10"/></g><path d="M0 782c80-34 150-25 214-6 62 18 116 14 176-8v72H0z" fill="#25453C"/></svg>';

  /* ---------- The chat on the phone ---------- */
  function face(k, s) { return window.KicauPeople.avatar(k, s); }
  var DOTS = '<span class="ko-b ko-tb"><span class="ko-dots"><i></i><i></i><i></i></span></span>';
  function wave() {
    return [6, 11, 17, 9, 14, 22, 16, 8, 12, 20, 25, 15, 9, 13, 19, 11, 6, 10, 16, 22, 14, 8, 11, 6].map(function (h) { return '<i style="height:' + h + 'px"></i>'; }).join('');
  }
  /* one bubble: n is the sender's name, t the text, l2 a second line, raw replaces text and time */
  function bub(o) {
    return '<span class="ko-bw"><span class="ko-b">' + (o.n ? '<span class="ko-n">' + o.n + '</span>' : '') + (o.raw || (o.t + '<time>07:52</time>' + (o.l2 ? '<span class="ko-l2">' + o.l2 + '</span>' : ''))) + '</span></span>';
  }
  /* a turn holds the typing dots and the message they become */
  function turn(text) { return '<span class="ko-bw">' + DOTS + '<span class="ko-b ko-said"><span class="ko-at">' + W.at + '</span>' + text + '<time>07:53</time></span></span>'; }
  function cardHTML() {
    return '<span class="ko-card"><span class="ko-xl">X</span><span class="ko-tx">penjualan_oktober.xlsx<small>' + W.file + '</small></span></span>';
  }
  /* every line of the chat: id, extra class, html */
  function lines(card) {
    return [
      ['sys', 'ko-sys', '<span>' + W.added + '</span>'],
      ['t1', 'ko-g6', bub({ n: 'Tika', t: W.t1 })],
      ['t2', 'ko-g3 ko-cont', bub({ t: W.t2 })],
      ['t3', 'ko-g3 ko-cont', bub({ t: W.t3 })],
      ['m1', 'ko-g6', bub({ n: 'Maria', t: W.m1 })],
      ['by', 'ko-g6', '<span class="ko-bw" style="height:36px">' + DOTS + '</span>'],
      ['vn', 'ko-g6', bub({ n: 'Bayu', raw: '<span class="ko-vn"><span class="ko-pl">' + IC.play + '</span><span class="ko-wv">' + wave() + '</span><em>0:14</em></span>' })],
      ['ph', 'ko-g6', '<span class="ko-ph"><span class="ko-n">Pak Anton</span><img src="' + DIR + 'durian.webp" alt="" width="200" height="138"></span>' + bub({ n: 'Pak Anton', raw: '<span class="ko-gone">' + IC.gone + W.gone + '</span>' })],
      ['so', 'ko-g3 ko-cont', bub({ t: W.sorry, l2: W.bye })],
      ['rn', 'ko-g6', bub({ n: 'Bu Ratna', t: W.rn })],
      ['seen', 'ko-seen', '<em>' + W.seen + '</em>' + ['tika', 'maria', 'bayu', 'anton'].map(function (k) { return '<span class="ko-sf">' + face(k, 18) + '</span>'; }).join('')],
      ['y0', 'ko-g6', turn(' hehe')],
      ['y1', 'ko-g6', turn(' bos')],
      ['y2', 'ko-g6', turn('<span class="ko-pt">.</span>')],
      ['y3', 'ko-g6', turn(W.y3)],
      ['file', 'ko-g6', '<span class="ko-bw"><span class="ko-b ko-fb"><span class="ko-slot" style="width:' + card.w + 'px;height:' + card.h + 'px"><span class="ko-fcard">' + cardHTML() + '</span></span></span></span>']
    ];
  }
  /* whose face stands beside which messages (it slides down as they send more) */
  var FACES = [['tika', ['t1', 't2', 't3']], ['maria', ['m1']], ['bayu', ['by']], ['bayu', ['vn']], ['anton', ['ph', 'so']], ['ratna', ['rn']], ['tika', ['y0']], ['bayu', ['y1']], ['maria', ['y2']], ['anton', ['y3']], ['tika', ['file']]];
  function chatHTML(card) {
    return '<div class="ko-hd"><span class="ko-back">' + IC.back + '</span>' + face('g_closing', 40) + '<span class="ko-nm"><b>Closing Oktober</b><span class="ko-sub"><i class="ko-su">' + W.who + '</i><i class="ko-ty ko-by">' + W.typing[0] + '</i><i class="ko-ty ko-rn">' + W.typing[1] + '</i><i class="ko-ty ko-al">' + W.typing[2] + '</i></span></span></div>' +
      '<div class="ko-wall">' + lines(card).map(function (l) { return '<div class="ko-it ' + l[1] + '" data-i="' + l[0] + '">' + l[2] + '</div>'; }).join('') +
      FACES.map(function (f) { return '<div class="ko-f">' + face(f[0], 28) + '</div>'; }).join('') + '</div>' +
      '<div class="ko-foot"><span class="ko-in"><i class="ko-car"></i>' + W.message + '</span><span class="ko-go">' + IC.send + '</span></div>';
  }

  /* ---------- The workbook for screens that have no sheet of their own ---------- */
  var ROWS = [['03 Oct', 'UD Jalak Sentosa', 'Kopi Sekejap Hitam', 21, '2,922,400'], ['03 Oct', 'UD Murai Niaga', 'Mi Lekas Kari', 20, '2,134,000'], ['04 Oct', 'CV Kepodang Niaga', 'Sambal Nyala Terasi', 20, '4,351,200'], ['05 Oct', 'CV Nuri Makmur', 'Mi Lekas Kari', 13, '1,387,100'], ['05 Oct', 'CV Kutilang Abadi', 'Kopi Sekejap Gula Aren', 24, '4,752,000'], ['05 Oct', 'CV Kutilang Abadi', 'Sambal Nyala Terasi', 26, '5,772,000'], ['06 Oct', 'CV Kepodang Niaga', 'Sambal Nyala Ijo', 17, '3,798,500'], ['06 Oct', 'CV Kepodang Niaga', 'Mi Lekas Soto', 25, '2,646,000'], ['07 Oct', 'CV Kepodang Niaga', 'Sambal Nyala Bawang', 21, '4,445,300'], ['09 Oct', 'CV Kutilang Abadi', 'Sambal Nyala Bawang', 33, '7,128,000'], ['10 Oct', 'UD Jalak Sentosa', 'Kopi Sekejap Gula Aren', 13, '2,522,500'], ['10 Oct', 'UD Jalak Sentosa', 'Kopi Sekejap Gula Aren', 27, '5,239,100'], ['12 Oct', 'CV Kutilang Abadi', 'Mi Lekas Kari', 38, '4,180,000'], ['12 Oct', 'UD Murai Niaga', 'Sabun Rimba Wangi Kayu', 19, '4,865,500'], ['13 Oct', 'CV Kutilang Abadi', 'Sambal Nyala Terasi', 14, '3,108,000'], ['14 Oct', 'CV Kepodang Niaga', 'Kopi Sekejap Susu', 17, '3,098,800'], ['14 Oct', 'CV Kepodang Niaga', 'Sambal Nyala Ijo', 19, '4,245,400'], ['15 Oct', 'UD Jalak Sentosa', 'Sambal Nyala Terasi', 20, '4,351,200'], ['17 Oct', 'UD Jalak Sentosa', 'Sabun Rimba Wangi Kayu', 23, '5,950,600'], ['19 Oct', 'UD Murai Niaga', 'Kopi Sekejap Hitam', 16, '2,226,600']];
  function sheetEl(S, small) {
    var el = document.createElement('div'), n = 0, body = '', many = Math.ceil((S.h - 140) / 24);
    function row(cells, cls) {                // cells: [text, class]
      n++; body += '<tr' + (cls === 'h' ? ' class="ko-h"' : '') + '><th' + (cls === 'k' ? ' class="ko-k"' : '') + '>' + n + '</th>';
      for (var i = 0; i < 5; i++) { var c = cells[i] || ['']; body += '<td' + (c[1] ? ' class="' + c[1] + '"' : '') + '>' + c[0] + '</td>'; }
      body += '</tr>';
    }
    row([['Distributor'], ['CV Kepodang Niaga']]); row([['Total net (Rp)'], ['', 'ko-sel']], 'k'); row([]);
    row([['Date'], ['Distributor'], ['Product'], ['Cartons', 'ko-num'], ['Net (Rp)', 'ko-num']], 'h');
    ROWS.forEach(function (r) { if (n < many) row([[r[0]], [r[1]], [r[2]], [r[3], 'ko-num'], [r[4], 'ko-num']]); });
    while (n < many) row([]);
    el.className = 'ko-sheet' + (small ? ' ko-small' : ' ko-round');
    el.innerHTML = '<div class="ko-bar"><i>X</i>penjualan_oktober.xlsx <small>' + W.from + '</small></div><div class="ko-fx"><b>B2</b><i>fx</i></div><div class="ko-gr"><table><colgroup>' +
      (small ? [40, 112, 160, 190, 84] : [40, 104, 152, 176, 72]).map(function (w) { return '<col style="width:' + w + 'px">'; }).join('') + '<col></colgroup><tr><th></th><th>A</th><th class="ko-k">B</th><th>C</th><th>D</th><th>E</th></tr>' + body + '</table></div><div class="ko-tabs"><span>Sheet1</span></div>';
    return el;
  }

  /* ---------- Where things are ---------- */
  /* w and h are the picture's size, a the angle the phone lies at in it, pw the width of the phone's place in it */
  var DESKS = {
    wide: { src: 'desk-wide' + W.desk + '.webp', w: 2800, h: 1400, a: 7.05, pw: 372.5 },
    tall: { src: 'desk-tall' + W.desk + '.webp', w: 1240, h: 2480, a: 7, pw: 590 }
  };
  function upright() { return window.innerWidth / window.innerHeight < .82; }
  function rectOf(sel) {
    var e = document.querySelector('#app ' + sel), r = e && e.getBoundingClientRect();
    return r && r.width > 40 && r.height > 40 ? { el: e, x: r.left, y: r.top, w: r.width, h: r.height } : null;
  }
  function geometry() {
    var vw = window.innerWidth, vh = window.innerHeight, g = { vw: vw, vh: vh };
    var port = upright(), short = !port && vh < 560, small = port && vw <= 640;
    var col = rectOf('.chatcol'), dock = rectOf('.dock');
    var beside = dock && col && col.w <= 480;                      // a chat column with the sheet next to it
    g.chat = beside ? col : small ? { x: 0, y: 0, w: vw, h: vh } : null;
    g.first = beside;                                              // the desk goes first, the workbook stays and lands
    var d = g.desk = port ? DESKS.tall : DESKS.wide;
    g.sw = g.chat ? Math.max(300, Math.min(420, Math.round(g.chat.w))) : 372;      // the phone's screen is laid out at its landing width
    g.bz = Math.round(g.sw * .026);
    g.pw = g.sw + 2 * g.bz; g.ph = Math.round(g.pw * 2.093); g.sh = g.ph - 2 * g.bz;
    g.k = (g.pw - 2) / d.pw; g.stat = 38; g.hd = 58; g.ft = 58;
    function cover(p) {                                            // the desk always fills the window
      var a = -(p.r - d.a) * Math.PI / 180, hw = g.k * d.w / 2 - 4, hh = g.k * d.h / 2 - 4, m = 0;
      [[0, 0], [vw, 0], [0, vh], [vw, vh]].forEach(function (c) {
        var x = c[0] - p.x, y = c[1] - p.y;
        m = Math.max(m, Math.abs(x * Math.cos(a) - y * Math.sin(a)) / hw, Math.abs(x * Math.sin(a) + y * Math.cos(a)) / hh);
      });
      p.s = Math.max(p.s, m); return p;
    }
    /* four poses of the camera, given as the phone's centre, turn and size: O first, A drifting in, B reading, C landing */
    var s;
    if (port) {
      s = Math.min(.95 * vw / g.pw, (vh - 66) / g.ph);
      g.O = cover({ x: vw * .555, y: vh * .515, r: d.a, s: s * .60 });
      g.A = cover({ x: vw * .5, y: vh * .52, r: d.a, s: s * .78 });
      g.B = cover({ x: vw * .5, y: Math.max(54 + g.ph * s / 2, (vh + 34) / 2), r: 0, s: s });
    } else if (short) {
      s = Math.min(1.08, vw * .42 / g.pw);
      g.O = cover({ x: vw * .6, y: g.ph * s * .74 / 2 - vh * .02, r: d.a, s: s * .74 });
      g.A = cover({ x: vw * .56, y: g.ph * s * .92 / 2 - vh * .10, r: d.a, s: s * .92 });
      g.B = cover({ x: vw * .5, y: g.ph * s / 2 + 12, r: 0, s: s });
    } else {
      s = .92 * vh / g.ph;
      g.O = cover({ x: vw * .668, y: vh * .5, r: d.a, s: s * .675 });
      g.A = cover({ x: vw * .678, y: vh * .5, r: d.a, s: s * .735 });
      g.B = cover({ x: vw * .5, y: vh * .5, r: 0, s: s });
    }
    var B = g.B;
    if (g.chat) {                                                  // the phone's chat covers the chat column
      s = g.chat.w / g.sw;
      g.C = { s: s, r: 0, x: g.chat.x + g.chat.w / 2, y: g.chat.y - (g.stat + g.bz) * s + g.ph * s / 2 };
    } else g.C = { s: B.s, r: 0, x: dock || port ? B.x : vw * .275, y: B.y };      // or the phone just makes room

    /* where the workbook opens: S.x, S.y, S.w, S.h. Over a sheet docked low it opens taller and slides down by g.tuck after. */
    g.tuck = 0; g.low = dock && !beside;
    if (dock) {
      var h = dock.h < vh * .38 ? Math.round(vh * .47) : dock.h;
      g.tuck = h - dock.h;
      g.sheet = { el: dock.el, x: dock.x, y: dock.y - g.tuck, w: dock.w, h: h };
    } else if (small) g.sheet = { x: 0, y: Math.round(vh * .53), w: vw, h: vh - Math.round(vh * .53) };
    else if (port) g.sheet = { x: Math.round(vw * .05), y: Math.round(vh * .5), w: Math.round(vw * .9), h: Math.round(vh * .465) };
    else {
      var x0 = Math.round(g.C.x + g.pw * B.s / 2 + vw * .035), m = Math.round(short ? 14 : vh * .055);
      g.sheet = { x: x0, y: m, w: Math.round(vw * .97) - x0, h: vh - 2 * m };
    }
    g.small = small; g.loose = !dock && !small;                    // loose: a workbook lying on the desk, not docked to an edge
    var S = g.sheet;

    /* sliding to the landing can uncover the edge of the desk picture on big windows: then the wood goes on, mirrored */
    g.more = { x: 0, y: 0 };
    [0, .5, 1].forEach(function (q) {
      var s = mix(B.s, g.C.s, q), px = mix(B.x, g.C.x, q), py = mix(B.y, g.C.y, q), a = d.a * Math.PI / 180;
      [[vw, 0], [0, vh], [vw, vh]].forEach(function (c) {
        var x = (c[0] - px) / s, y = (c[1] - py) / s, u = x * Math.cos(a) - y * Math.sin(a), v = x * Math.sin(a) + y * Math.cos(a);
        if (u > g.k * d.w / 2 - 6) g.more.x = 1; if (v > g.k * d.h / 2 - 6) g.more.y = 1;
      });
    });
    /* how much of the chat shows in pose B: down to the message box, or to the edge of the window */
    var vis = (vh - B.y) / B.s + g.ph / 2 - g.bz;
    g.view = Math.min(g.sh - g.stat - g.hd - g.ft - 8, vis - g.stat - g.hd - 10);
    /* when the workbook covers the lower part of the chat, the chat moves up to keep the newest messages in sight */
    var top = g.C.y - g.ph * g.C.s / 2 + (g.bz + g.stat) * g.C.s, half = g.pw * g.C.s / 2;
    var over = S.x < g.C.x + half - 20 && S.x + S.w > g.C.x - half + 20 && S.y > top + 120;
    g.landView = over ? Math.min(g.view, (S.y - top) / g.C.s - g.hd - 12) : g.view;

    /* the workbook folds into an odd number of strips, each about as flat as the file card */
    var q = S.h / (S.w * .245), n = Math.round(q);
    n = Math.max(3, Math.min(7, n % 2 ? n : q > n ? n + 1 : n - 1));
    var sh = Math.floor(S.h / n); g.strips = [];
    for (var i = 0; i < n; i++) g.strips.push({ y: i * sh, h: i === n - 1 ? S.h - sh * (n - 1) : sh });
    g.mid = (n - 1) / 2;
    var cw = Math.min(258, g.sw - 82); g.card = { w: cw, h: Math.round(cw * g.strips[g.mid].h / S.w) };

    /* the end: the last dissolve starts at g.out, the opening is over at g.dur */
    g.out = g.first ? T.open : g.low ? T.open + 120 : T.open + 60;
    g.dur = g.out + (g.first ? 220 : 340);
    g.n = Math.ceil(g.dur / STEP);
    return g;
  }

  /* ---------- Turning a function of time into sparse keyframes ---------- */
  function baker(dur, N) {
    var list = [];
    /* f(t) gives an array of numbers, the last one is opacity. A keyframe is kept where something starts to move, and where
       a straight line would drift further than tol from the curve. */
    function put(el, f, fmt, tol) {
      var step = dur / N, a = f(0), ch = a.length, keep = [[0, a]], ai = 0, lo = new Array(ch).fill(-Infinity), hi = new Array(ch).fill(Infinity), prev = a, moved = false, still = true;
      for (var i = 1; i <= N; i++) {
        var v = f(i * step), nlo = [], nhi = [], bad = false, same = true, c;
        for (c = 0; c < ch; c++) {
          var dt = i - ai, base = keep[keep.length - 1][1][c];
          nlo[c] = Math.max(lo[c], (v[c] - tol[c] - base) / dt); nhi[c] = Math.min(hi[c], (v[c] + tol[c] - base) / dt);
          if (nlo[c] > nhi[c]) bad = true;
          if (v[c] !== prev[c]) same = false;
        }
        if (still && !same && i - 1 > ai) bad = true;
        if (bad) {
          keep.push([i - 1, prev]); ai = i - 1; moved = true;
          for (c = 0; c < ch; c++) { nlo[c] = v[c] - tol[c] - prev[c]; nhi[c] = v[c] + tol[c] - prev[c]; }
          still = same;
        } else if (!same) still = false;
        lo = nlo; hi = nhi; prev = v;
      }
      keep.push([N, prev]);
      var o0 = a[ch - 1], hasO = keep.some(function (k) { return Math.abs(k[1][ch - 1] - o0) > .004; }) || o0 < .996;
      var kf = keep.map(function (k) { var o = { offset: k[0] / N }; var tr = fmt(k[1]); if (tr) o.transform = tr; if (hasO) o.opacity = +k[1][ch - 1].toFixed(3); return o; });
      if (!moved) { if (kf[0].transform) el.style.transform = kf[0].transform; if (hasO) el.style.opacity = kf[0].opacity; return; }
      var an = el.animate(kf, { duration: dur, easing: 'linear', fill: 'both' }); an.pause(); list.push(an);
    }
    function r2(x) { return Math.round(x * 100) / 100; }
    function r4(x) { return Math.round(x * 1e4) / 1e4; }
    return {
      list: list,
      move: function (el, f) { put(el, f, function (v) { return 'translate3d(' + r2(v[0]) + 'px,' + r2(v[1]) + 'px,0) scale(' + r4(v[2]) + ')'; }, [.12, .12, .0012, .006]); },
      /* the folded sheet carries its own perspective, so it opens evenly wherever it is on the screen */
      book: function (el, f, per) { put(el, f, function (v) { return 'translate3d(' + r2(v[0]) + 'px,' + r2(v[1]) + 'px,0) scale(' + r4(v[2]) + ') perspective(' + per + 'px)'; }, [.12, .12, .0008, .006]); },
      cam: function (el, f) { put(el, f, function (v) { return 'translate3d(' + r2(v[0]) + 'px,' + r2(v[1]) + 'px,0) rotate(' + r4(v[2]) + 'deg) scale(' + r4(v[3]) + ')'; }, [.1, .1, .006, .0003, .006]); },
      fold: function (el, f) { put(el, f, function (v) { return 'rotateX(' + r2(v[0]) + 'deg)'; }, [.15, .006]); },
      fade: function (el, f) { put(el, function (t) { return [f(t)]; }, function () { return ''; }, [.006]); }
    };
  }

  /* ---------- Building it ---------- */
  function build(root) {
    var g = geometry(), d = g.desk, iw = d.w * g.k, ih = d.h * g.k, R = Math.round(g.pw * .163), S = g.sheet;
    function wood(i, j) { return '<img class="ko-desk" alt="" src="' + DIR + d.src + '" style="width:' + iw + 'px;height:' + ih + 'px;left:' + (-iw / 2 + i * (iw - 1)) + 'px;top:' + (-ih / 2 + j * (ih - 1)) + 'px;transform:scale(' + (i ? -1 : 1) + ',' + (j ? -1 : 1) + ')">'; }
    var place = 'left:' + S.x + 'px;top:' + S.y + 'px;width:' + S.w + 'px;height:' + S.h + 'px';
    root.querySelector('.ko-scene').innerHTML = '<div class="ko-cam">' +
        '<div class="ko-wood" style="transform:rotate(' + (-d.a) + 'deg)">' + wood(0, 0) + (g.more.x ? wood(1, 0) : '') + (g.more.y ? wood(0, 1) : '') + (g.more.x && g.more.y ? wood(1, 1) : '') + '</div>' +
        '<div class="ko-hush"></div>' +
        '<div class="ko-glow" style="width:' + g.ph * 1.5 + 'px;height:' + g.ph * 1.5 + 'px;left:' + (-g.ph * .75) + 'px;top:' + (-g.ph * .75) + 'px"></div>' +
        '<div class="ko-phone" style="left:' + (-g.pw / 2) + 'px;top:' + (-g.ph / 2) + 'px;width:' + g.pw + 'px;height:' + g.ph + 'px;border-radius:' + R + 'px">' +
          '<div class="ko-screen" style="inset:' + g.bz + 'px;border-radius:' + (R - g.bz) + 'px"><div class="ko-lit">' +
            '<div class="ko-lock">' + HILLS + '<div class="ko-date">' + W.date + '</div><div class="ko-time">07:52</div>' +
              '<div class="ko-note ko-n2"><span>' + W.alarm + '<small>' + W.snooze + '</small></span>' + IC.alarm + '</div>' +
              '<div class="ko-note ko-n1"><span class="ko-who">' + face('tika', 50) + '<span class="ko-app">' + IC.chat + '</span></span><span class="ko-nt"><span class="ko-from"><span>Kicau</span><span>' + W.now + '</span></span><span class="ko-what">' + W.added + '<br>' + W.to + '</span></span></div>' +
            '</div>' +
            '<div class="ko-talk"><div class="ko-stat" style="height:' + g.stat + 'px"><span class="ko-clk"><i class="ko-c0">07:52</i><i class="ko-c1">07:53</i></span>' + IC.stat + '</div>' +
              '<div class="ko-kc" style="top:' + g.stat + 'px">' + chatHTML(g.card) + '</div></div>' +
          '</div></div>' +
          '<div class="ko-glass" style="border-radius:' + R + 'px"></div>' +
        '</div>' +
      '</div>';
    var lift = root.querySelector('.ko-lift');
    lift.innerHTML = g.loose ? '<div class="ko-rest" style="' + place + '"></div>' : '';
    /* blank sheet below the workbook, seen only when it has to slide up instead of down */
    if (g.low) lift.innerHTML = '<div class="ko-tail" style="left:' + S.x + 'px;top:' + (S.y + S.h - 1) + 'px;width:' + S.w + 'px;height:' + S.h + 'px;background:' + getComputedStyle(S.el).backgroundColor + '"></div>';
    /* behind the workbook while the desk fades, so the app's own sheet does not show through the open folds */
    if (g.first) root.querySelector('.ko-under').style.cssText = place + ';background:' + getComputedStyle(S.el).backgroundColor;
    /* a face or picture that is not there leaves its tint, not a broken image */
    root.querySelectorAll('img').forEach(function (i) { i.addEventListener('error', function () { if (i.src !== BLANK) i.src = BLANK; }); });
    return g;
  }

  /* The workbook, cut into strips: a copy of the app's sheet, or the one drawn above. */
  function buildBook(root, g) {
    var S = g.sheet, whole;
    if (S.el) {
      whole = S.el.cloneNode(true);
      /* the copy must not answer to the app: no ids, no form names, nothing to focus */
      [whole].concat([].slice.call(whole.querySelectorAll('[id],[name],[autofocus],[for]'))).forEach(function (e) { ['id', 'name', 'autofocus', 'for'].forEach(function (a) { e.removeAttribute(a); }); });
      whole.setAttribute('inert', '');
      if (g.tuck) {                           // docked low, the app hides the grid: the copy shows it instead of the keys
        whole.classList.remove('min'); whole.classList.add('open');
        whole.querySelectorAll('.keys,.chips,.comp,.engmsg').forEach(function (e) { e.style.display = 'none'; });
      }
    } else whole = sheetEl(S, g.small);
    whole.classList.add('ko-cut'); whole.style.width = S.w + 'px'; whole.style.height = S.h + 'px';

    var book = document.createElement('div'), m = g.strips[g.mid], folds = [];
    book.className = 'ko-book';
    book.style.cssText = 'left:' + S.x + 'px;top:' + (S.y + m.y) + 'px;width:' + S.w + 'px;height:' + m.h + 'px';
    function div(cls, host) { var e = document.createElement('div'); e.className = cls; if (host) host.appendChild(e); return e; }
    function slice(i) {
      var fc = div('ko-fc' + (i === g.strips.length - 1 ? ' ko-last' : '')), c = whole.cloneNode(true);
      c.style.setProperty('top', -g.strips[i].y + 'px', 'important'); fc.appendChild(c);
      return fc;
    }
    var shw = div('ko-shw', book);
    /* The sheet is folded like a letter: every strip is folded over the front, the file card is printed on the back of
       the strip above the middle, so it is the cover. Opening the cover turns it into the top of the sheet. */
    function chain(dir) {
      for (var i = g.mid + dir, host = book, n = 1; i >= 0 && i < g.strips.length; i += dir, n++) {
        var f = div('ko-fl ' + (dir < 0 ? 'ko-up' : 'ko-dn'), host), bk = div('ko-bk', f), fc = slice(i);
        f.style.height = g.strips[i].h + 'px'; f.style[dir < 0 ? 'bottom' : 'top'] = '100%';
        if (dir < 0 && n === 1) {
          bk.innerHTML = cardHTML(); var cd = bk.firstChild;
          cd.style.width = g.card.w + 'px'; cd.style.height = g.card.h + 'px'; cd.style.transform = 'scale(' + S.w / g.card.w + ',' + g.strips[i].h / g.card.h + ')';
        }
        f.appendChild(fc);
        folds.push({ el: f, fc: fc, bk: bk, sd: div('ko-sd', fc), sb: div('ko-sd', bk), dir: dir, n: n }); host = f;
      }
    }
    var base = slice(g.mid); book.appendChild(base);
    chain(1); chain(-1);
    root.querySelector('.ko-lift').appendChild(book);
    return { el: book, base: base, folds: folds, shw: shw, mid: m };
  }

  /* A workbook that opened above a low sheet slides onto it just before the dissolve. The app may have opened its sheet
     further in the meantime, so the distance is measured again right before the move (see aim, below). */
  function slideTo(g, d) {
    var from = { transform: 'translateY(0px)' }, to = { transform: 'translateY(' + d + 'px)' };
    return [Object.assign({ offset: 0 }, from), Object.assign({ offset: (T.open - 60) / g.dur, easing: 'cubic-bezier(.65,0,.35,1)' }, from), Object.assign({ offset: (g.out + 200) / g.dur }, to), Object.assign({ offset: 1 }, to)];
  }
  function aim(g) {
    var dock = rectOf('.dock');
    if (g.slide && dock && Math.abs(dock.y - g.sheet.y - g.tuck) > 1) g.slide.effect.setKeyframes(slideTo(g, dock.y - g.sheet.y));
  }

  /* ---------- Who moves when ---------- */
  function choreograph(root, g) {
    var N = g.n, step = g.dur / N, B = baker(g.dur, N), $ = function (s) { return root.querySelector(s); };
    var its = {}, order = [], L = T.lift;
    root.querySelectorAll('.ko-it').forEach(function (e) { var i = e.getAttribute('data-i'); its[i] = { el: e, H: e.offsetHeight }; order.push(i); });
    /* where the file card sits on the phone's screen, measured now, while nothing has moved yet */
    var sr = $('.ko-slot').getBoundingClientRect(), hr = $('.ko-screen').getBoundingClientRect();
    var lx = sr.left - hr.left + sr.width / 2, ly = sr.top - hr.top + sr.height / 2;
    var ph = its.ph, photo = $('.ko-ph'), PH = photo.offsetHeight + 8;

    function grow(t, a) { return outCubic(pr(t, a, a + 230)); }
    var starts = { t1: T.t1, t2: T.t2, t3: T.t3, m1: T.m1, vn: T.vn, so: T.so, rn: T.rn, y0: T.ty[0], y1: T.ty[1], y2: T.ty[2], y3: T.ty[3], file: T.file };
    function height(i, t) {
      if (i === 'sys') return its.sys.H;
      if (i === 'seen') return its.seen.H * grow(t, T.seen[0] - 60);
      if (i === 'by') return its.by.H * (grow(t, T.by0) - grow(t, T.by1 + 60));
      if (i === 'ph') return mix(PH, ph.H, inOut(pr(t, T.gone, T.gone + 300))) * grow(t, T.ph);
      return its[i].H * grow(t, starts[i]);
    }
    /* the chat's layout at every sample: messages stack from the top, then push the older ones up */
    var Y = {}, HH = {};
    order.forEach(function (i) { Y[i] = new Float32Array(N + 1); HH[i] = new Float32Array(N + 1); });
    for (var k = 0; k <= N; k++) {
      var t = k * step, y = 6, tot = 6;
      order.forEach(function (i) { tot += HH[i][k] = height(i, t); });
      var off = Math.min(0, mix(g.view, g.landView, inOut(pr(t, L + 60, L + 560))) - tot);
      order.forEach(function (i) { Y[i][k] = y + off; y += HH[i][k]; });
    }
    function idx(t) { return Math.min(N, Math.max(0, Math.round(t / step))); }
    function at(i, t) { return Y[i][idx(t)]; }
    function foot(i, t) { return Y[i][idx(t)] + HH[i][idx(t)]; }

    /* the camera */
    function cam(t) {
      var o = sine(pr(t, 0, T.lean + 160)), a = inOut(pr(t, T.lean, T.leaned)), O = g.O, A = g.A, P = g.B, C = g.C;
      var s = Math.exp(mix(mix(Math.log(O.s), Math.log(A.s), o), Math.log(P.s), a)), x = mix(mix(O.x, A.x, o), P.x, a), y = mix(mix(O.y, A.y, o), P.y, a), r = mix(A.r, P.r, a);
      var cr = sine(pr(t, T.rn, T.at[3])) * .035, fy = g.vh * .56;                 // the slow push in while nobody answers
      s *= 1 + cr; y = fy + (y - fy) * (1 + cr);
      var c = inOut(pr(t, L + 20, L + 620));
      if (c) { s = Math.exp(mix(Math.log(s), Math.log(C.s), c)); x = mix(x, C.x, c); y = mix(y, C.y, c); }
      return [x, y, r, s, sine(pr(t, 0, 240))];
    }
    B.cam($('.ko-cam'), cam);
    B.fade($('.ko-hush'), function (t) { return .34 * (1 - pr(t, 40, 700)) * (t < 700 ? 1 : 0) + .5 * sine(pr(t, T.rn + 40, T.rn + 620)) * (1 - sine(pr(t, T.ty[0], T.at[1]))); });
    B.fade($('.ko-glow'), function (t) { return outCubic(pr(t, T.on, T.on + 260)); });
    /* the buzz when the message lands: the phone shivers on the wood, and once more for every @You */
    B.move($('.ko-phone'), function (t) {
      var p = t - T.note, a = p > 0 && p < 340 ? 1.6 * Math.sin(p / 340 * Math.PI) : 0;
      T.at.forEach(function (q) { var u = t - q; if (u > 0 && u < 110) { a = .9 * Math.sin(u / 110 * Math.PI); p = u; } });
      return [a * Math.sin(p * .21), 0, 1, 1];
    });
    B.fade($('.ko-car'), function (t) { return (t - T.tap) % 1060 < 530 ? 1 : 0; });

    /* the lock screen */
    B.fade($('.ko-lit'), function (t) { return outCubic(pr(t, T.on, T.on + 220)); });
    B.move($('.ko-n1'), function (t) {
      var p = spring(pr(t, T.note, T.note + 620)), press = pr(t, T.tap - 90, T.tap) * (1 - pr(t, T.tap + 10, T.tap + 160));
      return [0, mix(-64, 0, p), mix(.94, 1, p) - .03 * press, pr(t, T.note, T.note + 130)];
    });
    B.move($('.ko-n2'), function (t) { return [0, mix(0, 102, spring(pr(t, T.note, T.note + 640))), 1, 1]; });
    B.move($('.ko-talk'), function (t) { return [0, 0, mix(.9, 1, outQuint(pr(t, T.tap + 40, T.tap + 460))), pr(t, T.tap + 40, T.tap + 200)]; });
    B.move($('.ko-c0'), function (t) { var p = inOut(pr(t, T.flip, T.flip + 260)); return [0, -18 * p, 1, 1 - p]; });
    B.move($('.ko-c1'), function (t) { var p = inOut(pr(t, T.flip, T.flip + 260)); return [0, 18 * (1 - p), 1, p]; });

    /* the line under the group's name */
    function win(t, a, b) { return pr(t, a, a + 90) * (1 - pr(t, b, b + 90)); }
    var tyBy = function (t) { return win(t, T.by0, T.by1); }, tyRn = function (t) { return win(t, T.rt, T.rn - 40); }, tyAl = function (t) { return win(t, T.ty[1], T.at[2]); };
    B.fade($('.ko-by'), tyBy); B.fade($('.ko-rn'), tyRn); B.fade($('.ko-al'), tyAl);
    B.fade($('.ko-su'), function (t) { return 1 - Math.max(tyBy(t), tyRn(t), tyAl(t)); });

    /* messages */
    function pop(t, a) { return spring(pr(t, a, a + 420)); }
    order.forEach(function (i) {
      var e = its[i].el;
      if (i === 'sys' || i === 'seen' || i === 'ph') { B.move(e, function (t) { return [0, at(i, t), 1, i === 'seen' ? pr(t, T.seen[0] - 60, T.seen[0] + 40) : 1]; }); return; }
      if (i === 'by') { B.move(e, function (t) { var o = pr(t, T.by0, T.by0 + 90) * (1 - pr(t, T.by1, T.by1 + 110)); return [0, at(i, t), mix(.8, 1, pop(t, T.by0)) - .12 * pr(t, T.by1, T.by1 + 130), o]; }); return; }
      var s0 = starts[i];
      B.move(e, function (t) { return [0, at(i, t), mix(.84, 1, pop(t, s0)), pr(t, s0, s0 + 90)]; });
    });
    B.move(photo, function (t) { return [0, 0, mix(.84, 1, pop(t, T.ph)) - .06 * pr(t, T.gone, T.gone + 150), pr(t, T.ph, T.ph + 90) * (1 - pr(t, T.gone, T.gone + 150))]; });
    B.fade(ph.el.querySelector('.ko-bw'), function (t) { return pr(t, T.gone + 90, T.gone + 230); });

    function dots(el, a, b) {
      el.querySelectorAll('.ko-dots i').forEach(function (d, n) { B.move(d, function (t) { var u = t > a && t < b ? Math.max(0, Math.sin((t - a - n * 110) / 430 * Math.PI * 1.2)) : 0; return [0, -4 * u, 1, .55 + .45 * u]; }); });
    }
    dots(its.by.el, T.by0, T.by1 + 110);
    ['y0', 'y1', 'y2', 'y3'].forEach(function (i, n) {
      var e = its[i].el, a = T.at[n], said = e.querySelector('.ko-said'); dots(e, T.ty[n], a + 90);
      said.style.transformOrigin = '0 100%';
      B.fade(e.querySelector('.ko-tb'), function (t) { return 1 - pr(t, a, a + 80); });
      B.move(said, function (t) { return [0, 0, mix(.72, 1, pop(t, a)), pr(t, a, a + 80)]; });
    });

    /* faces: beside the newest of someone's messages */
    root.querySelectorAll('.ko-f').forEach(function (e, n) {
      var who = FACES[n][1], st = who.map(function (i) { return i === 'by' ? T.by0 : i === 'ph' ? T.ph : starts[i]; });
      B.move(e, function (t) {
        var yy = foot(who[0], t);
        for (var j = 1; j < who.length; j++) yy = mix(yy, foot(who[j], t), outCubic(pr(t, st[j], st[j] + 260)));
        var o = pr(t, st[0], st[0] + 90);
        if (who[0] === 'by') o *= 1 - pr(t, T.by1, T.by1 + 120);
        return [0, yy - 28, mix(.5, 1, pop(t, st[0])), o];
      });
    });
    root.querySelectorAll('.ko-sf').forEach(function (e, n) { B.move(e, function (t) { return [0, 0, mix(.3, 1, pop(t, T.seen[n])), pr(t, T.seen[n], T.seen[n] + 90)]; }); });

    /* the file leaves the phone and unfolds */
    var bk = buildBook(root, g), S = g.sheet, c0 = cam(L);
    var cx = c0[0] + c0[3] * (lx - g.sw / 2), cy = c0[1] + c0[3] * (ly + at('file', L) - g.sh / 2), s0 = g.card.w * c0[3] / S.w;
    var tx = S.x + S.w / 2, ty = S.y + bk.mid.y + bk.mid.h / 2;
    bk.el.style.visibility = 'visible';
    B.book(bk.el, function (t) {
      var up = outCubic(pr(t, L, L + 200)), e = inOut(pr(t, L + 90, L + 770));
      return [mix(cx - tx, 0, e), mix(cy - ty, 0, e) - 18 * up * (1 - e), Math.exp(mix(Math.log(s0), 0, e)) * (1 + .07 * up * (1 - e)), 1];
    }, Math.round(Math.max(900, S.w * 1.9)));
    B.fade(its.file.el.querySelector('.ko-fcard'), function (t) { return t < L ? 1 : pr(t, L + 430, L + 580); });
    B.fade(bk.shw, function (t) { return pr(t, L, L + 180) * (1 - pr(t, L + 660, L + 860)); });
    B.fade(bk.base, function (t) { return t < L + 150 ? 0 : 1; });
    var last = 0;
    bk.folds.forEach(function (f) { f.a = L + 120 + (f.n - 1) * 230 + (f.dir > 0 ? 110 : 0); f.b = f.a + 370; last = Math.max(last, f.b); });
    var sq = Math.min(1, (T.open - L - 120) / (last - L - 120));   // more folds, quicker folds
    bk.folds.forEach(function (f) {
      var a = L + 120 + (f.a - L - 120) * sq, b = L + 120 + (f.b - L - 120) * sq;
      var ang = function (t) { return 180 * (1 - sine(Math.pow(pr(t, a, b), .86))); };
      /* a strip folded behind another stays out of the picture until the one before it stands up */
      var show = f.dir < 0 && f.n === 1 ? L - 1 : f.n === 1 ? L + 150 : null;
      if (show === null) { var pv = bk.folds.filter(function (q) { return q.dir === f.dir && q.n === f.n - 1; })[0]; for (show = L; show < g.dur && pv.ang(show) > 88; show += STEP); }
      f.ang = ang;
      B.fold(f.el, function (t) { return [f.dir * ang(t), 1]; });
      B.fade(f.fc, function (t) { return t < show ? 0 : 1; }); B.fade(f.bk, function (t) { return t < show ? 0 : 1; });
      B.fade(f.sd, function (t) { return .40 * Math.pow(Math.sin(Math.min(90, ang(t)) * Math.PI / 180), 1.2); });
      B.fade(f.sb, function (t) { return .20 * Math.sin(Math.min(180, ang(t)) * Math.PI / 180); });
    });
    if (g.loose) B.fade($('.ko-rest'), function (t) { return sine(pr(t, L + 600, L + 860)); });
    B.fade($('.ko-skip'), function (t) { return .86 * (1 - pr(t, L + 60, L + 240)); });

    /* The end. Opacity goes on .ko-lift or on the whole opening, never on the workbook itself: there it would flatten the folds. */
    var out = function (t) { return 1 - sine(pr(t, g.out, g.dur)); };
    if (g.first) {
      B.fade($('.ko-scene'), function (t) { return 1 - sine(pr(t, L + 600, L + 850)); });
      B.fade($('.ko-lift'), function (t) { return t < L ? 0 : out(t); });
      B.fade($('.ko-under'), function (t) { return t < T.open ? 1 : 0; });
    } else {
      B.fade($('.ko-lift'), function (t) { return t < L ? 0 : 1; });
      B.fade(root, out);
    }
    if (g.low) { g.slide = $('.ko-lift').animate(slideTo(g, g.tuck), { duration: g.dur, fill: 'both' }); g.slide.pause(); B.list.push(g.slide); }
    return B.list;
  }

  /* ---------- Pictures, faces and fonts ---------- */
  var FONTS = ['500 15px', '600 15px', '700 15px', '800 15px', 'italic 500 15px'];
  function quiet() { /* late or missing: play without it */ }
  /* The font files are only known once their stylesheet is in, and the page may load that on the side. */
  function fonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var css = [].map.call(document.querySelectorAll('link[href*="fonts.googleapis.com/css"]'), function (l) {
      return l.sheet ? null : new Promise(function (r) { l.addEventListener('load', r); l.addEventListener('error', r); });
    });
    return Promise.all(css).then(function () { return Promise.all(FONTS.map(function (f) { return document.fonts.load(f + ' "Plus Jakarta Sans"').catch(quiet); })); });
  }
  /* Asked for as early as possible, so they are usually in by the time the app has drawn itself. */
  var warm = null;
  function warmUp() {
    if (warm) return;
    var P = window.KicauPeople, urls = [DIR + (upright() ? DESKS.tall : DESKS.wide).src, DIR + 'durian.webp'];
    if (P && P.picture) ['tika', 'maria', 'bayu', 'anton', 'ratna'].forEach(function (k) { urls.push(P.picture(k, 'small')); });
    warm = urls.map(function (u) { var i = new Image(); i.src = u; return i; });
    fonts();
  }
  function ready(root, since) {
    var w = [].map.call(root.querySelectorAll('img'), function (i) { return i.decode ? i.decode().catch(quiet) : null; });
    w.push(fonts());
    return Promise.race([Promise.all(w), new Promise(function (r) { setTimeout(r, Math.max(0, PATIENCE - (performance.now() - since))); })]);
  }
  /* a desk that comes late fades in instead of popping */
  function late(root) {
    root.querySelectorAll('.ko-desk').forEach(function (i) {
      if (i.complete && i.naturalWidth) return;
      i.style.opacity = 0;
      i.addEventListener('load', function () { i.style.opacity = 1; i.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); }, { once: true });
    });
  }

  /* ---------- Playing ---------- */
  var live = null;
  function reduced() { return /[?&]reduce=1/.test(location.search) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

  function start(onDone, mode) {
    var root = document.createElement('div'), since = performance.now(), me = { root: root, anims: [], over: false, down: false }; live = me;
    root.id = 'kc-intro'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Opening');
    root.innerHTML = '<p class="ko-sr">' + W.story + '</p>' +
      '<div class="ko-under"></div><div class="ko-scene" aria-hidden="true"></div><div class="ko-lift" aria-hidden="true"></div><button class="ko-skip" type="button">' + W.skip + '</button>';
    document.body.appendChild(root);
    warmUp();

    function finish() {
      if (me.over) return; me.over = true; clearTimeout(me.guard);
      removeEventListener('keydown', key, true); removeEventListener('resize', turned);
      me.anims.forEach(function (a) { a.cancel(); }); root.remove(); if (live === me) live = null;
      if (me.down) swallow();
      if (onDone) onDone();
    }
    /* a short fade from wherever it is now */
    function leave(ms) {
      if (me.over || me.leaving) return; me.leaving = true;
      var o = +getComputedStyle(root).opacity;
      me.anims.forEach(function (a) { a.pause(); });
      var a = root.animate([{ opacity: o }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'both' });
      me.anims.push(a); a.onfinish = finish; clearTimeout(me.guard); me.guard = setTimeout(finish, ms + 250);
    }
    function key(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || /^F\d+$/.test(e.key || '')) return;   // the browser's own shortcuts still work
      e.preventDefault(); e.stopPropagation(); if (!e.repeat) leave(220);
    }
    /* A tap ends it on click, when the finger is already up, so that click is spent here and never reaches the app. A second
       tap can still be half way when the opening goes: its click is caught after. */
    function press(e) { me.down = e.type === 'pointerdown'; }
    function swallow() {
      function stop(e) { e.preventDefault(); e.stopPropagation(); }
      function up() { setTimeout(function () { removeEventListener('click', stop, true); }, 60); }
      addEventListener('click', stop, true); addEventListener('pointerup', up, { capture: true, once: true }); addEventListener('pointercancel', up, { capture: true, once: true });
    }
    function turned() { if (me.g && window.innerWidth !== me.g.vw) leave(160); }

    root.addEventListener('click', function () { leave(220); });
    ['pointerdown', 'pointerup', 'pointercancel'].forEach(function (n) { root.addEventListener(n, press); });
    addEventListener('keydown', key, true); addEventListener('resize', turned);
    me.guard = setTimeout(finish, 13000);     // a tab in the background may never play it

    /* The app draws its screen right after calling this, so where to land is measured a moment later. */
    me.ready = Promise.resolve().then(function () {
      if (me.over || me.leaving) return;
      me.g = build(root);
      return ready(root, since);
    }).then(function () {
      if (me.over || me.leaving) return;
      late(root);
      me.anims = choreograph(root, me.g); root.classList.add('ko-set');
      if (me.held !== undefined) return;
      if (mode === 'still') {
        me.anims.forEach(function (a) { a.currentTime = T.lift - 40; });
        me.anims.push(root.querySelector('.ko-cam').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: 'ease-out', fill: 'backwards' }));
        clearTimeout(me.guard); me.guard = setTimeout(function () { leave(450); }, 3200); return;
      }
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        if (me.over || me.leaving || me.held !== undefined) return;
        var now = document.timeline.currentTime;
        me.anims.forEach(function (a) { a.play(); a.startTime = now; });
        var clock = root.animate([{ visibility: 'visible' }, { visibility: 'visible' }], { duration: me.g.dur }); clock.startTime = now; clock.onfinish = finish; me.anims.push(clock);
        if (me.g.slide) { var mark = root.animate([{ visibility: 'visible' }, { visibility: 'visible' }], { duration: T.open - 80 }); mark.startTime = now; mark.onfinish = function () { aim(me.g); }; me.anims.push(mark); }
        clearTimeout(me.guard); me.guard = setTimeout(finish, me.g.dur + 1200);
      }); });
    }).catch(function (e) { console.warn('The opening could not play', e); finish(); });
    return me;
  }

  window.kcIntro = function (onDone) { start(onDone, reduced() ? 'still' : 'play'); };
  window.kcSeek = function (ms) {
    var me = live || start(null, 'play'); me.held = ms; clearTimeout(me.guard);
    return me.ready.then(function () {
      if (me.over) return null;
      me.root.style.display = ms >= me.g.dur ? 'none' : '';
      aim(me.g);
      me.anims.forEach(function (a) { a.pause(); a.currentTime = Math.min(me.held, me.g.dur); });
      return me.g.dur;
    });
  };

  /* The page sets kc-pre when the opening will play. */
  if (root0.classList.contains('kc-pre')) warmUp();
})();

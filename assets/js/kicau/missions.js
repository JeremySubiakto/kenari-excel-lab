/*
 * Chapter 1 of Kicau, "Your first week": seven formula requests and one macro, from five colleagues.
 *
 * Every formula mission is judged by core/check.js on two sheets. The second sheet ("alt") is the
 * same file after a normal working day: two cancelled lines deleted at the bottom, a few numbers
 * corrected, and, when the request points at B1, a different name in B1. A typed answer, or a
 * formula that only works on today's numbers, passes the first sheet and fails the second, and the
 * colleague says so in their own words.
 *
 * Text placeholders, filled in by the app: {name} the learner, {value} what their formula gave,
 * {target} and {other} the two distributor names, {altD5} row 5's cartons on the second sheet.
 * Classic script in the browser (window.KicauMissions), CommonJS in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../core/data.js'));
  else root.KicauMissions = factory(root.KenariData);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (D) {
  'use strict';

  const { rows, target, other, example } = D.missionSales();
  const FIRST = 5, LAST = FIRST + rows.length - 1;
  const R = (col) => col + FIRST + ':' + col + LAST;
  const FILE = 'penjualan_oktober.xlsx';

  /** The October sheet: a header on row 4, twenty sales lines from row 5. `top` fills rows 1 to 2. */
  function sheet(top) {
    const c = { A4: 'Date', B4: 'Distributor', C4: 'Product', D4: 'Cartons', E4: 'Net (Rp)' };
    rows.forEach((r, i) => {
      const n = FIRST + i;
      c['A' + n] = D.toSerial(r.date);
      c['B' + n] = r.distributor;
      c['C' + n] = r.product;
      c['D' + n] = r.cartons;
      c['E' + n] = r.net;
    });
    return Object.assign(c, top);
  }

  const ALT_D5 = rows[0].cartons >= 30 ? 12 : 41;

  /** The same file after a working day. Every formula mission must survive it. */
  function nextDay(c) {
    const a = Object.assign({}, c);
    for (const col of 'ABCDE') { delete a[col + (LAST - 1)]; delete a[col + LAST]; }
    a.D5 = ALT_D5;
    a.E6 = c.E6 + 1250000;
    a.D7 = c.D7 + 5;
    /* A price correction on the biggest sale, so MAX moves too. */
    let top = FIRST + 2;
    for (let n = FIRST + 2; n <= LAST - 2; n++) if (a['E' + n] > a['E' + top]) top = n;
    a['E' + top] += 400000;
    return a;
  }

  const GENERIC = {
    typed: { title: 'That is a typed value', plain: 'A typed answer stays the same when the sheet changes. Start with = so Excel works it out.' },
    value: { title: 'Not the number they need', plain: 'Check which column you used, and which rows.' },
    frozen: { title: 'Right today, wrong tomorrow', plain: 'When the sheet changed, your answer did not follow. Point at cells and ranges instead of typing numbers or names.' }
  };

  /** Fill in the shared parts of a formula mission. */
  function formula(o) {
    const top = typeof o.top === 'function' ? o.top : () => o.top;
    return Object.assign({
      kind: 'formula', file: FILE, answerCell: 'B2', precision: 2,
      variants: [{ id: 'alt', label: 'the next day' }],
      variantCells: { base: sheet(top('base')), alt: nextDay(sheet(top('alt'))) },
      cells: sheet(top('base')),
      colRange: { A: R('A'), B: R('B'), C: R('C'), D: R('D'), E: R('E') },
      first: FIRST, last: LAST,
      traps: [], requires: [],
      msgs: Object.assign({}, GENERIC, o.msgs || {})
    }, o, { msgs: Object.assign({}, GENERIC, o.msgs || {}) });
  }

  const LIST = [
    formula({
      id: '1.1', from: 'tika', due: '09:30', title: 'Total cartons',
      intro: ['Pagi {name}! Tika, Sales Finance. I know it\'s your first hour and you don\'t even have a mouse yet, sorry', 'the trucking vendor asked how much we shipped in October and I said "five minutes". that was twenty minutes ago', '@file', 'can you add up the <b>Cartons</b> column for these five distributors? the total goes in <b>B2</b>'],
      ask: 'Total of the <b>Cartons</b> column, in <b>B2</b>.',
      top: { A1: 'October 2026', A2: 'Total cartons' },
      lesson: {
        idea: 'SUM adds up every number in a range.',
        teach: '<p>A <b>range</b> is a block of cells: the first cell, a colon, the last cell. <code>D5:D24</code> means D5 down to D24.</p><p><code>=SUM(D5:D24)</code> adds all twenty. Change any number and the total follows.</p>',
        ex: [['=SUM(', 'Add up'], [R('E'), 'everything from E5 down to E24'], [')', 'and close the bracket.']],
        exFormula: '=SUM(' + R('E') + ')', exLabel: 'rupiah of net sales',
        bridge: 'Like footing a ledger column, except it re-foots itself when a number changes.'
      },
      starter: '=SUM(', fnKey: 'SUM(', chips: [R('D'), R('E')],
      solution: '=SUM(' + R('D') + ')',
      alts: ['=SUM($D$5:$D$24)', '=SUM(D:D)'],
      traps: [{ code: 'net', formula: '=SUM(' + R('E') + ')', title: 'That is rupiah, not cartons', plain: 'Column E holds Net (Rp). Cartons are in column D.', reply: '{value} cartons?? that\'s every warehouse on Java, twice. I think you added <b>Net (Rp)</b>, I need <b>Cartons</b>' }],
      requires: [{ re: /SUM\s*\(/i, title: 'Right total, long way round', plain: 'Adding cells one by one works today and breaks when a row is added. SUM takes the whole range.', reply: 'right number! but Mbak Sari walked past, saw you adding cells one by one, and made a face. can you use SUM' }],
      replies: { pass: ['{value} cartons, sent!', 'he said "oh, that\'s less than I thought" so now I get to have a whole other conversation. but not with you'], frozen: 'two orders got cancelled so I deleted the last two lines, and your total didn\'t move. did you type the number in?', typed: 'wait, is that typed? when I fix a line it stays the same. can you make it a formula' },
      note: { fn: 'SUM', what: 'Adds every number in a range.', shape: '=SUM(D5:D24)' },
      hints: ['SUM needs one thing inside its brackets: the range to add.', 'Cartons are in column D, rows 5 to 24. Tap the D at the top of the grid.', 'It looks like =SUM(D5:D24).']
    }),

    formula({
      id: '1.2', from: 'bayu', due: '10:15', title: 'Count the deliveries',
      intro: ['halo {name}. bayu, gudang', 'tika\'s file says october but nobody can tell me how many drops that was', '@file', '1 line = 1 drop. how many lines, put it in <b>B2</b> ya', '3 drivers have been standing here a while, asking about their overtime'],
      ask: 'How many invoice lines, in <b>B2</b>.',
      top: { A1: 'October 2026', A2: 'Invoice lines' },
      lesson: {
        idea: 'COUNT counts the cells that hold numbers.',
        teach: '<p><code>COUNT</code> counts cells with numbers and skips blanks and words. <code>COUNTA</code> counts every cell that is not empty, words included.</p><p>So <code>=COUNT(D5:D24)</code> and <code>=COUNTA(B5:B24)</code> both count the lines here.</p>',
        ex: [['=COUNT(', 'Count the numbers'], ['D5:D14', 'in the first ten rows of Cartons'], [')', 'and close.']],
        exFormula: '=COUNT(D5:D14)', exLabel: 'lines in the first ten rows',
        bridge: 'Like counting vouchers in a batch before you post them.'
      },
      starter: '=COUNT(', fnKey: 'COUNT(', chips: [R('B'), R('D')],
      solution: '=COUNT(' + R('D') + ')',
      alts: ['=COUNTA(' + R('B') + ')', '=COUNTA(' + R('C') + ')', '=COUNT(' + R('E') + ')'],
      traps: [{ code: 'summed', formula: '=SUM(' + R('D') + ')', title: 'That adds them up', plain: 'SUM adds the numbers. COUNT says how many there are.', reply: '{value} drops? my trucks would need wings. looks like you added the cartons. i need how many <b>lines</b>' }],
      requires: [{ re: /COUNTA?\s*\(/i, title: 'Right number, other tool', plain: 'This mission practices COUNT or COUNTA.', reply: 'number\'s right. but mbak sari says practice COUNT on this one, don\'t ask me why' }],
      replies: { pass: ['{value} drops. siap, the overtime goes in today', 'turns out the drivers knew the number all along', 'they said nobody asked'], frozen: '2 lines got cancelled so i deleted them. your count still says {value}. it should only count what\'s there', typed: 'you counted with your finger? respect. but the file changes every day, needs a formula' },
      note: { fn: 'COUNT, COUNTA', what: 'COUNT counts numbers. COUNTA counts anything that is not blank.', shape: '=COUNT(D5:D24)' },
      hints: ['You want how many lines, not their total.', 'COUNT counts the cells with numbers in a range, like the Cartons column.', 'It looks like =COUNT(D5:D24).']
    }),

    formula({
      id: '1.3', from: 'tika', due: '11:00', title: 'Average sale',
      intro: ['ok so Pak Anton called. from his car. on speaker', 'he wants to know what a typical sale looks like, in rupiah, per line. I asked what it\'s for and he said "you\'ll see"', '@file', 'same file. the average of <b>Net (Rp)</b>, in <b>B2</b>'],
      ask: 'Average <b>Net (Rp)</b> per line, in <b>B2</b>.',
      top: { A1: 'October 2026', A2: 'Average sale (Rp)' },
      lesson: {
        idea: 'AVERAGE adds a range and divides by how many numbers it holds.',
        teach: '<p><code>=AVERAGE(E5:E24)</code> is the total divided by the count, worked out together.</p><p>Blank cells are skipped, so deleted lines do not drag the average down.</p>',
        ex: [['=AVERAGE(', 'Find the average'], [R('D'), 'of the Cartons column'], [')', 'and close.']],
        exFormula: '=AVERAGE(' + R('D') + ')', exLabel: 'cartons per line',
        bridge: 'Like the average balance on a statement: total over count.'
      },
      starter: '=AVERAGE(', fnKey: 'AVERAGE(', chips: [R('D'), R('E')],
      solution: '=AVERAGE(' + R('E') + ')',
      alts: ['=SUM(' + R('E') + ')/COUNT(' + R('E') + ')'],
      traps: [
        { code: 'total', formula: '=SUM(' + R('E') + ')', title: 'That is the total', plain: 'SUM gives the total. AVERAGE divides it by the number of lines.', reply: 'Rp {value} per line? that\'s the entire month in one sale. if that\'s true I\'m asking for a raise. I think it\'s the total, I need the <b>average</b>' },
        { code: 'cartons', formula: '=AVERAGE(' + R('D') + ')', title: 'That is cartons', plain: 'This averages the Cartons column. Pak Anton asked for rupiah, column E.', reply: '{value}... that\'s cartons. he wants rupiah, the <b>Net (Rp)</b> column' }
      ],
      replies: { pass: ['Rp {value} per line, forwarded', 'he replied "ok". from him that\'s a standing ovation wkwk'], frozen: 'I took out two cancelled lines and the average went strange. dividing by 20 stays 20 even when there are 18. can AVERAGE do the counting?', typed: 'is that typed in? these numbers move every day, it has to be a formula' },
      note: { fn: 'AVERAGE', what: 'The total of a range divided by how many numbers it holds. Blanks are skipped.', shape: '=AVERAGE(E5:E24)' },
      hints: ['Average is the total divided by the count. One function does both.', 'Net (Rp) is column E, rows 5 to 24.', 'It looks like =AVERAGE(E5:E24).']
    }),

    formula({
      id: '1.4', from: 'anton', due: '13:30', title: 'Biggest single sale',
      intro: ['Siang {name}. Anton, Area Sales...', 'I am having lunch with the distributors on Thursday... somebody has to sit next to me...', '@file', 'What was our biggest single sale in October, in rupiah... put it in <b>B2</b>. Thx, Anton'],
      ask: 'The biggest single <b>Net (Rp)</b>, in <b>B2</b>.',
      top: { A1: 'October 2026', A2: 'Biggest sale (Rp)' },
      lesson: {
        idea: 'MAX finds the biggest number in a range. MIN finds the smallest.',
        teach: '<p><code>=MAX(E5:E24)</code> looks through every cell and returns the largest. <code>=MIN</code> returns the smallest.</p><p>Both ignore blanks and words.</p>',
        ex: [['=MIN(', 'Find the smallest'], [R('D'), 'in the Cartons column'], [')', 'and close.']],
        exFormula: '=MIN(' + R('D') + ')', exLabel: 'cartons in the smallest order',
        bridge: 'Like scanning a ledger for the largest single posting.'
      },
      starter: '=MAX(', fnKey: 'MAX(', chips: [R('D'), R('E')],
      solution: '=MAX(' + R('E') + ')',
      alts: ['=LARGE(' + R('E') + ',1)'],
      traps: [
        { code: 'min', formula: '=MIN(' + R('E') + ')', title: 'That is the smallest', plain: 'MIN returns the smallest number. You want MAX.', reply: 'Rp {value}... that is our smallest. I am not putting him next to me. The <b>biggest</b> please.' },
        { code: 'cartons', formula: '=MAX(' + R('D') + ')', title: 'That is cartons', plain: 'This is the biggest order in cartons. Pak Anton asked for rupiah.', reply: '{value} what... cartons? In <b>rupiah</b> please, the Net (Rp) column.' }
      ],
      replies: { pass: ['Rp {value}... good. Now I know who I am buying the satay for.'], frozen: 'Lestari corrected some lines this morning... your number did not move. Is it typed?', typed: 'You found it by eye? At my age I respect that... but the file changes. Formula please.' },
      after: 'Want to know <i>which</i> distributor placed it? That needs XLOOKUP. It is coming in a later chapter.',
      note: { fn: 'MAX, MIN', what: 'The biggest, or the smallest, number in a range.', shape: '=MAX(E5:E24)' },
      hints: ['There is a function for the biggest number in a range.', 'MAX, on the Net (Rp) column, E5 to E24.', 'It looks like =MAX(E5:E24).']
    }),

    formula({
      id: '1.5', from: 'g_gudang', due: '14:45', title: 'Deliveries for one distributor',
      intro: [{ who: 'joko', vn: '0:09', t: 'Bos, I\'m at the gate. Do I bring the small truck or the big one? Somebody has to tell me how many stops.' }, { who: 'nadia', t: 'maaf ikut nimbrung, the list has everybody mixed together, I can\'t tell whose is whose' }, '<b>@{name}</b> can you count for us', '@file', 'the distributor\'s name is in <b>B1</b>. count the lines for that one, answer in <b>B2</b>', 'point at B1 ya, don\'t type the name. i change it for every truck'],
      ask: 'Count the lines for the distributor in <b>B1</b>, in <b>B2</b>.',
      top: (v) => ({ A1: 'Distributor', B1: v === 'alt' ? other : target, A2: 'Deliveries' }),
      lesson: {
        idea: 'COUNTIF counts only the cells that match what you ask for.',
        teach: '<p><code>COUNTIF</code> takes a range to look in, then what to look for.</p><p>Point at a cell for what to look for, like <code>B1</code>. When B1 changes, the count follows.</p>',
        ex: [['=COUNTIF(', 'Count only some cells:'], [R('C') + ',', 'look in the Product column'], ['"' + rows[0].product + '")', 'and count this product.']],
        exFormula: '=COUNTIF(' + R('C') + ',"' + rows[0].product + '")', exLabel: 'lines of ' + rows[0].product,
        bridge: 'Like counting the vouchers for one account in a batch.'
      },
      starter: '=COUNTIF(', fnKey: 'COUNTIF(', chips: [R('B'), 'B1'],
      solution: '=COUNTIF(' + R('B') + ',B1)',
      alts: ['=COUNTIFS(' + R('B') + ',B1)', '=COUNTIF($B$5:$B$24,$B$1)'],
      traps: [{ code: 'everyone', formula: '=COUNTA(' + R('B') + ')', title: 'That counts every distributor', plain: 'This counts all the lines. COUNTIF counts only the ones that match B1.', reply: '{value} is every line in the file. only <b>{target}</b>, the one in B1' }],
      requires: [{ re: /COUNTIFS?\s*\(/i, title: 'Right number, other tool', plain: 'This mission practices COUNTIF.', reply: 'number\'s right. try COUNTIF though, mbak sari says you\'ll need it every day here' }],
      replies: { pass: ['{value} drops for {target}', { who: 'joko', vn: '0:05', t: 'Siap. One truck. Going now, before the rain.' }, { sys: '40 minutes later' }, 'posisi pak?', { who: 'joko', vn: '0:03', t: 'Posisi makan. My position is lunch.' }], frozen: 'i changed B1 to {other} and it still says {value}. you typed the name, right? point at <b>B1</b>', typed: 'counted by hand? i change B1 all day bos, needs a formula' },
      note: { fn: 'COUNTIF', what: 'Counts the cells in a range that match one condition.', shape: '=COUNTIF(B5:B24,B1)' },
      hints: ['COUNTIF needs two things: where to look, and what to look for.', 'Look in the Distributor column, B5 to B24. What to look for is in B1.', 'It looks like =COUNTIF(B5:B24,B1).']
    }),

    formula({
      id: '1.6', from: 'g_closing', due: '15:30', title: 'Total for one distributor',
      intro: [{ who: 'ratna', t: 'Where are the October numbers per distributor.' }, 'almost done!', { who: 'maria', t: 'How almost.' }, 'I have the title', { who: 'maria', t: 'Tika.' }, '<b>@{name}</b> help. the distributor\'s name is in <b>B1</b>, I need their total <b>Net (Rp)</b> in <b>B2</b>', '@file', 'please point at B1, don\'t type the name. I\'m going to run through all five before she\'s out of her meeting'],
      ask: 'Total <b>Net (Rp)</b> for the distributor in <b>B1</b>, in <b>B2</b>.',
      top: (v) => ({ A1: 'Distributor', B1: v === 'alt' ? other : target, A2: 'Total net (Rp)' }),
      lesson: {
        idea: 'SUMIFS adds up only the rows that match what you ask for.',
        teach: '<p><code>SUMIFS</code> takes the column to add first, then a column to test, then what to look for. Rows that fail the test are left out.</p><p>Point at a cell for what to look for. When that cell changes, the total follows.</p>',
        ex: [['=SUMIFS(', 'Add up, but only some rows.'], [R('D') + ',', 'Add the cartons in this column,'], [R('B') + ',', 'testing the distributor in this column,'], ['"' + example + '")', 'and keep the rows for this name.']],
        exFormula: '=SUMIFS(' + R('D') + ',' + R('B') + ',"' + example + '")', exLabel: 'cartons for ' + example,
        bridge: 'Like filtering a ledger to one account and reading the subtotal, with no filter left on the sheet.'
      },
      starter: '=SUMIFS(', fnKey: 'SUMIFS(', chips: [R('E'), R('B'), 'B1'],
      solution: '=SUMIFS(' + R('E') + ',' + R('B') + ',B1)',
      alts: ['=SUMIFS($E$5:$E$24,$B$5:$B$24,$B$1)', '=SUMIFS(' + R('E') + ';' + R('B') + ';B1)', '=SUMIF(' + R('B') + ',B1,' + R('E') + ')'],
      traps: [
        { code: 'cartons', formula: '=SUMIFS(' + R('D') + ',' + R('B') + ',B1)', title: 'You added cartons', plain: 'Your total comes from the Cartons column. Tika asked for Net (Rp), so the first range needs to be column E.', reply: '{value}? that looks like cartons. Bu Ratna only speaks rupiah, so the <b>Net (Rp)</b> column' },
        { code: 'all', formula: '=SUM(' + R('E') + ')', title: 'That is every distributor', plain: 'This adds the whole column. Use SUMIFS, so only the rows for B1 count.', reply: 'Rp {value} is all of them together. only <b>{target}</b> please' }
      ],
      requires: [{ re: /SUMIFS?\s*\(/i, title: 'Right number, older tool', plain: 'This total is correct. This mission practices SUMIFS.', reply: 'number\'s right! Mbak Sari says learn SUMIFS though, it can take more conditions later' }],
      replies: { pass: ['it works. I changed B1 to {other} and it followed by itself', { who: 'ratna', idle: true }, { who: 'ratna', t: 'ok' }, 'she said ok. SHE SAID OK', { who: 'maria', t: 'She is still in this group.' }], frozen: 'I changed B1 to {other} and nothing moved. did you type the name inside the formula? point at <b>B1</b>', typed: 'is that typed in? I change B1 every thirty seconds, it has to be a formula' },
      note: { fn: 'SUMIFS', what: 'Adds the rows that match. Column to add, column to test, what to look for.', shape: '=SUMIFS(E5:E24,B5:B24,B1)' },
      hints: ['SUMIFS wants three things here: what to add, where to look, and what to look for.', 'What to add is column E. Where to look is column B. What to look for sits in B1.', 'It looks like =SUMIFS(E5:E24,B5:B24,B1).']
    }),

    formula({
      id: '1.7', from: 'lestari', due: '16:15', title: 'Flag a big order',
      intro: ['Selamat sore, {name}. Lestari from Credit Control. We have not met properly. My desk is the one with the orchids.', 'Large orders need my signature before they leave. Last week one slipped through, and I heard about it from the truck driver.', 'If row 5 is <b>30 cartons or more</b>, please write <b>Big</b> in <b>B2</b>. Otherwise write <b>Normal</b>.', '@file'],
      ask: '<b>Big</b> if D5 is 30 or more, else <b>Normal</b>, in <b>B2</b>.',
      top: { A1: 'Row 5 check', A2: 'Order size' },
      lesson: {
        idea: 'IF picks one of two answers, depending on a test.',
        teach: '<p><code>IF</code> takes a test, the answer when it is true, and the answer when it is false.</p><p>Words go in double quotes: <code>"Big"</code>. Tests use signs like <code>&gt;=</code>, which means greater than or equal to.</p>',
        ex: [['=IF(', 'If'], ['E5>4000000,', 'the net sale in E5 is over 4 million,'], ['"Large",', 'say Large,'], ['"Small")', 'otherwise say Small.']],
        exFormula: '=IF(E5>4000000,"Large","Small")', exLabel: 'for row 5',
        bridge: 'Like an approval limit: above it, the order goes up for sign-off.'
      },
      starter: '=IF(', fnKey: 'IF(', chips: ['D5', '>=', '30', '"Big"', '"Normal"'],
      solution: '=IF(D5>=30,"Big","Normal")',
      alts: ['=IF(D5<30,"Normal","Big")', '=IF(D5>29,"Big","Normal")'],
      traps: [{ code: 'flipped', formula: '=IF(D5>=30,"Normal","Big")', title: 'The answers are swapped', plain: 'The true answer comes first, right after the test.', reply: 'It says {value}, but row 5 is the other way round. The answer for <b>true</b> comes first.' }],
      requires: [{ re: /IF\s*\(/i, title: 'Use IF', plain: 'This mission practices IF.', reply: 'The answer is correct. May I ask you to build it with IF? I would like to copy it down.' }],
      replies: { pass: ['Thank you. Row 5 is {value}, noted.', 'I will copy it down the column myself. The drivers will have to surprise someone else.'], frozen: 'Bayu corrected row 5 to {altD5} cartons, and it still says {value}. It needs to look at <b>D5</b> itself.', typed: 'Did you type the word in? If row 5 changes, it will not notice. Mohon dibantu with a formula.' },
      after: 'Copying a formula down is how one formula serves a thousand rows. That is the next chapter.',
      note: { fn: 'IF', what: 'A test, the answer if true, the answer if false. Words go in double quotes.', shape: '=IF(D5>=30,"Big","Normal")' },
      hints: ['IF needs three parts: the test, the true answer, and the false answer.', 'The test is D5>=30. The answers are "Big" and "Normal", with quotes.', 'It looks like =IF(D5>=30,"Big","Normal").']
    })
  ];

  /* The macro request: step through it, then answer how many rows it flagged. */
  const macroRows = D.macroSheet();
  const flagged = macroRows.filter((r) => r.dpd > 30).length;
  LIST.push({
    id: '1.8', kind: 'macro', from: 'lestari', due: '17:00', title: 'Read a macro', file: 'piutang_senin.xlsm',
    intro: ['Before you go home, may I borrow you for five minutes?', 'Every Monday I mark the late distributors by hand. Sari wrote me a macro for it in March. I have never run it.', 'I do not run things I do not understand. The last time I did, the printer on the fourth floor printed for two hours.', '@file', 'Would you step through it with me, and tell me <b>how many need review</b>?'],
    ask: 'Step through the macro, then answer how many need review.',
    lesson: {
      idea: 'A macro is a list of steps Excel follows, one line at a time.',
      teach: '<p><code>For r = 2 To lastRow</code> repeats the lines inside it once per row. <code>If ... Then</code> decides what to write on each one.</p><p>Step through it line by line and watch the sheet change.</p>',
      bridge: 'Like a written procedure: the same steps for every voucher in the batch.'
    },
    rows: macroRows, answer: flagged,
    choices: [flagged - 1, flagged, flagged + 1].filter((n) => n >= 0),
    replies: { pass: ['{value}, and now I know why it says {value}.', 'Thank you for not laughing. On Monday I will press the button myself.'], wrong: 'I arrive at a different number. Could you step to the very end and look at F1?' },
    note: { fn: 'Macros: For and If', what: 'For repeats lines once per row. If decides what happens on each one.', shape: 'For r = 2 To lastRow ... Next r' }
  });

  /* ---------- Chapter 2: Bank Kenari ----------
     The bank's October collection list: one row per credit facility. Days late are the collection team's own
     count for this list, spread a little wider than the month-end snapshot so every rule gets exercised. */
  const FAC = D.build().facilities;
  const B_FIRST = 5, B_LAST = B_FIRST + FAC.length - 1;
  const BR = (col) => col + B_FIRST + ':' + col + B_LAST;
  const LATE = { 2: 35, 6: 140, 10: 90, 13: 210 };
  const UNPAID = [4, 8, 12, 13];
  const BANK_FILE = 'koleksi_oktober.xlsx';
  const BCOLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

  /** The collection list. `top` fills rows 1 to 2, `ans` names column I. */
  function bankSheet(top, ans) {
    const c = { A4: 'Facility', B4: 'Distributor', C4: 'Type', D4: 'Limit (Rp)', E4: 'Outstanding (Rp)', F4: 'Days late', G4: 'Rate %', H4: 'Paid (Rp)' };
    if (ans) c.I4 = ans;
    FAC.forEach((f, i) => {
      const n = B_FIRST + i;
      c['A' + n] = f.facility_id;
      c['B' + n] = f.distributor;
      c['C' + n] = f.type === 'Term Loan' ? 'TL' : 'WC';
      c['D' + n] = f.limit;
      c['E' + n] = f.outstanding;
      c['F' + n] = LATE[i] !== undefined ? LATE[i] : f.dpd;
      c['G' + n] = f.rate_pct;
      c['H' + n] = UNPAID.includes(i) ? 0 : Math.round(f.outstanding * 0.04 / 100000) * 100000;
    });
    return Object.assign(c, top);
  }
  /** The same list a day later: a few loans paid up or slipped, a payment missed, a balance corrected. */
  function bankNextDay(c) {
    const a = Object.assign({}, c);
    a['F' + B_FIRST] = 45;
    a['F' + (B_FIRST + 2)] = 0;
    a['F' + (B_FIRST + 6)] = 185;
    a['E' + (B_FIRST + 1)] = c['E' + (B_FIRST + 1)] + 3000000;
    a['E' + (B_FIRST + 4)] = c['E' + (B_FIRST + 4)] + 2000000;
    a['G' + (B_FIRST + 4)] = c['G' + (B_FIRST + 4)] + 1.5;
    a['H' + (B_FIRST + 3)] = 0;
    a['H' + (B_FIRST + 4)] = 1500000;
    return a;
  }
  /** A Chapter 2 request. Column requests (`fill`) are typed in I5 and copied down to the last row. */
  function bank(o) {
    const top = typeof o.top === 'function' ? o.top : () => (o.top || {});
    const fill = (o.fill !== undefined ? o.fill : !!o.ansLabel) ? { col: "I", first: B_FIRST, last: B_LAST } : null;
    return formula(Object.assign({
      chapter: 2, file: BANK_FILE, cols: BCOLS, num: ['D', 'E', 'H'], dateCols: [],
      first: B_FIRST, last: B_LAST, fill, answerCell: fill ? 'I' + B_FIRST : 'B2',
      colRange: Object.fromEntries(BCOLS.map((c) => [c, BR(c)])),
      variantCells: { base: bankSheet(top('base'), o.ansLabel), alt: bankNextDay(bankSheet(top('alt'), o.ansLabel)) },
      cells: bankSheet(top('base'), o.ansLabel)
    }, o, { top: undefined }));
  }

  LIST.push(
    bank({
      id: '2.1', from: 'dimas', due: '09:15', title: 'Utilization, every row', ansLabel: 'Utilization',
      intro: ['Hi {name}, Dimas. Welcome to the side of the table with the bad coffee', 'something\'s bugging me. a few distributors pay late, and I have a feeling they\'re the same ones who\'ve used up their limit. can\'t prove it yet', '@file', 'for every facility: <b>Outstanding ÷ Limit</b>, in column <b>I</b>. write it in <b>I5</b> and copy it down'],
      ask: 'Outstanding ÷ Limit for every row, in <b>I5</b>, copied down.',
      lesson: {
        idea: 'Write a formula once, then copy it down the column.',
        teach: '<p>When Excel copies a formula down, the row numbers move with it: <code>=E5/D5</code> in I5 becomes <code>=E6/D6</code> in I6. These are <b>relative</b> references.</p><p>Here, Kicau copies I5 down to the last row for you when you send, like double-clicking the fill handle in Excel.</p>',
        ex: [['=E5', 'Outstanding on this row'], ['/D5', 'divided by the Limit on this row.']],
        exFormula: '=E5/D5', exLabel: 'for ' + FAC[0].facility_id + ', so ' + Math.round(FAC[0].outstanding / FAC[0].limit * 100) + '% used',
        bridge: 'Like the same ratio worked out on every line of a schedule.'
      },
      starter: '=', fnKey: 'E5/D5', chips: ['E5', 'D5', '/'],
      solution: '=E5/D5',
      alts: ['=E5/D5*1', '=$E5/$D5'],
      traps: [{ code: 'flipped', formula: '=D5/E5', title: 'Upside down', plain: 'Limit divided by Outstanding is the other way round. Outstanding goes on top.', reply: 'every facility over 100%? we\'d be on the news. I think it\'s upside down, <b>Outstanding</b> goes on top' }],
      replies: { pass: ['there it is. CV Kepodang and UD Srigunting, both above 90%', 'interesting ya. I\'m going to go stare at that for a while'], frozen: 'I updated one balance and your column didn\'t move. is it typed in?', typed: 'typed? the balances move every night. formula please, otherwise it\'s history, not analysis' },
      note: { fn: 'Copying down', what: 'Relative references move with the formula: E5 becomes E6 on the next row.', shape: '=E5/D5' },
      hints: ['Utilization is Outstanding divided by Limit.', 'Outstanding is column E, Limit is column D, both on row 5.', 'Type =E5/D5 in I5. Kicau copies it down for you.']
    }),
    bank({
      id: '2.2', from: 'citra', due: '10:00', title: 'Provision with a fixed rate', ansLabel: 'Provision (Rp)',
      intro: ['Halo {name}. The new policy came out this morning. Two pages to say one sentence: set money aside for every loan, in case.', 'The amount to set aside is <b>Outstanding × the rate in B1</b>.', '@file', 'Every row, column <b>I</b>. One thing to watch: every row uses the same B1, so B1 must not slide when you copy the formula down.'],
      ask: 'Outstanding × the rate in <b>B1</b>, for every row, in column I.',
      top: (v) => ({ A1: 'Provision rate', B1: v === 'alt' ? 0.015 : 0.01 }),
      lesson: {
        idea: 'A $ pins a reference so it does not move when copied.',
        teach: '<p>Copied down, <code>B1</code> would become B2, then B3, which are empty, and after that the header and the distributor names. <code>$B$1</code> stays on B1 in every row. That is an <b>absolute</b> reference.</p><p>On a laptop, put the caret on B1 and press F4 to add the $ signs. If nothing happens, try Fn+F4. On a phone, tap the $ key.</p>',
        ex: [['=E5', 'Outstanding on this row,'], ['*$B$1', 'times the rate in B1, pinned.']],
        exFormula: '=E5*$B$1', exLabel: 'set aside for ' + FAC[0].facility_id,
        bridge: 'Like one tax rate in a cell at the top of a schedule, used by every line.'
      },
      starter: '=E5*', fnKey: '$B$1', chips: ['E5', 'B1', '$'],
      solution: '=E5*$B$1',
      alts: ['=$B$1*E5', '=E5*B$1'],
      frozenTry: '=E5*0.01',
      traps: [{ code: 'nodollar', formula: '=E5*B1', title: 'B1 slid down the column', plain: 'Copied down, B1 became B2, then B3, which are empty. After that it hit the words in the Distributor column, so those rows show an error. Pin it as $B$1.', reply: 'Only the first loan has a provision. Below it I see 0, then #VALUE! all the way down. When the formula is copied, B1 becomes B2, then B3. Pin it with <b>$B$1</b>.' }],
      replies: { pass: ['One rate, every row. Good.', 'When they change the policy again, and they will, I only touch B1.'], frozen: 'The policy changed already. B1 is 1.5% now, and your column still says 1%. Point at <b>$B$1</b>.', typed: 'Typed numbers do not read policy updates. A formula, please.' },
      note: { fn: '$ absolute references', what: '$B$1 stays on B1 when copied. F4 adds the $ signs.', shape: '=E5*$B$1' },
      hints: ['Every row needs the same rate, from B1.', 'Copied down, B1 would move. A $ before the letter and the number stops that.', 'It looks like =E5*$B$1.']
    }),
    bank({
      id: '2.3', from: 'citra', due: '11:00', title: 'Review list with OR', ansLabel: 'Status',
      intro: ['Every Monday my team and I go through the loans that worry us.', 'Last week there was a name on the list that surprised me. I asked why it was there. "A feeling, Bu."', 'So now there is a rule. <b>Review</b> if a facility is <b>more than 30 days late</b>, OR it uses <b>more than 90% of its limit</b>. Otherwise <b>OK</b>.', '@file', 'Column I, every row.'],
      ask: '<b>Review</b> if days late &gt; 30 OR utilization &gt; 90%, else <b>OK</b>.',
      lesson: {
        idea: 'OR is true when at least one of its tests is true.',
        teach: '<p><code>OR(F5&gt;30, E5/D5&gt;0.9)</code> is TRUE if the loan is more than 30 days late, or uses more than 90% of its limit, or both.</p><p>Put it inside IF as the test: <code>=IF(OR(…),"Review","OK")</code>.</p>',
        ex: [['=OR(', 'Is at least one true:'], ['F5>30,', 'more than 30 days late,'], ['E5/D5>0.9)', 'or more than 90% used?']],
        exFormula: '=OR(F5>30,E5/D5>0.9)', exLabel: 'for ' + FAC[0].facility_id,
        bridge: 'Like an audit flag: any one red flag puts the file on the list.'
      },
      starter: '=IF(OR(', fnKey: 'IF(OR(', chips: ['F5>30', 'E5/D5>0.9', '"Review"', '"OK"'],
      solution: '=IF(OR(F5>30,E5/D5>0.9),"Review","OK")',
      alts: ['=IF(OR(E5/D5>0.9,F5>30),"Review","OK")', '=IF(AND(F5<=30,E5/D5<=0.9),"OK","Review")'],
      traps: [{ code: 'and', formula: '=IF(AND(F5>30,E5/D5>0.9),"Review","OK")', title: 'AND needs both', plain: 'AND is only true when both tests are true. Citra wants either one, which is OR.', reply: 'CV Kepodang is 94 days late and your sheet says {value}. One reason is enough. That is <b>OR</b>, not AND.' }],
      requires: [{ re: /IF\s*\(/i, title: 'Use IF', plain: 'Write Review or OK with IF.', reply: 'I need the two words, Review and OK. IF can write them.' }],
      replies: { pass: ['Good. Seven say Review. We will go through them on Monday.', 'The name from last week is one of them.'], frozen: 'Two loans changed overnight and your column did not. It has to read columns F and E on each row.', typed: 'Typed words do not change when the loans do.' },
      note: { fn: 'OR', what: 'TRUE when at least one test is true. Usually inside IF.', shape: '=IF(OR(F5>30,E5/D5>0.9),"Review","OK")' },
      hints: ['Either reason is enough, so the test is OR.', 'The two tests are F5>30 and E5/D5>0.9.', 'It looks like =IF(OR(F5>30,E5/D5>0.9),"Review","OK").']
    }),
    bank({
      id: '2.4', from: 'dimas', due: '11:45', title: 'Healthy loans with AND', ansLabel: 'Health',
      intro: ['Citra has her worry list. I\'d like the opposite, for morale', '<b>Healthy</b> only if it\'s <b>0 days late</b> AND uses <b>less than 70%</b> of its limit. anything else is <b>Watch</b>', '@file', 'column I again. be strict, the last "healthy" list we had was mostly good intentions'],
      ask: '<b>Healthy</b> if days late = 0 AND utilization &lt; 70%, else <b>Watch</b>.',
      lesson: {
        idea: 'AND is true only when every test is true.',
        teach: '<p><code>AND(F5=0, E5/D5&lt;0.7)</code> needs both: not late, and under 70% used.</p><p>One failed test makes the whole AND false.</p>',
        ex: [['=AND(', 'Are both true:'], ['F5=0,', 'not late at all,'], ['E5/D5<0.7)', 'and under 70% used?']],
        exFormula: '=AND(F5=0,E5/D5<0.7)', exLabel: 'for ' + FAC[0].facility_id,
        bridge: 'Like a clean audit: every check has to pass.'
      },
      starter: '=IF(AND(', fnKey: 'IF(AND(', chips: ['F5=0', 'E5/D5<0.7', '"Healthy"', '"Watch"'],
      solution: '=IF(AND(F5=0,E5/D5<0.7),"Healthy","Watch")',
      alts: ['=IF(AND(E5/D5<0.7,F5=0),"Healthy","Watch")', '=IF(OR(F5>0,E5/D5>=0.7),"Watch","Healthy")'],
      traps: [{ code: 'or', formula: '=IF(OR(F5=0,E5/D5<0.7),"Healthy","Watch")', title: 'OR lets one pass', plain: 'With OR, a loan that is not late but nearly maxed out counts as healthy. Healthy needs both, which is AND.', reply: 'a loan at 93% of its limit is {value}? it has to pass <b>both</b> tests, so AND' }],
      requires: [{ re: /IF\s*\(/i, title: 'Use IF', plain: 'Write Healthy or Watch with IF.', reply: 'words please, Healthy or Watch, through IF' }],
      replies: { pass: ['clean', 'putting the Healthy ones on a slide with a green background. we don\'t get many of those here'], frozen: 'one went late overnight and it still says the same word. it needs to read the row', typed: 'typed words don\'t follow the loans' },
      note: { fn: 'AND', what: 'TRUE only when every test is true. Usually inside IF.', shape: '=IF(AND(F5=0,E5/D5<0.7),"Healthy","Watch")' },
      hints: ['Both conditions must hold, so the test is AND.', 'The tests are F5=0 and E5/D5<0.7.', 'It looks like =IF(AND(F5=0,E5/D5<0.7),"Healthy","Watch").']
    }),
    bank({
      id: '2.5', from: 'citra', due: '13:30', title: 'Collectibility grade with IFS', ansLabel: 'Kol',
      intro: ['Every loan in this bank gets a grade from 1 to 5, by how many days late it is:', '0 days = <b>1</b> · up to 90 = <b>2</b> · up to 120 = <b>3</b> · up to 180 = <b>4</b> · more = <b>5</b>', '@file', 'Grade every row, in column I. "Up to 90" includes the 90th day.'],
      ask: 'Grade 1 to 5 by days late, every row, in column I.',
      lesson: {
        idea: 'IFS checks tests in order and returns the answer for the first true one.',
        teach: '<p><code>IFS(F5=0,1, F5&lt;=90,2, …)</code> reads pairs: a test, then its answer. The first true test wins, so put them in order.</p><p>End with <code>TRUE,5</code> to catch everything left. Excel 2016 and older do not have IFS: there, nested IFs do the same job.</p>',
        ex: [['=IFS(F5=0,1,', 'not late: grade 1,'], ['F5<=90,2,', 'up to 90 days: grade 2,'], ['TRUE,"later")', 'anything else.']],
        exFormula: '=IFS(F5=0,1,F5<=90,2,TRUE,"later")', exLabel: 'for ' + FAC[0].facility_id,
        bridge: 'Like an aging schedule: current, 1 to 90, 91 to 120, and so on.'
      },
      starter: '=IFS(', fnKey: 'IFS(', chips: ['F5=0,1', 'F5<=90,2', 'F5<=120,3', 'F5<=180,4', 'TRUE,5'],
      solution: '=IFS(F5=0,1,F5<=90,2,F5<=120,3,F5<=180,4,TRUE,5)',
      alts: ['=IF(F5=0,1,IF(F5<=90,2,IF(F5<=120,3,IF(F5<=180,4,5))))', '=IFS(F5>180,5,F5>120,4,F5>90,3,F5>0,2,TRUE,1)'],
      traps: [{ code: 'strict', formula: '=IFS(F5=0,1,F5<90,2,F5<120,3,F5<180,4,TRUE,5)', title: 'Exactly 90 days is grade 2', plain: 'The rule says up to 90, which includes 90. Use <= instead of <.', reply: 'Close. UD Cucak Berkah is exactly 90 days late, and the rule says <b>up to 90</b> is grade 2. Use <b>&lt;=</b>.' }],
      requires: [{ re: /\bIFS?\s*\(/i, title: 'Use IFS or IF', plain: 'Grade it with IFS, or nested IFs.', reply: 'Would you write it with IFS? It reads like the policy, line by line, and auditors enjoy that.' }],
      replies: { pass: ['Every grade is right, including the one on the 90th day.', 'We once had a two-hour meeting about that one day.'], frozen: 'Two loans moved overnight. Their grades did not. It has to read the days late on each row.', typed: 'Typed grades are correct until tomorrow morning.' },
      note: { fn: 'IFS', what: 'Pairs of test and answer. The first true test wins. TRUE catches the rest.', shape: '=IFS(F5=0,1,F5<=90,2,F5<=120,3,F5<=180,4,TRUE,5)' },
      hints: ['Five grades means five test-and-answer pairs, in order.', 'Start with F5=0,1 then F5<=90,2 and so on. Use <= so 90 counts as up to 90.', 'It looks like =IFS(F5=0,1,F5<=90,2,F5<=120,3,F5<=180,4,TRUE,5).']
    }),
    bank({
      id: '2.6', from: 'dimas', due: '14:15', title: 'Months to clear, with IFERROR', ansLabel: 'Months to clear',
      intro: ['ok, thought experiment', 'if everybody kept paying what they paid this month, how many months until each loan is gone? <b>Outstanding ÷ Paid</b>, column I', '@file', 'some of them paid nothing, so Excel throws an error at you. show <b>No payment</b> there instead. I know it\'s bad news, it doesn\'t have to shout'],
      ask: 'Outstanding ÷ Paid, every row. <b>No payment</b> where Paid is 0.',
      lesson: {
        idea: 'IFERROR shows something friendly when a formula fails.',
        teach: '<p>Dividing by 0 gives <code>#DIV/0!</code>. <code>=IFERROR(E5/H5,"No payment")</code> shows the division when it works, and the words when it fails.</p><p>Use it on purpose, for an error you expect. It also hides mistakes you did not expect.</p>',
        ex: [['=IFERROR(', 'Try this:'], ['E5/H5,', 'outstanding over paid,'], ['"No payment")', 'and if it fails, say this.']],
        exFormula: '=IFERROR(E5/H5,"No payment")', exLabel: 'months for ' + FAC[0].facility_id,
        bridge: 'Like writing "n/a" on a schedule line instead of leaving a broken figure.'
      },
      starter: '=IFERROR(', fnKey: 'IFERROR(', chips: ['E5/H5', '"No payment"'],
      solution: '=IFERROR(E5/H5,"No payment")',
      alts: ['=IF(H5=0,"No payment",E5/H5)', '=IF(H5>0,E5/H5,"No payment")'],
      traps: [{ code: 'flipped', formula: '=IFERROR(H5/E5,"No payment")', title: 'Upside down', plain: 'Paid divided by Outstanding is the share of the debt paid this month, not the months left. Outstanding goes on top.', reply: 'clears in {value} months? I wish. it\'s upside down, <b>Outstanding</b> on top' }],
      replies: { pass: ['much calmer to look at', 'the ones that say No payment are going straight to Citra. sorry, whoever you are'], frozen: 'one distributor missed a payment overnight and your column didn\'t notice', typed: 'typed numbers won\'t follow the payments' },
      note: { fn: 'IFERROR', what: 'Shows the formula, or your fallback when it fails. Use it for errors you expect.', shape: '=IFERROR(E5/H5,"No payment")' },
      hints: ['First the division, then what to show if it fails.', 'Outstanding is E5 and Paid is H5. The fallback is "No payment".', 'It looks like =IFERROR(E5/H5,"No payment").']
    }),
    bank({
      id: '2.7', from: 'felix', due: '15:00', title: 'Monthly interest, rounded', ansLabel: 'Interest (Rp)',
      intro: ['Hi {name}! Felix, relationship manager. I\'m the one who actually has to sit across from these people hehe', 'the billing letters go out today and the printer downstairs closes at three', 'monthly interest = <b>Outstanding × Rate % ÷ 100 ÷ 12</b>, for every row, column I. rounded to the nearest <b>thousand</b> rupiah please, nobody wants a letter with cents on it', '@file'],
      ask: 'Outstanding × Rate ÷ 100 ÷ 12, rounded to thousands, every row.',
      lesson: {
        idea: 'ROUND rounds a number to the digits you choose.',
        teach: '<p><code>ROUND(x, 2)</code> keeps two decimals. <code>ROUND(x, 0)</code> rounds to whole rupiah. Negative digits round to the left of the point: <code>ROUND(x, -3)</code> is the nearest thousand.</p><p>Formatting only changes how a number looks. ROUND changes the number itself, so totals add up.</p>',
        ex: [['=ROUND(', 'Round'], ['E5*G5/100/12,', 'this month\'s interest'], ['-3)', 'to the nearest thousand.']],
        exFormula: '=ROUND(E5*G5/100/12,-3)', exLabel: 'rupiah for ' + FAC[0].facility_id,
        bridge: 'Like rounding a journal to thousands so the statement foots.'
      },
      starter: '=ROUND(', fnKey: 'ROUND(', chips: ['E5*G5/100/12', ',-3)', ',0)'],
      solution: '=ROUND(E5*G5/100/12,-3)',
      alts: ['=ROUND(E5*G5/1200,-3)', '=ROUND(E5*(G5/100)/12,-3)', '=MROUND(E5*G5/1200,1000)'],
      traps: [
        { code: 'unrounded', formula: '=E5*G5/100/12', title: 'Not rounded', plain: 'The interest is right, but not rounded. Wrap it in ROUND(…,-3).', reply: 'Rp {value}, down to the cent? nearest <b>thousand</b> please, it\'s a letter, not a lab report' },
        { code: 'digits', formula: '=ROUND(E5*G5/100/12,0)', title: 'Rounded to rupiah', plain: '0 rounds to whole rupiah. Thousands is -3.', reply: 'rounded, but only to the rupiah. the nearest <b>thousand</b> is -3' }
      ],
      requires: [{ re: /ROUND\s*\(/i, title: 'Use ROUND', plain: 'Round it with ROUND.', reply: 'numbers are right! do it with ROUND please, then next month I only swap the file' }],
      replies: { pass: ['beautiful. printing', 'if anyone asks, all of them are good people'], frozen: 'a balance was corrected overnight and the interest stayed where it was', typed: 'typed? the balances change, the letters go out wrong, and then my phone rings' },
      note: { fn: 'ROUND', what: 'ROUND(x, digits). 2 for cents, 0 for whole, -3 for thousands.', shape: '=ROUND(E5*G5/100/12,-3)' },
      hints: ['Work out the interest, then wrap it in ROUND.', 'The interest is E5*G5/100/12. The nearest thousand is -3 digits.', 'It looks like =ROUND(E5*G5/100/12,-3).']
    }),
    bank({
      id: '2.8', from: 'dimas', due: '15:45', title: 'Count with two conditions', ansLabel: '',
      intro: ['writing the risk memo. I have one sentence with a hole in it: "Of these facilities, ___ are late."', '@file', 'the type is in <b>B1</b>, WC or TL. how many facilities of that type are <b>more than 30 days late</b>? answer in <b>B2</b>', 'point at B1 please, I\'ll flip it between the two'],
      ask: 'Count facilities of type <b>B1</b> more than 30 days late, in <b>B2</b>.',
      top: (v) => ({ A1: 'Type', B1: v === 'alt' ? 'TL' : 'WC', A2: 'Late facilities' }),
      lesson: {
        idea: 'COUNTIFS counts rows that pass every condition.',
        teach: '<p><code>COUNTIFS</code> takes pairs: a range, then what it must match. A row counts only when every pair matches.</p><p>A condition can be a comparison in quotes, like <code>"&gt;30"</code>. AVERAGEIFS, SUMIFS, MINIFS and MAXIFS take the same pairs, but one range comes before them: the column with the numbers.</p>',
        ex: [['=COUNTIFS(', 'Count the rows where'], [BR('C') + ',"TL",', 'the type is TL,'], [BR('F') + ',">0")', 'and days late is above 0.']],
        exFormula: '=COUNTIFS(' + BR('C') + ',"TL",' + BR('F') + ',">0")', exLabel: 'late term loans',
        bridge: 'Like counting vouchers that match two fields in a batch.'
      },
      starter: '=COUNTIFS(', fnKey: 'COUNTIFS(', chips: [BR('C'), 'B1', BR('F'), '">30"'],
      solution: '=COUNTIFS(' + BR('C') + ',B1,' + BR('F') + ',">30")',
      alts: ['=COUNTIFS(' + BR('F') + ',">30",' + BR('C') + ',B1)', '=COUNTIFS($C$5:$C$21,$B$1,$F$5:$F$21,">"&30)'],
      frozenTry: '=COUNTIFS(' + BR('C') + ',"WC",' + BR('F') + ',">30")',
      traps: [{ code: 'onecond', formula: '=COUNTIF(' + BR('C') + ',B1)', title: 'Only one condition', plain: 'That counts every facility of the type, late or not. Add the days-late pair.', reply: '{value} is every facility of that type. only the ones <b>more than 30 days late</b>' }],
      requires: [{ re: /COUNTIFS\s*\(/i, title: 'Use COUNTIFS', plain: 'Two conditions call for COUNTIFS.', reply: 'number\'s right. Mbak Sari asked me to ask you for COUNTIFS' }],
      replies: { pass: ['{value}. the sentence is finished', 'it reads much worse with a number in it, which is the idea'], frozen: 'switched B1 to TL and the count didn\'t move. did you type "WC"? point at <b>B1</b>', typed: 'counted by hand? impressive, but it has to follow B1' },
      note: { fn: 'COUNTIFS', what: 'Range and condition pairs. Counts rows that pass them all. Conditions like ">30" go in quotes.', shape: '=COUNTIFS(C5:C21,B1,F5:F21,">30")' },
      hints: ['Two conditions: the type, and days late.', 'Type is in column C, compared with B1. Days late is column F, compared with ">30".', 'It looks like =COUNTIFS(C5:C21,B1,F5:F21,">30").']
    }),
    bank({
      id: '2.9', from: 'citra', due: '16:15', title: 'Biggest late exposure', ansLabel: '',
      intro: ['Risk committee in forty minutes. They read page one, and then they look at their phones.', 'So page one gets one number. Of the facilities <b>more than 30 days late</b>, what is the <b>biggest outstanding</b>?', '@file', 'In <b>B2</b>.'],
      ask: 'Biggest outstanding among loans more than 30 days late, in <b>B2</b>.',
      top: { A1: 'Late = more than 30 days', A2: 'Biggest late (Rp)' },
      lesson: {
        idea: 'MAXIFS finds the biggest number among the rows that match.',
        teach: '<p><code>MAXIFS(what, range, condition)</code> works like SUMIFS: the column to look at first, then the conditions.</p><p>MINIFS finds the smallest, AVERAGEIFS the average. MAXIFS and MINIFS are in Excel 365 and Excel 2019 and later.</p>',
        ex: [['=AVERAGEIFS(', 'Average'], [BR('E') + ',', 'the outstanding'], [BR('F') + ',">30")', 'of the late loans.']],
        exFormula: '=AVERAGEIFS(' + BR('E') + ',' + BR('F') + ',">30")', exLabel: 'rupiah average for late loans',
        bridge: 'Like finding the single largest past-due balance in an aging list.'
      },
      starter: '=MAXIFS(', fnKey: 'MAXIFS(', chips: [BR('E'), BR('F'), '">30"'],
      solution: '=MAXIFS(' + BR('E') + ',' + BR('F') + ',">30")',
      alts: ['=MAXIFS(' + BR('E') + ',' + BR('F') + ',">"&30)'],
      traps: [
        { code: 'all', formula: '=MAX(' + BR('E') + ')', title: 'That is every loan', plain: 'MAX looks at every loan. MAXIFS looks only at the late ones.', reply: 'Rp {value} is our biggest loan, and it is not late. Leave them alone. The biggest among the <b>late</b> ones.' },
        { code: 'minifs', formula: '=MINIFS(' + BR('E') + ',' + BR('F') + ',">30")', title: 'That is the smallest', plain: 'MINIFS gives the smallest. You want MAXIFS.', reply: 'Rp {value} is the smallest late one. The committee would be delighted. I need the <b>biggest</b>.' }
      ],
      replies: { pass: ['Rp {value}. Page one.', 'They put their phones down.'], frozen: 'A loan slipped past 30 days overnight and your number did not notice.', typed: 'Typed? This list changes every day, including on committee days.' },
      note: { fn: 'MAXIFS, MINIFS, AVERAGEIFS', what: 'The biggest, smallest or average of the rows that match.', shape: '=MAXIFS(E5:E21,F5:F21,">30")' },
      hints: ['Biggest, but only among late loans: MAXIFS.', 'Look at Outstanding, column E. The condition is on days late, column F, ">30".', 'It looks like =MAXIFS(E5:E21,F5:F21,">30").']
    }),
    bank({
      id: '2.10', from: 'dimas', due: '16:45', title: 'Weighted average rate', ansLabel: '',
      intro: ['treasury asked for our average rate. I gave them the plain average. they sent it back with a question mark. only the question mark', 'a small loan shouldn\'t count as much as a big one, I get it now. so: the average rate, <b>weighted by outstanding</b>', '@file', 'answer in <b>B2</b>'],
      ask: 'Average rate weighted by outstanding, in <b>B2</b>.',
      top: { A1: 'Weighted by outstanding', A2: 'Average rate %' },
      lesson: {
        idea: 'SUMPRODUCT multiplies two columns row by row and adds the results.',
        teach: '<p><code>SUMPRODUCT(E5:E21, G5:G21)</code> is E5×G5 + E6×G6 + … in one step.</p><p>Divide by the total outstanding and you have a weighted average: big loans pull it more.</p>',
        ex: [['=SUMPRODUCT(', 'Multiply row by row and add:'], [BR('D') + ',' + BR('G') + ')', 'limit times rate,'], ['/SUM(' + BR('D') + ')', 'then divide by the total limit.']],
        exFormula: '=SUMPRODUCT(' + BR('D') + ',' + BR('G') + ')/SUM(' + BR('D') + ')', exLabel: '% rate weighted by limit',
        bridge: 'Like a weighted average cost: each line counts by its size.'
      },
      starter: '=SUMPRODUCT(', fnKey: 'SUMPRODUCT(', chips: [BR('E'), BR('G'), '/SUM(' + BR('E') + ')'],
      solution: '=SUMPRODUCT(' + BR('E') + ',' + BR('G') + ')/SUM(' + BR('E') + ')',
      alts: ['=SUMPRODUCT(' + BR('G') + ',' + BR('E') + ')/SUM(' + BR('E') + ')'],
      traps: [{ code: 'simple', formula: '=AVERAGE(' + BR('G') + ')', title: 'Every loan counts the same', plain: 'AVERAGE treats a small loan like a big one. Weight each rate by its outstanding.', reply: '{value}% is the plain average, the one that got me the question mark. a Rp 50 juta loan shouldn\'t count as much as a big one. <b>Weighted</b> please' }],
      requires: [{ re: /SUMPRODUCT\s*\(/i, title: 'Use SUMPRODUCT', plain: 'This mission practices SUMPRODUCT.', reply: 'number\'s right. with SUMPRODUCT please, treasury will open the formula, they always do' }],
      replies: { pass: ['{value}%. sent it', 'they replied with a full stop. I think that\'s good?'], frozen: 'a balance was corrected overnight and the rate didn\'t move', typed: 'typed? it has to follow the balances' },
      note: { fn: 'SUMPRODUCT', what: 'Multiplies ranges row by row and adds. Divide by the total of the weights for a weighted average.', shape: '=SUMPRODUCT(E5:E21,G5:G21)/SUM(E5:E21)' },
      hints: ['Weighted average = sum of outstanding × rate, divided by total outstanding.', 'SUMPRODUCT(E5:E21,G5:G21) does the multiply and add.', 'It looks like =SUMPRODUCT(E5:E21,G5:G21)/SUM(E5:E21).']
    })
  );

  /* The chapter ends in real Excel: download, grade every loan, upload the file back. */
  const kolSolution = '=IFS(F5=0,1,F5<=90,2,F5<=120,3,F5<=180,4,TRUE,5)';
  LIST.push(Object.assign(bank({
    id: '2.11', from: 'citra', due: '17:30', title: 'Grade it in real Excel', ansLabel: 'Kol',
    intro: ['The practice sheet has been very patient with you. My team works in <b>real Excel</b>, so today you do too.', 'Download the collection list, grade every loan in column I, and send the file back.', '@file', 'The rule again, so nobody has to scroll: 0 days = 1, up to 90 = 2, up to 120 = 3, up to 180 = 4, more = 5.'],
    ask: 'In Excel: grade column I, save, and upload the .xlsx.',
    lesson: {
      idea: 'Same formula, real Excel.',
      teach: '<p>Tap <b>Download for Excel</b>, open the file, type the IFS in I5 and double-click the fill handle to copy it down. Save, then tap <b>Upload</b>.</p><p>Kicau reads your file, checks every grade, and checks that column I holds formulas, not typed numbers.</p>',
      bridge: 'Exactly what you will do at work: get a file, fix it, send it back.'
    },
    starter: kolSolution, fnKey: 'IFS(', chips: [],
    solution: kolSolution, alts: [],
    replies: { pass: ['Received. I checked five rows by hand and stopped, because they were all right.', 'That is Chapter 2. You are not a visitor on the bank side any more.'], wrong: '', typed: 'The grades are typed in, not formulas. They are right today and wrong next month. IFS in I5, then copy it down, please.' },
    after: 'Next is Chapter 3, lookups: VLOOKUP, INDEX and MATCH, and XLOOKUP.',
    note: { fn: 'Real Excel round trip', what: 'Download, fill a column with one formula and the fill handle, save and upload.', shape: kolSolution }
  }), { kind: 'excel' }));

  /* ---------- Chapter 3: Lookups ----------
     One sheet, two tables, as in real work: October's orders on the left (A to D, answers in E), Rasa Kenari's
     price list on the right (G to K), and a small discount table across the top (G1 to K2). */
  const P_FIRST = 5, P_LAST = P_FIRST + D.PRODUCTS.length - 1;
  const PR = (col) => '$' + col + '$' + P_FIRST + ':$' + col + '$' + P_LAST;
  const TABLE = '$G$' + P_FIRST + ':$K$' + P_LAST;
  const SCOLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];
  const CATS = ['Noodles', 'Coffee', 'Sambal', 'Soap'];
  const DISC = { Noodles: 2, Coffee: 3, Sambal: 0, Soap: 5 };
  const SHOP_FILE = 'pesanan_oktober.xlsx';
  /** Orders, price list and discounts. `unknownRow` puts a brand-new SKU into the orders, for if_not_found. */
  function shopSheet(top, ans, opts) {
    const o = opts || {};
    const c = { A4: 'Date', B4: 'Distributor', C4: 'SKU', D4: 'Cartons', G1: 'Category', G2: 'Discount %', G4: 'SKU', H4: 'Product', I4: 'Category', J4: 'Packs', K4: 'Carton price (Rp)' };
    if (ans) c.E4 = ans;
    CATS.forEach((cat, i) => { const col = 'HIJK'[i]; c[col + '1'] = cat; c[col + '2'] = (o.disc || DISC)[cat]; });
    D.PRODUCTS.forEach((p, i) => {
      const n = P_FIRST + i;
      c['G' + n] = p.sku; c['H' + n] = p.name; c['I' + n] = p.category; c['J' + n] = p.packs_per_carton;
      c['K' + n] = p.carton_price + (o.priceBump && i % 3 === 0 ? 4000 : 0);
    });
    rows.forEach((r, i) => {
      const n = FIRST + i;
      c['A' + n] = D.toSerial(r.date); c['B' + n] = r.distributor; c['C' + n] = r.sku; c['D' + n] = r.cartons;
    });
    if (o.swap) { c['C' + (FIRST + 1)] = 'SRW-SER'; c['C' + (FIRST + 6)] = 'MLK-GOR'; c['D' + (FIRST + 2)] += 6; }
    if (o.unknownRow) c['C' + (FIRST + 4)] = 'KSJ-DGN';
    return Object.assign(c, top);
  }
  /** A Chapter 3 request. Column requests are typed in E5 and copied down to E24. */
  function shop(o) {
    const top = typeof o.top === 'function' ? o.top : () => (o.top || {});
    const fill = o.ansLabel ? { col: 'E', first: FIRST, last: LAST } : null;
    const base = shopSheet(top('base'), o.ansLabel, { unknownRow: o.unknownRow });
    const alt = shopSheet(top('alt'), o.ansLabel, { unknownRow: o.unknownRow, swap: true, priceBump: true, disc: { Noodles: 2, Coffee: 4, Sambal: 1, Soap: 5 } });
    return formula(Object.assign({
      chapter: 3, file: SHOP_FILE, cols: SCOLS, num: ['D', 'J', 'K'], dateCols: ['A'],
      first: FIRST, last: LAST, fill, answerCell: fill ? 'E' + FIRST : 'B2',
      colRange: Object.fromEntries(SCOLS.map((c) => [c, ['G', 'H', 'I', 'J', 'K'].includes(c) ? PR(c) : R(c)])),
      variantCells: { base, alt }, cells: base
    }, o, { top: undefined }));
  }

  LIST.push(
    shop({
      id: '3.1', from: 'bayu', due: '08:45', title: 'Product names with VLOOKUP', ansLabel: 'Product',
      intro: ['pagi {name}', 'new drivers started today. the order sheet only has SKU codes. one of them asked me if KSJ-ARE is a street', '@file', 'product name next to every order pls, column <b>E</b>. the price list on the right has every SKU and its name'],
      ask: 'Product name for every order\'s SKU, in column E.',
      lesson: {
        idea: 'VLOOKUP finds a value in the first column of a table and returns a value from the same row.',
        teach: '<p><code>VLOOKUP(what, table, column number, FALSE)</code>: look for the SKU in the first column of the table, then bring back column 2 of that row.</p><p>Always end with <code>FALSE</code> for an exact match. Pin the table with $ so it does not slide when copied.</p>',
        ex: [['=VLOOKUP(C5,', 'Look for this SKU'], [TABLE + ',', 'in the price list,'], ['5,', 'bring back column 5, the price,'], ['FALSE)', 'exact match only.']],
        exFormula: '=VLOOKUP(C5,' + TABLE + ',5,FALSE)', exLabel: 'rupiah per carton for row 5',
        bridge: 'Like finding an account in the chart of accounts and reading its name.'
      },
      starter: '=VLOOKUP(', fnKey: 'VLOOKUP(', chips: ['C5', TABLE, ',2', ',FALSE)'],
      solution: '=VLOOKUP(C5,' + TABLE + ',2,FALSE)',
      alts: ['=VLOOKUP(C5,' + TABLE + ',2,0)', '=XLOOKUP(C5,' + PR('G') + ',' + PR('H') + ')', '=INDEX(' + PR('H') + ',MATCH(C5,' + PR('G') + ',0))'],
      traps: [
        { code: 'col', formula: '=VLOOKUP(C5,' + TABLE + ',3,FALSE)', title: 'Column 3 is the category', plain: 'Count from the table\'s first column: SKU is 1, Product is 2.', reply: '{value}? that\'s the category. i need the <b>product name</b>, column 2 of the price list' },
        { code: 'nodollar', formula: '=VLOOKUP(C5,G5:K16,2,FALSE)', title: 'The table slid down', plain: 'Copied down, G5:K16 became G6:K17 and so on, and the top products fell out. Pin it as $G$5:$K$16.', reply: 'top ones are fine, further down it\'s all #N/A. when you copy, the price list slides down too. pin it with <b>$</b>' }
      ],
      replies: { pass: ['names everywhere. aman', 'same driver again. he wants to know where the address is', 'fair. i never gave him one'], frozen: '2 orders changed this morning, the names stayed the old ones', typed: 'typed names don\'t follow the SKU bos' },
      note: { fn: 'VLOOKUP', what: 'Find a value in the first column of a table, return a column from that row. End with FALSE.', shape: '=VLOOKUP(C5,$G$5:$K$16,2,FALSE)' },
      hints: ['Look up the SKU in C5 in the price list, and bring back the name.', 'The table is $G$5:$K$16. The name is its 2nd column. End with FALSE.', 'It looks like =VLOOKUP(C5,$G$5:$K$16,2,FALSE).']
    }),
    shop({
      id: '3.2', from: 'tika', due: '09:30', title: 'Order value from the price list', ansLabel: 'Value (Rp)',
      intro: ['pagi {name}, are you free? (I\'m asking, but I already attached the file)', '@file', 'what is each order worth? <b>cartons × the carton price</b> from the price list, column <b>E</b>', 'marketing changes prices without telling anyone, so please don\'t type any prices, look them up'],
      ask: 'Cartons × carton price from the price list, every order.',
      lesson: {
        idea: 'A lookup can sit inside a bigger formula.',
        teach: '<p><code>VLOOKUP(C5, table, 5, FALSE)</code> brings back the carton price. Multiply it by the cartons in D5.</p><p>Excel works out the lookup first, then the multiplication.</p>',
        ex: [['=D5*', 'Cartons times'], ['VLOOKUP(C5,' + TABLE + ',5,FALSE)', 'the price for this SKU.']],
        exFormula: '=D5*VLOOKUP(C5,' + TABLE + ',5,FALSE)', exLabel: 'rupiah for row 5',
        bridge: 'Like quantity × list price on an invoice line.'
      },
      starter: '=D5*VLOOKUP(', fnKey: 'VLOOKUP(', chips: ['D5*', 'C5', TABLE, ',5', ',FALSE)'],
      solution: '=D5*VLOOKUP(C5,' + TABLE + ',5,FALSE)',
      alts: ['=VLOOKUP(C5,' + TABLE + ',5,FALSE)*D5', '=D5*XLOOKUP(C5,' + PR('G') + ',' + PR('K') + ')'],
      traps: [
        { code: 'price', formula: '=VLOOKUP(C5,' + TABLE + ',5,FALSE)', title: 'That is the price of one carton', plain: 'Multiply the price by the cartons in D5.', reply: 'Rp {value} for the whole order? that\'s one carton. times the <b>cartons</b> please' },
        { code: 'packs', formula: '=D5*VLOOKUP(C5,' + TABLE + ',4,FALSE)', title: 'Column 4 is packs', plain: 'Column 4 of the price list is packs per carton. The price is column 5.', reply: '{value} isn\'t rupiah, I think that\'s packs. the <b>price</b> is column 5' }
      ],
      replies: { pass: ['every order has a price tag now', 'one of them is bigger than my yearly bonus. moving on'], frozen: 'marketing changed the price list this morning (see?) and your values stayed the same', typed: 'typed values won\'t follow the price list, and that price list NEVER sits still' },
      note: { fn: 'Lookup in a formula', what: 'A lookup can be one part of a calculation: =D5*VLOOKUP(...).', shape: '=D5*VLOOKUP(C5,$G$5:$K$16,5,FALSE)' },
      hints: ['Price × cartons. The price comes from the list.', 'The carton price is column 5 of $G$5:$K$16.', 'It looks like =D5*VLOOKUP(C5,$G$5:$K$16,5,FALSE).']
    }),
    shop({
      id: '3.3', from: 'yoga', due: '10:30', title: 'Category with XLOOKUP', ansLabel: 'Category',
      intro: ['Hey {name}, Yoga from brand. Kopi Sekejap is my baby', 'I\'m building a deck and I need to see which orders are mine. Right now it\'s all SKU codes, zero storytelling', 'I think KSJ is me', '@file', 'The <b>category</b> of every order, column <b>E</b>: Noodles, Coffee, Sambal or Soap. Mbak Sari says do it with <b>XLOOKUP</b>, apparently that\'s the modern one'],
      ask: 'Category for every order, with XLOOKUP, in column E.',
      lesson: {
        idea: 'XLOOKUP looks in one column and returns from another, in any direction.',
        teach: '<p><code>XLOOKUP(what, where to look, what to return)</code>. No column numbers to count, no FALSE to remember, and the return column can be left of the lookup column.</p><p>It is in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=XLOOKUP(C5,', 'Find this SKU'], [PR('G') + ',', 'in the SKU column,'], [PR('K') + ')', 'and return the price.']],
        exFormula: '=XLOOKUP(C5,' + PR('G') + ',' + PR('K') + ')', exLabel: 'rupiah per carton for row 5',
        bridge: 'Like matching two columns of a ledger by reference number.'
      },
      starter: '=XLOOKUP(', fnKey: 'XLOOKUP(', chips: ['C5', PR('G'), PR('I')],
      solution: '=XLOOKUP(C5,' + PR('G') + ',' + PR('I') + ')',
      alts: ['=XLOOKUP(C5,$G$5:$G$16,$I$5:$I$16,"")', '=XLOOKUP($C5,' + PR('G') + ',' + PR('I') + ')'],
      traps: [{ code: 'col', formula: '=XLOOKUP(C5,' + PR('G') + ',' + PR('H') + ')', title: 'That returns the name', plain: 'The third part says what to return. Category is column I.', reply: '{value} is the product name. I need the <b>category</b>, column I' }],
      requires: [{ re: /XLOOKUP\s*\(/i, title: 'Try XLOOKUP', plain: 'This request practices XLOOKUP.', reply: 'The answers land. Sari wants XLOOKUP on this one though, can we align on that' }],
      replies: { pass: ['Love it. Filtering to Coffee. Deck is saved, Category_Story_v3_FINAL', 'I was right, KSJ is me'], frozen: 'Orders changed this morning and the categories stayed. We need this to be alive', typed: 'Is this hardcoded? My last agency did that to me. Formula please' },
      note: { fn: 'XLOOKUP', what: 'XLOOKUP(what, where to look, what to return). Any direction, exact match by default.', shape: '=XLOOKUP(C5,$G$5:$G$16,$I$5:$I$16)' },
      hints: ['Look for the SKU in the SKU column and return the category column.', 'Where to look is $G$5:$G$16, what to return is $I$5:$I$16.', 'It looks like =XLOOKUP(C5,$G$5:$G$16,$I$5:$I$16).']
    }),
    shop({
      id: '3.4', from: 'g_gudang', due: '11:15', title: 'A new SKU, with if_not_found', ansLabel: 'Product', unknownRow: true,
      intro: [{ who: 'nadia', t: 'maaf ganggu, there\'s an order here with a SKU that isn\'t on the price list. did I break something?' }, 'no that\'s the new coffee. marketing launched it yesterday. told everyone except us', { who: 'joko', vn: '0:06', t: 'So what do I write on the delivery note? Coffee, question mark?' }, '<b>@{name}</b> product names for every order again, column <b>E</b>. but when the SKU isn\'t there show <b>Not in list</b>, not #N/A', '@file', '#N/A scares people'],
      ask: 'Product name for every order, <b>Not in list</b> when the SKU is missing.',
      lesson: {
        idea: 'XLOOKUP has a fourth part: what to show when nothing is found.',
        teach: '<p><code>XLOOKUP(what, where, return, "Not in list")</code> shows your words instead of <code>#N/A</code>.</p><p>With VLOOKUP you would wrap it in IFNA. IFERROR works too, but it also hides every other error.</p>',
        ex: [['=XLOOKUP("ABC",', 'Look for a SKU that does not exist'], [PR('G') + ',' + PR('H') + ',', 'in the price list,'], ['"Not in list")', 'and say so.']],
        exFormula: '=XLOOKUP("ABC",' + PR('G') + ',' + PR('H') + ',"Not in list")', exLabel: '',
        bridge: 'Like marking an unmatched item in a reconciliation instead of leaving it blank.'
      },
      starter: '=XLOOKUP(', fnKey: 'XLOOKUP(', chips: ['C5', PR('G'), PR('H'), '"Not in list"'],
      solution: '=XLOOKUP(C5,' + PR('G') + ',' + PR('H') + ',"Not in list")',
      alts: ['=IFNA(VLOOKUP(C5,' + TABLE + ',2,FALSE),"Not in list")', '=IFERROR(XLOOKUP(C5,' + PR('G') + ',' + PR('H') + '),"Not in list")'],
      traps: [{ code: 'nofound', formula: '=XLOOKUP(C5,' + PR('G') + ',' + PR('H') + ')', title: 'The new SKU shows #N/A', plain: 'Add a fourth part to XLOOKUP: what to show when nothing matches.', reply: 'row 9 says #N/A. make it say <b>Not in list</b>, XLOOKUP has a spot for that' }],
      replies: { pass: [{ who: 'nadia', t: 'oh it says Not in list, so it wasn\'t me' }, 'it was never you nad', { sys: '1 hour later' }, 'posisi pak?', { who: 'joko', st: 'makan' }], frozen: 'orders changed this morning and the names didn\'t', typed: 'typed names don\'t follow the SKU' },
      note: { fn: 'XLOOKUP if_not_found', what: 'The fourth part of XLOOKUP is shown when nothing matches. IFNA does the same for VLOOKUP.', shape: '=XLOOKUP(C5,$G$5:$G$16,$H$5:$H$16,"Not in list")' },
      hints: ['Same lookup as before, plus what to show when the SKU is missing.', 'Add ,"Not in list" as the fourth part of XLOOKUP.', 'It looks like =XLOOKUP(C5,$G$5:$G$16,$H$5:$H$16,"Not in list").']
    }),
    shop({
      id: '3.5', from: 'bayu', due: '13:15', title: 'SKU from a name, with INDEX and MATCH',
      intro: ['reverse problem now', 'a driver calls, shouts the PRODUCT NAME over the engine, and i need the SKU for the system', '@file', 'name is in <b>B1</b>, give me the SKU in <b>B2</b>. the SKU sits LEFT of the name so VLOOKUP gives up. INDEX and MATCH pls, the laptop here is old'],
      ask: 'The SKU for the product name in <b>B1</b>, in <b>B2</b>.',
      top: (v) => ({ A1: 'Product', B1: v === 'alt' ? D.PRODUCTS[9].name : D.PRODUCTS[4].name, A2: 'SKU' }),
      lesson: {
        idea: 'MATCH finds the position. INDEX returns what is at that position.',
        teach: '<p><code>MATCH(B1, names, 0)</code> gives the position of the name in the list, like 5. <code>INDEX(SKUs, 5)</code> returns the 5th SKU.</p><p>Together they look left, right, anywhere. This pair works in every Excel version.</p>',
        ex: [['=MATCH(B1,', 'Where is this name'], [PR('H') + ',', 'in the name column,'], ['0)', 'exact match?']],
        exFormula: '=MATCH(B1,' + PR('H') + ',0)', exLabel: 'is the position of the name in B1',
        bridge: 'Like finding a line number in a register, then reading across to another column.'
      },
      starter: '=INDEX(', fnKey: 'INDEX(', chips: [PR('G'), 'MATCH(', 'B1', PR('H'), ',0))'],
      solution: '=INDEX(' + PR('G') + ',MATCH(B1,' + PR('H') + ',0))',
      alts: ['=INDEX(G5:G16,MATCH(B1,H5:H16,0))'],
      traps: [{ code: 'position', formula: '=MATCH(B1,' + PR('H') + ',0)', title: 'That is the position', plain: 'MATCH gives the position. Wrap it in INDEX to get the SKU at that position.', reply: '{value}? that\'s a position in the list not a SKU. put it inside <b>INDEX</b> and it picks the SKU' }],
      requires: [{ re: /INDEX\s*\(/i, title: 'Try INDEX and MATCH', plain: 'This request practices INDEX with MATCH.', reply: 'right, but XLOOKUP doesn\'t exist on the laptop here. it\'s older than nadia\'s whole career. INDEX/MATCH pls' }],
      replies: { pass: ['{value}. found it before he finished shouting', 'i asked marketing why nobody told us about the new coffee. they said they emailed the warehouse', 'i didn\'t know the warehouse had an email'], frozen: 'changed B1 to another product, SKU stayed. typed?', typed: 'typed? they shout a different product every 10 minutes' },
      note: { fn: 'INDEX and MATCH', what: 'MATCH finds the position, INDEX returns the value there. Looks in any direction.', shape: '=INDEX($G$5:$G$16,MATCH(B1,$H$5:$H$16,0))' },
      hints: ['First find the position of the name in the list, then read the SKU at the same position.', 'MATCH(B1,$H$5:$H$16,0) gives the position. INDEX($G$5:$G$16, that position) gives the SKU.', 'It looks like =INDEX($G$5:$G$16,MATCH(B1,$H$5:$H$16,0)).']
    }),
    shop({
      id: '3.6', from: 'reza', due: '14:00', title: 'Discount with HLOOKUP',
      intro: ['kak {name}! Reza, Bandung. I\'m standing in front of a client RIGHT NOW', 'he wants to know his discount and I said "let me check the system". you are the system', '@file', 'the category is in <b>B1</b>. the discount table runs ACROSS the top, not down. what % does he get? answer in <b>B2</b>', 'I\'m typing slowly so it looks like I\'m looking it up'],
      ask: 'The discount % for the category in <b>B1</b>, from the table across the top, in <b>B2</b>.',
      top: (v) => ({ A1: 'Category', B1: v === 'alt' ? 'Sambal' : 'Coffee', A2: 'Discount %' }),
      lesson: {
        idea: 'HLOOKUP is VLOOKUP turned sideways: it searches the top row.',
        teach: '<p><code>HLOOKUP(what, table, row number, FALSE)</code> looks across the first row of the table, then goes down to the row number you give and returns what is there.</p><p>XLOOKUP does this too, with a row to look in and a row to return.</p>',
        ex: [['=HLOOKUP("Soap",', 'Find Soap'], ['$H$1:$K$2,', 'across the top table,'], ['2,FALSE)', 'and return row 2.']],
        exFormula: '=HLOOKUP("Soap",$H$1:$K$2,2,FALSE)', exLabel: '% discount for Soap',
        bridge: 'Like reading a rate off a table with the headings across the top.'
      },
      starter: '=HLOOKUP(', fnKey: 'HLOOKUP(', chips: ['B1', '$H$1:$K$2', ',2', ',FALSE)'],
      solution: '=HLOOKUP(B1,$H$1:$K$2,2,FALSE)',
      alts: ['=XLOOKUP(B1,$H$1:$K$1,$H$2:$K$2)', '=INDEX($H$2:$K$2,MATCH(B1,$H$1:$K$1,0))'],
      traps: [{ code: 'row', formula: '=HLOOKUP(B1,$H$1:$K$2,1,FALSE)', title: 'Row 1 is the category', plain: 'Row 1 of the table is the category itself. The discount is row 2.', reply: '{value}? that\'s the category again, he already knows that part. the discount is <b>row 2</b>' }],
      replies: { pass: ['{value}%! told him. he nodded. he NODDED', 'I owe you a coffee. I know I say that to everyone'], frozen: 'now he\'s asking about Sambal, I changed B1 and it still says the same discount', typed: 'is it typed? the discounts change every quarter kak' },
      note: { fn: 'HLOOKUP', what: 'Like VLOOKUP, but searches the top row and returns the value from the row number you give.', shape: '=HLOOKUP(B1,$H$1:$K$2,2,FALSE)' },
      hints: ['The table runs across: categories in row 1, discounts in row 2.', 'Look for B1 in $H$1:$K$2 and return row 2, exact match.', 'It looks like =HLOOKUP(B1,$H$1:$K$2,2,FALSE).']
    }),
    shop({
      id: '3.7', from: 'nadia', due: '14:45', title: 'Shelf position with XMATCH',
      intro: ['permisi kak {name}, izin bertanya. I\'m Nadia, the intern. sorry', 'Mas Bayu asked me to fetch something from the shelves. the price list is in shelf order, so if I know the position I don\'t have to walk past all of them. again', '@file', 'the SKU is in <b>B1</b>. which <b>position</b> is it in the price list? in <b>B2</b>, if it\'s not too much trouble'],
      ask: 'The position of the SKU in <b>B1</b> in the price list, in <b>B2</b>.',
      top: (v) => ({ A1: 'SKU', B1: v === 'alt' ? 'SRW-SER' : 'SNY-IJO', A2: 'Shelf position' }),
      lesson: {
        idea: 'XMATCH returns where a value sits in a list.',
        teach: '<p><code>XMATCH(what, list)</code> returns 1 for the first item, 2 for the second, and so on. It is exact by default.</p><p>XMATCH is in Excel 365 and Excel 2021 and later. The older <code>MATCH(what, list, 0)</code> does the same in every version. Do not forget the 0.</p>',
        ex: [['=XMATCH("MLK-KAR",', 'Where is this SKU'], [PR('G') + ')', 'in the SKU list?']],
        exFormula: '=XMATCH("MLK-KAR",' + PR('G') + ')', exLabel: 'for MLK-KAR',
        bridge: 'Like the line number of an entry in a register.'
      },
      starter: '=XMATCH(', fnKey: 'XMATCH(', chips: ['B1', PR('G')],
      solution: '=XMATCH(B1,' + PR('G') + ')',
      alts: ['=MATCH(B1,' + PR('G') + ',0)', '=XMATCH(B1,G5:G16)'],
      traps: [{ code: 'namecol', formula: '=XMATCH(B1,' + PR('H') + ')', title: 'That list is names', plain: 'B1 holds a SKU, so look in the SKU column, G.', reply: 'it says #N/A kak. I think the SKUs are in column <b>G</b>, and this looks in the names? I could be wrong. but I checked twice' }],
      replies: { pass: ['shelf {value}, found it! thank you so much kak', 'sorry for all the messages. that was the last one. for now I mean. sorry'], frozen: 'maaf kak, I changed B1 and the position stayed the same. is it typed, or did I do something?', typed: 'maaf, is it typed? Mas Bayu keeps giving me new SKUs' },
      note: { fn: 'XMATCH, MATCH', what: 'The position of a value in a list. MATCH needs 0 for exact.', shape: '=XMATCH(B1,$G$5:$G$16)' },
      hints: ['You want the position, not a value.', 'XMATCH looks for B1 in the SKU list $G$5:$G$16.', 'It looks like =XMATCH(B1,$G$5:$G$16).']
    }),
    shop({
      id: '3.8', from: 'anton', due: '15:30', title: 'Pick a measure with CHOOSE',
      intro: ['My youngest showed me a game on his phone... one button, and everything on the screen changes...', 'I want that for sales.', '@file', 'In <b>B1</b> I type 1, 2 or 3... <b>1 is total cartons, 2 is the number of orders, 3 is the average cartons per order</b>. <b>B2</b> shows the one I picked. Thx, Anton'],
      ask: '<b>B2</b>: 1 = total cartons, 2 = number of orders, 3 = average cartons, by the number in B1.',
      top: (v) => ({ A1: 'Measure (1-3)', B1: v === 'alt' ? 3 : 1, A2: 'Result' }),
      lesson: {
        idea: 'CHOOSE picks one of several answers by number.',
        teach: '<p><code>CHOOSE(n, first, second, third)</code> returns the first answer when n is 1, the second when n is 2, and so on.</p><p>Each answer can be a whole formula.</p>',
        ex: [['=CHOOSE(2,', 'Pick the 2nd of'], ['"Noodles","Coffee","Soap")', 'these three words.']],
        exFormula: '=CHOOSE(2,"Noodles","Coffee","Soap")', exLabel: '',
        bridge: 'Like a report option: the same cell shows a different measure.'
      },
      starter: '=CHOOSE(B1,', fnKey: 'CHOOSE(', chips: ['B1,', 'SUM(' + R('D') + '),', 'COUNT(' + R('D') + '),', 'AVERAGE(' + R('D') + '))'],
      solution: '=CHOOSE(B1,SUM(' + R('D') + '),COUNT(' + R('D') + '),AVERAGE(' + R('D') + '))',
      alts: ['=CHOOSE(B1,SUM(' + R('D') + '),COUNTA(' + R('D') + '),AVERAGE(' + R('D') + '))', '=CHOOSE($B$1,SUM($D$5:$D$24),COUNT($D$5:$D$24),AVERAGE($D$5:$D$24))'],
      traps: [{ code: 'order', formula: '=CHOOSE(B1,COUNT(' + R('D') + '),SUM(' + R('D') + '),AVERAGE(' + R('D') + '))', title: 'The order is mixed up', plain: 'The first answer is for 1, the second for 2. Total cartons comes first.', reply: '{value} for option 1... I think they are mixed up. <b>1 is total cartons</b>.' }],
      requires: [{ re: /CHOOSE\s*\(/i, title: 'Try CHOOSE', plain: 'This request practices CHOOSE.', reply: 'It works... but Sari says CHOOSE is made for this. So, CHOOSE please.' }],
      replies: { pass: ['It works... I pressed 1, 2, 3, 1, 2, 3...', 'I sent my son a video... he wrote back, "how do you win"...'], frozen: 'I typed 3 in B1... still the first answer. It has to follow B1.', typed: 'Typed... then the button does nothing. Like the one in our lift.' },
      note: { fn: 'CHOOSE', what: 'CHOOSE(n, answer 1, answer 2, …) returns the answer at position n.', shape: '=CHOOSE(B1,SUM(D5:D24),COUNT(D5:D24),AVERAGE(D5:D24))' },
      hints: ['B1 says which answer. CHOOSE lists the answers in order.', 'The three answers are SUM, COUNT and AVERAGE of D5:D24.', 'It looks like =CHOOSE(B1,SUM(D5:D24),COUNT(D5:D24),AVERAGE(D5:D24)).']
    })
  );
  LIST.push(Object.assign(shop({
    id: '3.9', from: 'tika', due: '17:00', title: 'Lookups in real Excel', ansLabel: 'Product',
    intro: ['confession time. I\'ve been filling in product names by copy paste since March. in <b>real Excel</b>. by hand', 'can you show me how it\'s supposed to look? download the orders, fill column <b>E</b> with each order\'s product name, send it back', '@file', 'VLOOKUP, XLOOKUP, INDEX/MATCH, whatever you like. I\'m going to frame it'],
    ask: 'In Excel: product name for every order in column E, then upload.',
    lesson: {
      idea: 'Lookups, in real Excel.',
      teach: '<p>Tap <b>Download for Excel</b>, type your lookup in E5, double-click the fill handle, save and upload.</p><p>When you drag over a range, Excel writes it without $ signs. Add them to the price list range before you copy down.</p>',
      bridge: 'The same job you will do with any master file at work.'
    },
    starter: '=XLOOKUP(', fnKey: 'XLOOKUP(', chips: [],
    solution: '=XLOOKUP(C5,' + PR('G') + ',' + PR('H') + ')', alts: [],
    rowReply: 'Row {row} says {got}, but SKU {key} is {want} on the price list.', keyCol: 'C',
    replies: { pass: ['every name is right and I can see the formula. I\'m feeling things', 'That\'s Chapter 3. you now read the price list better than the people who made it'], wrong: '', typed: 'hmm the names are typed in, that\'s what I\'ve been doing since March. a formula please, so they follow the orders' },
    after: 'Next is Chapter 4, text and dates: LEFT, MID, TRIM, TEXT, EOMONTH, NETWORKDAYS and aging by days.',
    note: { fn: 'Lookups in real Excel', what: 'One lookup in E5, the fill handle, save, upload.', shape: '=XLOOKUP(C5,$G$5:$G$16,$H$5:$H$16)' }
  }), { kind: 'excel' }));

  /* ---------- Chapter 4: Text and dates ----------
     Rasa Kenari's invoice register for October, as it comes out of the old billing system: reference codes
     with a branch at the end, distributor names typed by hand, invoice dates and payment terms. */
  const CITY = { Bekasi: 'BKS', Tangerang: 'TNG', Bandung: 'BDG', Cirebon: 'CRB', Semarang: 'SMG' };
  const DIST = Object.fromEntries(D.DISTRIBUTORS.map((d) => [d.name, d]));
  const messy = (name, i) => [name, name.toLowerCase().replace(' ', '  '), '  ' + name.toUpperCase() + ' ', name + '  '][i % 4];
  const ASOF = D.toSerial('2026-11-20');
  const ICOLS = ['A', 'B', 'C', 'D', 'E', 'F'];
  const INV_FILE = 'register_faktur_oktober.xlsx';
  function invSheet(top, ans, alt) {
    const c = { A4: 'Reference', B4: 'Distributor (as typed)', C4: 'Invoice date', D4: 'Terms (days)', E4: 'Amount (Rp)' };
    if (ans) c.F4 = ans;
    rows.forEach((r, i) => {
      const n = FIRST + i, d = DIST[r.distributor];
      c['A' + n] = r.invoice + '-' + CITY[d.city];
      c['B' + n] = messy(r.distributor, i);
      c['C' + n] = D.toSerial(r.date);
      c['D' + n] = d.terms_days;
      c['E' + n] = r.net;
    });
    if (alt) {
      c['A' + (FIRST + 1)] = 'INV-2207-CRB';
      c['B' + (FIRST + 2)] = ' ud  seriti   jaya ';
      c['C' + (FIRST + 3)] = c['C' + (FIRST + 3)] - 9;
      c['D' + (FIRST + 4)] = 60;
      c['E' + (FIRST + 5)] = c['E' + (FIRST + 5)] + 1234500;
    }
    return Object.assign(c, top);
  }
  function inv(o) {
    const top = typeof o.top === 'function' ? o.top : () => (o.top || {});
    const base = invSheet(top('base'), o.ansLabel, false), alt = invSheet(top('alt'), o.ansLabel, true);
    return formula(Object.assign({
      chapter: 4, file: INV_FILE, cols: ICOLS, num: ['D', 'E'], dateCols: ['C'], dateCells: ['B1'],
      first: FIRST, last: LAST, fill: { col: 'F', first: FIRST, last: LAST }, answerCell: 'F' + FIRST,
      colRange: Object.fromEntries(ICOLS.map((c) => [c, R(c)])),
      variantCells: { base, alt }, cells: base
    }, o, { top: undefined }));
  }
  const asOf = (v) => ({ A1: 'As of', B1: v === 'alt' ? ASOF + 1 : ASOF });

  LIST.push(
    inv({
      id: '4.1', from: 'maria', due: '08:30', title: 'Branch code with RIGHT', ansLabel: 'Branch',
      intro: ['{name}. Maria, Accounting. You are the one who got an "ok" out of Bu Ratna. Good.', 'The old billing system has one field for everything. Every reference ends in a <b>3-letter branch code</b>. BKS is Bekasi.', '@file', 'Branch code in column <b>F</b>, every row. I want to sort by branch before lunch.'],
      ask: 'The last 3 letters of each reference, in column F.',
      lesson: {
        idea: 'RIGHT takes characters from the end of a text. LEFT takes them from the start.',
        teach: '<p><code>RIGHT(A5, 3)</code> gives the last 3 characters. <code>LEFT(A5, 3)</code> gives the first 3.</p><p>Text functions work on anything typed as text, including codes made of numbers.</p>',
        ex: [['=LEFT(A5,', 'From the start of the reference,'], ['3)', 'take 3 characters.']],
        exFormula: '=LEFT(A5,3)', exLabel: '',
        bridge: 'Like reading the branch from the last part of a voucher number.'
      },
      starter: '=RIGHT(', fnKey: 'RIGHT(', chips: ['A5', ',3)'],
      solution: '=RIGHT(A5,3)', alts: ['=MID(A5,LEN(A5)-2,3)'], exactCase: true,
      traps: [{ code: 'left', formula: '=LEFT(A5,3)', title: 'That is the start', plain: 'LEFT reads from the start. The branch is at the end, which is RIGHT.', reply: '{value} is the start. They all start the same. The branch is at the <b>end</b>.' }],
      replies: { pass: ['Sorted.', 'Bekasi, we need to talk.'], frozen: 'A reference was corrected. Your branch was not.', typed: 'Typed codes don\'t follow corrections. I make a lot of corrections.' },
      note: { fn: 'LEFT, RIGHT', what: 'Characters from the start, or the end, of a text.', shape: '=RIGHT(A5,3)' },
      hints: ['The branch is the last 3 characters.', 'RIGHT reads from the end of A5.', 'It looks like =RIGHT(A5,3).']
    }),
    inv({
      id: '4.2', from: 'maria', due: '09:15', title: 'Invoice number with MID', ansLabel: 'Number',
      intro: ['I sent the branch codes to the closing group. Pak Anton wrote "Very good...". Bayu wrote "looks great bu".', 'I had not attached the file yet.', 'Now the number. Same file.', 'INV-1023-BKS. The <b>4 digits in the middle</b> are the invoice number. The rest is decoration.', '@file', 'Only the digits, column <b>F</b>.'],
      ask: 'The 4 digits in the middle of each reference, in column F.',
      lesson: {
        idea: 'MID takes characters from the middle, from a start position.',
        teach: '<p><code>MID(A5, 5, 4)</code>: start at character 5, take 4. Count every character: I, N, V and the dash are 1 to 4.</p><p>The result is text. Wrap it in VALUE if you need a number.</p>',
        ex: [['=MID(A5,', 'From the reference,'], ['1,3)', 'start at 1, take 3.']],
        exFormula: '=MID(A5,1,3)', exLabel: '',
        bridge: 'Like reading digits 5 to 8 of an account number.'
      },
      starter: '=MID(', fnKey: 'MID(', chips: ['A5', ',5', ',4)'],
      solution: '=MID(A5,5,4)', alts: ['=LEFT(RIGHT(A5,8),4)'], exactCase: true,
      traps: [{ code: 'offbyone', formula: '=MID(A5,4,4)', title: 'One character early', plain: 'Position 4 is the dash. The digits start at 5.', reply: '{value}. There is a dash in front. Start one character <b>later</b>.' }],
      replies: { pass: ['Clean.', 'That is the nicest thing I say during closing.'], frozen: 'A reference was fixed this morning. Your number still shows the old one.', typed: 'Typed? It has to follow the reference.' },
      note: { fn: 'MID', what: 'MID(text, start, how many). Count every character, dashes too.', shape: '=MID(A5,5,4)' },
      hints: ['Start after INV- and take 4 characters.', 'INV- is 4 characters, so start at 5.', 'It looks like =MID(A5,5,4).']
    }),
    inv({
      id: '4.3', from: 'nadia', due: '10:00', title: 'Clean names with TRIM and UPPER', ansLabel: 'Clean name',
      intro: ['kak, I have to confess something', 'I typed the distributor names. all of them. on the bus. it was a very bumpy road', '@file', 'some have extra spaces, some are small letters, some are BIG. can column <b>F</b> have each name with <b>no extra spaces, in CAPITALS</b>? then nobody has to know'],
      ask: 'Each name trimmed and in capitals, in column F.',
      lesson: {
        idea: 'TRIM removes extra spaces. UPPER turns text into capitals.',
        teach: '<p><code>TRIM(B5)</code> removes spaces at both ends and squeezes double spaces inside to one. <code>UPPER</code>, <code>LOWER</code> and <code>PROPER</code> change the capitals.</p><p>Functions can sit inside each other: <code>UPPER(TRIM(B5))</code>.</p>',
        ex: [['=LOWER(', 'Small letters'], ['TRIM(B5))', 'after removing the extra spaces.']],
        exFormula: '=LOWER(TRIM(B5))', exLabel: '',
        bridge: 'Like cleaning a customer master before you reconcile against it.'
      },
      starter: '=UPPER(', fnKey: 'UPPER(TRIM(', chips: ['B5', '))'],
      solution: '=UPPER(TRIM(B5))', alts: ['=TRIM(UPPER(B5))'], exactCase: true,
      traps: [
        { code: 'notrim', formula: '=UPPER(B5)', title: 'The spaces are still there', plain: 'UPPER changes the letters only. Wrap the name in TRIM first.', reply: 'capitals, yes! but the extra spaces are still there. row 6, sorry, that was a speed bump' },
        { code: 'noupper', formula: '=TRIM(B5)', title: 'Not in capitals', plain: 'TRIM fixed the spaces. Now wrap it in UPPER.', reply: 'the spaces are gone, thank you! but some names are still small letters. can they be <b>CAPITALS</b>?' }
      ],
      replies: { pass: ['they look so professional', 'Mas Bayu said "who cleaned this up, very neat" and I said "the system"'], frozen: 'maaf kak, I retyped one name and the clean one didn\'t follow', typed: 'is it typed? then my typos come back tomorrow kak' },
      note: { fn: 'TRIM, UPPER, LOWER, PROPER', what: 'TRIM removes extra spaces. UPPER, LOWER and PROPER change the capitals.', shape: '=UPPER(TRIM(B5))' },
      hints: ['Two jobs: remove spaces, make capitals.', 'TRIM(B5) removes the spaces. UPPER(...) makes capitals.', 'It looks like =UPPER(TRIM(B5)).']
    }),
    inv({
      id: '4.4', from: 'tika', due: '10:45', title: 'Amount as text with TEXT', ansLabel: 'For the letter',
      intro: ['before these reminder letters go out I need to save us from ourselves', 'last month they said "you owe 4351200". a distributor framed it and sent us a photo', '@file', 'each amount should read like <b>Rp 4,351,200</b>, with the commas. column <b>F</b>, every row'],
      ask: '"Rp " and the amount with thousands commas, in column F.',
      lesson: {
        idea: 'TEXT turns a number into text with the format you choose.',
        teach: '<p><code>TEXT(E5, "#,##0")</code> writes 4351200 as 4,351,200. Join it to other text with <code>&amp;</code>.</p><p><b>On Indonesian settings</b> Excel may need <code>"#.##0"</code> instead, because the separators swap. Kicau uses the English codes.</p>',
        ex: [['="Total: "&', 'The word Total, then'], ['TEXT(E5,"0")', 'the amount as plain text.']],
        exFormula: '="Total: "&TEXT(E5,"0")', exLabel: '',
        bridge: 'Like the amount line on a printed statement.'
      },
      starter: '="Rp "&', fnKey: 'TEXT(', chips: ['E5', ',"#,##0")', '&'],
      solution: '="Rp "&TEXT(E5,"#,##0")', alts: ['=CONCAT("Rp ",TEXT(E5,"#,##0"))'], exactCase: true,
      traps: [{ code: 'notext', formula: '="Rp "&E5', title: 'No commas', plain: 'Joining a number gives the raw digits. TEXT adds the commas.', reply: 'it says {value}, no commas. that\'s exactly the photo he sent. use TEXT with "#,##0"' }],
      replies: { pass: ['now it looks like it came from a company', 'nobody is framing this one', { sys: '20 minutes later' }, { st: 'tika' }, 'who keeps making these', 'Maria must never see this one'], frozen: 'an amount got corrected and your text kept the old one', typed: 'typed amounts won\'t follow, and these change right up until we print' },
      note: { fn: 'TEXT, &', what: 'TEXT(number, format) writes a number as text. & joins texts.', shape: '="Rp "&TEXT(E5,"#,##0")' },
      hints: ['"Rp " joined with the amount, formatted.', 'TEXT(E5,"#,##0") gives the commas. Join with &.', 'It looks like ="Rp "&TEXT(E5,"#,##0").']
    }),
    inv({
      id: '4.5', from: 'felix', due: '11:30', title: 'Payment reference by joining', ansLabel: 'Payment ref',
      intro: ['small thing, big favour', 'my clients pay into virtual accounts. the system matches each payment by its reference, and if one dash is missing the money floats around for a week and they call ME', '@file', 'the reference is KNR, the invoice number, the branch, with dashes: <b>KNR-1023-BKS</b>. column <b>F</b>, every invoice'],
      ask: 'KNR-number-branch for every invoice, in column F.',
      lesson: {
        idea: 'Join pieces of text with &, CONCAT or TEXTJOIN.',
        teach: '<p><code>"KNR-"&amp;MID(A5,5,4)</code> joins the pieces. <code>CONCAT</code> does the same: the parts go inside its brackets, separated by commas that do not show in the result.</p><p><code>TEXTJOIN("-", TRUE, …)</code> puts a dash between every part for you. CONCAT and TEXTJOIN are in Excel 365 and Excel 2019 and later. Joining with &amp; works in every version.</p>',
        ex: [['=TEXTJOIN("/",TRUE,', 'Join with slashes:'], ['RIGHT(A5,3),D5)', 'the branch and the terms.']],
        exFormula: '=TEXTJOIN("/",TRUE,RIGHT(A5,3),D5)', exLabel: '',
        bridge: 'Like building a journal reference from its parts.'
      },
      starter: '="KNR-"&', fnKey: 'MID(A5,5,4)', chips: ['&"-"&', 'RIGHT(A5,3)', 'TEXTJOIN('],
      solution: '="KNR-"&MID(A5,5,4)&"-"&RIGHT(A5,3)', exactCase: true,
      alts: ['=CONCAT("KNR-",MID(A5,5,4),"-",RIGHT(A5,3))', '=TEXTJOIN("-",TRUE,"KNR",MID(A5,5,4),RIGHT(A5,3))'],
      traps: [{ code: 'nodash', formula: '="KNR"&MID(A5,5,4)&RIGHT(A5,3)', title: 'The dashes are missing', plain: 'Add "-" between the parts.', reply: '{value}? the system needs the <b>dashes</b>. I know. I don\'t make the rules, I answer the phone' }],
      replies: { pass: ['all matched. nobody called me today', 'suspicious, honestly. but good'], frozen: 'a reference changed and your payment ref didn\'t', typed: 'typed? it has to follow the reference, one wrong digit and it\'s my phone again' },
      note: { fn: '&, CONCAT, TEXTJOIN', what: 'Join texts. TEXTJOIN puts a separator between every part.', shape: '="KNR-"&MID(A5,5,4)&"-"&RIGHT(A5,3)' },
      hints: ['Three parts with dashes: KNR, the number, the branch.', 'The number is MID(A5,5,4), the branch RIGHT(A5,3). Join with &.', 'It looks like ="KNR-"&MID(A5,5,4)&"-"&RIGHT(A5,3).']
    }),
    inv({
      id: '4.6', from: 'lestari', due: '13:00', title: 'Due date by adding days', ansLabel: 'Due date', ansDate: true,
      intro: ['Selamat siang, {name}. A distributor told me yesterday, very politely, that his invoice was not due yet. He was right. I was not pleased.', 'Pak Anton had given him more days. I heard that from the distributor.', 'Each invoice is due a number of days after its date. That number is in the <b>Terms</b> column.', '@file', 'The due date in column <b>F</b> for every row, please. I would like to be the one who knows.'],
      ask: 'Invoice date + terms, every row, in column F.',
      lesson: {
        idea: 'A date is a number of days, so you can add days to it.',
        teach: '<p>Excel stores 31 Oct 2026 as a day number. <code>C5+D5</code> adds the terms and gives the due date.</p><p>If you see a number like 46000 instead of a date, format the cell as a date. The value is right.</p>',
        ex: [['=C5', 'The invoice date'], ['+7', 'plus 7 days.']],
        exFormula: '=C5+7', exLabel: '', exDate: true,
        bridge: 'Like a due-date column on an aging schedule.'
      },
      starter: '=C5+', fnKey: 'D5', chips: ['C5', '+'],
      solution: '=C5+D5', alts: ['=D5+C5'],
      traps: [{ code: 'fixed', formula: '=C5+30', title: 'Not every term is 30 days', plain: 'Some distributors get 45 days. Use the terms in column D.', reply: 'Some of them have 45 days, not 30. I would be calling people too early again. Please use the <b>Terms</b> column.' }],
      replies: { pass: ['Thank you. I have printed it and put it next to the telephone.'], frozen: 'One distributor was given 60 days this morning, and the due date did not move.', typed: 'Typed dates do not follow when the terms change. Mohon dibantu with a formula.' },
      note: { fn: 'Date + days', what: 'Dates are day numbers, so date + days gives a later date.', shape: '=C5+D5' },
      hints: ['Due date = invoice date + terms.', 'The date is C5 and the terms are D5.', 'It looks like =C5+D5.']
    }),
    inv({
      id: '4.7', from: 'maria', due: '13:45', title: 'Month end with EOMONTH', ansLabel: 'Month end', ansDate: true,
      intro: ['Closing is Friday. Not Friday-ish.', 'Every invoice belongs to a month. Put the <b>last day of that month</b> next to it, so it lands in the right closing.', '@file', 'Column <b>F</b>, every row. Last year someone booked a November invoice in October. They work in marketing now.'],
      ask: 'The last day of each invoice\'s month, in column F.',
      lesson: {
        idea: 'EOMONTH gives the last day of a month.',
        teach: '<p><code>EOMONTH(C5, 0)</code> is the last day of C5\'s month. <code>EOMONTH(C5, 1)</code> is the end of next month, and -1 the end of last month.</p><p>Banks and finance teams use it for every month-end report.</p>',
        ex: [['=EOMONTH(C5,', 'From the invoice date,'], ['-1)', 'the end of the month before.']],
        exFormula: '=EOMONTH(C5,-1)', exLabel: '', exDate: true,
        bridge: 'Like the cut-off date of a monthly close.'
      },
      starter: '=EOMONTH(', fnKey: 'EOMONTH(', chips: ['C5', ',0)'],
      solution: '=EOMONTH(C5,0)', alts: [],
      traps: [{ code: 'nextmonth', formula: '=EOMONTH(C5,1)', title: 'That is next month', plain: '1 means one month later. This month is 0.', reply: '{value} is the end of next month. This month is <b>0</b>. That is how last year happened.' }],
      replies: { pass: ['Every invoice is in its own month. As nature intended.', 'Yesterday we were one short. Tika said it got deleted.', 'I asked, did it get deleted, or did someone delete it.', 'Someone deleted it.'], frozen: 'A date was corrected and your month end stayed.', typed: 'Typed dates don\'t follow corrections.' },
      note: { fn: 'EOMONTH', what: 'EOMONTH(date, months): the last day of the month, months later or earlier.', shape: '=EOMONTH(C5,0)' },
      hints: ['You want the last day of the same month.', 'EOMONTH with 0 months.', 'It looks like =EOMONTH(C5,0).']
    }),
    inv({
      id: '4.8', from: 'citra', due: '14:30', title: 'Days past due', ansLabel: 'Days late', top: asOf,
      intro: ['In the old report, one invoice was minus four days late.', 'That is called not due yet.', 'As of the date in <b>B1</b>: how many days is each invoice <b>past its due date</b>? If it is not due yet, show <b>0</b>.', '@file', 'Column <b>F</b>.'],
      ask: 'Days past due as of <b>B1</b>, 0 if not due yet, every row.',
      lesson: {
        idea: 'Subtract dates to count days. MAX(0, …) stops negatives.',
        teach: '<p>Days late = as-of date − due date, and the due date is <code>C5+D5</code>. Pin B1 with $ for copying.</p><p>Invoices not due yet give a negative number. <code>MAX(0, …)</code> turns those into 0.</p>',
        ex: [['=$B$1', 'The as-of date'], ['-C5', 'minus the invoice date: the invoice\'s age.']],
        exFormula: '=$B$1-C5', exLabel: 'days old for row 5',
        bridge: 'Like the number that decides which aging bucket an invoice goes into on a receivables report.'
      },
      starter: '=MAX(0,', fnKey: '$B$1', chips: ['-(C5+D5)', ')'],
      solution: '=MAX(0,$B$1-(C5+D5))', alts: ['=MAX(0,$B$1-C5-D5)', '=IF($B$1>C5+D5,$B$1-C5-D5,0)'],
      traps: [
        { code: 'negative', formula: '=$B$1-(C5+D5)', title: 'Negative for invoices not due', plain: 'An invoice not due yet comes out negative. Wrap it in MAX(0, …).', reply: 'Some say {value}. Negative late is called early, and we do not chase early. Show <b>0</b>, with MAX.' },
        { code: 'nodollar', formula: '=MAX(0,B1-(C5+D5))', title: 'B1 slid down the column', plain: 'Copied down, B1 became B2, B3 and so on. Pin it as $B$1.', reply: 'Only the first invoice has a number. B1 slides when you copy it down. Pin it with <b>$B$1</b>.' }
      ],
      replies: { pass: ['Thank you, the minus is gone. I open this file every morning, before my email.'], frozen: 'I moved B1 to tomorrow and nobody got a day older. Did you type the date? Point at <b>$B$1</b>.', typed: 'Typed days are right until midnight.' },
      note: { fn: 'Days between dates', what: 'Later date − earlier date = days. MAX(0, …) stops negatives.', shape: '=MAX(0,$B$1-(C5+D5))' },
      hints: ['Days late = as-of date − due date, never below 0.', 'The due date is C5+D5. The as-of date is $B$1.', 'It looks like =MAX(0,$B$1-(C5+D5)).']
    }),
    inv({
      id: '4.9', from: 'citra', due: '15:15', title: 'Working days with NETWORKDAYS', ansLabel: 'Working days', top: asOf,
      intro: ['The auditor counts working days. We count calendar days. We have been discussing this since Tuesday.', 'Help me end it. <b>Working days</b>, Monday to Friday, from each invoice date up to the date in <b>B1</b>.', '@file', 'Every row, column F.'],
      ask: 'Working days from the invoice date to <b>B1</b>, every row.',
      lesson: {
        idea: 'NETWORKDAYS counts Monday to Friday between two dates.',
        teach: '<p><code>NETWORKDAYS(start, end)</code> counts working days. The first and the last day count too, if they are working days. A third part can list holidays.</p><p>Plain subtraction counts calendar days, weekends included.</p>',
        ex: [['=NETWORKDAYS(C5,', 'From the invoice date'], ['C5+14)', 'to two weeks later.']],
        exFormula: '=NETWORKDAYS(C5,C5+14)', exLabel: 'working days in two weeks',
        bridge: 'Like counting business days for a payment SLA.'
      },
      starter: '=NETWORKDAYS(', fnKey: 'NETWORKDAYS(', chips: ['C5', ',$B$1)'],
      solution: '=NETWORKDAYS(C5,$B$1)', alts: ['=NETWORKDAYS(C5,B$1)'],
      traps: [{ code: 'calendar', formula: '=$B$1-C5', title: 'Those are calendar days', plain: 'Subtraction counts weekends too. NETWORKDAYS skips them.', reply: '{value} includes the weekends. That is the number we started arguing about. <b>Working</b> days, please.' }],
      replies: { pass: ['He agreed. He also asked who made the sheet. I gave him your name. Sorry.'], frozen: 'B1 moved and your days did not. Point at <b>$B$1</b>.', typed: 'Typed? It has to follow B1.' },
      note: { fn: 'NETWORKDAYS', what: 'Working days between two dates. The first and the last day count too, if they are working days. Add holidays as a third part.', shape: '=NETWORKDAYS(C5,$B$1)' },
      hints: ['Working days, not calendar days.', 'NETWORKDAYS from C5 to $B$1.', 'It looks like =NETWORKDAYS(C5,$B$1).']
    }),
    inv({
      id: '4.10', from: 'lestari', due: '16:00', title: 'Review date with EDATE', ansLabel: 'Review date', ansDate: true,
      intro: ['I prefer to have the difficult conversation before there is a problem. It is much shorter.', 'So every distributor gets a credit review <b>3 months after the invoice date</b>, on the same day of the month.', '@file', 'Column F, every row, please. They all go into my calendar. The paper one.'],
      ask: 'The invoice date plus 3 months, every row.',
      lesson: {
        idea: 'EDATE moves a date by whole months.',
        teach: '<p><code>EDATE(C5, 3)</code> is the same day, 3 months later. Months have different lengths, so adding 90 days can drift.</p><p>Negative months go back in time. If the new month has no such day, like day 31 in November, EDATE gives the last day of that month.</p>',
        ex: [['=EDATE(C5,', 'From the invoice date,'], ['-1)', 'one month earlier.']],
        exFormula: '=EDATE(C5,-1)', exLabel: '', exDate: true,
        bridge: 'Like a quarterly review cycle.'
      },
      starter: '=EDATE(', fnKey: 'EDATE(', chips: ['C5', ',3)'],
      solution: '=EDATE(C5,3)', alts: [],
      traps: [{ code: 'days90', formula: '=C5+90', title: '90 days is not always 3 months', plain: 'Months are 28 to 31 days long. EDATE keeps the same day of the month.', reply: '{value} has drifted off the day. It should be 3 <b>months</b>, not 90 days. I am told EDATE does this.' }],
      replies: { pass: ['All of them are in the calendar. In pencil, in case they pay.'], frozen: 'One date changed and its review date did not.', typed: 'Typed dates do not follow. I would arrive on the wrong day, with questions.' },
      note: { fn: 'EDATE', what: 'EDATE(date, months): the same day of the month, months later.', shape: '=EDATE(C5,3)' },
      hints: ['Move the date by 3 whole months.', 'EDATE from C5, 3 months.', 'It looks like =EDATE(C5,3).']
    })
  );
  LIST.push(Object.assign(inv({
    id: '4.11', from: 'citra', due: '17:00', title: 'Aging in real Excel', ansLabel: 'Days late', top: asOf,
    intro: ['The column I open before my email has become popular. My whole team wants it, and they live in <b>real Excel</b>.', 'Download the register, work out the days past due as of <b>B1</b> in column F, <b>0</b> when it is not due yet, and send it back.', '@file'],
    ask: 'In Excel: days past due as of B1, 0 if not due yet, every row, then upload.',
    lesson: {
      idea: 'Dates in real Excel.',
      teach: '<p>Download, type your formula in F5, copy it down, save, upload.</p><p>If Excel shows a date instead of a number in column F, change the format to Number. The value is still right.</p>',
      bridge: 'The aging you will do every month-end.'
    },
    starter: '=MAX(0,', fnKey: '', chips: [],
    solution: '=MAX(0,$B$1-(C5+D5))', alts: [],
    rowReply: 'Row {row} says {got}, but invoice {key} is {want} days past due as of B1.', keyCol: 'A',
    replies: { pass: ['Received. Every row is right, and that is Chapter 4, text and dates. The file is in our team folder now.', 'I went to open it again. Excel says somebody else is using it.'], wrong: '', typed: 'The days are typed in, not formulas. Tomorrow every one of them will be wrong by exactly one.' },
    after: 'Next is Chapter 5, dynamic arrays: FILTER, SORT, UNIQUE, SEQUENCE and LET.',
    note: { fn: 'Aging in real Excel', what: 'One formula, copied down, as of a date you can change.', shape: '=MAX(0,$B$1-(C5+D5))' }
  }), { kind: 'excel' }));

  /* ---------- Chapter 5: Dynamic arrays ----------
     October's sales again, with room on the right. One formula in G5 spills its answer down and across. */
  const ACOLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
  function arrSheet(top, head, alt) {
    const c = { A4: 'Date', B4: 'Distributor', C4: 'Product', D4: 'Cartons', E4: 'Net (Rp)' };
    (head || []).forEach((h, i) => { c['GHI'[i] + '4'] = h; });
    rows.forEach((r, i) => { const n = FIRST + i; c['A' + n] = D.toSerial(r.date); c['B' + n] = r.distributor; c['C' + n] = r.product; c['D' + n] = r.cartons; c['E' + n] = r.net; });
    if (alt) { c['B' + (FIRST + 1)] = 'UD Seriti Jaya'; c['E' + (FIRST + 2)] += 2500000; c['D' + (FIRST + 3)] += 15; c['C' + (FIRST + 6)] = 'Mi Lekas Goreng'; }
    return Object.assign(c, top);
  }
  function arr(o) {
    const top = typeof o.top === 'function' ? o.top : () => (o.top || {});
    const spill = o.spillSize ? { anchor: 'G' + FIRST, cols: o.spillSize[0], rows: o.spillSize[1] } : null;
    const base = arrSheet(top('base'), o.heads, false), alt = arrSheet(top('alt'), o.heads, true);
    return formula(Object.assign({
      chapter: 5, file: 'penjualan_oktober_v2.xlsx', cols: ACOLS, num: ['D', 'E'], dateCols: ['A'],
      first: FIRST, last: LAST, spill, answerCell: spill ? 'G' + FIRST : 'B2',
      colRange: Object.fromEntries(ACOLS.map((c) => [c, R(c)])),
      variantCells: { base, alt }, cells: base
    }, o, { top: undefined }));
  }
  const pick = (v) => ({ A1: 'Distributor', B1: v === 'alt' ? other : target });

  LIST.push(
    arr({
      id: '5.1', from: 'dimas', due: '09:00', title: 'Every distributor once, with UNIQUE', heads: ['Distributor'], spillSize: [1, 20],
      intro: ['silly question. how many distributors do we have in October? I heard three different answers in one meeting', 'from two people', '@file', 'give me every name <b>once</b>, from one formula in <b>G5</b>. let it spill down by itself'],
      ask: 'Each distributor once, from one formula in <b>G5</b>.',
      lesson: {
        idea: 'Some formulas return many values, and they spill into the cells below.',
        teach: '<p><code>UNIQUE(B5:B24)</code> returns each name once. Type it in one cell and the list spills down by itself.</p><p>If something blocks the cells it needs, Excel shows <code>#SPILL!</code>. Clear the way and it comes back.</p><p>UNIQUE is in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=UNIQUE(', 'Each value once'], [R('C') + ')', 'from the Product column.']],
        exFormula: '=ROWS(UNIQUE(' + R('C') + '))', exLabel: 'different products',
        bridge: 'Like the list of accounts in a trial balance: each one once.'
      },
      starter: '=UNIQUE(', fnKey: 'UNIQUE(', chips: [R('B'), ')'],
      solution: '=UNIQUE(' + R('B') + ')', alts: ['=UNIQUE($B$5:$B$24)'],
      traps: [{ code: 'dupes', formula: '=' + R('B'), title: 'Every row, duplicates and all', plain: 'That copies the whole column. UNIQUE keeps each name once.', reply: 'some of them are here three or four times. each name <b>once</b> please, this is how we got three different answers' }],
      requires: [{ re: /UNIQUE\s*\(/i, title: 'Use UNIQUE', plain: 'This request practices UNIQUE.', reply: 'the list is right. UNIQUE does it in one word though, Mbak Sari would like you two to meet' }],
      replies: { pass: ['one formula. ONE. I used to do this with Remove Duplicates and a prayer', 'taking it to the meeting', { sys: '1 hour later' }, 'I said five', 'both of them said "yes, that\'s what I meant"'], frozen: 'a distributor changed this morning and your list didn\'t', typed: 'typed names won\'t follow the sales' },
      note: { fn: 'UNIQUE, spilling', what: 'UNIQUE(range) returns each value once. One formula spills into the cells below.', shape: '=UNIQUE(B5:B24)' },
      hints: ['One function returns each value once.', 'UNIQUE on the Distributor column, B5:B24.', 'It looks like =UNIQUE(B5:B24).']
    }),
    arr({
      id: '5.2', from: 'anton', due: '09:45', title: 'Sorted with SORT', heads: ['Distributor'], spillSize: [1, 20],
      intro: ['Somebody sent me a list of distributors... in no order at all. I looked for Murai for five minutes in a parking lot...', '@file', '<b>A to Z</b> please, each name once... one formula, in <b>G5</b>. Thx, Anton'],
      ask: 'Each distributor once, A to Z, from one formula in <b>G5</b>.',
      lesson: {
        idea: 'SORT puts a list in order. Formulas can go inside each other.',
        teach: '<p><code>SORT(list)</code> sorts A to Z, or smallest first. <code>SORT(list, 1, -1)</code> sorts the other way.</p><p><code>SORT(UNIQUE(B5:B24))</code> first removes duplicates, then sorts. SORT is in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=SORT(', 'Sort'], [R('D') + ',1,-1)', 'the cartons, biggest first.']],
        exFormula: '=INDEX(SORT(' + R('D') + ',1,-1),1)', exLabel: 'is the biggest order, the top of that sorted list',
        bridge: 'Like sorting a ledger by account name.'
      },
      starter: '=SORT(', fnKey: 'SORT(', chips: ['UNIQUE(', R('B'), '))'],
      solution: '=SORT(UNIQUE(' + R('B') + '))', alts: ['=UNIQUE(SORT(' + R('B') + '))', '=SORT(UNIQUE(' + R('B') + '),1,1)'],
      traps: [{ code: 'unsorted', formula: '=UNIQUE(' + R('B') + ')', title: 'Not sorted yet', plain: 'Wrap UNIQUE in SORT.', reply: 'The names are right... but not A to Z. Put <b>SORT</b> around it.' }],
      requires: [{ re: /SORT\s*\(/i, title: 'Use SORT', plain: 'This request practices SORT.', reply: 'The order is right... Sari says SORT is the one to use. So, SORT.' }],
      replies: { pass: ['A to Z... I found everybody before the satay arrived.'], frozen: 'The sales changed... the list did not.', typed: 'Typed... then next month I am back in the parking lot.' },
      note: { fn: 'SORT', what: 'SORT(list, column, 1 or -1). Nest it: SORT(UNIQUE(…)).', shape: '=SORT(UNIQUE(B5:B24))' },
      hints: ['Remove duplicates, then sort.', 'SORT around UNIQUE(B5:B24).', 'It looks like =SORT(UNIQUE(B5:B24)).']
    }),
    arr({
      id: '5.3', from: 'reza', due: '10:30', title: 'One distributor\'s rows with FILTER', heads: ['Product', 'Cartons', 'Net (Rp)'], spillSize: [3, 20], top: pick,
      intro: ['kak {name}, client meeting in 20 minutes. it\'s the one who remembers EVERYTHING', 'his name is in <b>B1</b>. I need every sale we made to him: <b>product, cartons and net</b>. before he tells me', '@file', 'one formula in <b>G5</b>. there\'s another client after this so I\'ll change B1 in the elevator'],
      ask: 'Product, cartons and net for the distributor in <b>B1</b>, from one formula in <b>G5</b>.',
      lesson: {
        idea: 'FILTER keeps only the rows that pass a test.',
        teach: '<p><code>FILTER(C5:E24, B5:B24=B1)</code> returns columns C to E, only for rows where the distributor is B1.</p><p>It is like an AutoFilter that lives in a formula and updates by itself. FILTER is in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=FILTER(' + R('C') + ',', 'The products'], [R('D') + '>30)', 'of orders over 30 cartons.']],
        exFormula: '=ROWS(FILTER(' + R('C') + ',' + R('D') + '>30))', exLabel: 'orders over 30 cartons',
        bridge: 'Like filtering a ledger to one account, but the filter is a formula.'
      },
      starter: '=FILTER(', fnKey: 'FILTER(', chips: ['C5:E24', ',B5:B24=B1', ')'],
      solution: '=FILTER(C5:E24,B5:B24=B1)', alts: ['=FILTER($C$5:$E$24,$B$5:$B$24=$B$1)'],
      frozenTry: '=FILTER(C5:E24,B5:B24="' + target + '")',
      traps: [{ code: 'wide', formula: '=FILTER(A5:E24,B5:B24=B1)', title: 'Too many columns', plain: 'Start from column C: product, cartons and net.', reply: 'it starts with the date and his own name. he knows his own name. only <b>product, cartons and net</b>, columns C to E' }],
      replies: { pass: ['he started listing his orders and I finished the list for him', 'his FACE kak'], frozen: 'I changed B1 to {other} and it still shows the first guy. did you type his name? use <b>B5:B24=B1</b>', typed: 'typed rows won\'t follow B1 kak, and the next client is already in the lobby' },
      note: { fn: 'FILTER', what: 'FILTER(what to return, test). Returns only the rows that pass.', shape: '=FILTER(C5:E24,B5:B24=B1)' },
      hints: ['Return columns C to E, only where the distributor is B1.', 'The test is B5:B24=B1.', 'It looks like =FILTER(C5:E24,B5:B24=B1).']
    }),
    arr({
      id: '5.4', from: 'dimas', due: '11:15', title: 'Two conditions, and None', heads: ['Product'], spillSize: [1, 20],
      top: (v) => ({ A1: 'Distributor', B1: target, A2: 'Min cartons', B2: v === 'alt' ? 60 : 20 }),
      intro: ['testing a theory: small orders are noise, big ones tell you who\'s serious', 'so, the products sold to the distributor in <b>B1</b>, but only orders of <b>at least B2 cartons</b>', '@file', 'one formula in <b>G5</b>. if nothing matches, say <b>None</b>. an error on top of an empty list is how rumours start'],
      ask: 'Products for B1 with cartons ≥ B2, or <b>None</b>, from G5.',
      lesson: {
        idea: 'Multiply tests to mean AND. A third part shows when nothing matches.',
        teach: '<p><code>(B5:B24=B1)*(D5:D24&gt;=B2)</code> is 1 only where both are true. That is AND inside FILTER.</p><p><code>FILTER(…, …, "None")</code> shows None instead of <code>#CALC!</code> when no row passes.</p>',
        ex: [['=FILTER(' + R('C') + ',', 'Products where'], ['(' + R('D') + '>30)*(' + R('E') + '>5000000),', 'both tests pass,'], ['"None")', 'or say None.']],
        exFormula: '=INDEX(FILTER(' + R('C') + ',(' + R('D') + '>30)*(' + R('E') + '>5000000),"None"),1)', exLabel: 'is the first of them',
        bridge: 'Like a two-field filter on an exceptions report.'
      },
      starter: '=FILTER(', fnKey: 'FILTER(', chips: ['C5:C24', ',(B5:B24=B1)*(D5:D24>=B2)', ',"None")'],
      solution: '=FILTER(C5:C24,(B5:B24=B1)*(D5:D24>=B2),"None")', alts: ['=FILTER(C5:C24,(D5:D24>=B2)*(B5:B24=B1),"None")'],
      traps: [{ code: 'onecond', formula: '=FILTER(C5:C24,B5:B24=B1,"None")', title: 'Only one condition', plain: 'Add the cartons test with *.', reply: 'that\'s everything they bought, small orders too. only orders of <b>at least B2</b> cartons' }],
      replies: { pass: ['and when I push B2 too high it says None, very politely', 'theory is holding up so far'], frozen: 'I set B2 to 60, nothing matched, and it broke. add <b>"None"</b> as the third part, and point at B1 and B2', typed: 'typed? it has to follow B1 and B2' },
      note: { fn: 'FILTER with AND, if_empty', what: 'Multiply tests for AND. The third part shows when nothing matches.', shape: '=FILTER(C5:C24,(B5:B24=B1)*(D5:D24>=B2),"None")' },
      hints: ['Two tests together, and something to show when empty.', 'Multiply (B5:B24=B1)*(D5:D24>=B2). Third part "None".', 'It looks like =FILTER(C5:C24,(B5:B24=B1)*(D5:D24>=B2),"None").']
    }),
    arr({
      id: '5.5', from: 'yoga', due: '13:00', title: 'Biggest sales first with SORTBY', heads: ['Product'], spillSize: [1, 20],
      intro: ['Need a ranking for the all-hands. People love a ranking, especially whoever wins', 'The <b>products</b> of every sale, sorted by <b>net</b>, biggest first', '@file', 'Only the names, one formula in <b>G5</b>. Numbers would distract from the narrative'],
      ask: 'Products, sorted by net, biggest first, from G5.',
      lesson: {
        idea: 'SORTBY sorts one list by another column.',
        teach: '<p><code>SORTBY(C5:C24, E5:E24, -1)</code> returns the products in order of their net, biggest first. The column you sort by does not have to be shown.</p><p>1 is smallest first, -1 biggest first. SORTBY is in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=SORTBY(' + R('B') + ',', 'The distributors,'], [R('D') + ',1)', 'by cartons, smallest first.']],
        exFormula: '=INDEX(SORTBY(' + R('B') + ',' + R('D') + ',1),1)', exLabel: 'placed the smallest order',
        bridge: 'Like ranking invoices by amount.'
      },
      starter: '=SORTBY(', fnKey: 'SORTBY(', chips: [R('C'), ',' + R('E'), ',-1)'],
      solution: '=SORTBY(' + R('C') + ',' + R('E') + ',-1)', alts: ['=SORTBY($C$5:$C$24,$E$5:$E$24,-1)'],
      traps: [{ code: 'asc', formula: '=SORTBY(' + R('C') + ',' + R('E') + ',1)', title: 'Smallest first', plain: '1 sorts smallest first. Biggest first is -1.', reply: 'That\'s the smallest sale on top. Not the story I want to tell. <b>Biggest first</b>, so -1' }],
      requires: [{ re: /SORT(BY)?\s*\(/i, title: 'Use SORTBY', plain: 'This request practices SORTBY.', reply: 'The order is right. Could we do it with SORTBY, Sari is watching this one' }],
      replies: { pass: ['Number one gets a slide by itself. Full bleed', 'Number one is sambal', 'Coffee is number 5', 'OK the slide is called Top 5'], frozen: 'A sale was corrected and the ranking didn\'t react', typed: 'Hardcoded? A ranking has to be alive' },
      note: { fn: 'SORTBY', what: 'SORTBY(list, sort by, 1 or -1). Sort by a column you do not show.', shape: '=SORTBY(C5:C24,E5:E24,-1)' },
      hints: ['Sort the products by another column.', 'SORTBY(C5:C24, by E5:E24, biggest first is -1).', 'It looks like =SORTBY(C5:C24,E5:E24,-1).']
    }),
    arr({
      id: '5.6', from: 'hendra', due: '13:45', title: 'Line numbers with SEQUENCE', heads: ['No.'], spillSize: [1, 20],
      intro: ['GOOD AFTERNOON {name}. THIS IS HENDRA FROM GENERAL AFFAIRS', 'TIKA ASKED ME TO PRINT THE SALES LINES FOR THE ARCHIVE. LAST TIME THE PAGES FELL ON THE FLOOR AND NOBODY KNEW THE ORDER', '@file', 'PLEASE NUMBER THE LINES <b>1, 2, 3</b> DOWN TO THE LAST ONE. ONE FORMULA IN <b>G5</b>. THANK YOU. ALSO YOUR PARKING CARD IS READY'],
      ask: 'Numbers 1 to the last line, from one formula in G5.',
      lesson: {
        idea: 'SEQUENCE makes a list of numbers.',
        teach: '<p><code>SEQUENCE(20)</code> spills 1 to 20 down. <code>SEQUENCE(ROWS(A5:A24))</code> counts the rows for you, so it follows when a row is inserted inside the table.</p><p>SEQUENCE(rows, columns, start, step) can also go across or count by 5. It is in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=SEQUENCE(3,1,', 'Three numbers,'], ['10,5)', 'from 10, counting by 5.']],
        exFormula: '=SUM(SEQUENCE(3,1,10,5))', exLabel: 'when you add them up: 10 + 15 + 20',
        bridge: 'Like voucher numbers on a batch.'
      },
      starter: '=SEQUENCE(', fnKey: 'SEQUENCE(', chips: ['ROWS(' + R('A') + ')', '20', ')'],
      solution: '=SEQUENCE(ROWS(' + R('A') + '))', alts: ['=SEQUENCE(20)', '=SEQUENCE(COUNTA(' + R('B') + '))'],
      traps: [{ code: 'row', formula: '=ROW(' + R('A') + ')', title: 'Those are row numbers', plain: 'ROW gives the sheet\'s row numbers, 5 to 24. SEQUENCE starts at 1.', reply: 'IT STARTS AT {value}, NOT 1. I THINK THOSE ARE THE <b>SHEET\'S</b> ROW NUMBERS' }],
      requires: [{ re: /SEQUENCE\s*\(/i, title: 'Use SEQUENCE', plain: 'This request practices SEQUENCE.', reply: 'NUMBERS ARE CORRECT. MBAK SARI SAYS PLEASE USE SEQUENCE. I DO NOT KNOW WHAT THAT IS BUT IT SOUNDS ORGANISED' }],
      replies: { pass: ['ALL NUMBERED', 'IF THEY FALL AGAIN I AM NOT AFRAID', { st: 'makasih' }], frozen: 'THE SHEET CHANGED AND THE NUMBERS DID NOT FOLLOW', typed: 'IF THEY ARE TYPED THEY WILL BE WRONG WHEN SOMEBODY ADDS A LINE. SOMEBODY ALWAYS ADDS A LINE' },
      note: { fn: 'SEQUENCE', what: 'SEQUENCE(rows, columns, start, step) spills a list of numbers.', shape: '=SEQUENCE(ROWS(A5:A24))' },
      hints: ['One function makes 1, 2, 3…', 'SEQUENCE with the number of rows, ROWS(A5:A24).', 'It looks like =SEQUENCE(ROWS(A5:A24)).']
    }),
    arr({
      id: '5.7', from: 'citra', due: '14:30', title: 'Name the parts with LET', top: (v) => ({ ...pick(v), A2: 'Average sale (Rp)' }),
      intro: ['I opened someone\'s formula yesterday. It was four lines long and nothing in it had a name. I closed it again.', 'For the distributor in <b>B1</b>: <b>total net divided by the number of sales</b>, in <b>B2</b>. Written with <b>LET</b>, so the parts have names and I can read it.', '@file', 'Name the total and the count. Call them whatever you like, within reason.'],
      ask: 'Average sale for the distributor in <b>B1</b>, written with LET, in <b>B2</b>.',
      lesson: {
        idea: 'LET gives names to parts of a formula.',
        teach: '<p><code>LET(total, SUMIFS(…), count, COUNTIFS(…), total/count)</code>: name a value, use the name later. The last part is the answer.</p><p>Long formulas become readable, and each part is worked out once. LET is in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=LET(x,', 'Call it x:'], ['SUM(' + R('D') + '),', 'the total cartons,'], ['x/1000)', 'then use x.']],
        exFormula: '=LET(x,SUM(' + R('D') + '),x/1000)', exLabel: 'thousand cartons',
        bridge: 'Like labelling the subtotals on a working paper before the final line.'
      },
      starter: '=LET(', fnKey: 'LET(', chips: ['total,', 'SUMIFS(E5:E24,B5:B24,B1),', 'count,', 'COUNTIFS(B5:B24,B1),', 'total/count)'],
      solution: '=LET(total,SUMIFS(E5:E24,B5:B24,B1),count,COUNTIFS(B5:B24,B1),total/count)',
      alts: ['=LET(n,COUNTIFS(B5:B24,B1),t,SUMIFS(E5:E24,B5:B24,B1),t/n)'],
      traps: [{ code: 'total', formula: '=LET(total,SUMIFS(E5:E24,B5:B24,B1),total)', title: 'That is the total', plain: 'Divide the total by the count.', reply: 'Rp {value} is their total. The <b>average</b>, please: divided by the number of sales.' }],
      requires: [{ re: /LET\s*\(/i, title: 'Use LET', plain: 'This request practices LET.', reply: 'The number is right. Reading it was the point, though. With LET, please.' }],
      replies: { pass: ['Rp {value}. And I understood the formula without asking anyone.', 'Dimas added a chart to his report, "as directed by Bu Citra". That was in the lift, he says.', 'In the lift I was on the phone.'], frozen: 'I changed B1 and the average stayed. Point at <b>B1</b>.', typed: 'Typed? Then there is nothing for me to read.' },
      note: { fn: 'LET', what: 'LET(name, value, …, result) names parts of a formula.', shape: '=LET(total,SUMIFS(…),count,COUNTIFS(…),total/count)' },
      hints: ['Name the total, name the count, then divide.', 'total is SUMIFS(E5:E24,B5:B24,B1). count is COUNTIFS(B5:B24,B1).', 'It looks like =LET(total,SUMIFS(E5:E24,B5:B24,B1),count,COUNTIFS(B5:B24,B1),total/count).']
    })
  );
  LIST.push(Object.assign(arr({
    id: '5.8', from: 'tika', due: '16:00', title: 'FILTER in real Excel', heads: ['Product', 'Cartons', 'Net (Rp)'], spillSize: [3, 20], top: pick,
    intro: ['so I showed the FILTER thing to my team and now they ALL want it. in <b>real Excel</b>. by 4', 'download, put a FILTER in <b>G5</b> for the distributor in <b>B1</b> (product, cartons, net), save, send it back', '@file'],
    ask: 'In Excel: FILTER in G5 for the distributor in B1, then upload.',
    lesson: { idea: 'Spilling, in real Excel.', teach: '<p>Type the FILTER in G5 only. Excel fills the rest. Save and upload.</p><p>Excel 2019 and older do not spill. You need Excel 365, or Excel 2021 and later.</p>', bridge: 'A live report in one cell.' },
    starter: '=FILTER(', fnKey: '', chips: [],
    solution: '=FILTER(C5:E24,B5:B24=B1)', alts: [],
    rowReply: 'Row {row} of your FILTER shows {got}, but it should be {want}.',
    replies: { pass: ['it spills!! sent it to everyone', 'That\'s Chapter 5. one formula, whole lists', { sys: '2 hours later' }, 'so far I\'m the only one who opened it'], wrong: '', typed: 'G5 has no formula, the rows are typed in. put the FILTER in G5 and let it do the work' },
    after: 'Next is Chapter 6, reporting: PivotTables, charts, conditional formatting and data validation.',
    note: { fn: 'Spilling in real Excel', what: 'One formula in one cell, and Excel fills the rest.', shape: '=FILTER(C5:E24,B5:B24=B1)' }
  }), { kind: 'excel' }));

  /* ---------- Chapter 6: Reporting ----------
     PivotTables, charts, conditional formatting and data validation, built in Kicau's report builders and
     checked setting by setting. The chapter ends with a real PivotTable made in Excel. */
  const MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DATA = rows.map((r) => ({ Date: r.date.slice(8) + ' ' + MONS[+r.date.slice(5, 7) - 1], Distributor: r.distributor, Product: r.product, Category: r.category, Cartons: r.cartons, Net: r.net }));
  function repSheet() {
    const c = { A4: 'Date', B4: 'Distributor', C4: 'Product', D4: 'Category', E4: 'Cartons', F4: 'Net (Rp)' };
    rows.forEach((r, i) => { const n = FIRST + i; c['A' + n] = D.toSerial(r.date); c['B' + n] = r.distributor; c['C' + n] = r.product; c['D' + n] = r.category; c['E' + n] = r.cartons; c['F' + n] = r.net; });
    return c;
  }
  const PIVOT_NUDGE = {
    rows: 'Look at what goes down the side. That field belongs in <b>Rows</b>.',
    cols: 'Check the <b>Columns</b> box. Remove what should not be there, or add what should.',
    val: 'The numbers come from <b>Values</b>. Check which column is in there.',
    agg: 'Check <b>Sum, Count or Average</b> under the boxes.',
    pct: 'Tap <b>% of grand total</b> under the boxes.',
    other: 'Compare your PivotTable with what was asked, box by box.'
  };
  function report(o) {
    const cells = repSheet();
    return Object.assign({
      chapter: 6, file: 'laporan_oktober.xlsx', data: DATA, cells, cols: ['A', 'B', 'C', 'D', 'E', 'F'], num: ['E', 'F'], dateCols: ['A'],
      first: FIRST, last: LAST, answerCell: 'H5', nudges: PIVOT_NUDGE, startCfg: {}
    }, o);
  }
  LIST.push(
    report({
      id: '6.1', kind: 'pivot', from: 'tika', due: '09:00', title: 'First PivotTable', noCols: false,
      intro: ['pagi {name}, deep breath, it\'s reporting week', 'everyone will ask for October. it\'s one file, and they all want something different from it', 'I need total <b>net per distributor</b> for October. no formulas this time, do it with a <b>PivotTable</b>. you drag things and it adds them up, I promise it\'s not a trick', '@file', 'distributors down the side, sum of Net next to them'],
      ask: 'PivotTable: Distributor in Rows, Sum of Net in Values.',
      lesson: { idea: 'A PivotTable groups rows and adds them up, without a single formula.', teach: '<p>Drag a field into <b>Rows</b> to list each value once, and a number field into <b>Values</b> to add it up. Excel does the SUMIFS for you.</p><p>Here: tap a field, then tap where it goes.</p>', bridge: 'Like a trial balance from the general ledger: one line per account, with the total.' },
      want: { rows: 'Distributor', cols: null, val: 'Net', agg: 'Sum' },
      replies: { pass: ['October, done, in ten seconds', 'I make this by hand every month, from after lunch until it gets dark', 'on a Sunday'], rows: 'I need the <b>distributors</b> down the side', cols: 'nothing across the top yet please, it\'s Monday', val: 'those numbers are not rupiah. I need <b>Net</b>', agg: 'I need the <b>total</b>, so Sum', other: 'not quite what I had in my head. distributors down the side, sum of Net' },
      hints: ['Distributor goes in Rows, Net in Values.', 'Tap Distributor, then Rows. Tap Net, then Values.', 'Values should say Sum of Net.'],
      note: { fn: 'PivotTable', what: 'Rows list each value once, Values add up a number field. No formulas needed.', shape: 'Rows: Distributor · Values: Sum of Net' }
    }),
    report({
      id: '6.2', kind: 'pivot', from: 'bayu', due: '09:45', title: 'Cartons by category',
      intro: ['we\'re moving the racks on saturday. the whole gudang. send help', 'how many <b>cartons</b> per <b>category</b>? noodles coffee sambal soap. the biggest one goes near the door', '@file'],
      ask: 'PivotTable: Category in Rows, Sum of Cartons.',
      lesson: { idea: 'Change one field and the same PivotTable answers a new question.', teach: '<p>This time Category goes in Rows, not Distributor, and Cartons in Values, not Net.</p><p>A PivotTable never changes the data. It only changes the view.</p>', bridge: 'Like the same ledger summarised by department instead of by account.' },
      want: { rows: 'Category', cols: null, val: 'Cartons', agg: 'Sum' },
      replies: { pass: ['ok so it\'s sambal. sambal goes near the door, coffee gets rack 4', 'if you\'re free saturday there\'s nasi box'], rows: 'by <b>category</b> pls', cols: 'nothing across the top', val: '<b>cartons</b> bos, i don\'t lift rupiah', agg: 'total cartons, so Sum', other: 'not that one. category down the side, sum of cartons' },
      hints: ['Category in Rows, Cartons in Values.', 'Values should be Sum of Cartons.', 'Remove anything in Columns.'],
      note: { fn: 'PivotTable rows', what: 'Any field can go in Rows. Change it to answer a new question.', shape: 'Rows: Category · Values: Sum of Cartons' }
    }),
    report({
      id: '6.3', kind: 'pivot', from: 'anton', due: '10:30', title: 'A cross-tab with Columns',
      intro: ['Thursday meeting... everyone asks about their own product, all at the same time...', 'Distributors <b>down the side</b>, categories <b>across the top</b>, net in the middle... then I only have to point. Thx, Anton', '@file'],
      ask: 'Rows: Distributor, Columns: Category, Values: Sum of Net.',
      lesson: { idea: 'Columns split the numbers across the top.', teach: '<p>A field in <b>Columns</b> makes one column per value, with grand totals on both sides.</p><p>This is a cross-tab: two ways of grouping at once.</p>', bridge: 'Like a matrix of cost centre by expense type.' },
      want: { rows: 'Distributor', cols: 'Category', val: 'Net', agg: 'Sum' },
      replies: { pass: ['Good... whoever asks, I point.'], rows: 'Distributors <b>down the side</b> please...', cols: 'I need the <b>categories across the top</b>...', val: 'In rupiah... Net.', agg: 'Totals... so Sum.', other: 'Not quite... distributors down, categories across, net in the middle.' },
      hints: ['Three boxes: Rows, Columns, Values.', 'Distributor in Rows, Category in Columns.', 'Net in Values as Sum.'],
      note: { fn: 'PivotTable columns', what: 'A field in Columns splits the values across the top. Two groupings at once.', shape: 'Rows: Distributor · Columns: Category · Values: Sum of Net' }
    }),
    report({
      id: '6.4', kind: 'pivot', from: 'joko', due: '11:15', title: 'Count of deliveries',
      intro: [{ vn: '0:14', t: 'Siang {name}, this is Joko, I look after the drivers. I\'m parked, don\'t worry. My daughter says my typing is dangerous, so I talk.' }, { vn: '0:16', t: 'I want to know where we go the most. Not the money. Not the cartons. How many <b>deliveries</b> each distributor got. Every line in the list is one delivery.' }, '@file', { vn: '0:06', t: 'So per distributor, <b>count the rows</b>. That\'s all. Thank you ya.' }],
      ask: 'Rows: Distributor, Values: Count.',
      lesson: { idea: 'Values can count instead of add.', teach: '<p>Switch Values from <b>Sum</b> to <b>Count</b> and the PivotTable counts the filled cells of that field, here one per row, like COUNTIF for every distributor at once.</p><p>Average works the same way.</p>', bridge: 'Like counting vouchers per account.' },
      want: { rows: 'Distributor', cols: null, agg: 'Count' },
      replies: { pass: [{ vn: '0:10', t: 'Ah, I knew it. I told them we go there too often. The truck knows the way by itself now.' }], rows: { vn: '0:03', t: 'Per <b>distributor</b>, please.' }, cols: { vn: '0:04', t: 'Nothing across the top. It doesn\'t fit on my phone.' }, agg: { vn: '0:06', t: 'Those are totals. I asked how <b>many</b> times. Switch it to Count.' }, other: { vn: '0:05', t: 'No, no. Distributors down the side, and count the rows.' } },
      hints: ['You want how many, not how much.', 'Put Distributor in Rows and anything in Values, then pick Count.', 'Values should say Count.'],
      note: { fn: 'Count in a PivotTable', what: 'Switch Values to Count to count rows per group.', shape: 'Rows: Distributor · Values: Count' }
    }),
    report({
      id: '6.5', kind: 'pivot', from: 'g_closing', due: '13:00', title: 'Share of total', showPct: true,
      intro: [{ who: 'ratna', t: 'Rupiah means nothing without context. What share is each distributor.' }, { who: 'maria', t: 'She means percent.' }, 'I know she means percent', '<b>@{name}</b> same PivotTable, each distributor\'s net, but as a <b>% of the grand total</b>', '@file', { who: 'maria', t: 'It should add up to 100. I will check.' }],
      ask: 'Rows: Distributor, Sum of Net, shown as % of grand total.',
      lesson: { idea: 'Show Values As changes how a number is shown.', teach: '<p>In Excel, right-click a value, <b>Show Values As</b>, <b>% of Grand Total</b>. The totals become shares that add up to 100%.</p><p>Here: tap <b>% of grand total</b>.</p>', bridge: 'Like a common-size income statement: every line as a % of revenue.' },
      want: { rows: 'Distributor', cols: null, val: 'Net', agg: 'Sum', pct: true },
      replies: { pass: [{ who: 'maria', t: '100.0%. I checked.' }, { who: 'ratna', t: 'Good.' }, { sys: '10 minutes later' }, 'ma can you take the laundry in, it looks like rain', { who: 'maria', st: 'tika' }, 'sorry Bu, wrong chat', { who: 'ratna', t: 'Is it in.' }], rows: 'per distributor please', cols: 'nothing across the top', val: 'shares of <b>net</b> please', agg: 'shares of the total, so Sum', pct: 'those are rupiah, she\'ll send it straight back. <b>% of the grand total</b>', other: 'not quite. distributors, with their % of total net' },
      hints: ['Same as the first PivotTable, shown as percentages.', 'Distributor in Rows, Sum of Net in Values.', 'Tap % of grand total.'],
      note: { fn: 'Show Values As', what: '% of grand total turns totals into shares.', shape: 'Sum of Net · % of grand total' }
    }),
    report({
      id: '6.6', kind: 'pivot', from: 'yoga', due: '13:45', title: 'Average order by product',
      intro: ['Heard that coffee gets rack 4. The spot near the door went to sambal', 'Hypothesis: people who buy sambal go big or go home', 'Can we look at the <b>average net per sale, by product</b>? Not the total. The total only tells you who\'s loud', '@file'],
      ask: 'Rows: Product, Values: Average of Net.',
      lesson: { idea: 'Average in a PivotTable gives the mean per group.', teach: '<p>Switch Values to <b>Average</b>: each product shows its average net per sale.</p>', bridge: 'Like average ticket size by product line.' },
      want: { rows: 'Product', cols: null, val: 'Net', agg: 'Average' },
      replies: { pass: ['Called it. Sambal orders are big', 'Putting "called it" in the speaker notes', 'Soap is even bigger. That part I\'m not writing down'], rows: 'By <b>product</b> please', cols: 'Nothing across the top, let it breathe', val: 'Average of <b>net</b>', agg: 'That\'s not the average. I need the <b>average</b> per sale', other: 'Not landing yet. Product down the side, average of Net' },
      hints: ['By product, an average.', 'Product in Rows, Net in Values.', 'Switch Sum to Average.'],
      note: { fn: 'Average in a PivotTable', what: 'Average shows the mean per group.', shape: 'Rows: Product · Values: Average of Net' }
    }),
    report({
      id: '6.7', kind: 'chart', from: 'anton', due: '14:30', title: 'A column chart',
      intro: ['My slides have too many numbers... last time somebody fell asleep. It was me...', 'One chart please, <b>net by distributor</b>... a <b>column</b> chart, so people can compare without reading. Thx, Anton', '@file'],
      ask: 'A column chart of Net by Distributor.',
      lesson: { idea: 'Pick the chart that fits the question.', teach: '<p><b>Column or bar</b>: compare amounts between groups. <b>Line</b>: change over time. <b>Pie</b>: parts of one whole, only with a few slices.</p><p>In Excel: select the data or a PivotTable, Insert, then the chart. Excel draws exactly what you select, so if the data has no total per group yet, build the PivotTable first.</p>', bridge: 'Like choosing the right exhibit for an audit report.' },
      want: { type: 'Column', cat: 'Distributor', val: 'Net' },
      nudges: { type: 'Column and Bar both compare groups. This request asks for <b>Column</b>, with the bars standing up.', cat: 'The groups along the bottom are the <b>distributors</b>.', val: 'The heights should be <b>Net</b>.', other: 'Check the type, the categories and the values.' },
      replies: { pass: ['I can read it from the back of the room... that is the test.'], type: 'Hard to compare like this... a <b>column</b> chart please.', cat: 'I need the <b>distributors</b> along the bottom...', val: 'In rupiah... <b>Net</b>.', other: 'Not quite... columns, one per distributor, net.' },
      hints: ['Comparing groups: column chart.', 'Categories: Distributor. Values: Net.', 'Column, Distributor, Net.'],
      note: { fn: 'Column charts', what: 'Column or bar to compare groups, line for time, pie for a few parts of a whole.', shape: 'Column · Net by Distributor' }
    }),
    report({
      id: '6.8', kind: 'chart', from: 'yoga', due: '15:15', title: 'A pie for shares',
      intro: ['The deck needs one chart where everything is ONE thing. Does that make sense', 'How October\'s <b>net splits between the four categories</b>. A <b>pie</b>. I know people have opinions about pies. Four slices is allowed', '@file'],
      ask: 'A pie chart of Net by Category.',
      lesson: { idea: 'A pie shows parts of one whole.', teach: '<p>Use a pie only for a few parts that add up to 100%. Four categories is fine. Twenty products is not.</p>', bridge: 'Like a revenue mix chart in an annual report.' },
      want: { type: 'Pie', cat: 'Category', val: 'Net' },
      nudges: { type: 'Parts of one whole, with only four parts, is a <b>Pie</b>.', cat: 'The slices are the <b>categories</b>.', val: 'The slices should be sized by <b>Net</b>.', other: 'Check the type, the categories and the values.' },
      replies: { pass: ['Four slices, one story. Locking the deck', { st: 'final' }, { sys: '3 minutes later' }, 'Unlocking it for a second. Coffee is 22%. Rounded up a bit that\'s 25, right', 'Typed 25 on the label. The slice didn\'t get any bigger', 'Put it back. I only changed the title, "Coffee, one of four"'], type: 'It has to feel like one whole. A <b>pie</b> please', cat: 'Split by <b>category</b> please', val: 'Sized by rupiah, so <b>Net</b>', other: 'Close, but not the story. Pie, category, net' },
      hints: ['Parts of a whole: pie.', 'Categories: Category. Values: Net.', 'Pie, Category, Net.'],
      note: { fn: 'Pie charts', what: 'Parts of one whole, only for a few slices.', shape: 'Pie · Net by Category' }
    }),
    report({
      id: '6.9', kind: 'rule', rule: 'cf', from: 'lestari', due: '16:00', title: 'Highlight big sales', startCfg: { style: 'green' },
      intro: ['My eyes are not what they were, and this list is long.', 'Would you make every <b>Net above 5,000,000</b> stand out in <b>green</b>? I would like to see the big ones without looking for them.', '@file'],
      ask: 'Conditional formatting: Net greater than 5,000,000, green fill.',
      lesson: { idea: 'Conditional formatting colors cells by their value.', teach: '<p>In Excel: select the numbers, not the header. To Excel any text is greater than any number, so the header would be colored too. Then Home, <b>Conditional Formatting</b>, Highlight Cells Rules, Greater Than. The color follows the numbers when they change.</p>', bridge: 'Like ticking the big items on a listing for review.' },
      want: { col: 'Net', op: '>', a: 5000000, style: 'green' },
      nudges: { col: 'The rule goes on the <b>Net</b> column.', op: 'Above means <b>greater than</b>.', a: 'The threshold is <b>5000000</b>.', style: 'Pick <b>Green fill</b>.', other: 'Check the column, the condition, the number and the color.' },
      replies: { pass: ['There they are. Thank you, that is very restful.'], col: 'The rule should look at <b>Net</b>, not at cartons.', op: 'Above 5 million, so <b>greater than</b>, please.', a: 'The line is <b>5,000,000</b>.', style: 'Green, please. Red makes me think something has happened.', other: 'That is not quite it. Net, greater than 5,000,000, green.' },
      hints: ['Net, greater than, 5000000, green.', 'Pick Net, then greater than.', 'Type 5000000 and pick Green fill.'],
      note: { fn: 'Conditional formatting', what: 'Colors cells by a rule, and follows the values when they change.', shape: 'Net > 5,000,000 · green fill' }
    }),
    report({
      id: '6.10', kind: 'rule', rule: 'dv', from: 'g_gudang', due: '16:30', title: 'Stop bad entries with validation', startCfg: { op: 'between' },
      intro: [{ who: 'joko', vn: '0:07', t: 'Who ordered one thousand cartons? I have one truck. ONE.' }, { who: 'nadia', t: 'maaf maaf maaf it was supposed to be 10.00' }, { who: 'nadia', t: 'the dot didn\'t come out' }, 'ok ok. <b>@{name}</b> can the sheet stop us? the <b>Cartons</b> column should only take <b>whole numbers from 1 to 100</b>', '@file'],
      ask: 'Data validation on Cartons: a whole number between 1 and 100.',
      lesson: { idea: 'Data validation refuses entries that break a rule.', teach: '<p>In Excel: select the column, Data, <b>Data Validation</b>, Allow: Whole number, between 1 and 100. A wrong entry gets an error message. Only typing is checked: a pasted value can still get in.</p><p>It also powers dropdown lists, with Allow: List.</p>', bridge: 'Like an input control in a system: type a wrong value and it is refused.' },
      want: { col: 'Cartons', op: 'between', a: 1, b: 100 },
      nudges: { col: 'The rule goes on <b>Cartons</b>.', op: 'Pick <b>between</b>.', a: 'The lowest allowed is <b>1</b>.', b: 'The highest allowed is <b>100</b>.', other: 'Check the column and the two limits.' },
      replies: { pass: [{ who: 'nadia', t: 'I tried 1000 again on purpose and it told me off' }, 'best colleague we have, that sheet'], col: 'it\'s the <b>Cartons</b> column that gets the typos', op: 'between 1 and 100 bos', a: 'lowest is <b>1</b>', b: 'highest is <b>100</b>', other: 'not that one. Cartons, whole number, 1 to 100' },
      hints: ['Cartons, between 1 and 100.', 'Pick Cartons, then type 1 and 100.', 'From 1 to 100.'],
      note: { fn: 'Data validation', what: 'Refuses entries that break a rule. Also used for dropdown lists.', shape: 'Cartons · whole number between 1 and 100' }
    })
  );
  LIST.push(report({
    id: '6.11', kind: 'excel', pivotCheck: true, from: 'tika', due: '17:00', title: 'A real PivotTable in Excel',
    intro: ['so the PivotTable in here is nice, but Bu Ratna wants the actual file, from <b>real Excel</b>, because she opens things and clicks on them', 'download the sales, insert a <b>PivotTable</b> with total net per distributor, save it, send it back', '@file'],
    ask: 'In Excel: a PivotTable of Sum of Net by Distributor, then upload.',
    lesson: { idea: 'A PivotTable in real Excel.', teach: '<p>Click inside the data, Insert, <b>PivotTable</b>, OK. Tick Distributor and Net (Rp) in the field list. Save and upload.</p><p>Kicau finds your PivotTable on any sheet and checks every distributor\'s total.</p>', bridge: 'The report you will build every month-end.' },
    replies: { pass: ['every total matches. she clicked on it for a full minute and found nothing', 'then she said "Who made this."', 'I said "we did, Bu"', 'she looked at the chair next to me. it was empty'], typed: '', wrong: '' },
    note: { fn: 'PivotTable in real Excel', what: 'Insert PivotTable, tick the fields, done.', shape: 'Rows: Distributor · Values: Sum of Net' }
  }));
  /* A slicer filters the PivotTable. The totals it saves are Sambal-only, which is what Kicau checks. Sambal is
     not the first category, so a PivotTable with Category in Columns cannot pass by accident. */
  const netBy = (keep) => DATA.filter(keep).reduce((o, d) => { o[d.Distributor] = (o[d.Distributor] || 0) + d.Net; return o; }, {});
  const SAMBAL = netBy((d) => d.Category === 'Sambal');
  const KEP = netBy((d) => d.Distributor === 'CV Kepodang Niaga')['CV Kepodang Niaga'];
  LIST.push(
    report({
      id: '6.12', kind: 'excel', pivotCheck: true, pairs: SAMBAL, from: 'anton', due: '17:20', title: 'A slicer for one category',
      xstep: 'Insert a PivotTable (Distributor in Rows, Sum of Net in Values), add a <b>slicer</b> for Category, click <b>Sambal</b>, then save',
      intro: ['I put that PivotTable on the big screen... then someone said "and only sambal?"... and I had nothing.', 'I want to <b>click</b> a category and see each distributor\'s net change... Tika says that is called a <b>slicer</b>. Leave it on <b>Sambal</b> when you save. Thx, Anton', '@file'],
      ask: 'In Excel: net by distributor, with a Category slicer set to Sambal, then upload.',
      lesson: { idea: 'A slicer is a set of buttons that filters a PivotTable.', teach: '<p>Click inside the PivotTable, then <b>PivotTable Analyze</b>, <b>Insert Slicer</b>, tick <b>Category</b>, OK. Click <b>Sambal</b> on the slicer: the PivotTable shows Sambal sales only.</p><p>Kicau reads the totals your PivotTable saved, so it checks they are the Sambal ones. Category in the Filters box, set to Sambal, gives the same numbers; the slicer is the one Anton can click in a meeting.</p>', bridge: 'Like the filter buttons on a dashboard.' },
      replies: { pass: ['Click... Sambal only. Kepodang and Kutilang carry it.', 'Now I wait for him to ask again... I hope he asks again.'], typed: '', wrong: '' },
      pivotAll: 'I can still see sales that are <b>not Sambal</b>... he will notice. Sambal only please.',
      pivotMiss: 'I cannot find the Sambal net for <b>{miss}</b>...',
      pivotHint: 'Keep only Distributor in Rows and Sum of Net in Values: Category belongs on the slicer, not in Rows. Insert a slicer for <b>Category</b> (PivotTable Analyze, Insert Slicer) and click <b>Sambal</b>. Save while Sambal is selected.',
      note: { fn: 'Slicers', what: 'Buttons that filter a PivotTable. PivotTable Analyze, Insert Slicer.', shape: 'Slicer: Category = Sambal' }
    }),
    report({
      id: '6.13', kind: 'excel', pivotCheck: true, from: 'tika', due: '17:40', title: 'One number from the PivotTable',
      xstep: 'Insert a PivotTable (Distributor in Rows, Sum of Net in Values). In an empty cell type <b>=</b> and click CV Kepodang Niaga\'s total, then save',
      gpd: {
        want: KEP,
        hint: 'Build the PivotTable, then in an empty cell type <b>=</b> and click CV Kepodang Niaga\'s total. Excel writes GETPIVOTDATA for you.',
        link: { reply: 'right number, but it\'s a plain cell address, and that\'s exactly what broke my slide', hint: 'Turn on <b>Generate GetPivotData</b> (PivotTable Analyze, the arrow next to Options), then type = in that cell again and click the total. Or type it all: <code>=GETPIVOTDATA("Net (Rp)",A3,"Distributor","CV Kepodang Niaga")</code>, where A3 is any cell of your PivotTable.' },
        calc: { reply: 'right number, but it\'s worked out from the data, not taken from the PivotTable. the slide has to follow the PivotTable', hint: 'Build the PivotTable, then in an empty cell type <b>=</b> and click CV Kepodang Niaga\'s total in it. Excel writes GETPIVOTDATA for you. Save, then upload again.' },
        other: { reply: 'there\'s a GETPIVOTDATA in there, but it gives another number. it should be <b>CV Kepodang Niaga</b>\'s net', hint: 'Check the item at the end: "Distributor","CV Kepodang Niaga". And the value field is Net (Rp). If a slicer or filter is still on, like Sambal from the last request, clear it and save again: the number has to cover every category.' },
        none: { reply: 'I can\'t find a GETPIVOTDATA formula in the file. did it get saved?', hint: 'Build the PivotTable, then in an empty cell type <b>=</b> and click CV Kepodang Niaga\'s total. Excel writes GETPIVOTDATA for you. Save, then upload again.' }
      },
      intro: ['one thing before you go, and it\'s a bit embarrassing', 'my summary slide has CV Kepodang Niaga\'s net on it. I linked it with =B6. then someone sorted the PivotTable, and for two weeks my slide showed a completely different distributor and NOBODY noticed', 'can you put <b>CV Kepodang Niaga\'s net</b> in one cell, so it stays Kepodang no matter what people do to the PivotTable?', '@file'],
      ask: 'In Excel: a PivotTable, then a GETPIVOTDATA cell with CV Kepodang Niaga\'s net, then upload.',
      lesson: { idea: 'GETPIVOTDATA asks the PivotTable for a number by name, not by position.', teach: '<p>Build the PivotTable. In an empty cell type <code>=</code> and click Kepodang\'s total. Excel writes something like <code>=GETPIVOTDATA("Net (Rp)",$A$3,"Distributor","CV Kepodang Niaga")</code>.</p><p>It finds the number by field and item name, so sorting or refreshing the PivotTable does not break it, as long as Kepodang still shows in it. If Excel writes a plain address like <code>=B6</code>, Generate GetPivotData is off: it is under PivotTable Analyze, the arrow next to Options. You can also type the formula yourself.</p>', bridge: 'Like quoting a figure by its account name, not its line number.' },
      replies: { pass: ['I sorted it five different ways. still Kepodang. I love it', 'That\'s Chapter 6. Bu Ratna says "November too." so next month I\'m coming straight to you'], typed: '', wrong: '' },
      after: 'Keep that file. I have a folder called In Case, with two thousand emails in it. I have needed one of them so far. It was a recipe for steamed cake. Next is Chapter 7, Power Query: import, clean, merge and unpivot.',
      note: { fn: 'GETPIVOTDATA', what: 'Takes a number out of a PivotTable by field and item name.', shape: '=GETPIVOTDATA("Net (Rp)",$A$3,"Distributor","CV Kepodang Niaga")' }
    })
  );

  /* ---------- Chapter 7: Power Query ----------
     Raw files that need cleaning before anyone can report on them. The learner adds applied steps, and the
     finished table is compared with the table the right steps produce, so any path that gets there passes. */
  const QN = { cols: 'Look at the column headers. Something is missing, extra, or not promoted yet.', rows: 'Count the rows. Too many means a step is missing; too few means a filter is too strict.', values: 'The shape is right, but some values differ. Check text, spaces and types.', other: 'Compare your table with what was asked.' };
  const sales5 = rows.map((r) => [r.date.slice(8) + ' ' + MONS[+r.date.slice(5, 7) - 1], r.distributor, r.product, r.cartons, r.net]);
  function query(o) {
    return Object.assign({ chapter: 7, kind: 'query', file: o.sources.main.name, nudges: QN, startCfg: { steps: [] }, cells: repSheet(), data: DATA, cols: ['A', 'B', 'C', 'D', 'E', 'F'], num: ['E', 'F'], dateCols: ['A'], first: FIRST, last: LAST, answerCell: 'H5' }, o);
  }
  const SNAP = D.build().snapshots;
  const dpdTable = ['D02', 'D05', 'D08', 'D12', 'D14'].map((id) => [D.DISTRIBUTORS.find((d) => d.id === id).name, ...D.MONTHS.map((mo) => Math.max(...SNAP.filter((x) => x.distributor_id === id && x.month === mo).map((x) => x.dpd)))]);
  LIST.push(
    query({
      id: '7.1', from: 'gilang', due: '08:30', title: 'Import a messy CSV',
      sources: { main: { name: 'export_penjualan.csv', head: null, rows: [['Date', 'Distributor', 'Product', 'Cartons', 'Net'], ...sales5.flatMap((r, i) => (i % 5 === 4 ? [r, ['', '', '', '', '']] : [r]))] } },
      ops: ['promote', 'blank', 'trim', 'remove'], solutionSteps: [{ op: 'promote' }, { op: 'blank' }],
      intro: ['hi {name}. gilang, IT', 'the old system still exports a csv every morning. nobody knows how to turn it off', 'it puts the headers in as the first row and leaves blank lines everywhere. i have tried restarting it', '@file', 'clean it with power query: <b>proper headers, no blank rows</b>'],
      ask: 'Use the first row as headers, then remove blank rows.',
      lesson: { idea: 'Power Query cleans data in steps, and replays them every time.', teach: '<p>Each thing you do becomes an <b>applied step</b>. When a new file comes, save it over the old one, with the same name in the same folder, and click Refresh: every step runs again.</p><p>In Excel: Data, <b>From Text/CSV</b>, then Transform Data.</p>', bridge: 'Like a written procedure for preparing a ledger extract, done by the machine.' },
      replies: { pass: ['clean. and tomorrow it\'s one refresh', 'closing the ticket. it was opened in 2019', { sys: '10 minutes later' }, { fwd: true, t: 'mas gilang my laptop won\'t turn on' }, { st: 'restart' }], cols: 'headers still say Column1, Column2', rows: 'there are still empty lines in it', values: 'some values changed. that wasn\'t in the ticket', other: 'not yet. headers first, then the blank rows' },
      hints: ['Two steps: headers, then blanks.', 'Add "Use first row as headers".', 'Then add "Remove blank rows".'],
      note: { fn: 'Power Query basics', what: 'Every action is an applied step that replays on Refresh.', shape: 'Use first row as headers → Remove blank rows' }
    }),
    query({
      id: '7.2', from: 'tika', due: '09:15', title: 'Trim text and fix a number column',
      sources: { main: { name: 'penjualan_kotor.xlsx', head: ['Date', 'Distributor', 'Product', 'Cartons', 'Net'], rows: sales5.map((r, i) => [r[0], messy(r[1], i), r[2], r[3], 'Rp ' + r[4].toLocaleString('de-DE')]) } },
      ops: ['trim', 'number', 'remove', 'blank'], solutionSteps: [{ op: 'trim', col: 'Distributor' }, { op: 'number', col: 'Net' }],
      intro: ['a branch sent me their file. I opened it and said a word out loud', 'the <b>distributor names have extra spaces</b>, and <b>Net is text</b>, like "Rp 4.351.200", so when I add it up I get zero. ZERO', '@file', 'can you fix both? I\'d like Net to be a number again'],
      ask: 'Trim Distributor, and change Net to a number.',
      lesson: { idea: 'Clean text and set the right data type.', teach: '<p><b>Trim</b> removes extra spaces. <b>Change type</b> to a whole number makes Net add up again. A dot marks each extra space here, so you can see it.</p><p>Real Excel differs in two ways. Trim in Power Query removes the spaces at the start and the end only, not the double ones in the middle. And text like "Rp 4.351.200" needs Change Type, Using Locale, Indonesian, so the dots are read as thousands separators. If it still gives an error, take "Rp" out first with Replace Values.</p>', bridge: 'Like re-keying amounts from a printout into proper numbers.' },
      replies: { pass: ['it adds up!! to something that isn\'t zero'], cols: 'some columns are gone or renamed, and I still need them', rows: 'the number of rows changed, I didn\'t ask for that', values: 'still messy. check the spaces in Distributor and the text in Net', other: 'not quite. trim the names, and make Net a number' },
      hints: ['Two columns need fixing.', 'Trim on Distributor.', 'Change type to number on Net.'],
      note: { fn: 'Trim and change type', what: 'Trim removes the spaces at the start and the end of a text. Change type makes text into numbers.', shape: 'Trim Distributor → Change type Net' }
    }),
    query({
      id: '7.3', from: 'yoga', due: '10:00', title: 'Filter rows, remove a column',
      sources: { main: { name: 'penjualan_kategori.xlsx', head: ['Date', 'Distributor', 'Product', 'Category', 'Cartons', 'Net'], rows: rows.map((r) => [r.date.slice(8) + ' ' + MONS[+r.date.slice(5, 7) - 1], r.distributor, r.product, r.category, r.cartons, r.net]) } },
      ops: ['filter', 'remove', 'trim'], solutionSteps: [{ op: 'filter', col: 'Category', val: 'Coffee' }, { op: 'remove', col: 'Date' }],
      intro: ['The pie slide has a new title again. Maria asked "One of four what?"', 'So on slide 4 I only want to look at Coffee. Self-care', 'Keep <b>only the Coffee rows</b> and <b>remove the Date column</b>. Dates make people ask questions', '@file'],
      ask: 'Keep only Category = Coffee, and remove the Date column.',
      lesson: { idea: 'Filter rows and remove columns, as steps.', teach: '<p>A filter in Power Query is a step: it keeps working when new rows arrive. Removing a column is a step too.</p>', bridge: 'Like a standing report that only shows one cost centre.' },
      replies: { pass: ['Nothing but coffee. This is my favourite file', { sys: '15 minutes later' }, 'Slide 4 got a compliment. I said it was a team effort', 'Then someone asked what date the first row is', 'I said I\'d have to check with the analyst'], cols: 'The Date column is still there, or another one went missing', rows: 'I\'m seeing things that are not coffee', values: 'Something shifted in the values', other: 'Not yet. Coffee rows only, no Date' },
      hints: ['One filter, one column removed.', 'Keep rows where Category is Coffee.', 'Remove column Date.'],
      note: { fn: 'Filter and remove', what: 'Filters and removed columns are steps that keep working on new data.', shape: 'Keep Category = Coffee → Remove Date' }
    }),
    query({
      id: '7.4', from: 'maria', due: '10:45', title: 'Append two branch files',
      sources: { main: { name: 'jakarta.xlsx', head: ['Date', 'Distributor', 'Product', 'Cartons', 'Net'], rows: sales5.slice(0, 10) }, other: { name: 'bandung.xlsx', head: ['Date', 'Distributor', 'Product', 'Cartons', 'Net'], rows: sales5.slice(10) } },
      ops: ['append', 'remove', 'blank'], solutionSteps: [{ op: 'append' }],
      intro: ['Jakarta and Bandung closed their books. Separately. In two files. With the same columns, so there is hope.', '<b>Stack them into one table.</b> Bandung under Jakarta.', '@file'],
      ask: 'Append bandung.xlsx under jakarta.xlsx.',
      lesson: { idea: 'Append stacks tables with the same columns, one under the other.', teach: '<p>Home, <b>Append Queries</b>. Next month, save the new files over these two and click Refresh: they stack again. A new branch has to be added to the Append first.</p><p>Merge is different: it adds columns side by side.</p>', bridge: 'Like consolidating two branch ledgers into one.' },
      replies: { pass: ['One table, both branches. They should try it sometime.'], cols: 'The columns changed. I asked for a stack.', rows: 'I see one branch.', values: 'Some values are off. I notice these things.', other: 'No. Append one under the other.' },
      hints: ['Stack the second file under the first.', 'Add the Append step.', 'Append adds bandung.xlsx.'],
      note: { fn: 'Append', what: 'Stacks tables with the same columns.', shape: 'jakarta.xlsx + bandung.xlsx' }
    }),
    Object.assign(query({
      id: '7.5', from: 'bayu', due: '11:30', title: 'Merge in the category',
      sources: { main: { name: 'pesanan.xlsx', head: ['Date', 'Distributor', 'SKU', 'Cartons'], rows: rows.map((r) => [r.date.slice(8) + ' ' + MONS[+r.date.slice(5, 7) - 1], r.distributor, r.sku, r.cartons]) }, lookup: { name: 'daftar_harga.xlsx', head: ['SKU', 'Product', 'Category'], rows: D.PRODUCTS.map((x) => [x.sku, x.name, x.category]) } },
      ops: ['merge', 'remove', 'trim'], solutionSteps: [{ op: 'merge', col: 'SKU' }],
      intro: ['racks are done. every aisle has a category sign now, looks great', 'the coffee one is the biggest. yoga made it himself', 'problem: the orders only have SKUs so nobody knows which sign to walk to', '@file', 'bring in each order\'s <b>Category</b> from the price list. match on <b>SKU</b>'],
      ask: 'Merge with the price list on SKU, bringing in Category.',
      lesson: { idea: 'Merge is a lookup for whole tables.', teach: '<p>Home, <b>Merge Queries</b>: pick the matching column in both tables, then expand the column you need. It works like VLOOKUP for an entire table.</p>', bridge: 'Like matching a sub-ledger to the master file by code.' },
      replies: { pass: ['every order knows its sign now. siap'], cols: 'need a <b>Category</b> column next to the orders', rows: 'some orders disappeared bos', values: 'some categories look wrong. matched on SKU?', other: 'not yet. merge with the price list, on SKU' },
      hints: ['Match on the code both tables share.', 'Merge, matching on SKU.', 'Merge on SKU brings in Category.'],
      note: { fn: 'Merge', what: 'Joins two tables on a matching column, like VLOOKUP for a whole table.', shape: 'Merge pesanan with daftar_harga on SKU' }
    }), { mergeCol: 'Category' }),
    Object.assign(query({
      id: '7.6', from: 'citra', due: '13:30', title: 'Unpivot months into rows',
      sources: { main: { name: 'dpd_bulanan.xlsx', head: ['Distributor', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'], rows: dpdTable } },
      ops: ['unpivot', 'remove', 'filter'], solutionSteps: [{ op: 'unpivot', col: 'Distributor' }],
      intro: ['Our days-late report has one column per month. It was designed by someone who owns a very wide printer.', 'Charts and PivotTables need it long: <b>Distributor, Month, Days late</b>, one row each.', '@file', 'I believe the word is unpivot.'],
      ask: 'Unpivot every month column into Month and Days late rows.',
      lesson: { idea: 'Unpivot turns columns into rows.', teach: '<p>Select the column to keep, then <b>Unpivot Other Columns</b>. Each month becomes its own row, with the month name in one column and the number in another. Real Excel calls those columns Attribute and Value, and you rename them.</p><p>Long data is what PivotTables love.</p>', bridge: 'Like turning a monthly schedule into a journal with one line per month.' },
      replies: { pass: ['Now a computer can read it. So can I, with coffee.'], cols: 'I need three columns: <b>Distributor, Month, Days late</b>.', rows: 'There should be one row per distributor per month.', values: 'Some values do not match the original.', other: 'Not quite. Unpivot the month columns.' },
      hints: ['Keep Distributor, turn the months into rows.', 'Unpivot other columns, keeping Distributor.', 'Pick Unpivot, then Distributor.'],
      note: { fn: 'Unpivot', what: 'Turns month columns into Month and value rows: long data for PivotTables.', shape: 'Unpivot other columns than Distributor' }
    }), { unpivotNames: ['Month', 'Days late'] }),
    Object.assign(query({
      id: '7.7', from: 'dimas', due: '14:15', title: 'Group by distributor',
      sources: { main: { name: 'fasilitas.xlsx', head: ['Facility', 'Distributor', 'Type', 'Outstanding'], rows: FAC.map((f) => [f.facility_id, f.distributor, f.type === 'Term Loan' ? 'TL' : 'WC', f.outstanding]) } },
      ops: ['group', 'remove', 'filter'], solutionSteps: [{ op: 'group', col: 'Distributor' }],
      intro: ['learned today that some distributors have TWO facilities with us. I\'d been counting them as two different people', 'so: <b>one line per distributor</b>, with their <b>total outstanding</b>', '@file'],
      ask: 'Group by Distributor, summing Outstanding.',
      lesson: { idea: 'Group By summarises rows into one line per group.', teach: '<p>Transform, <b>Group By</b>: pick the column to group on, and Sum for the number. Like a PivotTable, but as a clean table you can load anywhere.</p>', bridge: 'Like exposure per borrower, adding up every facility.' },
      replies: { pass: ['there it is, 14 distributors. 17 was the number of lines', 'I\'ve been looking for the other 3 since Tuesday'], cols: 'only <b>Distributor</b> and the total, nothing else', rows: 'one line per distributor please', values: 'some totals look off', other: 'not quite. group by Distributor, sum Outstanding' },
      hints: ['One line per distributor.', 'Group By Distributor.', 'It sums Outstanding for you.'],
      note: { fn: 'Group By', what: 'One row per group, with a total. A PivotTable as a clean table.', shape: 'Group by Distributor, Sum of Outstanding' }
    }), { groupSum: 'Outstanding' })
  );
  LIST.push(report({
    id: '7.8', chapter: 7, kind: 'excel', pivotCheck: true, from: 'tika', due: '16:30', title: 'Power Query in real Excel', file: 'penjualan_oktober.xlsx',
    xstep: 'Load the data into Power Query, <b>Group By</b> Distributor with Sum of Net, Close &amp; Load, then save',
    pivotMiss: 'I can\'t find the right total for <b>{miss}</b>. is it grouped by Distributor, with Net summed?',
    pivotHint: 'In Power Query: Transform, <b>Group By</b> Distributor, Operation Sum, Column Net (Rp). Close &amp; Load, save, then upload again.',
    intro: ['so I made a second closing group, one without Bu Ratna, so we can ask each other things first', { fwd: true, t: 'tik bu ratna wasn\'t in here yet. i added her, aman' }, 'her first message was "Any questions."', 'we all said "no Bu"', 'here\'s my dream: I press Refresh, the report updates, I go and get coffee', 'can you build that in <b>real Excel</b>? load the sales into Power Query, <b>Group By Distributor</b> with Sum of Net, Close &amp; Load, save it and send it back', '@file'],
    ask: 'In Excel: Power Query Group By Distributor, Sum of Net, then upload.',
    lesson: { idea: 'Power Query in real Excel.', teach: '<p>Click in the data, Data, <b>From Table/Range</b>. In the editor: Transform, <b>Group By</b> Distributor, Operation Sum, Column Net (Rp). Close &amp; Load puts the result on a new sheet.</p><p>On a Mac, Power Query works in Excel 365, with fewer buttons than on Windows.</p>', bridge: 'The same steps, every month, with one Refresh.' },
    replies: { pass: ['I pressed Refresh. I got coffee. it was done when I came back', 'the November one I\'ll do myself', 'That\'s Chapter 7. bring me your worst file, I\'m not scared any more'], typed: '', wrong: '' },
    after: 'Next is Chapter 8, what-if and loans: Goal Seek, Data Tables, PMT, IPMT, NPV and IRR.',
    note: { fn: 'Power Query in Excel', what: 'From Table/Range, Group By, Close & Load.', shape: 'Group By Distributor, Sum of Net' }
  }));

  /* ---------- Chapter 8: What-if and loans ----------
     Bank Kenari's loan calculator: amount in B1, yearly rate in B2, months in B3. A distributor's warehouse
     project has yearly cash flows in B8:B13. */
  const LCOLS = ['A', 'B', 'C'];
  function loanSheet(top, alt, extra) {
    const c = { A1: 'Loan (Rp)', B1: alt ? 600000000 : 500000000, A2: 'Rate per year', B2: alt ? 0.13 : 0.12, A3: 'Months', B3: alt ? 48 : 36 };
    if (extra === 'cash') { c.A7 = 'Year'; c.B7 = 'Cash flow (Rp)'; [-400000000, 90000000, 110000000, 120000000, 130000000, alt ? 150000000 : 140000000].forEach((v, i) => { c['A' + (8 + i)] = i; c['B' + (8 + i)] = v; }); c.A5 = 'Discount rate'; c.B5 = alt ? 0.11 : 0.1; }
    if (extra === 'rates') { c.A7 = 'Rate'; c.B7 = 'Installment (Rp)'; [0.08, 0.09, 0.1, 0.11, 0.12, 0.13, 0.14].forEach((v, i) => { c['A' + (8 + i)] = v; }); }
    return Object.assign(c, top);
  }
  function loan(o) {
    const top = typeof o.top === 'function' ? o.top : () => (o.top || {});
    const base = loanSheet(top('base'), false, o.extra), alt = loanSheet(top('alt'), true, o.extra);
    return formula(Object.assign({
      chapter: 8, file: 'kalkulator_kredit.xlsx', cols: LCOLS, num: ['B'], dateCols: [], first: 1, last: o.extra ? 14 : 6,
      answerCell: o.answerCell || 'B4', colRange: { A: 'A8:A14', B: 'B8:B13', C: 'C8:C14' },
      variantCells: { base, alt }, cells: base
    }, o, { top: undefined }));
  }
  const ans = (label, cell) => () => ({ ['A' + cell.slice(1)]: label });
  LIST.push(
    loan({
      id: '8.1', from: 'felix', due: '09:00', title: 'Monthly installment with PMT', top: ans('Installment (Rp)', 'B4'),
      intro: ['{name}! good news, a client wants to borrow', 'he asked "so how much a month?" and I did the thing where you look at the ceiling and say "I\'ll send it to you"', '@file', 'the loan is in <b>B1</b>, the yearly rate in <b>B2</b>, the months in <b>B3</b>. the <b>monthly installment</b> goes in <b>B4</b>, as a positive number please, he\'s nervous enough'],
      ask: 'Monthly installment in <b>B4</b>, positive.',
      lesson: { idea: 'PMT works out a fixed installment for a loan.', teach: '<p><code>PMT(rate per period, number of periods, loan)</code>. The rate is yearly, so divide by 12 for monthly payments.</p><p>Excel shows money you pay out as negative. Put a minus in front of the loan to get a positive installment.</p>', ex: [['=PMT(0.12/12,', '1% a month,'], ['12,', 'for 12 months,'], ['-12000000)', 'on 12 million.']], exFormula: '=PMT(0.12/12,12,-12000000)', exLabel: 'rupiah a month', bridge: 'Like an annuity table in your finance class, done in one cell.' },
      starter: '=PMT(', fnKey: 'PMT(', chips: ['B2/12', ',B3', ',-B1)'],
      solution: '=PMT(B2/12,B3,-B1)', alts: ['=-PMT(B2/12,B3,B1)', '=PMT(B2/12,B3,B1)*-1'],
      traps: [{ code: 'annual', formula: '=PMT(B2,B3,-B1)', title: 'The rate is yearly', plain: 'Payments are monthly, so the rate must be monthly too: B2/12.', reply: 'Rp {value} a month?! he\'d faint. the rate in B2 is <b>per year</b>, so divide it by 12' }, { code: 'sign', formula: '=PMT(B2/12,B3,B1)', title: 'Negative installment', plain: 'Excel shows payments as negative. Use -B1 to make it positive.', reply: 'right number, but negative. put a minus before <b>B1</b> so it doesn\'t look like we\'re paying him' }],
      replies: { pass: ['Rp {value} a month. sent it before lunch!', 'he said "I can sleep with that". good people, I told you'], frozen: 'now he wants a bigger loan over 48 months and B4 didn\'t move. point at B1, B2 and B3', typed: 'typed? the terms change in every single meeting' },
      note: { fn: 'PMT', what: 'PMT(rate per period, periods, -loan). Divide a yearly rate by 12.', shape: '=PMT(B2/12,B3,-B1)' },
      hints: ['Rate per month, number of months, the loan.', 'The rate per month is B2/12. The loan is -B1 for a positive result.', 'It looks like =PMT(B2/12,B3,-B1).']
    }),
    loan({
      id: '8.2', from: 'dimas', due: '09:45', title: 'Interest in month 1 with IPMT', top: ans('Interest, month 1 (Rp)', 'B4'),
      intro: ['people are always surprised by how much of the first installment is interest. I\'d like to surprise them properly, with a number', '@file', 'how much of <b>installment 1</b> is <b>interest</b>? in <b>B4</b>, positive'],
      ask: 'The interest part of installment 1, positive, in <b>B4</b>.',
      lesson: { idea: 'IPMT gives the interest part of one installment.', teach: '<p><code>IPMT(rate, period, periods, -loan)</code>. The interest part is biggest in the first installment and shrinks every month, while the principal part grows. <code>PPMT</code> gives the principal part.</p>', ex: [['=IPMT(0.12/12,', '1% a month,'], ['1,12,', 'month 1 of 12,'], ['-12000000)', 'on 12 million.']], exFormula: '=IPMT(0.12/12,1,12,-12000000)', exLabel: 'rupiah of interest in month 1', bridge: 'Like the first line of an amortization schedule.' },
      starter: '=IPMT(', fnKey: 'IPMT(', chips: ['B2/12', ',1', ',B3', ',-B1)'],
      solution: '=IPMT(B2/12,1,B3,-B1)', alts: ['=-IPMT(B2/12,1,B3,B1)', '=B1*B2/12'],
      traps: [{ code: 'pmt', formula: '=PMT(B2/12,B3,-B1)', title: 'That is the whole installment', plain: 'PMT is interest plus principal. IPMT is the interest part only.', reply: 'that\'s the whole installment. only the <b>interest</b> part please' }],
      replies: { pass: ['Rp {value}. it\'s in the schedule, with a footnote nobody will read'], frozen: 'the terms changed and B4 didn\'t', typed: 'typed? it has to follow the terms' },
      note: { fn: 'IPMT, PPMT', what: 'IPMT is the interest part of one installment, PPMT the principal part.', shape: '=IPMT(B2/12,1,B3,-B1)' },
      hints: ['Interest part of installment number 1.', 'IPMT(rate per month, 1, months, -loan).', 'It looks like =IPMT(B2/12,1,B3,-B1).']
    }),
    loan({
      id: '8.3', from: 'felix', due: '10:30', title: 'Total interest over the loan', top: ans('Total interest (Rp)', 'B4'),
      intro: ['the client went home and did the maths with his wife. now SHE has a question', 'how much <b>interest in total</b> will they pay over the whole loan? everything they pay back, minus what they borrowed', '@file', 'in <b>B4</b>. she\'s on the other line'],
      ask: 'All installments minus the loan, in <b>B4</b>.',
      lesson: { idea: 'Total interest is everything paid minus what was borrowed.', teach: '<p>Installment × number of months is everything they pay. Take away the loan, and what is left is interest.</p>', ex: [['=PMT(0.12/12,12,-12000000)', 'One installment'], ['*12-12000000', 'times 12, minus the loan.']], exFormula: '=PMT(0.12/12,12,-12000000)*12-12000000', exLabel: 'rupiah of interest in a year', bridge: 'Like finance charges in a loan disclosure.' },
      starter: '=PMT(', fnKey: 'PMT(', chips: ['B2/12,B3,-B1)', '*B3', '-B1'],
      solution: '=PMT(B2/12,B3,-B1)*B3-B1', alts: ['=B3*PMT(B2/12,B3,-B1)-B1', '=-CUMIPMT(B2/12,B3,B1,1,B3,0)'],
      traps: [{ code: 'total', formula: '=PMT(B2/12,B3,-B1)*B3', title: 'That is everything they pay', plain: 'That includes the loan itself. Subtract B1.', reply: 'that\'s everything they pay back, loan included. take away the <b>loan</b> please, she\'ll think we\'re monsters' }],
      replies: { pass: ['Rp {value} in interest. I read it to her slowly', 'she wants a discount. I would too'], frozen: 'the terms changed and the total stayed', typed: 'typed? she\'s already on her second what-if' },
      note: { fn: 'Total interest', what: 'Installment × months − loan.', shape: '=PMT(B2/12,B3,-B1)*B3-B1' },
      hints: ['Everything paid, minus the loan.', 'Everything paid is the installment times B3.', 'It looks like =PMT(B2/12,B3,-B1)*B3-B1.']
    }),
    loan({
      id: '8.4', from: 'dimas', due: '11:15', title: 'Is the project worth it? NPV', extra: 'cash', answerCell: 'B4', top: ans('NPV (Rp)', 'B4'),
      intro: ['Felix\'s client wants to build a warehouse. Felix has already picked the paint', 'it costs <b>Rp 400 juta now</b> (year 0) and brings in cash for 5 years, all in <b>B8:B13</b>. our discount rate is in <b>B5</b>', '@file', 'what is it worth in today\'s money? <b>NPV</b> in <b>B4</b>'],
      ask: 'NPV of the cash flows at the rate in B5, year 0 included, in <b>B4</b>.',
      lesson: { idea: 'NPV discounts future cash to today.', teach: '<p><code>NPV(rate, year 1 to year 5)</code> discounts each year back to today. Excel\'s NPV assumes the first value comes one period from now, here one year, so add year 0 on its own: <code>NPV(…)+B8</code>.</p><p>Above 0 means the project earns more than the rate.</p>', ex: [['=NPV(B5,', 'Discount at B5'], ['B9:B13)', 'years 1 to 5.']], exFormula: '=NPV(B5,B9:B13)', exLabel: 'rupiah: the future cash, in today\'s money', bridge: 'Like the present value of a lease liability.' },
      starter: '=NPV(', fnKey: 'NPV(', chips: ['B5', ',B9:B13)', '+B8'],
      solution: '=NPV(B5,B9:B13)+B8', alts: ['=B8+NPV(B5,B9:B13)'],
      traps: [{ code: 'year0', formula: '=NPV(B5,B8:B13)', title: 'Year 0 was discounted too', plain: 'NPV treats its first value as one year away. Leave year 0 out and add it after.', reply: 'so close. but the Rp 400 juta is paid <b>now</b>, so it shouldn\'t be discounted. add <b>B8</b> after the NPV' }],
      replies: { pass: ['Rp {value}, positive. the warehouse pays for itself', 'don\'t tell Felix yet, he\'ll order a cake'], frozen: 'the rate and year 5 changed and B4 stayed the same', typed: 'typed? the cash flows are still moving' },
      note: { fn: 'NPV', what: 'NPV(rate, future cash flows) + the cash flow today.', shape: '=NPV(B5,B9:B13)+B8' },
      hints: ['Discount years 1 to 5, then add year 0.', 'NPV(B5,B9:B13), then +B8.', 'It looks like =NPV(B5,B9:B13)+B8.']
    }),
    loan({
      id: '8.5', from: 'citra', due: '13:00', title: 'Its return with IRR', extra: 'cash', answerCell: 'B4', top: ans('IRR', 'B4'),
      intro: ['I have read Dimas\'s note about the warehouse. It is four pages long and it has a drawing. In the drawing the warehouse is already painted.', 'Under it, it says "as directed by Bu Citra". I have never directed a colour.', 'What does it <b>return per year</b>? <b>IRR</b> in <b>B4</b>, from the same cash flows.', '@file', 'If it beats our 10%, I will stop asking questions.'],
      ask: 'The IRR of the cash flows in B8:B13, in <b>B4</b>.',
      lesson: { idea: 'IRR is the rate where NPV is zero.', teach: '<p><code>IRR(all cash flows)</code>, year 0 included. If IRR is above our discount rate, the project is worth doing.</p><p>It needs at least one negative and one positive value.</p>', ex: [['=IRR(', 'The return of'], ['B8:B12)', 'year 0 to year 4 only.']], exFormula: '=IRR(B8:B12)', exLabel: 'a year, if it stopped after year 4', bridge: 'Like the effective rate of a bond.' },
      starter: '=IRR(', fnKey: 'IRR(', chips: ['B8:B13', ')'],
      solution: '=IRR(B8:B13)', alts: ['=IRR(B8:B13,0.1)'], precision: 4,
      traps: [{ code: 'noinvest', formula: '=IRR(B9:B13)', title: 'Year 0 is missing', plain: 'IRR needs the investment too, year 0, as a negative value.', reply: 'It says #NUM!. IRR needs the Rp 400 juta at the start. Include <b>B8</b>.' }],
      replies: { pass: ['{value}, above our 10%. Approved in principle.', 'That is as excited as I get.', 'I am keeping the drawing.'], frozen: 'Year 5 changed. The return did not.', typed: 'Typed? Then it is an opinion.' },
      note: { fn: 'IRR', what: 'IRR(all cash flows, year 0 included): the rate where NPV is zero.', shape: '=IRR(B8:B13)' },
      hints: ['All cash flows, year 0 included.', 'IRR of B8:B13.', 'It looks like =IRR(B8:B13).']
    }),
    Object.assign(loan({
      id: '8.6', from: 'felix', due: '13:45', title: 'Installments for every rate', extra: 'rates',
      intro: ['so he said "what if the rate is 8?" and then "what if it\'s 9?" and I could see where this was going', 'can you do the installment for <b>every rate from 8% to 14%</b>? column <b>B</b>, next to each rate in <b>A8:A14</b>. same loan, same months for all of them', '@file'],
      ask: 'Installment for each rate in A8:A14, positive, in B8, copied down.',
      lesson: { idea: 'A what-if table: one formula, copied down, each row trying a different input.', teach: '<p>Point at the rate on the row (A8, which moves) and pin the loan and months ($B$1, $B$3).</p><p>Excel also has a built-in <b>Data Table</b> (Data, What-If Analysis) that does the same from one formula.</p>', ex: [['=PMT(A8/12,', 'The rate on this row,'], ['$B$3,-$B$1)', 'the same months and loan.']], exFormula: '=PMT(A8/12,$B$3,-$B$1)', exLabel: 'rupiah at 8%', bridge: 'Like a sensitivity table in a valuation.' },
      starter: '=PMT(', fnKey: 'PMT(', chips: ['A8/12', ',$B$3', ',-$B$1)'],
      solution: '=PMT(A8/12,$B$3,-$B$1)', alts: ['=-PMT(A8/12,$B$3,$B$1)'],
      traps: [{ code: 'nodollar', formula: '=PMT(A8/12,B3,-B1)', title: 'B1 and B3 slid down', plain: 'Copied down, B1 and B3 moved too. Pin them with $.', reply: 'only the first rate works, the rest go wild. the loan and the months shouldn\'t move: pin <b>$B$1</b> and <b>$B$3</b>' }],
      replies: { pass: ['put the whole table in front of him. he went quiet. first time since I met him'], frozen: 'he changed the loan and the table didn\'t follow', typed: 'typed? he has more questions coming, I know him' },
      note: { fn: 'What-if table', what: 'One formula, copied down, with the input that changes relative and the rest pinned.', shape: '=PMT(A8/12,$B$3,-$B$1)' },
      hints: ['The rate moves with the row, the loan and months do not.', 'Use A8 for the rate, $B$3 and $B$1 for the rest.', 'It looks like =PMT(A8/12,$B$3,-$B$1).']
    }), { fill: { col: 'B', first: 8, last: 14 }, answerCell: 'B8' })
  );
  LIST.push({
    id: '8.7', chapter: 8, kind: 'goal', from: 'felix', due: '14:30', title: 'Goal Seek the loan size', file: 'kalkulator_kredit.xlsx',
    cells: loanSheet({ A4: 'Installment (Rp)', B4: '=PMT(B2/12,B3,-B1)' }, false), cols: LCOLS, num: ['B'], dateCols: [], first: 1, last: 6, answerCell: 'B4',
    intro: ['hold on, he\'s calling his wife', { sys: '12 minutes later' }, 'ok. he can pay <b>Rp 15,000,000 a month</b>', 'so we go backwards. B4 already has the PMT formula. <b>how big a loan</b> can he take? they tell me the tool is called <b>Goal Seek</b>', '@file'],
    ask: 'Goal Seek: set B4 to 15,000,000 by changing B1.',
    lesson: { idea: 'Goal Seek works a formula backwards.', teach: '<p>Data, What-If Analysis, <b>Goal Seek</b>: set the cell with the formula, to the value you want, by changing one input. Excel tries values until it fits.</p>', bridge: 'Like working out the gross amount from a net payment.' },
    want: { set: 'B4', to: 15000000, change: 'B1' }, startCfg: {},
    nudges: { set: 'Set the cell with the installment formula, <b>B4</b>.', to: 'The target is <b>15000000</b>.', change: 'The loan size is in <b>B1</b>.', other: 'Check all three boxes.' },
    replies: { pass: ['so that\'s the most he can borrow, it\'s in B1 now. I\'ll tell him', 'hold on, he\'s calling his wife again'], set: 'the installment is in <b>B4</b>', to: 'he can pay <b>15,000,000</b> a month', change: 'we\'re looking for the <b>loan size</b>, so B1 is the one that moves', other: 'not quite. B4 to 15,000,000 by changing B1' },
    hints: ['Set B4, to 15000000, by changing B1.', 'Set cell is the formula cell, B4.', 'By changing B1, the loan.'],
    note: { fn: 'Goal Seek', what: 'Set a formula cell to a value by changing one input.', shape: 'Set B4 to 15,000,000 by changing B1' }
  });
  LIST.push(Object.assign(loan({
    id: '8.8', from: 'citra', due: '16:00', title: 'PMT in real Excel', top: ans('Installment (Rp)', 'B4'),
    intro: ['Before this goes to the committee I want to open it in <b>real Excel</b> and press on the cell myself. It is nothing personal.', 'Download the calculator, put the monthly installment in <b>B4</b> with <b>PMT</b>, save it and send it back.', '@file'],
    ask: 'In Excel: PMT in B4, positive, then upload.',
    lesson: { idea: 'PMT in real Excel.', teach: '<p>Type the PMT in B4, save, upload. Excel may show it in red with brackets if the sign is negative. Use -B1.</p>', bridge: 'The calculator you will use in every credit meeting.' },
    starter: '=PMT(', fnKey: '', chips: [], solution: '=PMT(B2/12,B3,-B1)', alts: [],
    rowReply: 'B4 says {got}, but the installment should be {want}.',
    replies: { pass: ['I pressed on it. There is a formula inside, and it is right.', 'That is Chapter 8. You can price a loan now. Be careful at family dinners.'], wrong: '', typed: 'B4 has a typed number, not a formula. I did say I would press on it.' },
    after: 'Next is Chapter 9, macros: variables, loops, InputBox, error handling and a button for the team.',
    note: { fn: 'PMT in real Excel', what: 'One formula, the calculator you will use at work.', shape: '=PMT(B2/12,B3,-B1)' }
  }), { kind: 'excel' }));

  /* ---------- Chapter 9: Writing macros ----------
     Each request shows a working macro with one line missing. The learner writes the line (or picks one),
     the whole macro runs on the sheet, and the result is compared with the right macro's. */
  const MSHEET = { A1: 'Distributor', B1: 'Outstanding (Rp)', C1: 'Days late', D1: 'Status' };
  macroRows.forEach((r, i) => { const n = i + 2; MSHEET['A' + n] = r.distributor; MSHEET['B' + n] = r.outstanding; MSHEET['C' + n] = r.dpd; });
  const LAST_M = macroRows.length + 1;
  /** A finished macro from an earlier request (its blank filled in), as a code block to paste into Excel. */
  const macroCode = (id) => { const q = LIST.find((x) => x.id === id); return '<pre class="code"><code>' + q.code.map((l) => (l.trim() === '___' ? l.replace('___', q.solutionLine) : l)).join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</code></pre>'; };
  function vba(o) {
    return Object.assign({ chapter: 9, kind: 'vbafix', from: 'lestari', file: 'piutang_senin.xlsm', sheet: MSHEET, sheetCols: ['A', 'B', 'C', 'D', 'E', 'F'], sheetRows: LAST_M,
      nudge: 'Read the lines around the blank: what does the macro need at that point? Then press Run it to see the sheet change.' }, o);
  }
  LIST.push(
    vba({
      id: '9.1', due: '09:00', title: 'Add up with a variable', macroName: 'TotalOutstanding',
      code: ['Sub TotalOutstanding()', '    Dim r As Long, total As Double', '    For r = 2 To ' + LAST_M, '        ___', '    Next r', '    Range("F1").Value = total', 'End Sub'],
      solutionLine: 'total = total + Cells(r, 2).Value', choices: ['total = Cells(r, 2).Value', 'total = total + Cells(r, 2).Value', 'total = total + Cells(r, 3).Value'],
      intro: ['Selamat pagi, {name}. I ran the macro you explained to me, by myself. The printer on the fourth floor is fine.', 'So I have started writing one of my own. It should add up all the <b>outstanding</b> balances into <b>F1</b>. One line is missing, and I have been looking at it since seven.', '@file'],
      ask: 'Write the line that adds each row\'s outstanding to total.',
      lesson: { idea: 'A variable remembers a value while the macro runs.', teach: '<p><code>total = total + Cells(r, 2).Value</code> takes the old total, adds this row\'s number, and stores it back. Run the loop and total grows row by row.</p><p>Without <code>total +</code>, each row would replace the last one.</p>', bridge: 'Like a running balance column, kept in the macro\'s head.' },
      replies: { pass: ['That is the total. I wrote a macro.', 'I mean, we did.'], wrong: 'F1 does not show the total of every balance. I checked with my calculator.' },
      hints: ['Add this row\'s balance to what total already has.', 'Outstanding is column 2.', 'total = total + Cells(r, 2).Value'],
      note: { fn: 'VBA variables', what: 'A running total: total = total + value, inside a loop.', shape: 'total = total + Cells(r, 2).Value' }
    }),
    vba({
      id: '9.2', due: '09:45', title: 'Loop to the last row', macroName: 'MarkLate',
      code: ['Sub MarkLate()', '    Dim r As Long, lastRow As Long', '    lastRow = Cells(Rows.Count, 1).End(xlUp).Row', '    ___', '        If Cells(r, 3).Value > 30 Then', '            Cells(r, 4).Value = "LATE"', '        Else', '            Cells(r, 4).Value = "OK"', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'For r = 2 To lastRow', choices: ['For r = 2 To 5', 'For r = 2 To lastRow', 'For r = 1 To lastRow'],
      intro: ['Now I would like to mark the late ones. Everything is there except the line that <b>starts the loop</b>.', 'It must go from the first distributor to the <b>last row</b>, however many there are. Last week a new one was added at the bottom and I missed them completely.', '@file'],
      ask: 'Write the For line: from row 2 to the last row.',
      lesson: { idea: 'For … To repeats lines, once per row.', teach: '<p><code>For r = 2 To lastRow</code> runs the lines down to <code>Next r</code> with r = 2, 3, 4 … up to lastRow. Row 1 is the header, so start at 2.</p><p>lastRow is found by jumping up from the bottom of column A, so it follows the data.</p>', bridge: 'Like going down a batch voucher by voucher.' },
      replies: { pass: ['Every row, from top to bottom. Nobody gets forgotten.'], wrong: 'Some rows are missing a status, or something happened to the header. It was a nice header.' },
      hints: ['Start after the header, end at the last row.', 'The header is row 1. The last row is in lastRow.', 'For r = 2 To lastRow'],
      note: { fn: 'For loops', what: 'For r = 2 To lastRow … Next r: once per data row.', shape: 'For r = 2 To lastRow' }
    }),
    vba({
      id: '9.3', due: '10:30', title: 'Decide with If', macroName: 'FlagKol3', altSheet: Object.assign({}, MSHEET, { C2: 45, C4: 90, C6: 91 }),
      code: ['Sub FlagKol3()', '    Dim r As Long', '    For r = 2 To ' + LAST_M, '        ___', '            Cells(r, 4).Value = "KOL 3+"', '        Else', '            Cells(r, 4).Value = "OK"', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'If Cells(r, 3).Value > 90 Then', choices: ['If Cells(r, 3).Value > 90 Then', 'If Cells(r, 2).Value > 90 Then', 'If Cells(r, 3).Value < 90 Then'],
      intro: ['Citra telephoned. She does not text when it is serious.', 'Any loan <b>more than 90 days late</b> must be marked <b>KOL 3+</b>. The <b>If</b> line is missing.', '@file'],
      ask: 'Write the If line: days late (column 3) more than 90.',
      lesson: { idea: 'If … Then decides what happens on each row.', teach: '<p><code>If Cells(r, 3).Value &gt; 90 Then</code> runs the next lines only when the test is true. <code>Else</code> runs when it is false. <code>End If</code> closes it.</p>', bridge: 'Like an approval rule applied to each file.' },
      replies: { pass: ['That is exactly the list she read to me over the phone.'], wrong: 'The wrong loans are marked. It is <b>days late</b>, more than 90.', fixed: 'It fits today\'s list. I tried it on last month\'s list, and the wrong loans got KOL 3+. The rule is <b>more than 90</b> days late.' },
      hints: ['Test days late, column 3.', 'More than 90 is > 90.', 'If Cells(r, 3).Value > 90 Then'],
      note: { fn: 'If … Then … Else', what: 'Runs lines only when a test is true; Else covers the rest.', shape: 'If Cells(r, 3).Value > 90 Then' }
    }),
    vba({
      id: '9.4', due: '11:15', title: 'Write text with &', macroName: 'ReviewNotes',
      code: ['Sub ReviewNotes()', '    Dim r As Long', '    For r = 2 To ' + LAST_M, '        If Cells(r, 3).Value > 30 Then', '            ___', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'Cells(r, 4).Value = Cells(r, 1).Value & " - REVIEW"', choices: ['Cells(r, 4).Value = "REVIEW"', 'Cells(r, 4).Value = Cells(r, 1).Value & " - REVIEW"', 'Cells(r, 1).Value = Cells(r, 1).Value & " - REVIEW"'],
      intro: ['When I say "please review the late ones", they always ask me, "which ones, Bu?"', 'For the late rows, column D should say the <b>name</b> and then "- REVIEW", like <b>CV Kepodang Niaga - REVIEW</b>.', '@file'],
      ask: 'Write the line that puts the name & " - REVIEW" in column 4.',
      lesson: { idea: '& joins text in VBA too.', teach: '<p><code>Cells(r, 1).Value &amp; " - REVIEW"</code> joins the name with the words. Put the result in column 4 so the name in column 1 stays clean.</p>', bridge: 'Like writing a note next to each exception.' },
      replies: { pass: ['Column D is complete, and the names in column A are untouched. Thank you.', 'I have sent it. Now they ask me, "by when, Bu?"'], wrong: 'Column D does not look right, or the names in column A have changed. Please be careful with the names.' },
      hints: ['Column 4 gets the name joined with " - REVIEW".', 'Join with &: Cells(r, 1).Value & " - REVIEW".', 'Cells(r, 4).Value = Cells(r, 1).Value & " - REVIEW"'],
      note: { fn: 'Joining text in VBA', what: '& joins texts. Write to another column so the source stays clean.', shape: 'Cells(r, 4).Value = Cells(r, 1).Value & " - REVIEW"' }
    }),
    vba({
      id: '9.5', due: '13:00', title: 'Loop until a blank with Do While', macroName: 'CountList',
      code: ['Sub CountList()', '    Dim r As Long, n As Long', '    r = 2', '    ___', '        n = n + 1', '        r = r + 1', '    Loop', '    MsgBox n & " distributors on the list"', 'End Sub'],
      solutionLine: 'Do While Cells(r, 1).Value <> ""', choices: ['Do While r < 5', 'Do While Cells(r, 1).Value <> ""', 'Do While n < 10'],
      intro: ['Bu Ratna asked how many distributors are on my list. I said "several". That was not the right answer.', 'Could the macro count them? It should keep going <b>until column A is empty</b>, because the list grows.', '@file'],
      ask: 'Write the Do While line: keep going while column A is not empty.',
      lesson: { idea: 'Do While repeats until a test turns false.', teach: '<p><code>Do While Cells(r, 1).Value &lt;&gt; ""</code> keeps looping while the cell is not empty. <code>&lt;&gt;</code> means not equal, and <code>""</code> is empty.</p><p>Always move r forward inside, or the loop never ends.</p>', bridge: 'Like reading a list until the first blank line.' },
      replies: { pass: ['The right number, in a box. I will never say "several" again.'], wrong: 'The number in the message box is not right. I counted with a pencil.' },
      hints: ['Stop at the first empty cell in column A.', 'Not empty is <> "".', 'Do While Cells(r, 1).Value <> ""'],
      note: { fn: 'Do While … Loop', what: 'Repeats while a test is true. Move forward inside the loop.', shape: 'Do While Cells(r, 1).Value <> ""' }
    }),
    vba({
      id: '9.6', due: '13:45', title: 'Color the risky names', macroName: 'ColorRisk',
      code: ['Sub ColorRisk()', '    Dim r As Long', '    For r = 2 To ' + LAST_M, '        If Cells(r, 3).Value > 90 Then', '            ___', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'Cells(r, 1).Interior.Color = vbYellow', choices: ['Cells(r, 1).Interior.Color = vbYellow', 'Cells(r, 3).Value = vbYellow', 'Cells(1, 1).Interior.Color = vbYellow'],
      intro: ['I used to do this with a yellow marker, on paper. Then somebody tidied my desk.', 'Please make the <b>name</b> of every loan more than 90 days late stand out in <b>yellow</b>.', '@file'],
      ask: 'Write the line that colors column 1 yellow on that row.',
      lesson: { idea: '.Interior.Color sets a cell\'s fill.', teach: '<p><code>Cells(r, 1).Interior.Color = vbYellow</code> colors the fill. <code>.Value</code> changes the content, <code>.Interior</code> the background.</p>', bridge: 'Like highlighting with a marker, row by row.' },
      replies: { pass: ['Yellow, and nobody can throw it away.'], wrong: 'Something else changed. Only the <b>name</b> on that row should turn yellow, please.' },
      hints: ['Color, not value. Column 1, this row.', 'Use .Interior.Color with vbYellow.', 'Cells(r, 1).Interior.Color = vbYellow'],
      note: { fn: 'Interior.Color', what: '.Interior.Color sets the fill; .Value sets the content.', shape: 'Cells(r, 1).Interior.Color = vbYellow' }
    })
  );
  LIST.push({
    id: '9.7', chapter: 9, kind: 'excel', valuesOnly: true, from: 'lestari', due: '15:30', title: 'Run a macro in real Excel', file: 'piutang_senin.xlsx',
    cells: MSHEET, cols: ['A', 'B', 'C', 'D'], num: ['B', 'C'], dateCols: [], headRow: 1, first: 2, last: LAST_M, answerCell: 'D2', fill: { col: 'D', first: 2, last: LAST_M },
    wantValues: macroRows.map((r) => (r.dpd > 30 ? 'LATE' : 'OK')), solution: '', rowReply: 'Row {row} says {got}, but {key} should be {want}.', keyCol: 'A',
    intro: ['I have been practising in here. I would like to see it work on my own computer, in <b>real Excel</b>.', 'Please download the list, add the <b>MarkLate</b> macro (LATE above 30 days, otherwise OK, in column D), run it, save it and send it back.', '@file'],
    ask: 'In Excel: run MarkLate so column D says LATE or OK, then upload.',
    xstep: 'With <b>Sheet1</b> showing, add <b>MarkLate</b> in the Visual Basic Editor, run it with F5, then save',
    lesson: { idea: 'A macro in real Excel.', teach: '<p>Windows: Alt+F11. Mac: Tools, Macro, Visual Basic Editor. Insert, Module, paste this macro, run it with F5. It works on the sheet that is showing, so have Sheet1 in front when you run it.</p>' + macroCode('9.2') + '<p>To use the macro again later, save an .xlsm copy first. Then save as .xlsx for Kicau: the macro is dropped, its results stay, and that is what Kicau checks. If Excel asks about a macro-free workbook, click Yes.</p>', bridge: 'Your Monday job, done in one click.' },
    replies: { pass: ['Received. Every status is right. I may have said "wah" out loud.'], wrong: '', typed: '' },
    note: { fn: 'Macros in real Excel', what: 'VBA editor, Module, F5. Save .xlsm to keep the macro.', shape: 'Sub MarkLate() … End Sub' }
  });
  /* Month-end: a longer list with days late spread out, so a limit of 0, 30, 60 or 90 each marks different rows.
     The second copy has "n/a" typed in one row, the kind of value that crashes a macro with Type mismatch. */
  const MONTH_END = [['CV Nuri Makmur', 32900000, 0], ['CV Kepodang Niaga', 92700000, 94], ['UD Jalak Sentosa', 22900000, 41], ['UD Pipit Karya', 38100000, 75], ['CV Kutilang Abadi', 29900000, 12], ['UD Srigunting Utama', 48900000, 63], ['CV Bangau Sejahtera', 17400000, 33], ['UD Seriti Jaya', 26300000, 0]];
  const ESHEET = { A1: 'Distributor', B1: 'Outstanding (Rp)', C1: 'Days late', D1: 'Status' };
  MONTH_END.forEach((r, i) => { ESHEET['A' + (i + 2)] = r[0]; ESHEET['B' + (i + 2)] = r[1]; ESHEET['C' + (i + 2)] = r[2]; });
  const LAST_E = MONTH_END.length + 1;
  const ESHEET_NA = Object.assign({}, ESHEET, { C6: 'n/a' });
  const me = (o) => vba(Object.assign({ file: 'piutang_akhir_bulan.xlsm', sheet: ESHEET, sheetRows: LAST_E }, o));
  LIST.push(
    me({
      id: '9.8', due: '16:00', title: 'Ask for the limit with InputBox', macroName: 'MarkLateBy', inputs: ['60'], altInputs: ['90'],
      code: ['Sub MarkLateBy()', '    Dim r As Long, lastRow As Long, limit As Long', '    lastRow = Cells(Rows.Count, 1).End(xlUp).Row', '    ___', '    For r = 2 To lastRow', '        If Cells(r, 3).Value > limit Then', '            Cells(r, 4).Value = "LATE"', '        Else', '            Cells(r, 4).Value = "OK"', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'limit = InputBox("Mark as LATE above how many days?")', choices: ['limit = 30', 'limit = InputBox("Mark as LATE above how many days?")', 'MsgBox "Mark as LATE above how many days?"'],
      intro: ['Month-end. I have used your macro eleven times today, and changed the same number eleven times.', 'Collections uses 30 days, the auditors want 60, and the bank asks for 90. Each of them is certain.', 'Can the macro <b>ask me</b> for the limit each time? I will type <b>60</b> now, for the auditors.', '@file'],
      ask: 'Write the line that asks for the limit with InputBox and keeps the answer in limit.',
      lesson: { idea: 'InputBox asks the person running the macro for a value.', teach: '<p><code>limit = InputBox("Mark as LATE above how many days?")</code> opens a box with your question, and what is typed goes into limit.</p><p>InputBox always gives text. limit is declared <code>As Long</code>, so VBA turns "60" into the number 60. Cancel gives empty text, which is not a number, and the macro stops with Type mismatch. MsgBox has no place to type an answer; InputBox has.</p>', bridge: 'Like a form field a colleague fills in before you run the report.' },
      replies: { pass: ['60 days, marked. I only had to type it.', 'Pak Anton suggested 120. I tried it, and nobody was late.', 'He thought that was very good.', 'In a minute I will do 90, for the bank.'], wrong: 'These statuses do not match the 60 I typed.', noask: 'It never asked me for the limit. I was sitting here, ready to type.', fixed: 'It works for 60. But when I typed <b>90</b>, nothing changed. The limit has to come from what I type.' },
      hints: ['The macro must ask, then keep the answer in limit.', 'InputBox("…") asks. Put limit = in front of it.', 'limit = InputBox("Mark as LATE above how many days?")'],
      note: { fn: 'InputBox', what: 'Asks for a value while the macro runs. It gives text; a Long variable turns it into a number.', shape: 'limit = InputBox("Mark as LATE above how many days?")' }
    }),
    me({
      id: '9.9', due: '16:30', title: 'Check what is not a number', macroName: 'MarkLateSafe', sheet: ESHEET_NA,
      code: ['Sub MarkLateSafe()', '    Dim r As Long, days As Long', '    For r = 2 To ' + LAST_E, '        ___', '            days = Cells(r, 3).Value', '            If days > 30 Then', '                Cells(r, 4).Value = "LATE"', '            Else', '                Cells(r, 4).Value = "OK"', '            End If', '        Else', '            Cells(r, 4).Value = "CHECK"', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'If IsNumeric(Cells(r, 3).Value) Then', choices: ['If Cells(r, 3).Value <> "" Then', 'If IsNumeric(Cells(r, 3).Value) Then', 'If IsNumeric(Cells(r, 2).Value) Then'],
      intro: ['Something happened, and I want you to know that I did not touch anything.', 'Someone typed <b>n/a</b> in the days-late column. The macro stopped in the middle and said "Type mismatch". It sounded annoyed.', 'When a value is not a number, please write <b>CHECK</b> in column D and <b>carry on with the rest</b>.', '@file'],
      ask: 'Write the If line: only when days late (column 3) is a number.',
      lesson: { idea: 'IsNumeric tests a value before you use it as a number.', teach: '<p><code>IsNumeric(Cells(r, 3).Value)</code> is True for 45 or "45", and False for "n/a". Inside an If, only what can be used as a number reaches <code>days = …</code>, and the Else branch writes CHECK.</p><p>Putting "n/a" into a Long is what raised Type mismatch, error 13.</p>', bridge: 'Like checking a form is filled in properly before you key it into the system.' },
      replies: { pass: ['It carried on, and that row says CHECK.', 'I know who typed it.'], wrong: 'Column D is not right yet.', stopped: 'It crashed again. Excel says: <b>{stop}</b>' },
      hints: ['Test the days-late value before it goes into days.', 'IsNumeric(…) is True when the value can be used as a number. Days late is column 3.', 'If IsNumeric(Cells(r, 3).Value) Then'],
      note: { fn: 'IsNumeric', what: 'True when a value can be used as a number. Test before you calculate.', shape: 'If IsNumeric(Cells(r, 3).Value) Then' }
    }),
    me({
      id: '9.10', due: '17:00', title: 'Catch the error with On Error GoTo', macroName: 'TotalLate', sheet: ESHEET_NA,
      code: ['Sub TotalLate()', '    Dim r As Long, days As Long, total As Double', '    ___', '    For r = 2 To ' + LAST_E, '        days = Cells(r, 3).Value', '        If days > 30 Then', '            total = total + Cells(r, 2).Value', '        End If', '    Next r', '    Range("F1").Value = total', '    Exit Sub', 'BadValue:', '    MsgBox "Row " & r & " is not a number: " & Cells(r, 3).Value', 'End Sub'],
      solutionLine: 'On Error GoTo BadValue', choices: ['On Error Resume Next', 'On Error GoTo BadValue', 'On Error GoTo 0'],
      intro: ['Collections wants the <b>total outstanding</b> of everything more than 30 days late, in <b>F1</b>.', 'The bad value is still in there. I do not want Excel\'s grey error box, and I do not want a wrong total either. A wrong total is worse, because it looks fine.', 'Let it tell me <b>which row</b> is bad, and stop. The message is already written at the bottom.', '@file'],
      ask: 'Write the line that sends any error to BadValue.',
      lesson: { idea: 'On Error GoTo sends the macro to your own message when a line fails.', teach: '<p><code>On Error GoTo BadValue</code>: from here on, if a line fails, the macro jumps to the label <code>BadValue:</code> instead of stopping with the grey box. Err.Number tells you which error it was.</p><p><code>Exit Sub</code> above the label keeps a normal run out of the error message. <code>On Error Resume Next</code> skips the failing line in silence: here the bad row would borrow the row above\'s days late, and the total would be quietly wrong.</p>', bridge: 'Like a rule in a procedure manual: when something is off, stop and report the line.' },
      replies: { pass: ['"Row 6 is not a number: n/a". Clear, and no wrong total went to collections.'], wrong: 'That hides the bad row. F1 has a total, and nobody was told about row 6.', stopped: 'The grey error box again. Excel says: <b>{stop}</b>' },
      hints: ['Errors should jump to the BadValue: label at the bottom.', 'On Error GoTo, then the label name.', 'On Error GoTo BadValue'],
      note: { fn: 'On Error GoTo', what: 'Jump to your own handler when a line fails. Exit Sub above the label keeps normal runs out.', shape: 'On Error GoTo BadValue … Exit Sub … BadValue:' }
    })
  );
  LIST.push({
    id: '9.11', chapter: 9, kind: 'excel', valuesOnly: true, from: 'lestari', due: '17:30', title: 'A button for the team, in real Excel', file: 'piutang_akhir_bulan.xlsx',
    cells: ESHEET, cols: ['A', 'B', 'C', 'D'], num: ['B', 'C'], dateCols: [], headRow: 1, first: 2, last: LAST_E, answerCell: 'D2', fill: { col: 'D', first: 2, last: LAST_E },
    wantValues: MONTH_END.map((r) => (r[2] > 90 ? 'LATE' : 'OK')), solution: '', rowReply: 'Row {row} says {got}, but {key} should be {want}. Did you type 90 in the InputBox?', keyCol: 'A',
    xstep: 'Add <b>MarkLateBy</b>, put a <b>button</b> on <b>Sheet1</b> that runs it, click it and type <b>90</b>, then save',
    intro: ['I am taking three days of leave next week. My first in two years.', 'The team needs MarkLateBy while I am away, and none of them will open the VBA editor. Please put a <b>button</b> on the sheet that runs it, in <b>real Excel</b>.', 'Then test it for me: click the button, type <b>90</b> for the bank, save it and send it back.', '@file'],
    ask: 'In Excel: a button that runs MarkLateBy, clicked with 90, then upload.',
    lesson: { idea: 'A button runs a macro with one click.', teach: '<p>Add MarkLateBy first: Alt+F11 (Mac: Tools, Macro, Visual Basic Editor), Insert, Module, paste this.</p>' + macroCode('9.8') + '<p>Show the <b>Developer</b> tab. Windows: File, Options, Customize Ribbon, tick Developer. Mac: Excel, Preferences, Ribbon &amp; Toolbar, tick Developer. Then Developer, Insert, <b>Button</b> under Form Controls (Mac: Developer, <b>Button</b>), draw it on Sheet1, pick <b>MarkLateBy</b> in Assign Macro, OK. Right-click it to rename it.</p><p>Click the button, type 90, then save twice. First as .xlsm for the team: that one keeps the macro. Then as .xlsx for Kicau: it checks the statuses in column D.</p>', bridge: 'Like a shortcut on the desktop: nobody needs to know what is behind it.' },
    replies: { pass: ['Received. Only Kepodang is past 90, which is what the bank said too.', 'That is Chapter 9. I am going to see my sister in Solo, and the laptop is staying here.'], wrong: '', typed: '' },
    after: 'Next is Chapter 10, the final report: join Rasa Kenari\'s falling sales with Bank Kenari\'s days late into an early-warning list.',
    note: { fn: 'A macro button', what: 'Developer, Insert, Button (Mac: Developer, Button), Assign Macro. One click for the whole team.', shape: 'Button → MarkLateBy' }
  });

  /* ---------- Chapter 10: The early-warning report ----------
     Both companies on one sheet: Rasa Kenari's net sales per distributor in May and October, and Bank Kenari's
     days late for the same distributors. A distributor is a warning when sales fell more than 10% AND it is more
     than 30 days late. The three planted in data.js since week one are the ones it finds. */
  const EW = D.earlyWarning();
  const E_FIRST = 5, E_LAST = E_FIRST + EW.length - 1;
  const ER = (c) => c + E_FIRST + ':' + c + E_LAST;
  const ECOLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  const RULE = '(' + ER('C') + '/' + ER('B') + '-1<-0.1)*(' + ER('E') + '>30)';
  function ewSheet(top, ans, alt) {
    const c = { A4: 'Distributor', B4: 'Net May (Rp)', C4: 'Net Oct (Rp)', D4: 'Days late May', E4: 'Days late Oct' };
    if (ans) c.F4 = ans;
    EW.forEach((e, i) => { const n = E_FIRST + i; c['A' + n] = e.distributor; c['B' + n] = e.net_may; c['C' + n] = e.net_oct; c['D' + n] = e.dpd_may; c['E' + n] = e.dpd_oct; });
    /* Kedasi Prima is late but growing: late alone is not a warning. */
    c['E' + (E_FIRST + EW.findIndex((e) => e.distributor === 'UD Kedasi Prima'))] = 40;
    if (alt) { const t = EW.findIndex((e) => e.distributor === 'CV Nuri Makmur'); c['E' + (E_FIRST + t)] = 35; c['C' + (E_FIRST + 2)] = Math.round(c['C' + (E_FIRST + 2)] * 0.5); }
    return Object.assign(c, top);
  }
  function ew(o) {
    const top = typeof o.top === 'function' ? o.top : () => (o.top || {});
    const fill = o.ansLabel ? { col: 'F', first: E_FIRST, last: E_LAST } : null;
    const spill = o.spillRows ? { anchor: 'G' + E_FIRST, cols: 1, rows: o.spillRows } : null;
    const base = ewSheet(top('base'), o.ansLabel, false), alt = ewSheet(top('alt'), o.ansLabel, true);
    return formula(Object.assign({
      chapter: 10, file: 'early_warning.xlsx', cols: ECOLS, num: ['B', 'C', 'D', 'E'], dateCols: [], first: E_FIRST, last: E_LAST,
      fill, spill, answerCell: spill ? 'G' + E_FIRST : fill ? 'F' + E_FIRST : 'B2',
      colRange: Object.fromEntries(ECOLS.map((c) => [c, ER(c)])), variantCells: { base, alt }, cells: base
    }, o, { top: undefined }));
  }
  LIST.push(
    ew({
      lead: 'citra', id: '10.1', from: 'g_dua', due: '09:00', title: 'Sales change, May to October', ansLabel: 'Sales change',
      intro: [{ sys: 'Citra created Rasa Kenari x Bank Kenari' }, { who: 'anton', t: 'Is this the sales group...' }, { who: 'lestari', t: 'Pak Anton, this is the chat with the bank.' }, { who: 'anton', t: 'Ah... good morning, bank.' }, 'Good morning. Rasa Kenari has shared its sales with us, and we have the loans. I would like to know if they tell the same story.', '@file', '<b>@{name}</b>, the sales side first. For each distributor: how much did <b>net sales change from May to October, as a %</b>? Column <b>F</b>, every row. A fall shows as negative.'],
      ask: 'October ÷ May − 1, every row, in column F.',
      lesson: { idea: 'A change in % is new ÷ old − 1.', teach: '<p><code>C5/B5-1</code>: −0.35 means sales fell 35%. Format it as a percentage in Excel.</p>', ex: [['=C5', 'October'], ['/B5-1', 'over May, minus 1.']], exFormula: '=C5/B5-1', exLabel: 'for the first distributor', bridge: 'Like a variance analysis: actual over prior, minus one.' },
      starter: '=', fnKey: 'C5/B5-1', chips: ['C5', '/B5', '-1'],
      solution: '=C5/B5-1', alts: ['=(C5-B5)/B5'],
      traps: [{ code: 'flipped', formula: '=B5/C5-1', title: 'Upside down', plain: 'New over old: October on top.', reply: 'Srigunting\'s sales <b>grew</b> by 400%? Pak Anton would have told us. October goes on top.' }, { code: 'rupiah', formula: '=C5-B5', title: 'That is rupiah', plain: 'That is the change in rupiah. Put it in brackets, then divide by May for a %.', reply: 'That is the change in rupiah. I need it as a <b>%</b> of May.' }],
      replies: { pass: ['Three of them fell hard.', { who: 'anton', t: 'Season...' }, 'We will see.'], frozen: 'One distributor\'s October sales were corrected, and your % stayed where it was.', typed: 'Typed percentages will not survive next month.' },
      note: { fn: '% change', what: 'new ÷ old − 1. Negative means a fall.', shape: '=C5/B5-1' },
      hints: ['New divided by old, minus 1.', 'October is C5, May is B5.', 'It looks like =C5/B5-1.']
    }),
    ew({
      lead: 'dimas', id: '10.2', from: 'g_dua', due: '09:45', title: 'Days late, the change', ansLabel: 'Days late change',
      intro: ['our turn. same distributors, same months, but days late', 'how many <b>more days late</b> is each one in <b>October than in May</b>? every row', '@file', { who: 'lestari', t: 'I have a feeling I know the first name already.' }],
      ask: 'October days late − May days late, every row.',
      lesson: { idea: 'A change in days is a plain subtraction.', teach: '<p><code>E5-D5</code>: positive means they slipped further behind.</p>', ex: [['=E5', 'October days late'], ['-D5', 'minus May.']], exFormula: '=E5-D5', exLabel: 'days for the first distributor', bridge: 'Like the movement column in an aging roll-forward.' },
      starter: '=', fnKey: 'E5-D5', chips: ['E5', '-D5'],
      solution: '=E5-D5', alts: ['=-(D5-E5)'],
      traps: [{ code: 'flipped', formula: '=D5-E5', title: 'Upside down', plain: 'October minus May.', reply: 'they got <b>better</b> by 95 days? I\'d love that. it\'s October minus May' }],
      replies: { pass: ['Kepodang, Pipit and Srigunting slipped badly. Kedasi Prima too, a little', { who: 'lestari', t: 'Kepodang. That was the name.' }, { who: 'citra', t: 'Bu Lestari, how long have you known?' }, { who: 'lestari', t: 'Since early August. We have written the reminder letter.' }, { sys: '4 minutes later' }, { who: 'anton', t: 'It is still in my car...' }], frozen: 'two distributors slipped this morning and your column didn\'t notice', typed: 'typed? these move every night' },
      note: { fn: 'Change in days', what: 'October − May. Positive means worse.', shape: '=E5-D5' },
      hints: ['October minus May.', 'E5 minus D5.', 'It looks like =E5-D5.']
    }),
    ew({
      lead: 'citra', id: '10.3', from: 'g_dua', due: '10:30', title: 'The warning flag', ansLabel: 'Flag',
      intro: [{ who: 'dimas', t: 'so the same three names are on both lists' }, { who: 'anton', t: 'Coincidence...' }, 'That is what a rule is for. A distributor is a <b>WARNING</b> when sales fell <b>more than 10%</b> AND it is <b>more than 30 days late</b> in October. Otherwise <b>OK</b>.', '@file', 'Both, not either. I do not want to frighten anyone over one bad month.'],
      ask: 'WARNING if sales change < −10% AND October days late > 30, else OK.',
      lesson: { idea: 'Put everything together: IF, AND, a % change and a comparison.', teach: '<p><code>IF(AND(C5/B5-1&lt;-0.1, E5&gt;30), "WARNING", "OK")</code>. Both signals must agree: one alone could be noise.</p>', ex: [['=AND(', 'Both true:'], ['C5/B5-1<-0.1,', 'sales fell more than 10%,'], ['E5>30)', 'and more than 30 days late?']], exFormula: '=AND(C5/B5-1<-0.1,E5>30)', exLabel: 'for the first distributor', bridge: 'Like an audit red flag that needs two indicators.' },
      starter: '=IF(AND(', fnKey: 'IF(AND(', chips: ['C5/B5-1<-0.1', ',E5>30)', ',"WARNING","OK")'],
      solution: '=IF(AND(C5/B5-1<-0.1,E5>30),"WARNING","OK")', alts: ['=IF(AND(C5/B5<0.9,E5>30),"WARNING","OK")', '=IF(OR(C5/B5-1>=-0.1,E5<=30),"OK","WARNING")'],
      traps: [{ code: 'or', formula: '=IF(OR(C5/B5-1<-0.1,E5>30),"WARNING","OK")', title: 'OR flags too many', plain: 'With OR, one signal alone is a warning. The rule needs both.', reply: 'CV Tekukur Rejeki and UD Kedasi Prima are warnings? One sells less but pays on time. The other is late but growing. It has to be <b>both</b>: AND.' }, { code: 'onlylate', formula: '=IF(E5>30,"WARNING","OK")', title: 'Only one signal', plain: 'Late alone is not enough. Add the sales test with AND.', reply: 'UD Kedasi Prima is late, but its sales grew 26%. Not a warning yet. The <b>sales have to fall too</b>.' }],
      replies: { pass: ['WARNING, WARNING, WARNING. Kepodang, Pipit and Srigunting.', { who: 'anton', t: '...' }, { who: 'anton', t: 'I will call them.' }], frozen: 'CV Nuri Makmur slipped to 35 days late this morning, and its sales fell 19%. It should be a WARNING now, and your flag did not change. Read both signals from the row.', typed: 'Typed flags will be wrong by next month.' },
      note: { fn: 'Early-warning flag', what: 'IF(AND(sales fell > 10%, days late > 30), "WARNING", "OK").', shape: '=IF(AND(C5/B5-1<-0.1,E5>30),"WARNING","OK")' },
      hints: ['Two tests, both must be true.', 'C5/B5-1<-0.1 and E5>30, inside AND, inside IF.', 'It looks like =IF(AND(C5/B5-1<-0.1,E5>30),"WARNING","OK").']
    }),
    ew({
      id: '10.4', from: 'dimas', due: '11:15', title: 'Count the warnings in one cell', top: { A2: 'Warnings' },
      intro: ['first slide for the committee: one number, alone, on a white page. very dramatic. Citra\'s idea', 'I offered a chart. she said that won\'t be needed', '@file', '<b>how many</b> distributors are warnings? sales down more than 10%, and more than 30 days late. one formula in <b>B2</b>, no helper column, they like to click on things'],
      ask: 'The number of warnings, in one formula, in <b>B2</b>.',
      lesson: { idea: 'SUMPRODUCT can count rows that pass several tests at once.', teach: '<p>Each test gives TRUE or FALSE per row. Multiplying two lists gives 1 only where both are true, and SUMPRODUCT adds them.</p><p><code>SUMPRODUCT((test 1)*(test 2))</code>.</p>', ex: [['=SUMPRODUCT(', 'Add up'], ['(' + ER('E') + '>30)*1)', '1 for each distributor more than 30 days late.']], exFormula: '=SUMPRODUCT((' + ER('E') + '>30)*1)', exLabel: 'distributors are more than 30 days late', bridge: 'Like a count of exceptions that meet two criteria.' },
      starter: '=SUMPRODUCT(', fnKey: 'SUMPRODUCT(', chips: ['(' + ER('C') + '/' + ER('B') + '-1<-0.1)', '*(' + ER('E') + '>30)', ')'],
      solution: '=SUMPRODUCT(' + RULE + ')', alts: ['=ROWS(FILTER(' + ER('A') + ',' + RULE + '))', '=SUM(' + RULE + ')'],
      traps: [{ code: 'onlylate', formula: '=COUNTIF(' + ER('E') + ',">30")', title: 'Only one signal', plain: 'That counts every distributor more than 30 days late, whether sales fell or not. Add the sales test.', reply: '{value} is everyone who\'s late. a warning needs the <b>sales to fall too</b>' }],
      replies: { pass: ['{value}. alone on a white page. it looks terrifying, which is correct', 'I put the chart on slide 2. it\'s small'], frozen: 'two distributors changed this morning and the count didn\'t', typed: 'typed? someone WILL click on it' },
      note: { fn: 'Counting with two tests', what: 'SUMPRODUCT((test 1)*(test 2)) counts the rows where both are true.', shape: '=SUMPRODUCT((C5:C18/B5:B18-1<-0.1)*(E5:E18>30))' },
      hints: ['Multiply two lists of TRUE/FALSE and add them.', '(C5:C18/B5:B18-1<-0.1)*(E5:E18>30) inside SUMPRODUCT.', 'It looks like =SUMPRODUCT((C5:C18/B5:B18-1<-0.1)*(E5:E18>30)).']
    }),
    ew({
      id: '10.5', from: 'anton', due: '13:00', title: 'List them with FILTER', spillRows: 14,
      intro: ['Citra told me how many... not who. She said "ask the analyst".', 'I also asked if the column could say "needs a hello" instead of WARNING... she said it only knows two words...', 'Fine... then I will go and say hello first. Before the bank does...', 'I need the <b>names</b> of the warning distributors... as a list that stays correct.', '@file', 'One formula in <b>G5</b>. If the list is ever empty, <b>"None"</b>... I look forward to that day. Thx, Anton'],
      ask: 'FILTER the names of the warning distributors into G5, "None" if empty.',
      lesson: { idea: 'The same two tests, used to filter a list.', teach: '<p><code>FILTER(names, (test 1)*(test 2), "None")</code> spills only the names that pass both tests. FILTER is in Excel 365 and Excel 2021 and later.</p>', ex: [['=FILTER(' + ER('A') + ',', 'The names'], ['(' + ER('E') + '>30),"None")', 'of those more than 30 days late, or None if there are none.']], exFormula: '=ROWS(FILTER(' + ER('A') + ',(' + ER('E') + '>30),"None"))', exLabel: 'names', bridge: 'Your watch list, always up to date.' },
      starter: '=FILTER(', fnKey: 'FILTER(', chips: [ER('A'), ',' + RULE, ',"None")'],
      solution: '=FILTER(' + ER('A') + ',' + RULE + ',"None")', alts: ['=FILTER(' + ER('A') + ',' + RULE + ')'],
      traps: [{ code: 'onlylate', formula: '=FILTER(' + ER('A') + ',' + ER('E') + '>30,"None")', title: 'Only one signal', plain: 'Add the sales test with *.', reply: 'That is everyone who is late... I only visit the ones whose <b>sales fell too</b>.' }],
      replies: { pass: ['Three names... Semarang, Malang and Palembang. I am booking the flights.', 'I have known these people for twenty years...'], frozen: 'The data changed... the list did not.', typed: 'Typed names do not update... and I am about to get on a plane.' },
      note: { fn: 'FILTER with two tests', what: 'FILTER(names, (test 1)*(test 2), "None"): a live watch list.', shape: '=FILTER(A5:A18,(C5:C18/B5:B18-1<-0.1)*(E5:E18>30),"None")' },
      hints: ['FILTER the names with both tests.', 'Names A5:A18; tests multiplied; "None" as the third part.', 'It looks like =FILTER(A5:A18,(C5:C18/B5:B18-1<-0.1)*(E5:E18>30),"None").']
    })
  );
  LIST.push(Object.assign(ew({
    id: '10.6', from: 'citra', due: '16:00', title: 'The final report, in real Excel', ansLabel: 'Flag',
    intro: ['The committee meets at four. They will not read a chat. They want a file from <b>real Excel</b> that they can forward to each other.', 'Download the sheet, put the <b>WARNING / OK</b> flag in column <b>F</b> with one formula copied down, save it and send it back.', '@file'],
    ask: 'In Excel: the warning flag in F5:F18, then upload.',
    lesson: { idea: 'Everything you learned, in one file.', teach: '<p>One formula in F5, the fill handle, save, upload. Add conditional formatting for WARNING if you like: it does not affect the upload.</p>', bridge: 'This is the report a real analyst sends.' },
    starter: '', fnKey: '', chips: [], solution: '=IF(AND(C5/B5-1<-0.1,E5>30),"WARNING","OK")', alts: [],
    rowReply: 'Row {row} says {got}, but {key} should be {want}.', keyCol: 'A',
    replies: { pass: ['Thank you, the committee has it. I have telephoned the three on WARNING. All three answered, and all three can still be helped.', 'This time the committee read as far as page two. Under the chart it said "as directed by Bu Citra".', 'I have changed that to Dimas\'s name.'], wrong: '', typed: 'The flags are typed in, not a formula. They will be wrong next month, and the committee keeps everything.' },
    note: { fn: 'The early-warning report', what: 'Sales from one company, days late from another, one rule, one formula.', shape: '=IF(AND(C5/B5-1<-0.1,E5>30),"WARNING","OK")' }
  }), { kind: 'excel', final: true }));

  /* ---------- Chapter 11: Real cases, across workbooks ----------
     Year-end at Rasa Kenari and Bank Kenari. Real work arrives in more than one file: the sales lines, the
     product master, the targets, the bank's loan book and the shipping rate card are separate workbooks, and a
     formula reaches into the others as Excel writes it: [master_produk.xlsx]Produk!$A$5:$D$16.
     Each sheet below has a base version and a next-day version. A request picks its own sheet (`main`, where
     the answer goes) and the other workbooks it has open (`open`). The engine gets the other sheets through
     the SHEETS key; the app draws a tab for every open workbook and sheet. */
  const SHEETS = Symbol.for('kenari.sheets'), MAIN = Symbol.for('kenari.main');
  const DB = D.build();
  const quote = (name) => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ? name : "'" + name.replace(/'/g, "''") + "'");
  /** How a formula in `fromBook` names a range on another sheet, the way Excel writes it. */
  const sheetRef = (fromBook, book, sheet) => (book === fromBook ? quote(sheet) + '!' : (/[^A-Za-z0-9_.]/.test(book + sheet) ? "'[" + book + ']' + sheet + "'!" : '[' + book + ']' + sheet + '!'));
  const engineName = (mainBook, book, sheet) => (book === mainBook ? sheet : book + '|' + sheet);

  const DIST11 = DB.distributors.map((d) => d.name);
  const REGIONS = ['Jabodetabek', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Bali Nusra', 'Sumatera', 'Sulawesi'];
  const REPS = ['Rudi', 'Wulan', 'Agus', 'Sinta'];
  /* Q4 achievement per distributor (net ÷ target). Exactly 1.2, 1 and 0.8 sit on the tier edges on purpose. */
  const ACH = [1.32, 1.2, 1.08, 1, 0.95, 0.86, 0.8, 0.74, 0.6, 1.15, 0.9, 1.02, 0.79, 1.25];
  const TARGET = [180, 150, 120, 140, 100, 90, 110, 80, 75, 160, 95, 130, 70, 105].map((m) => m * 1000000);

  const SHEET11 = {
    /* Product master: one row per SKU, and the category discounts on a second sheet. */
    Produk: { book: 'master_produk.xlsx', cols: ['A', 'B', 'C', 'D'], num: ['D'], first: 5, last: 16, build: (alt) => {
      const c = { A4: 'SKU', B4: 'Product', C4: 'Category', D4: 'Carton price (Rp)' };
      D.PRODUCTS.forEach((p, i) => { const n = 5 + i; c['A' + n] = p.sku; c['B' + n] = p.name; c['C' + n] = p.category; c['D' + n] = p.carton_price + (alt && i % 4 === 1 ? 6000 : 0); });
      return c;
    } },
    Diskon: { book: 'master_produk.xlsx', cols: ['A', 'B'], num: ['B'], first: 5, last: 8, build: (alt) => {
      const c = { A4: 'Category', B4: 'Discount %' };
      [['Noodles', 2], ['Coffee', alt ? 4 : 3], ['Sambal', alt ? 1 : 0], ['Soap', 5]].forEach(([k, v], i) => { c['A' + (5 + i)] = k; c['B' + (5 + i)] = v; });
      return c;
    } },
    /* Q4 targets by distributor, with the area and the sales rep. */
    Target: { book: 'target_2026.xlsx', cols: ['A', 'B', 'C', 'D'], num: ['D'], first: 5, last: 18, build: (alt) => {
      const c = { A4: 'Distributor', B4: 'Area', C4: 'Sales rep', D4: 'Q4 target (Rp)' };
      DB.distributors.forEach((d, i) => { const n = 5 + i; c['A' + n] = d.name; c['B' + n] = d.region; c['C' + n] = REPS[i % 4]; c['D' + n] = TARGET[i] + (alt && i === 4 ? 10000000 : 0); });
      return c;
    } },
    /* Q4 net sales per distributor, the summary everyone works from. */
    Ringkasan: { book: 'ringkasan_q4.xlsx', cols: ['A', 'B', 'C'], num: ['B'], first: 5, last: 18, build: (alt) => {
      const c = { A4: 'Distributor', B4: 'Net Q4 (Rp)' };
      DB.distributors.forEach((d, i) => { const n = 5 + i; c['A' + n] = d.name; c['B' + n] = Math.round(TARGET[i] * ACH[i]) + (alt && i === 2 ? 15000000 : 0) - (alt && i === 7 ? 6000000 : 0); });
      return c;
    } },
    /* Bank Kenari's loan book, one facility per distributor. */
    Pinjaman: { book: 'buku_pinjaman.xlsx', cols: ['A', 'B', 'C', 'D', 'E', 'F', 'G'], num: ['C', 'D', 'E'], first: 5, last: 18, build: (alt) => {
      const c = { A4: 'Facility', B4: 'Distributor', C4: 'Limit (Rp)', D4: 'Outstanding (Rp)', E4: 'Days late', F4: 'Restructured', G4: 'Region' };
      const DPD = [0, 0, 45, 0, 95, 15, 130, 0, 200, 0, 75, 0, 35, 150];
      const RES = ['N', 'N', 'N', 'Y', 'N', 'N', 'Y', 'N', 'N', 'N', 'Y', 'N', 'N', 'Y'];
      const USE = [0.66, 0.46, 0.92, 0.55, 0.97, 0.71, 0.88, 0.3, 0.99, 0.62, 0.81, 0.97, 0.58, 0.9];
      DB.distributors.forEach((d, i) => {
        const n = 5 + i, f = DB.facilities.find((x) => x.distributor === d.name);
        const limit = f ? f.limit : 75000000;
        c['A' + n] = 'F' + String(101 + i); c['B' + n] = d.name; c['C' + n] = limit; c['D' + n] = Math.round(limit * USE[i] / 100000) * 100000;
        c['E' + n] = DPD[i] + (alt && i === 5 ? 50 : 0) + (alt && i === 0 ? 31 : 0); c['F' + n] = RES[i]; c['G' + n] = d.region;
      });
      return c;
    } },
    /* Shipping rate card: rupiah per carton, by region down and category across. */
    Tarif: { book: 'tarif_kirim.xlsx', cols: ['A', 'B', 'C', 'D', 'E'], num: ['B', 'C', 'D', 'E'], first: 5, last: 11, build: (alt) => {
      const c = { A4: 'Region', B4: 'Noodles', C4: 'Coffee', D4: 'Sambal', E4: 'Soap' };
      const base = [1500, 2000, 2500, 2500, 4500, 5000, 6500];
      REGIONS.forEach((r, i) => { const n = 5 + i; c['A' + n] = r; ['B', 'C', 'D', 'E'].forEach((col, k) => { c[col + n] = base[i] + k * 500 + (alt && i >= 5 ? 750 : 0); }); });
      return c;
    } },
    /* Q4 sales lines: date, distributor, SKU, cartons. */
    Penjualan: { book: 'penjualan_q4.xlsx', cols: ['A', 'B', 'C', 'D', 'E'], num: ['D'], dateCols: ['A'], first: 5, last: 22, build: (alt) => {
      const c = { A4: 'Date', B4: 'Distributor', C4: 'SKU', D4: 'Cartons' };
      const picks = [];
      for (let i = 0; picks.length < 18; i += 7) { const sale = DB.sales[(i * 3) % DB.sales.length]; if (!picks.some((x) => x.invoice === sale.invoice)) picks.push(sale); }
      picks.sort((a, b) => ((+a.date.slice(5, 7) - 5) % 3 * 100 + +a.date.slice(8, 10)) - ((+b.date.slice(5, 7) - 5) % 3 * 100 + +b.date.slice(8, 10)));
      picks.forEach((sale, i) => { const n = 5 + i; c['A' + n] = D.toSerial('2026-' + String(10 + ((+sale.date.slice(5, 7) - 5) % 3)) + '-' + sale.date.slice(8, 10)); c['B' + n] = sale.distributor; c['C' + n] = sale.sku; c['D' + n] = sale.cartons; });
      if (alt) { c.C7 = c.C7 === 'SRW-SER' ? 'MLK-GOR' : 'SRW-SER'; c.D9 += 12; c.C14 = c.C14 === 'KSJ-ARE' ? 'SNY-IJO' : 'KSJ-ARE'; }
      return c;
    } },
    /* Bank Kenari's late-fee rules, a second sheet in the loan book's workbook. */
    Aturan: { book: 'buku_pinjaman.xlsx', cols: ['A', 'B'], num: ['B'], first: 5, last: 7, build: (alt) => {
      return { A4: 'Rule', B4: 'Value', A5: 'Grace days', B5: alt ? 5 : 7, A6: 'Fee per day late (%)', B6: 0.1, A7: 'Fee cap (Rp)', B7: alt ? 4000000 : 5000000 };
    } },
    /* A blank memo: the inputs go in rows 1 to 2 and the answer in B3 or below. */
    Memo: { book: 'memo_risiko.xlsx', cols: ['A', 'B', 'C', 'D'], num: [], first: 5, last: 5, build: () => ({}) },
    /* Orders waiting for credit approval. */
    Order: { book: 'persetujuan_order.xlsx', cols: ['A', 'B', 'C'], num: ['B'], first: 5, last: 14, build: (alt) => {
      const c = { A4: 'Distributor', B4: 'Order value (Rp)' };
      [0, 1, 2, 3, 4, 5, 7, 9, 11, 12].forEach((di, i) => { c['A' + (5 + i)] = DB.distributors[di].name; c['B' + (5 + i)] = [12, 8, 4, 30, 6, 9, 15, 20, 2, 11][i] * 1000000 + (alt && i === 1 ? 25000000 : 0); });
      return c;
    } }
  };

  /** Where a sheet's data starts and ends, as an absolute range Excel would write from `fromBook`. */
  const range11 = (fromBook, name, col) => { const S = SHEET11[name]; return sheetRef(fromBook, S.book, name) + '$' + col + '$' + S.first + ':$' + col + '$' + S.last; };
  const table11 = (fromBook, name, c1, c2) => { const S = SHEET11[name]; return sheetRef(fromBook, S.book, name) + '$' + c1 + '$' + S.first + ':$' + c2 + '$' + S.last; };

  /**
   * A Chapter 11 request. `main` is the sheet the answer goes on, `open` the other sheets it can see.
   * `ansLabel` makes it a column request, typed in the first row and filled down; otherwise the answer is a
   * single cell (`answerCell`, default B2) with `top` filling rows 1 to 3.
   */
  function real(o) {
    const M = SHEET11[o.main];
    const top = typeof o.top === 'function' ? o.top : () => (o.top || {});
    const ansCol = o.ansCol || M.cols[M.cols.length - 1];
    const fill = o.ansLabel ? { col: ansCol, first: M.first, last: M.last } : null;
    const mainCols = fill && !M.cols.includes(ansCol) ? M.cols.concat(ansCol) : (o.cols || M.cols);
    const make = (v) => {
      const c = Object.assign(M.build(v === 'alt'), top(v));
      if (o.ansLabel) c[ansCol + '4'] = o.ansLabel;
      if (o.edit) o.edit(c, v);
      c[MAIN] = o.main;
      c[SHEETS] = (o.open || []).map((name) => { const S = SHEET11[name]; const sc = S.build(v === 'alt'); if (o.editOpen) o.editOpen(name, sc, v); return { name: engineName(M.book, S.book, name), cells: sc }; });
      return c;
    };
    const base = make('base'), alt = make('alt');
    const books = [];
    for (const name of [o.main].concat(o.open || [])) {
      const S = SHEET11[name];
      let b = books.find((x) => x.file === S.book);
      if (!b) { b = { file: S.book, sheets: [] }; books.push(b); }
      b.sheets.push({ name, cols: name === o.main ? mainCols : S.cols, num: S.num, dateCols: S.dateCols || [], first: S.first, last: S.last, prefix: sheetRef(M.book, S.book, name), main: name === o.main });
    }
    const cols = mainCols;
    return formula(Object.assign({
      chapter: 11, file: M.book, sheetName: o.main, books, cols, num: M.num, dateCols: M.dateCols || [], first: M.first, last: M.last,
      fill, answerCell: fill ? fill.col + M.first : (o.answerCell || 'B2'),
      colRange: Object.fromEntries(M.cols.map((c) => [c, c + M.first + ':' + c + M.last])),
      variantCells: { base, alt }, cells: base
    }, o, { top: undefined, main: undefined, open: undefined, edit: undefined, editOpen: undefined }));
  }

  const PROD = (fromBook) => table11(fromBook, 'Produk', 'A', 'D');
  LIST.push(
    real({
      id: '11.1', from: 'bayu', due: '08:30', title: 'Prices from another workbook', main: 'Penjualan', open: ['Produk'], ansLabel: 'Value (Rp)',
      intro: ['pagi {name}. year-end. everything is in separate files now, somebody read an article', 'the Q4 sales lines are in <b>penjualan_q4.xlsx</b>. carton prices live in <b>master_produk.xlsx</b>. both are open', '@file', 'column <b>E</b>: what is each line worth? <b>cartons × the carton price</b> from the product master'],
      ask: 'Cartons × the carton price from master_produk.xlsx, every line, in column E.',
      lesson: {
        idea: 'A formula can read another open workbook. Excel writes the file name in square brackets.',
        teach: '<p>Start the formula in this file, then tap the other workbook\'s tab and pick the range. Excel writes it as <code>[master_produk.xlsx]Produk!$A$5:$D$16</code>: the file, the sheet, then the cells, already pinned with $.</p><p>If the other file is closed, Excel adds its folder too. The formula still works, and Excel asks to update the link when you open the file.</p>',
        ex: [['=VLOOKUP("KSJ-ARE",', 'Look for this SKU'], [PROD('penjualan_q4.xlsx') + ',', 'in the product master, another workbook,'], ['4,', 'bring back column 4, the carton price,'], ['FALSE)', 'exact match only.']],
        exFormula: '=VLOOKUP("KSJ-ARE",' + PROD('penjualan_q4.xlsx') + ',4,FALSE)', exLabel: 'rupiah per carton of Kopi Sekejap Gula Aren',
        bridge: 'Like a journal that takes its prices from a separate price list file instead of copying them in.'
      },
      starter: '=D5*VLOOKUP(', fnKey: 'VLOOKUP(', chips: ['D5*', 'C5', PROD('penjualan_q4.xlsx'), ',4', ',FALSE)'],
      solution: '=D5*VLOOKUP(C5,' + PROD('penjualan_q4.xlsx') + ',4,FALSE)',
      alts: ['=VLOOKUP(C5,' + PROD('penjualan_q4.xlsx') + ',4,FALSE)*D5', '=D5*XLOOKUP(C5,' + range11('penjualan_q4.xlsx', 'Produk', 'A') + ',' + range11('penjualan_q4.xlsx', 'Produk', 'D') + ')', '=D5*INDEX(' + range11('penjualan_q4.xlsx', 'Produk', 'D') + ',MATCH(C5,' + range11('penjualan_q4.xlsx', 'Produk', 'A') + ',0))'],
      traps: [
        { code: 'price', formula: '=VLOOKUP(C5,' + PROD('penjualan_q4.xlsx') + ',4,FALSE)', title: 'That is the price of one carton', plain: 'Multiply the carton price by the cartons in D5.', reply: 'Rp {value} for the whole line? that\'s one carton. times the <b>cartons</b> in column D' },
        { code: 'col', formula: '=D5*VLOOKUP(C5,' + PROD('penjualan_q4.xlsx') + ',3,FALSE)', title: 'Column 3 is the category', plain: 'Count the columns of the product master from A: SKU 1, Product 2, Category 3, Carton price 4.', reply: '#VALUE! everywhere. column 3 of the master is the <b>category</b>, that\'s a word. the price is column <b>4</b>' },
        { code: 'nodollar', formula: '=D5*VLOOKUP(C5,[master_produk.xlsx]Produk!A5:D16,4,FALSE)', title: 'The product master slid down', plain: 'Copied down, A5:D16 became A6:D17 and so on, and the first products fell out of the table. Keep the $ Excel adds: $A$5:$D$16.', reply: 'further down it says #N/A. when you copy, the range in the other file slides too. keep the <b>$</b>' }
      ],
      replies: { pass: ['every line has a value, straight from the master', 'marketing changes a price, i fix one box, done. ok the article had a point', 'more than half the value is soap btw. told yoga, thought he\'d sulk', 'he said "Already on slide 1. Big font"'], frozen: 'marketing updated three prices in the master this morning. your values didn\'t get the memo', typed: 'typed values won\'t follow the master file bos' },
      note: { fn: 'Another workbook', what: 'Refer to an open workbook by tapping it. Excel writes [file.xlsx]Sheet!$A$1, pinned with $.', shape: '=D5*VLOOKUP(C5,[master_produk.xlsx]Produk!$A$5:$D$16,4,FALSE)' },
      hints: ['Cartons in D5 times the carton price of the SKU in C5. The price is in the other workbook.', 'Tap the master_produk.xlsx tab: the table is $A$5:$D$16 and the price is its 4th column.', 'It looks like =D5*VLOOKUP(C5,[master_produk.xlsx]Produk!$A$5:$D$16,4,FALSE).']
    })
  );
  LIST.push(
    (() => {
      const P = PROD('penjualan_q4.xlsx');
      const DK = table11('penjualan_q4.xlsx', 'Diskon', 'A', 'B');
      const PA = range11('penjualan_q4.xlsx', 'Produk', 'A'), PC = range11('penjualan_q4.xlsx', 'Produk', 'C'), PD = range11('penjualan_q4.xlsx', 'Produk', 'D');
      const DA = range11('penjualan_q4.xlsx', 'Diskon', 'A'), DBC = range11('penjualan_q4.xlsx', 'Diskon', 'B');
      const PRICE = 'VLOOKUP(C5,' + P + ',4,FALSE)';
      const CAT = 'VLOOKUP(C5,' + P + ',3,FALSE)';
      const DISC = 'VLOOKUP(' + CAT + ',' + DK + ',2,FALSE)';
      const SOL = '=D5*' + PRICE + '*(1-' + DISC + '/100)';
      return real({
        id: '11.2', from: 'tika', due: '09:15', title: 'Net after the category discount', main: 'Penjualan', open: ['Produk', 'Diskon'], ansLabel: 'Net (Rp)',
        intro: ['pagi {name}, Q4 closing, it\'s 9 and I\'m on coffee number two', 'cartons × carton price is only the gross. last year I reported the gross as the net and had to write a very humble email. so I need the <b>net</b>, after the category discount', 'the discounts are on the <b>Diskon</b> sheet of master_produk.xlsx, one row per category. a 3 there means 3%', '@file', 'the sales lines only know the SKU. on <b>Produk</b>, the SKU gives you the category (3rd column) and the carton price (4th). on <b>Diskon</b>, the category gives you the discount (2nd column)', 'column <b>E</b>, every line: <b>cartons × carton price × (1 − discount % ÷ 100)</b>'],
        ask: 'Net (Rp) = cartons × carton price × (1 − the category\'s discount % ÷ 100), every line, in column E.',
        lesson: {
          idea: 'A lookup can feed another lookup: the answer of the first one is what the second one looks for.',
          teach: '<p>A sales line only knows its SKU. <code>VLOOKUP(C5,' + P + ',3,FALSE)</code> turns the SKU into its category.</p>' +
            '<p>Put that whole lookup where the second VLOOKUP expects the value to find: <code>VLOOKUP(VLOOKUP(C5,…,3,FALSE),' + DK + ',2,FALSE)</code>. Excel works from the inside out: SKU to category, category to discount.</p>' +
            '<p>Diskon stores 3 for 3%, so divide by 100. Keep the brackets so the discount comes off the whole line: <code>D5*price*(1-discount/100)</code>.</p>',
          ex: [['=VLOOKUP(', 'Look for'], ['VLOOKUP("KSJ-ARE",' + P + ',3,FALSE),', 'the category of this SKU,'], [DK + ',', 'in the discount table,'], ['2,FALSE)', 'and bring back column 2, the discount %.']],
          exFormula: '=VLOOKUP(VLOOKUP("KSJ-ARE",' + P + ',3,FALSE),' + DK + ',2,FALSE)', exLabel: '% discount on Kopi Sekejap Gula Aren, a Coffee',
          bridge: 'Like a two-step mapping in the ledger: the item code gives the product group, and the group gives its trade discount rate.'
        },
        starter: '=D5*VLOOKUP(', fnKey: 'VLOOKUP(', chips: ['D5*', 'C5', P, ',4', ',3', ',FALSE)', '*(1-', DK, ',2', '/100)'],
        solution: SOL,
        alts: [
          '=' + PRICE + '*D5*(1-' + DISC + '/100)',
          '=D5*' + PRICE + '*(100-' + DISC + ')/100',
          '=D5*VLOOKUP(C5,' + P + ',4,0)*(1-VLOOKUP(VLOOKUP(C5,' + P + ',3,0),' + DK + ',2,0)/100)',
          '=D5*XLOOKUP(C5,' + PA + ',' + PD + ')*(1-XLOOKUP(XLOOKUP(C5,' + PA + ',' + PC + '),' + DA + ',' + DBC + ')/100)',
          '=D5*INDEX(' + PD + ',MATCH(C5,' + PA + ',0))*(1-INDEX(' + DBC + ',MATCH(INDEX(' + PC + ',MATCH(C5,' + PA + ',0)),' + DA + ',0))/100)',
          '=LET(price,' + PRICE + ',cat,' + CAT + ',disc,VLOOKUP(cat,' + DK + ',2,FALSE),D5*price*(1-disc/100))'
        ],
        traps: [
          { code: 'nodiv', formula: '=D5*' + PRICE + '*(1-' + DISC + ')', title: 'The % was not divided by 100', plain: 'Diskon stores 3 for 3%. 1 − 3 is −2, so every line with a discount turns negative. Divide the discount by 100 first: (1-…/100).', reply: 'Rp {value}? negative? the Diskon sheet says <b>3</b> for 3%, so it needs <b>÷ 100</b> before you take it off' },
          { code: 'gross', formula: '=D5*' + PRICE, title: 'That is the gross, before the discount', plain: 'Cartons × carton price is the gross. Take the category discount off: ×(1 − discount % ÷ 100).', reply: 'Rp {value} is the gross. that\'s last year\'s email. net is <b>after</b> the category discount from Diskon' },
          { code: 'sku', formula: '=D5*' + PRICE + '*(1-VLOOKUP(C5,' + DK + ',2,FALSE)/100)', title: 'Diskon found no match', plain: 'Diskon lists categories (Noodles, Coffee, Sambal, Soap), not SKU codes. Find the category first with VLOOKUP(C5,…,3,FALSE), then look that up in Diskon. End every VLOOKUP with FALSE so it matches exactly.', reply: '#N/A. the Diskon sheet only knows <b>categories</b> like Coffee, not SKU codes. is the category coming from Produk first?' },
          { code: 'brackets', formula: '=D5*' + PRICE + '*1-' + DISC + '/100', title: 'The brackets went missing', plain: 'Without brackets, Excel multiplies first and then subtracts the discount ÷ 100, a few hundredths of a rupiah, from the total. Wrap it: *(1-…/100).', reply: 'Rp {value}, that\'s the gross minus a few hundredths of a rupiah. put <b>(1 − discount ÷ 100)</b> in brackets so the whole line gets the discount' }
        ],
        replies: { pass: ['the first line nets Rp {value} after the 3% Coffee discount, same as my calculator', 'no humble emails this year', 'sent it. Bu Ratna wrote back "Who made this."', 'I said you did. and I confessed, all the old ones I added up by hand, on Sundays', 'she said "I know. They were always saved on a Sunday."'], frozen: 'marketing moved Coffee to 4% and Sambal to 1% this morning, and your net didn\'t follow', typed: 'typed values won\'t follow the discounts, and there WILL be more discounts' },
        note: { fn: 'Lookup inside a lookup', what: 'The inner VLOOKUP turns the SKU into a category. The outer one turns the category into its discount.', shape: SOL },
        hints: [
          'Three things multiply: the cartons, the carton price, and (1 − discount ÷ 100). The discount needs the category first.',
          'The price is VLOOKUP(C5,' + P + ',4,FALSE) and the category is the same lookup with 3. Look the category up in ' + DK + ', column 2, then ÷ 100.',
          'It looks like ' + SOL + '.'
        ]
      });
    })(),
    (() => {
      const BK = 'penjualan_q4.xlsx';
      const T = table11(BK, 'Pinjaman', 'A', 'B');
      const T7 = table11(BK, 'Pinjaman', 'A', 'G');
      const FA = range11(BK, 'Pinjaman', 'A'), FB = range11(BK, 'Pinjaman', 'B');
      const LOOK = 'VLOOKUP(B1,' + T + ',2,FALSE)';
      return real({
        id: '11.3', from: 'citra', due: '10:15', title: 'A borrower\'s real sales', main: 'Penjualan', open: ['Pinjaman'],
        top: (v) => ({ A1: 'Facility', B1: v === 'alt' ? 'F114' : 'F111', A2: 'Cartons in Q4' }),
        /* Next day only: line 5 is rebooked to UD Kedasi Prima, the F114 borrower, so its lines sit on row 5 and row 22. A range that drops the first or last row then misses cartons. */
        edit: (c, v) => { if (v === 'alt') c.B5 = 'UD Kedasi Prima'; },
        intro: ['Felix says this borrower is good people. Felix says that about everyone, so I check.', 'Before we renew a facility, I want to see that they really sell. Rasa Kenari shared its Q4 sales lines, <b>penjualan_q4.xlsx</b>. Our loan book, <b>buku_pinjaman.xlsx</b>, is open too.', '@file', 'I type a facility number in <b>B1</b>. The sales lines only know distributor names, so the loan book has to tell you who owns that facility.', 'In <b>B2</b>: the <b>total cartons</b> in the sales lines for that distributor. One formula, so I can type the next facility and keep going.'],
        ask: 'Total cartons in the sales lines for the distributor that owns the facility in B1, in <b>B2</b>.',
        lesson: {
          idea: 'The criteria of a SUMIF can be another formula. A VLOOKUP turns the facility number into the name SUMIF needs.',
          teach: '<p><code>SUMIF(B5:B22, name, D5:D22)</code> adds the cartons on the rows where column B shows that name. Typed in, the name answers one borrower only.</p><p>Now put a lookup where the name goes: <code>=SUMIF(names, VLOOKUP(…), cartons)</code>. The VLOOKUP reads the facility in B1 and brings back column 2 of the loan book, the distributor. Excel works from the inside out: first the VLOOKUP finds the name, then SUMIF adds the cartons for it.</p>',
          ex: [['=SUMIF(B5:B22,', 'In the distributor column of the sales lines,'], ['"UD Kedasi Prima",', 'find this name,'], ['D5:D22)', 'and add the cartons on those rows.']],
          exFormula: '=SUMIF(B5:B22,"UD Kedasi Prima",D5:D22)', exLabel: 'cartons for UD Kedasi Prima, with the name typed in',
          bridge: 'Like tracing a loan account number to the customer name, then footing that customer in the sales subledger.'
        },
        starter: '=SUMIF(', fnKey: 'SUMIF(', chips: ['B5:B22,', 'VLOOKUP(B1,', T, ',2,FALSE)', ',D5:D22)'],
        solution: '=SUMIF(B5:B22,' + LOOK + ',D5:D22)',
        alts: [
          '=SUMIF($B$5:$B$22,VLOOKUP($B$1,' + T7 + ',2,FALSE),$D$5:$D$22)',
          '=SUMIFS(D5:D22,B5:B22,' + LOOK + ')',
          '=SUMIF(B5:B22,XLOOKUP(B1,' + FA + ',' + FB + '),D5:D22)',
          '=SUMIF(B5:B22,INDEX(' + FB + ',MATCH(B1,' + FA + ',0)),D5:D22)',
          '=LET(owner,' + LOOK + ',SUMIF(B5:B22,owner,D5:D22))',
          '=SUMPRODUCT((B5:B22=' + LOOK + ')*D5:D22)',
          '=SUM(FILTER(D5:D22,B5:B22=' + LOOK + '))'
        ],
        frozenTry: '=SUMIF(B5:B22,"CV Bangau Sejahtera",D5:D22)',
        traps: [
          { code: 'col', formula: '=SUMIF(B5:B22,VLOOKUP(B1,' + T7 + ',3,FALSE),D5:D22)', title: 'SUMIF found nothing to add', plain: 'A total of 0 means no line matched, or nothing was added. The criteria has to be a distributor name: in the loan book, Facility is column 1 and Distributor is column 2. Then check the order: names B5:B22 first, cartons D5:D22 last.', reply: '{value} cartons? I nearly called their director. Check two things. The criteria is a distributor <b>name</b>, column <b>2</b> of the loan book. And the cartons, <b>D5:D22</b>, go last.' },
          { code: 'dates', formula: '=SUMIF(B5:B22,' + LOOK + ',A5:A22)', title: 'Those are dates added up', plain: 'The third part of SUMIF is what gets added. Column A holds the dates. The cartons are in D5:D22.', reply: '{value} cartons? Nobody has a warehouse that big. You added the <b>dates</b> in column A. Cartons are column <b>D</b>.' },
          { code: 'count', formula: '=COUNTIF(B5:B22,' + LOOK + ')', title: 'That counts the lines', plain: 'COUNTIF counts how many sales lines match. Citra needs the cartons on those lines added up: SUMIF, with D5:D22 as the third part.', reply: '{value} cartons in a whole quarter? That is how many <b>sales lines</b> they had. I need the <b>cartons</b> on those lines, added up.' },
          { code: 'name', formula: '=' + LOOK, title: 'That is the borrower, not the cartons', plain: 'This VLOOKUP finds who owns the facility, which is the first step. Now use it as the criteria of a SUMIF that adds their cartons.', reply: 'Yes, {value} owns F111. That is half of it. Now their <b>cartons</b>, added up, with this name as the SUMIF criteria.' }
        ],
        replies: {
          pass: ['Restructured, 75 days late, and still {value} cartons in Q4. They sell. The problem is cash, not demand.', 'Felix was right, this once. I will not be telling him.'],
          frozen: 'I put F114 in B1 and got the wrong total. A typed name works for one borrower only. Let a VLOOKUP read B1, and add up every sales line, rows 5 to 22.',
          typed: 'A typed total is right for exactly one borrower. I need a formula that reads B1.'
        },
        note: { fn: 'SUMIF with a lookup inside', what: 'VLOOKUP turns a code into a name, and SUMIF adds the rows for that name. Excel works from the inside out.', shape: '=SUMIF(B5:B22,VLOOKUP(B1,[buku_pinjaman.xlsx]Pinjaman!$A$5:$B$18,2,FALSE),D5:D22)' },
        hints: [
          'Two steps in one formula: find the distributor that owns the facility in B1, then add their cartons.',
          'The name comes from VLOOKUP(B1,[buku_pinjaman.xlsx]Pinjaman!$A$5:$B$18,2,FALSE). Use it as the criteria of a SUMIF over B5:B22 that adds D5:D22.',
          'It looks like =SUMIF(B5:B22,VLOOKUP(B1,[buku_pinjaman.xlsx]Pinjaman!$A$5:$B$18,2,FALSE),D5:D22).'
        ]
      });
    })(),
    (() => {
      const BOOK = 'ringkasan_q4.xlsx';
      const T = table11(BOOK, 'Target', 'A', 'D');
      const ACH = 'B5/VLOOKUP(A5,' + T + ',4,FALSE)';
      const FLIP = 'VLOOKUP(A5,' + T + ',4,FALSE)/B5';
      const tiers = (a, ge) => 'IF(' + a + ge + '1.2,5%,IF(' + a + ge + '1,3%,IF(' + a + ge + '0.8,1%,0)))';
      const SOLUTION = '=B5*' + tiers(ACH, '>=');
      return real({
        id: '11.4', from: 'anton', due: '11:45', title: 'Commission tiers with nested IF', main: 'Ringkasan', open: ['Target'], ansLabel: 'Commission (Rp)',
        intro: ['Siang {name}... Q4 commission. The most popular email I send all year...', 'Net Q4 is in <b>ringkasan_q4.xlsx</b>, the Q4 targets are in <b>target_2026.xlsx</b>... both open.', '@file', 'Achievement = <b>Net Q4 ÷ that distributor\'s Q4 target</b>.', 'Rate: at least 120% = 5% · at least 100% = 3% · at least 80% = 1% · below 80% = 0.', 'Commission = <b>Net Q4 × rate</b>, in rupiah. Column <b>C</b>, every distributor.', 'Three of them landed exactly on a line... on the line counts. They will call me if it does not. Thx, Anton'],
        ask: 'Commission in column C: Net Q4 × 5%, 3%, 1% or 0, for an achievement (Net Q4 ÷ Q4 target) of at least 120%, at least 100%, at least 80%, or below 80%.',
        lesson: {
          idea: 'A nested IF picks a tier. Test the highest tier first, because the first true test wins.',
          teach: '<p><b>1. The achievement.</b> <code>B5/VLOOKUP(A5,' + T + ',4,FALSE)</code>: this file\'s net over the other file\'s target.</p><p><b>2. The rate, top tier first.</b> <code>IF(ach&gt;=1.2, 5%, IF(ach&gt;=1, 3%, IF(ach&gt;=0.8, 1%, 0)))</code>, with the achievement where it says ach. A distributor at 130% passes the first test and stops there. Start from 80% instead and everyone above it stops at 1%. "At least" means <code>&gt;=</code>, so exactly 100% earns 3%.</p><p><b>3. The rupiah.</b> Put <code>B5*</code> in front of the IF. If the formula feels long, <code>LET(ach, …, …)</code> names the achievement once. LET is in Excel 365 and Excel 2021 and later.</p>',
          ex: [['=50000000*', 'Rp 50 million of sales, times'], ['IF(0.95>=1.2,5%,', 'at least 120%? No, go on,'], ['IF(0.95>=1,3%,', 'at least 100%? No, go on,'], ['IF(0.95>=0.8,1%,0)))', 'at least 80%? Yes: 1%.']],
          exFormula: '=50000000*IF(0.95>=1.2,5%,IF(0.95>=1,3%,IF(0.95>=0.8,1%,0)))', exLabel: 'rupiah of commission on Rp 50 million at 95% of target',
          bridge: 'Like accruing a sales bonus: find the band from achievement, then apply its rate to the sales.'
        },
        starter: '=B5*IF(', fnKey: 'IF(', chips: [ACH, '>=1.2,5%,', '>=1,3%,', '>=0.8,1%,0)))', T],
        solution: SOLUTION,
        alts: [
          '=LET(ach,' + ACH + ',B5*IF(ach>=1.2,5%,IF(ach>=1,3%,IF(ach>=0.8,1%,0))))',
          '=B5*IFS(' + ACH + '>=1.2,5%,' + ACH + '>=1,3%,' + ACH + '>=0.8,1%,TRUE,0)',
          '=LET(ach,' + ACH + ',B5*IFS(ach>=1.2,5%,ach>=1,3%,ach>=0.8,1%,TRUE,0))',
          '=IF(' + ACH + '>=1.2,B5*5%,IF(' + ACH + '>=1,B5*3%,IF(' + ACH + '>=0.8,B5*1%,0)))',
          '=B5*IF(' + ACH + '>=1.2,0.05,IF(' + ACH + '>=1,0.03,IF(' + ACH + '>=0.8,0.01,0)))',
          '=B5*IF(' + ACH + '<0.8,0,IF(' + ACH + '<1,1%,IF(' + ACH + '<1.2,3%,5%)))',
          '=LET(ach,B5/XLOOKUP(A5,' + range11(BOOK, 'Target', 'A') + ',' + range11(BOOK, 'Target', 'D') + '),B5*IF(ach>=1.2,5%,IF(ach>=1,3%,IF(ach>=0.8,1%,0))))',
          '=LET(ach,B5/INDEX(' + range11(BOOK, 'Target', 'D') + ',MATCH(A5,' + range11(BOOK, 'Target', 'A') + ',0)),B5*IF(ach>=1.2,5%,IF(ach>=1,3%,IF(ach>=0.8,1%,0))))',
          '=B5*IF(' + ACH + '>=120%,5%,IF(' + ACH + '>=100%,3%,IF(' + ACH + '>=80%,1%,0)))',
          '=B5*XLOOKUP(' + ACH + ',{0,0.8,1,1.2},{0,0.01,0.03,0.05},,-1)'
        ],
        traps: [
          { code: 'order', formula: '=B5*IF(' + ACH + '>=0.8,1%,IF(' + ACH + '>=1,3%,IF(' + ACH + '>=1.2,5%,0)))', title: 'Everyone from 80% up gets 1%', plain: 'IF stops at the first test that is true. 132% is also at least 80%, so testing 80% first gives everyone above it 1%. Test the highest tier first: 120%, then 100%, then 80%.', reply: 'CV Nuri Makmur hit 132% and gets 1%... my best distributor. Check the top tier first: <b>120%</b>, then 100%, then 80%.' },
          { code: 'edge', formula: '=B5*' + tiers(ACH, '>'), title: 'On the line counts', plain: '"At least 120%" includes exactly 120%. With > the three distributors on the line drop a tier. Use >= in every test.', reply: 'UD Jalak Sentosa hit exactly 120% and gets 3%... the scheme says <b>at least</b>. Use <b>&gt;=</b>.' },
          { code: 'rate', formula: '=' + tiers(ACH, '>='), title: 'That is the rate, not rupiah', plain: 'The IF gives the rate: 5%, 3%, 1% or 0. Multiply it by Net Q4 in B5 for the commission in rupiah.', reply: 'I see 0.05 and 0.03... that is the rate. I pay in rupiah, so times <b>Net Q4</b> in column B.' },
          { code: 'flipped', formula: '=B5*' + tiers(FLIP, '>='), title: 'Achievement upside down', plain: 'Target ÷ net gives the weakest distributor the biggest number. Achievement is Net Q4 in B5 divided by the target.', reply: 'CV Tekukur Rejeki made 60% of target and gets the top rate... Achievement is <b>net ÷ target</b>, not the other way.' }
        ],
        replies: {
          pass: ['Eleven distributors get commission this quarter...', 'I went to say hello to the three from the WARNING list... Malang and Palembang are not late any more. Semarang has his letter now... he read it while he ordered lunch...', 'UD Jalak Sentosa, UD Murai Niaga and CV Rangkong Lestari sat exactly on the line, and they are paid right. My phone will be quiet.'],
          frozen: 'CV Kutilang Abadi booked a late Q4 invoice, and finance corrected one target... your column did not move.',
          typed: 'Typed amounts... wrong as soon as a target changes. Formula please.'
        },
        note: { fn: 'Tiered commission', what: 'Achievement from two workbooks, tiers tested from the top with >=, then the rate × the sales.', shape: SOLUTION },
        hints: [
          'Two steps: the achievement, Net Q4 ÷ the Q4 target from target_2026.xlsx, then the rate for its tier. Commission is B5 × that rate.',
          'The achievement is ' + ACH + '. Test it with >=1.2 first, then >=1, then >=0.8, else 0.',
          'It looks like ' + SOLUTION + '.'
        ]
      });
    })(),
    (() => {
      const FB = 'persetujuan_order.xlsx';
      const T = table11(FB, 'Pinjaman', 'B', 'G');
      const V = (n) => 'VLOOKUP(A5,' + T + ',' + n + ',FALSE)';
      const X = (c) => 'XLOOKUP(A5,' + range11(FB, 'Pinjaman', 'B') + ',' + range11(FB, 'Pinjaman', c) + ')';
      const HOLD = 'OR(' + V(4) + '>60,' + V(3) + '+B5>' + V(2) + ')';
      return real({
        id: '11.5', from: 'lestari', due: '13:30', title: 'Approve, review or hold', main: 'Order', open: ['Pinjaman'], ansLabel: 'Decision',
        /* Row 11: a distributor more than 60 days late whose order still fits its limit, so AND and a missing order give different answers.
           Rows 6 and 14 swap whole orders, so UD Jalak Sentosa (row 6 of the loan book) sits on row 14 and a range without $ slides past it to #N/A. */
        edit: (c) => { c.A11 = 'CV Bangau Sejahtera'; [c.A6, c.B6, c.A14, c.B14] = [c.A14, c.B14, c.A6, c.B6]; },
        intro: ['Selamat siang, {name}. I am back from leave. There are ten orders on my desk, and every one of them says "urgent".', 'They are in <b>persetujuan_order.xlsx</b>. Our distributors pay through their facility at Bank Kenari, so I check each one against the bank\'s loan book, <b>buku_pinjaman.xlsx</b>. Both are open.', '@file', 'The rule, in this order:', '<b>HOLD</b> if the distributor is <b>more than 60 days late</b>, OR its outstanding <b>plus this order</b> would be <b>more than its limit</b>.', 'Otherwise <b>APPROVE</b> if it is 0 days late, and <b>REVIEW</b> for everyone else.', 'Find each distributor by name in column B of the loan book. The decision goes in column <b>C</b>, in capitals exactly like that, please. The approval system reads them, and it is stricter than I am.'],
        ask: 'HOLD if more than 60 days late OR outstanding + this order is more than the limit; else APPROVE if 0 days late; else REVIEW. Every order, in column C.',
        lesson: {
          idea: 'One IF can sit inside another, and OR lets either of two tests trigger the first answer.',
          teach: '<p>First the facts. The loan book table is <code>' + T + '</code>. Counting from column B: limit is column 2, outstanding 3, days late 4. Each fact is its own <code>VLOOKUP(A5, table, n, FALSE)</code>.</p>' +
            '<p>Then the rule: <code>IF(OR(test 1, test 2), "HOLD", IF(test 3, "APPROVE", "REVIEW"))</code>. OR is TRUE when either test is true. The inner IF only runs for orders that are not a HOLD, so it never has to check them again.</p>' +
            '<p>Read "more than" as <code>&gt;</code>. An order that lands exactly on the limit is not over it.</p>',
          ex: [
            ['=IF(OR(', 'If either test is true:'],
            [V(4) + '>60,', 'more than 60 days late,'],
            [V(3) + '+B5>' + V(2) + '),', 'or outstanding plus this order is more than the limit,'],
            ['"HOLD","not yet")', 'say HOLD, otherwise not yet.']
          ],
          exFormula: '=IF(' + HOLD + ',"HOLD","not yet")', exLabel: 'for CV Nuri Makmur, so the second IF decides its order',
          bridge: 'Like the credit check before a sales order is released: an overdue account or a blown credit limit blocks it, a clean account goes through.'
        },
        starter: '=IF(OR(', fnKey: 'IF(OR(',
        chips: ['VLOOKUP(A5,', T, ',4,FALSE)', ',3,FALSE)', ',2,FALSE)', '>60,', '+B5>', '),"HOLD",IF(', '=0,"APPROVE","REVIEW"))'],
        solution: '=IF(' + HOLD + ',"HOLD",IF(' + V(4) + '=0,"APPROVE","REVIEW"))',
        alts: [
          '=IFS(' + HOLD + ',"HOLD",' + V(4) + '=0,"APPROVE",TRUE,"REVIEW")',
          '=LET(late,' + V(4) + ',IF(OR(late>60,' + V(3) + '+B5>' + V(2) + '),"HOLD",IF(late=0,"APPROVE","REVIEW")))',
          '=IF(OR(' + X('E') + '>60,' + X('D') + '+B5>' + X('C') + '),"HOLD",IF(' + X('E') + '=0,"APPROVE","REVIEW"))',
          '=IF(OR(' + V(4) + '>60,B5>' + V(2) + '-' + V(3) + '),"HOLD",IF(' + V(4) + '>0,"REVIEW","APPROVE"))'
        ],
        exactCase: true,
        traps: [
          { code: 'and', formula: '=IF(AND(' + V(4) + '>60,' + V(3) + '+B5>' + V(2) + '),"HOLD",IF(' + V(4) + '=0,"APPROVE","REVIEW"))', title: 'AND needs both tests to be true', plain: 'The rule holds an order when either test is true. That is OR, not AND.', reply: 'UD Cucak Berkah would go Rp 1,000,000 over its limit, and it says APPROVE. And CV Bangau Sejahtera is 75 days late. Either one is enough for a HOLD: <b>OR</b>, not AND.' },
          { code: 'noorder', formula: '=IF(OR(' + V(4) + '>60,' + V(3) + '>' + V(2) + '),"HOLD",IF(' + V(4) + '=0,"APPROVE","REVIEW"))', title: 'The new order is missing', plain: 'The limit test is outstanding plus this order, B5, against the limit.', reply: 'UD Srigunting Utama has Rp 1,500,000 of room left, and this order is Rp 2,000,000. Approved? Please add <b>this order</b> in B5 to the outstanding before you compare it with the limit.' },
          { code: 'swap', formula: '=IF(' + HOLD + ',"HOLD",IF(' + V(4) + '=0,"REVIEW","APPROVE"))', title: 'APPROVE and REVIEW are swapped', plain: '0 days late is APPROVE. The ones paying late, but not more than 60 days and still within the limit, get REVIEW.', reply: 'CV Nuri Makmur pays on time, 0 days late, and it goes to REVIEW? They would be hurt. <b>0 days late</b> is APPROVE. REVIEW is for the ones paying a little late.' },
          { code: 'atlimit', formula: '=IF(OR(' + V(4) + '>60,' + V(3) + '+B5>=' + V(2) + '),"HOLD",IF(' + V(4) + '=0,"APPROVE","REVIEW"))', title: 'Exactly at the limit is not over it', plain: 'The rule says more than the limit. Use > instead of >=.', reply: 'CV Kutilang Abadi lands on exactly Rp 50,000,000, its limit. That is not <b>more than</b> the limit, so it is not a HOLD. Use <b>&gt;</b>, not &gt;=.' }
        ],
        replies: {
          pass: ['Four on HOLD, three go straight through, and three for me to read. Thank you.', 'CV Bangau Sejahtera still has room on its facility, but 75 days late is a HOLD. I would have missed that one by eye.', 'Pak Anton has already telephoned. He asked if Bangau could be a REVIEW for now, because the owner is a good person.', 'I said that column C does not ask about that.'],
          frozen: 'The bank sent a new loan book this morning. UD Seriti Jaya is now 65 days late, and your column still says REVIEW. It has to read the loan book every time.',
          typed: 'Typed decisions do not follow the loan book. A formula, please.'
        },
        note: { fn: 'Nested IF with OR', what: 'IF(OR(test 1, test 2), first answer, IF(test 3, second answer, third answer)). Each fact comes from its own VLOOKUP.', shape: '=IF(OR(VLOOKUP(A5,[buku_pinjaman.xlsx]Pinjaman!$B$5:$G$18,4,FALSE)>60,VLOOKUP(A5,[buku_pinjaman.xlsx]Pinjaman!$B$5:$G$18,3,FALSE)+B5>VLOOKUP(A5,[buku_pinjaman.xlsx]Pinjaman!$B$5:$G$18,2,FALSE)),"HOLD",IF(VLOOKUP(A5,[buku_pinjaman.xlsx]Pinjaman!$B$5:$G$18,4,FALSE)=0,"APPROVE","REVIEW"))' },
        hints: [
          'Three facts from the loan book: limit, outstanding and days late. Look up A5 in $B$5:$G$18. Counting from column B, they are columns 2, 3 and 4.',
          'The HOLD test is OR(days late>60, outstanding+B5>limit). When it is false, a second IF gives APPROVE if days late=0, otherwise REVIEW.',
          'It looks like =IF(OR(' + V(4) + '>60,' + V(3) + '+B5>' + V(2) + '),"HOLD",IF(' + V(4) + '=0,"APPROVE","REVIEW")).'
        ]
      });
    })(),
    (() => {
      const G = 'IFS(E5=0,1,E5<=90,2,E5<=120,3,E5<=180,4,TRUE,5)';
      const GS = 'IFS(E5=0,1,E5<90,2,E5<120,3,E5<180,4,TRUE,5)';
      const NG = 'IF(E5=0,1,IF(E5<=90,2,IF(E5<=120,3,IF(E5<=180,4,5))))';
      return real({
        id: '11.6', from: 'citra', due: '14:00', title: 'Grades with a restructuring floor', main: 'Pinjaman', open: [], ansCol: 'H', ansLabel: 'Kol',
        /* Two facilities sit exactly on an edge (90 and 180 days), so < instead of <= shows on either edge. UD Jalak Sentosa
           carries the 90: no other request cites its days late (CV Kepodang Niaga's 95 is quoted in 11.7 and 11.9).
           Overnight, UD Pipit Karya is restructured, so a formula that singles out F104 is caught. */
        edit: (c, v) => { c.E6 = 90; c.E18 = 180; if (v === 'alt') c.F12 = 'Y'; },
        intro: ['Once a year we grade our own loan book, <b>buku_pinjaman.xlsx</b>. And once a year somebody asks me why a loan that pays on time is not a 1.', 'By days late, column E: 0 days = <b>1</b> · up to 90 = <b>2</b> · up to 120 = <b>3</b> · up to 180 = <b>4</b> · more = <b>5</b>', '@file', 'The answer is the restructuring rule. A facility with <b>Y</b> in column F is <b>never better than grade 2</b>.', 'Restructured and on time is still a 2. A restructured 4 stays a 4.', 'Column <b>H</b>, every facility.'],
        ask: 'Grade 1 to 5 by days late, but at least 2 when Restructured is Y. Every row, in column H.',
        lesson: {
          idea: 'MAX can put a floor under a number: it can go up, never below the floor.',
          teach: '<p><code>MAX(grade, 2)</code> gives the bigger of the two. A 1 becomes 2, a 4 stays 4. In collectibility a bigger grade is worse, so "never better than 2" means "at least 2", and that is MAX. MIN does the opposite: every restructured loan worse than 2 would show as a 2.</p><p>Only restructured facilities get the floor, so wrap it in IF: <code>IF(F5="Y", MAX(grade,2), grade)</code>. The grade is the IFS from Chapter 2, written in both places.</p>',
          ex: [['=MAX(', 'The bigger of'], ['IFS(E8=0,1,E8<=90,2,E8<=120,3,E8<=180,4,TRUE,5),', 'F104\'s grade by days late, a 1,'], ['2)', 'and the floor, 2.']],
          exFormula: '=MAX(IFS(E8=0,1,E8<=90,2,E8<=120,3,E8<=180,4,TRUE,5),2)', exLabel: 'for F104, on time but restructured',
          bridge: 'Like prudence in accounting: when two measures disagree, you book the more cautious one.'
        },
        starter: '=IF(', fnKey: 'MAX(', chips: ['F5="Y"', ',', G, ',2)', ')'],
        solution: '=IF(F5="Y",MAX(' + G + ',2),' + G + ')',
        alts: [
          '=MAX(' + G + ',IF(F5="Y",2,1))',
          '=LET(g,' + G + ',IF(F5="Y",MAX(g,2),g))',
          '=IF(F5="Y",MAX(' + NG + ',2),' + NG + ')',
          '=IF(F5="N",' + G + ',MAX(2,' + G + '))',
          '=IF(AND(F5="Y",E5<=90),2,' + G + ')',
          '=IFS(E5=0,IF(F5="Y",2,1),E5<=90,2,E5<=120,3,E5<=180,4,TRUE,5)',
          '=MAX(IF(F5="Y",2,1),XLOOKUP(E5,{0,1,91,121,181},{1,2,3,4,5},,-1))'
        ],
        traps: [
          { code: 'noflag', formula: '=' + G, title: 'The restructuring rule is missing', plain: 'By days late F104 is a 1, since it pays on time. It is restructured (Y in column F), so Bank Kenari\'s rule lifts it to 2. Wrap the grade: IF(F5="Y", MAX(grade,2), grade).', reply: 'F104 is a 1? It pays on time, but it is <b>restructured</b>. Never better than 2.' },
          { code: 'min', formula: '=IF(F5="Y",MIN(' + G + ',2),' + G + ')', title: 'MIN made the bad loans look better', plain: 'MIN keeps the smaller number, so F107 and F114, both grade 4, dropped to 2. Never better than 2 means at least 2: the bigger number, MAX.', reply: 'F107 is 130 days late, and you made it a 2. Restructuring never makes a loan look <b>better</b>. MAX, not MIN.' },
          { code: 'strict', formula: '=IF(F5="Y",MAX(' + GS + ',2),' + GS + ')', title: 'Exactly 90 days is grade 2', plain: 'Up to 90 includes 90, and up to 180 includes 180. Use <= on every edge, not <.', reply: 'F102 is exactly 90 days late, and up to 90 is grade 2. F114 at 180 is a 4, not a 5. <b>&lt;=</b> on the edges, please.' },
          { code: 'flat', formula: '=IF(F5="Y",2,' + G + ')', title: 'A floor, not a fixed grade', plain: 'The rule puts a floor under the grade: at least 2. F107 and F114 are grade 4 by days late and stay 4. Compare the grade with 2 and keep the bigger one.', reply: 'All four restructured loans are a 2? F114 is 180 days late, that is a 4. The rule is a <b>floor</b>. A restructured loan can be worse than 2.' }
        ],
        replies: {
          pass: ['F104 pays on time and still reads 2, as it should.', 'Somebody has already asked.'],
          frozen: 'Overnight CV Nuri Makmur slipped to 31 days late and UD Pipit Karya was restructured. Your grades slept through it.',
          typed: 'Typed grades do not follow tomorrow\'s loan book.'
        },
        note: { fn: 'MAX as a floor', what: 'MAX(grade, 2) is never below 2. Inside IF, only the rows that need the floor get it.', shape: '=IF(F5="Y",MAX(' + G + ',2),' + G + ')' },
        hints: [
          'First the grade by days late, the IFS from before. Then the restructuring rule on top.',
          'If F5 is "Y", take MAX of the grade and 2. Otherwise the grade as it is.',
          'It looks like =IF(F5="Y",MAX(' + G + ',2),' + G + ').'
        ]
      });
    })(),
    (() => {
      const P = (c) => range11('memo_risiko.xlsx', 'Pinjaman', c);
      return real({
        id: '11.7', from: 'dimas', due: '14:30', title: 'Late exposure by region, from a cell', main: 'Memo', open: ['Pinjaman'], answerCell: 'B3', frozenTry: '=SUMIFS(' + P('D') + ',' + P('G') + ',B1,' + P('E') + ',">30")',
        top: (v) => ({ A1: 'Region', B1: v === 'alt' ? 'Sulawesi' : 'Jawa Tengah', A2: 'Days late over', B2: v === 'alt' ? 35 : 30, A3: 'Outstanding (Rp)' }),
        intro: ['the committee asked about the small chart on slide 2. Citra told them it\'s mine', 'so now they want a year-end risk memo from me. one page per region, seven regions, and I\'ve decided I am not building one table per region', 'the loan book is <b>buku_pinjaman.xlsx</b>, my memo is <b>memo_risiko.xlsx</b>. both open', '@file', 'the region is in <b>B1</b>, a days-late cut-off in <b>B2</b>. in <b>B3</b> I need the <b>total Outstanding</b> of the facilities in that region that are <b>more than B2 days late</b>. exactly B2 days doesn\'t count', 'I\'ll change B1 and B2 for every region, so read both from the cells please'],
        ask: 'Total Outstanding in the region in <b>B1</b>, facilities more than <b>B2</b> days late, in <b>B3</b>.',
        lesson: {
          idea: 'To use a cell inside a condition, join the sign to the cell with &.',
          teach: '<p>A condition with a sign is text in quotes: <code>"&gt;30"</code> works. <code>"&gt;B2"</code> does not: inside the quotes, B2 is only text, the letter B and the digit 2, not a cell. Excel compares the days late with the text "B2" and finds nothing. And <code>B2</code> with no sign asks for days late equal to B2, for example exactly 30 days.</p><p>Keep the sign in quotes and join the cell outside them with &amp;: <code>"&gt;"&amp;B2</code>. Excel reads B2 first, so with 30 in B2 the condition becomes <code>"&gt;30"</code>. Change B2 and the condition follows.</p><p>One catch across workbooks: SUMIFS, SUMIF and COUNTIFS need the other file <b>open</b>. If buku_pinjaman.xlsx is closed, they show #VALUE! the next time Excel recalculates. SUMPRODUCT works either way.</p>',
          ex: [['=COUNTIFS(', 'Count the facilities'], [P('E') + ',', 'in the loan book whose days late'], ['">"&B2)', 'are more than the number in B2.']],
          exFormula: '=COUNTIFS(' + P('E') + ',">"&B2)', exLabel: 'facilities more than B2 days late, every region',
          bridge: 'Like an aging report with the cut-off in one cell: change the cell and the whole report follows.'
        },
        starter: '=SUMIFS(', fnKey: 'SUMIFS(', chips: [P('D'), ',' + P('G'), ',B1', ',' + P('E'), ',">"', '&B2', ')'],
        solution: '=SUMIFS(' + P('D') + ',' + P('G') + ',B1,' + P('E') + ',">"&B2)',
        alts: [
          '=SUMIFS(' + P('D') + ',' + P('E') + ',">"&B2,' + P('G') + ',B1)',
          '=SUMIFS(' + P('D') + ',' + P('G') + ',$B$1,' + P('E') + ',">"&$B$2)',
          '=SUMPRODUCT((' + P('G') + '=B1)*(' + P('E') + '>B2)*' + P('D') + ')',
          '=SUM(FILTER(' + P('D') + ',(' + P('G') + '=B1)*(' + P('E') + '>B2),0))',
          '=LET(late,">"&B2,SUMIFS(' + P('D') + ',' + P('G') + ',B1,' + P('E') + ',late))'
        ],
        traps: [
          { code: 'quoted', formula: '=SUMIFS(' + P('D') + ',' + P('G') + ',B1,' + P('E') + ',">B2")', title: 'No facility passed the conditions', plain: 'A total of 0 means nothing matched. Inside quotes, ">B2" compares the days late with the text B2, and B2 with no sign asks for exactly the number in B2. Keep the sign in quotes and join the cell outside: ">"&B2.', reply: 'Rp {value}? CV Kepodang Niaga is 95 days late, it should count. look at the days-late condition: inside quotes, B2 is plain text, not the cell' },
          { code: 'region', formula: '=SUMIF(' + P('G') + ',B1,' + P('D') + ')', title: 'Every facility in the region', plain: 'With one condition, every facility in the region is in the total, late or not. Use SUMIFS, where the range to add comes first, and add the pair for days late.', reply: 'Rp {value} is all of Jawa Tengah. UD Seriti Jaya is only 15 days late. I need the ones <b>more than B2 days late</b>' },
          { code: 'allregions', formula: '=SUMIF(' + P('E') + ',">"&B2,' + P('D') + ')', title: 'Every region', plain: 'That is every late facility in the loan book. Use SUMIFS, where the range to add comes first, and add the region pair, so only the region in B1 counts.', reply: 'Rp {value} is the late book for the whole country. only the region in <b>B1</b> please' },
          { code: 'limit', formula: '=SUMIFS(' + P('C') + ',' + P('G') + ',B1,' + P('E') + ',">"&B2)', title: 'That is the limit, not the outstanding', plain: 'Column C is the limit the bank agreed to. What they owe today is Outstanding, column D. The first range in SUMIFS is the one it adds.', reply: 'Rp {value} is the <b>limit</b>. the risk is what they still owe: <b>Outstanding</b>, column D' }
        ],
        replies: {
          pass: ['Rp {value} more than 30 days late in Jawa Tengah, into the memo', 'change two cells, next region. I might be home for dinner', 'one more chart though'],
          frozen: 'I switched B1 to Sulawesi and B2 to 35 and the total went wrong. CV Kasuari Sentral is exactly 35 days late, so it stays out. read both cells, and use <b>"&gt;"</b>, not "&gt;="',
          typed: 'typed in? I change B1 and B2 for every region, so it has to follow them'
        },
        note: { fn: 'A condition from a cell', what: 'Join the sign and the cell: ">"&B2. Inside quotes, B2 is only text. SUMIFS on another workbook needs that file open.', shape: '=SUMIFS([buku_pinjaman.xlsx]Pinjaman!$D$5:$D$18,[buku_pinjaman.xlsx]Pinjaman!$G$5:$G$18,B1,[buku_pinjaman.xlsx]Pinjaman!$E$5:$E$18,">"&B2)' },
        hints: [
          'Two conditions, region and days late, so SUMIFS. It adds Outstanding, column D of the loan book.',
          'Region is column G, compared with B1. Days late is column E, compared with ">"&B2, the sign in quotes joined to the cell.',
          'It looks like =SUMIFS([buku_pinjaman.xlsx]Pinjaman!$D$5:$D$18,[buku_pinjaman.xlsx]Pinjaman!$G$5:$G$18,B1,[buku_pinjaman.xlsx]Pinjaman!$E$5:$E$18,">"&B2).'
        ]
      });
    })(),
    (() => {
      const BK = 'penjualan_q4.xlsx';
      const TBL = table11(BK, 'Tarif', 'B', 'E');
      const REG = range11(BK, 'Tarif', 'A');
      const HDR = sheetRef(BK, SHEET11.Tarif.book, 'Tarif') + '$B$4:$E$4';
      const TGT = table11(BK, 'Target', 'A', 'D');
      const PRD = PROD(BK);
      const AREA = 'VLOOKUP(B5,' + TGT + ',2,FALSE)';
      const CAT = 'VLOOKUP(C5,' + PRD + ',3,FALSE)';
      const ROW = 'MATCH(' + AREA + ',' + REG + ',0)';
      const COL = 'MATCH(' + CAT + ',' + HDR + ',0)';
      const SOL = '=D5*INDEX(' + TBL + ',' + ROW + ',' + COL + ')';
      return real({
        id: '11.8', from: 'g_gudang', due: '15:45', title: 'Shipping from the rate card', main: 'Penjualan', open: ['Target', 'Produk', 'Tarif'], ansLabel: 'Shipping (Rp)',
        intro: [{ who: 'joko', vn: '0:11', t: 'The shipping company sent a new price card. They printed it on yellow paper, so I knew it was bad news.' }, 'it\'s in <b>tarif_kirim.xlsx</b>. rupiah per carton. regions run down the side (A5:A11), categories across the top (B4:E4)', { who: 'nadia', t: 'izin bertanya, but the sales lines don\'t show the region or the category?' }, 'correct nad. the distributor\'s region is its <b>Area</b> in <b>target_2026.xlsx</b>. the SKU\'s category is in <b>master_produk.xlsx</b>', { who: 'nadia', t: 'so that\'s four files' }, '@file', '<b>@{name}</b> column <b>E</b>: the shipping cost of every line. <b>cartons × the rate where that Area and that category cross</b>'],
        ask: 'Cartons × the rate per carton for the distributor\'s Area (row) and the SKU\'s category (column) in tarif_kirim.xlsx, every line, in column E.',
        lesson: {
          idea: 'A rate card has two keys. One MATCH finds the row, a second MATCH finds the column, and INDEX reads the box where they cross.',
          teach: '<p><b>1. Find the row.</b> The sales line has no region, so look it up first: <code>VLOOKUP(B5,[target_2026.xlsx]Target!$A$5:$D$18,2,FALSE)</code> gives the area. Then <code>MATCH(area,[tarif_kirim.xlsx]Tarif!$A$5:$A$11,0)</code> says which row of the rate card it is. The first line is UD Murai Niaga, in Jawa Barat: row 2, counted from the first region.</p>'
            + '<p><b>2. Find the column.</b> Same idea for the category: <code>VLOOKUP(C5,[master_produk.xlsx]Produk!$A$5:$D$16,3,FALSE)</code>, then <code>MATCH(category,[tarif_kirim.xlsx]Tarif!$B$4:$E$4,0)</code>. KSJ-ARE is Coffee: column 2, counted from the first category.</p>'
            + '<p><b>3. INDEX.</b> <code>INDEX([tarif_kirim.xlsx]Tarif!$B$5:$E$11, row, column)</code> reads the rate where they cross. Row first, then column. Then times the cartons.</p>'
            + '<p>End every MATCH with <code>0</code> for an exact match. Without it, Excel assumes the list is sorted A to Z, and this rate card is not. VLOOKUP ends with <code>FALSE</code>, MATCH ends with <code>0</code>: both mean exact.</p>'
            + '<p>Keep the three rate card ranges lined up: the rates <code>$B$5:$E$11</code>, the regions on the same rows <code>$A$5:$A$11</code>, the categories in the same columns <code>$B$4:$E$4</code>.</p>',
          ex: [['=INDEX(' + TBL + ',', 'In the rates,'], ['MATCH("Sumatera",' + REG + ',0),', 'go down to the Sumatera row,'], ['MATCH("Soap",' + HDR + ',0))', 'then across to the Soap column.']],
          exFormula: '=INDEX(' + TBL + ',MATCH("Sumatera",' + REG + ',0),MATCH("Soap",' + HDR + ',0))', exLabel: 'rupiah per carton of soap to Sumatera',
          bridge: 'Like a depreciation rate table: find the asset group down the side, the method across the top, and read the rate where they meet.'
        },
        starter: '=D5*INDEX(', fnKey: 'INDEX(',
        chips: ['MATCH(', 'VLOOKUP(', TBL, REG, HDR, TGT, PRD, ',2', ',3', ',FALSE)', ',0)'],
        solution: SOL,
        alts: [
          '=INDEX(' + TBL + ',' + ROW + ',' + COL + ')*D5',
          '=D5*INDEX(' + TBL + ',XMATCH(' + AREA + ',' + REG + '),XMATCH(' + CAT + ',' + HDR + '))',
          '=LET(area,' + AREA + ',cat,' + CAT + ',D5*INDEX(' + TBL + ',MATCH(area,' + REG + ',0),MATCH(cat,' + HDR + ',0)))',
          '=D5*XLOOKUP(XLOOKUP(B5,' + range11(BK, 'Target', 'A') + ',' + range11(BK, 'Target', 'B') + '),' + REG + ',XLOOKUP(XLOOKUP(C5,' + range11(BK, 'Produk', 'A') + ',' + range11(BK, 'Produk', 'C') + '),' + HDR + ',' + TBL + '))'
        ],
        traps: [
          { code: 'approx', formula: '=D5*INDEX(' + TBL + ',MATCH(' + AREA + ',' + REG + '),MATCH(' + CAT + ',' + HDR + '))', title: 'Each MATCH needs its 0', plain: 'Without the 0, MATCH assumes the list is sorted A to Z. The rate card is not sorted, so the practice sheet finds nothing (#N/A), and desktop Excel can land on a wrong rate without any warning. End both MATCHes with ,0. Both 0s already there? Then check that the VLOOKUPs bring back the Area (column 2) and the category (column 3), and that every range keeps its $.', reply: 'column E says #N/A. does each MATCH end with <b>,0</b>? without it, MATCH reads the rate card as if it\'s sorted A to Z, and it isn\'t. in real Excel it can even pick a wrong rate and say nothing' },
          { code: 'swap', formula: '=D5*INDEX(' + TBL + ',' + COL + ',' + ROW + ')', title: 'Row first, then column', plain: 'INDEX takes the row number first and the column number second. The regions are the rows and the categories are the columns. Here the category went in as the row and the region as the column. A region past the 4th column gives #REF!, and the other lines read the wrong box, unless the two numbers happen to be the same. If the order is right, check that the categories are $B$4:$E$4, the same columns as the rates $B$5:$E$11.', reply: '#REF! on some lines. the card has 7 regions down but only 4 categories across. INDEX wants the <b>row</b> first, the region, then the <b>column</b>, the category' },
          { code: 'shift', formula: '=D5*INDEX(' + sheetRef(BK, SHEET11.Tarif.book, 'Tarif') + '$A$5:$E$11,' + ROW + ',' + COL + ')', title: 'The ranges do not line up with the rates', plain: 'INDEX counts rows and columns from the top-left box of its own range. The rates are $B$5:$E$11. Start INDEX at column A or at row 4 and every read moves one box, so some lines land on a region name or a heading (#VALUE!). Keep the regions on the same rows, $A$5:$A$11, and the categories in the same columns, $B$4:$E$4.', reply: '#VALUE! on some lines. INDEX is reading one box off. the rates start at <b>B5</b>, so the regions start on row 5 and the categories in column B' },
          { code: 'rate', formula: '=INDEX(' + TBL + ',' + ROW + ',' + COL + ')', title: 'That is the rate for one carton', plain: 'INDEX gives the rate per carton. Multiply it by the cartons in D5.', reply: 'Rp {value} to ship 53 cartons? that\'s one carton. times the <b>cartons</b> in column D' }
        ],
        replies: {
          pass: ['four files, one formula. every line has its cost', { who: 'joko', vn: '0:06', t: 'If the next one comes on red paper, I\'m turning off my phone.' }, 'btw who made pak joko\'s sticker. it\'s very neat', { who: 'nadia', st: 'maaf' }, { who: 'joko', vn: '0:04', t: 'Don\'t delete it, Mbak. I still use it.' }],
          frozen: 'the shipper raised the Sumatera and Sulawesi rates this morning and your column didn\'t move. it has to read the rate card',
          typed: 'typed costs are wrong the moment they send another yellow paper'
        },
        note: { fn: 'Two-way lookup across workbooks', what: 'VLOOKUP finds the Area and the category, MATCH turns each into a position on the rate card, INDEX reads the rate where row and column cross.', shape: SOL },
        hints: [
          'Work in steps: the distributor\'s Area from target_2026.xlsx, the SKU\'s category from master_produk.xlsx, then the rate where they cross in tarif_kirim.xlsx, times the cartons.',
          'The row: MATCH the Area, VLOOKUP(B5,' + TGT + ',2,FALSE), in ' + REG + '. The column: MATCH the category, VLOOKUP(C5,' + PRD + ',3,FALSE), in ' + HDR + '. Both MATCHes end with 0, and INDEX takes the row first.',
          'It looks like ' + SOL + '.'
        ]
      });
    })(),
    real({
      id: '11.9', from: 'lestari', due: '16:15', title: 'Late fees with a floor and a cap', main: 'Pinjaman', open: ['Aturan'], ansCol: 'H', ansLabel: 'Late fee (Rp)',
      /* Overnight the bank also raises the fee per day, so a typed 0.1 is caught as frozen like the other two rules. */
      editOpen: (name, c, v) => { if (name === 'Aturan' && v === 'alt') c.B6 = 0.15; },
      intro: ['Before I sign anything else this year, I would like to know what each distributor already owes the bank in late fees.', 'The loan book <b>buku_pinjaman.xlsx</b> is open. The bank\'s late-fee rules are on its second sheet, <b>Aturan</b>.', '@file', 'Late fee = <b>outstanding × the fee per day late (%) ÷ 100 × the days late beyond the grace days</b>.', 'It is never below 0, so a loan inside the grace days pays nothing. And it is never above the <b>fee cap</b>.', 'Column <b>H</b>, please. Take the grace days, the fee % and the cap from Aturan, because the bank changes them.'],
      ask: 'Outstanding × fee % ÷ 100 × (days late − grace days), at least 0 and at most the cap from Aturan, every row, in column H.',
      lesson: {
        idea: 'MAX sets a floor and MIN sets a ceiling. Together they keep a number between the two.',
        teach: '<p><code>MAX(0, fee)</code> takes the bigger of 0 and the fee, so it never drops below 0. <code>MIN(cap, fee)</code> takes the smaller, so it never goes above the cap. Put one inside the other: <code>MIN(cap, MAX(0, fee))</code>.</p><p>Build it from the inside out: the fee first, then <code>MAX(0, ...)</code> around it, then <code>MIN(cap, ...)</code> around that.</p><p>The rules sit on the <b>Aturan</b> sheet of this same workbook. When you click a cell on another sheet, Excel writes <code>Aturan!B5</code> with no $, unlike a cell in another workbook. Press <b>F4</b> (Cmd+T on a Mac) to pin it: <code>Aturan!$B$5</code>.</p>',
        ex: [['=MAX(0,', 'The bigger of 0'], ['E7-Aturan!$B$5)', 'and the days late minus the grace days.']],
        exFormula: '=MAX(0,E7-Aturan!$B$5)', exLabel: 'days to charge for F103',
        bridge: 'Like a penalty clause in a contract: a grace period first, then a daily rate, up to a maximum penalty.'
      },
      starter: '=MIN(', fnKey: 'MIN(', chips: ['Aturan!$B$7', ',MAX(0,', 'D5', '*Aturan!$B$6/100', '*(E5-Aturan!$B$5)', '))'],
      solution: '=MIN(Aturan!$B$7,MAX(0,D5*Aturan!$B$6/100*(E5-Aturan!$B$5)))',
      alts: [
        '=MAX(0,MIN(Aturan!$B$7,D5*Aturan!$B$6/100*(E5-Aturan!$B$5)))',
        '=MIN(Aturan!$B$7,D5*Aturan!$B$6/100*MAX(0,E5-Aturan!$B$5))',
        '=IF(E5<=Aturan!$B$5,0,MIN(Aturan!$B$7,D5*Aturan!$B$6/100*(E5-Aturan!$B$5)))',
        '=MIN(Aturan!$B$7,MAX(0,D5*Aturan!$B$6%*(E5-Aturan!$B$5)))',
        '=MEDIAN(0,D5*Aturan!$B$6/100*(E5-Aturan!$B$5),Aturan!$B$7)',
        '=LET(fee,D5*Aturan!$B$6/100*(E5-Aturan!$B$5),MIN(Aturan!$B$7,MAX(0,fee)))'
      ],
      traps: [
        { code: 'nomax', formula: '=MIN(Aturan!$B$7,D5*Aturan!$B$6/100*(E5-Aturan!$B$5))', title: 'On-time loans get a negative fee', plain: 'A loan with fewer days late than the grace days gives a minus fee. Wrap the fee in MAX(0, ...) so it never goes below 0.', reply: 'F101, CV Nuri Makmur, shows <b>minus</b> Rp 231,000. They paid on time, and the bank does not pay them for it. Never below 0, please: <b>MAX(0, ...)</b>.' },
        { code: 'nocap', formula: '=MAX(0,D5*Aturan!$B$6/100*(E5-Aturan!$B$5))', title: 'Some fees went over the cap', plain: 'Very late loans pass the cap in Aturan!$B$7. Take the smaller of the cap and the fee with MIN.', reply: 'F109, CV Tekukur Rejeki, at Rp 19,107,000? The bank stops at the cap, <b>Rp 5,000,000</b>. Take the smaller one with <b>MIN</b>.' },
        { code: 'nograce', formula: '=MIN(Aturan!$B$7,MAX(0,D5*Aturan!$B$6/100*E5))', title: 'The grace days were charged too', plain: 'Only the days beyond the grace days count. Subtract Aturan!$B$5 from the days late in E5.', reply: 'F106, UD Seriti Jaya, is 15 days late. The first 7 are free, so only 8 days count. Please subtract the <b>grace days</b>.' },
        { code: 'nodollar', formula: '=MIN(Aturan!B7,MAX(0,D5*Aturan!B6/100*(E5-Aturan!B5)))', title: 'The rule cells slid down', plain: 'Copied down, Aturan!B5 became Aturan!B6, then B7, and below the rules the cells are empty. Pin them with $: Aturan!$B$5, Aturan!$B$6, Aturan!$B$7.', reply: 'Every fee is 0, and CV Kepodang Niaga is 95 days late. When you copy down, the Aturan cells move too. Press <b>F4</b> to add the <b>$</b>.' }
      ],
      frozenTry: '=MIN(Aturan!$B$7,MAX(0,D5*0.1/100*(E5-Aturan!$B$5)))',
      replies: {
        pass: ['Five distributors have reached the full Rp 5,000,000 cap.', 'Today Kepodang gets a commission from Pak Anton, a HOLD from me and a late fee from the bank. All three are right.', 'Pak Joko has telephoned. He asked whether the Kepodang order may leave yet.', 'This is the first time anybody has asked me first.'],
        frozen: 'The bank changed all three rules this morning: 5 grace days, 0.15% a day and a cap of Rp 4,000,000. Your fees still follow the old ones. Please read them from the Aturan sheet, not typed numbers.',
        typed: 'Typed fees do not follow the bank\'s rules, and the bank is fond of changing them.'
      },
      note: { fn: 'MIN and MAX together', what: 'MAX(0, x) is a floor and MIN(cap, x) a ceiling. Rules on another sheet are pinned with $.', shape: '=MIN(Aturan!$B$7,MAX(0,D5*Aturan!$B$6/100*(E5-Aturan!$B$5)))' },
      hints: [
        'The fee is D5 × the fee % ÷ 100 × the days beyond the grace days. Then keep it between 0 and the cap.',
        'MAX(0, fee) stops it below 0, and MIN(Aturan!$B$7, ...) stops it above the cap. Pin the Aturan cells with $.',
        'It looks like =MIN(Aturan!$B$7,MAX(0,D5*Aturan!$B$6/100*(E5-Aturan!$B$5))).'
      ]
    }),
    (() => {
      const FB = 'ringkasan_q4.xlsx';
      const T = table11(FB, 'Pinjaman', 'B', 'G');
      const V = (n) => 'VLOOKUP(A5,' + T + ',' + n + ',FALSE)';
      const X = (c) => 'XLOOKUP(A5,' + range11(FB, 'Pinjaman', 'B') + ',' + range11(FB, 'Pinjaman', c) + ')';
      const M = (c) => 'INDEX(' + range11(FB, 'Pinjaman', c) + ',MATCH(A5,' + range11(FB, 'Pinjaman', 'B') + ',0))';
      const SOLUTION = '=IF(AND(' + V(4) + '>30,' + V(3) + '>B5/2),"WATCH","OK")';
      /* Collection keeps its loan book sorted by days late, worst first, so its rows do not line up with the summary
         and a row-by-row link ([buku_pinjaman.xlsx]Pinjaman!E5) gives wrong statuses. Only a lookup by name works. */
      const P = SHEET11.Pinjaman;
      const worstFirst = (name, c) => {
        if (name !== 'Pinjaman') return;
        const rows = [];
        for (let r = P.first; r <= P.last; r++) rows.push(P.cols.map((k) => c[k + r]));
        rows.sort((a, b) => b[4] - a[4] || (a[0] < b[0] ? -1 : 1));
        rows.forEach((row, i) => P.cols.forEach((k, j) => { c[k + (P.first + i)] = row[j]; }));
      };
      return Object.assign(real({
        id: '11.10', from: 'citra', due: '16:30', title: 'The watch list, across two real workbooks', main: 'Ringkasan', open: ['Pinjaman'], ansLabel: 'Status', editOpen: worstFirst,
        intro: ['It is the last working day of the year. The lights on my floor are off, except mine.', 'The credit committee needs our <b>watch list for 2027</b>, in <b>real Excel</b>, from two files: Rasa Kenari\'s Q4 summary, <b>ringkasan_q4.xlsx</b>, and our loan book, <b>buku_pinjaman.xlsx</b>.', '@file', 'The rule: a distributor is <b>WATCH</b> when it is <b>more than 30 days late</b> AND its outstanding is <b>more than half of its Q4 net sales</b> (column B of the summary). Otherwise <b>OK</b>.', 'Days late and outstanding are in the loan book. We sort it by days late, worst first, so match each distributor <b>by name</b> in its column B.', 'Download both files and open both in Excel. In ringkasan_q4.xlsx, type the formula in <b>C5</b>. For the lookups, click into the loan book so Excel writes the link itself.', 'Fill it down to <b>C18</b>, with WATCH and OK in capitals. Save ringkasan_q4.xlsx and upload it here. Then we can both go home.'],
        ask: 'In Excel: WATCH if more than 30 days late AND outstanding is more than half of Q4 net sales, else OK, in C5:C18 of ringkasan_q4.xlsx, linked to buku_pinjaman.xlsx. Then upload.',
        lesson: {
          idea: 'A real link between two workbooks: one file reads the other, and the link lives in the formula.',
          teach: '<p>Open both files. In C5 of ringkasan_q4.xlsx, type <code>=IF(AND(VLOOKUP(A5,</code>, then switch to the buku_pinjaman.xlsx window and drag across B5:G18. Excel writes the link for you, like <code>' + T + '</code>, already pinned with $. Counting from column B: outstanding is column 3, days late is column 4. Keep typing <code>,4,FALSE)&gt;30,</code>, add the second lookup the same way, and finish the formula. Enter takes you back to ringkasan_q4.xlsx.</p>' +
            '<p>Why a lookup, and not a link to the same row? The loan book is in another order. Row 5 there is a different distributor from row 5 here.</p>' +
            '<p>Then the rule: <code>IF(AND(days late&gt;30, outstanding&gt;B5/2), "WATCH", "OK")</code>. Both tests must be true. "More than" is <code>&gt;</code>, so exactly half is not a WATCH. Type <code>B5</code> yourself: a click while the loan book is in front would point at the loan book\'s B5. The same goes for A5 in the second lookup.</p>' +
            '<p>When you close the loan book, Excel shows its full folder path inside the formula. That is normal. VLOOKUP keeps working with the file closed, and Excel asks to update the link the next time you open ringkasan_q4.xlsx. SUMIF and COUNTIF are different: they need the other file open, or they show #VALUE! the next time Excel recalculates.</p>',
          bridge: 'Like cross-referencing to another working paper file: the link shows where each number came from, and it follows when that file changes.'
        },
        starter: '', fnKey: '', chips: [],
        solution: SOLUTION,
        alts: [
          '=IF(AND(' + X('E') + '>30,' + X('D') + '>B5/2),"WATCH","OK")',
          '=IF(AND(' + M('E') + '>30,' + M('D') + '>B5/2),"WATCH","OK")',
          '=LET(late,' + V(4) + ',owed,' + V(3) + ',IF(AND(late>30,owed>B5/2),"WATCH","OK"))',
          '=IF(OR(' + V(4) + '<=30,' + V(3) + '<=B5/2),"OK","WATCH")',
          '=IF(AND(' + V(4) + '>30,' + V(3) + '/B5>0.5),"WATCH","OK")'
        ],
        exactCase: true,
        rowReply: 'Row {row} says {got}, but {key} should be {want}. Find {key} by name in the loan book and check its days late and outstanding.', keyCol: 'A',
        replies: {
          pass: ['Received. Six on WATCH, eight OK. The committee has it.', 'CV Kasuari Sentral is only 35 days late, but it owes more than half its Q4 sales. CV Kutilang Abadi is 45 days late, but it owes about a third, so it stays OK. Both tests matter.', 'Go home. Selamat tahun baru.'],
          wrong: '',
          typed: 'The statuses are typed in, not formulas. When the bank updates the loan book, they will be wrong. One formula in C5, filled down, please.'
        },
        note: { fn: 'Linked workbooks in real Excel', what: 'Both files open, a lookup that clicks into the other workbook, IF(AND(...)) on top. Save the file that holds the formula.', shape: SOLUTION },
        hints: [
          'Two facts from the loan book for the distributor in A5: days late and outstanding. Then compare outstanding with half of B5.',
          'Look up A5 in the loan book\'s B5:G18 by clicking into it: outstanding is column 3, days late column 4. Put both tests inside AND, inside IF.',
          'It looks like =IF(AND(' + V(4) + '>30,' + V(3) + '>B5/2),"WATCH","OK").'
        ]
      }), { kind: 'excel' });
    })()
  );
  /* CH11-REQUESTS */

  /* ---------- Chapter 12: The rest of the office ----------
     Side requests: they open together after the first week and can be done in any order, next to the main story.
     job is their title and one line in the list. Ordinary office jobs, each on its own small sheet. build('base') returns today's cells
     and build('alt') the next day's. `out` is the column to fill down, or answerCell is one cell.
     Texts stay under about 24 characters, or the cell cuts them. */
  const at12 = (h, m) => (h * 60 + (m || 0)) / 1440;
  const on12 = (md) => D.toSerial('2027-' + md);
  /** Cells from the inputs on top, the headers for row 4, and the data from row 5. null leaves a cell empty. */
  function grid12(top, head, data) {
    const c = Object.assign({}, top);
    head.forEach((h, i) => { if (h) c['ABCDEF'[i] + 4] = h; });
    data.forEach((r, k) => r.forEach((v, i) => { if (v !== null && v !== undefined) c['ABCDEF'[i] + (5 + k)] = v; }));
    return c;
  }
  function day(o) {
    const base = o.build('base'), alt = o.build('alt');
    const last = o.last, fillLast = o.fillLast || last;
    return formula(Object.assign({
      chapter: 12, side: true, dateCols: [], num: [], first: 5,
      colRange: Object.fromEntries(o.cols.map((c) => [c, c + '5:' + c + last])),
      variantCells: { base, alt }, cells: base
    }, o.out ? { fill: { col: o.out, first: 5, last: fillLast }, answerCell: o.out + 5 } : {}, o, { build: undefined, out: undefined, fillLast: undefined }));
  }

  LIST.push(
    day({
      id: '12.1', job: ['Lunch for nine', 'Tika paid. Service, then tax on top, rounded up to a coin people have.'], from: 'g_lunch', lead: 'tika', due: '08:10', title: 'Round up with CEILING',
      file: 'makan_siang_kemarin.xlsx', cols: ['A', 'B', 'C', 'D'], num: ['C'], pctCells: ['B1', 'B2'], last: 13, out: 'D',
      build: (v) => {
        const a = v === 'alt';
        return grid12({ A1: 'Service', B1: a ? 0.06 : 0.05, A2: 'Tax', B2: a ? 0.11 : 0.1 }, ['Name', 'Order', 'Price (Rp)', 'Owes (Rp)'], [
          ['Tika', 'Nasi rendang', 38000], ['Yoga', 'Ayam pop', a ? 46500 : 42000], ['Nadia', 'Nasi telur balado', 21000],
          ['Gilang', 'Ayam geprek', 27500], ['Maria', 'Soto ayam', a ? 28000 : 24000], ['Wulan', 'Gado-gado', 26000],
          ['Bayu', 'Rendang, double rice', 45500], ['Pak Joko', 'Sop buntut', 58000], ['Pak Hendra', 'Nasi goreng', 31000]]);
      },
      intro: [
        { who: 'gilang', t: 'reminder that someone in this chat owes me for an ayam geprek. from november' },
        'not now Gilang, today I\'m the victim. I paid for <b>nine people</b> yesterday and my card has asked for some space wkwk',
        { who: 'yoga', t: 'Before we align on this: is the tax on top of the service, or next to it?' },
        'on top. it\'s printed on the receipt: <b>5% service</b> on the price (B1), then <b>10% tax</b> on price <b>plus</b> service (B2)',
        { who: 'nadia', t: 'maaf, I only have Rp 500 coins. can the number end in something I own?' },
        '@file',
        '<b>@{name}</b> you brought lunch from home, so you\'re neutral. what does each person owe me? column <b>D</b>, rounded <b>up</b> to the nearest <b>Rp 500</b>'
      ],
      ask: 'Price plus service (B1), plus tax (B2) on price and service together, rounded up to the nearest Rp 500. Every name, column D.',
      lesson: {
        idea: 'CEILING rounds a number up to the next multiple you choose.',
        teach: '<p><b>1. Service.</b> <code>C5*(1+$B$1)</code> is the price with 5% on top. B1 shows 5%, and Excel keeps it as 0.05.</p><p><b>2. Tax.</b> Multiply that by <code>(1+$B$2)</code>. Now the tax covers the service too. Adding 5% and 10% to make 15% taxes the food only.</p><p><b>3. Coins.</b> <code>CEILING(number, 500)</code> goes up to the next multiple of 500. An exact multiple stays as it is. ROUND and MROUND can also go down.</p>',
        ex: [['=CEILING(', 'Go up from'], ['C5,', 'the price of the first order'], ['5000)', 'to the next multiple of 5,000.']],
        exFormula: '=CEILING(C5,5000)', exLabel: 'rupiah, in Rp 5,000 notes',
        bridge: 'Like paying a bus driver who gives no change: you hand over the next coin up.'
      },
      starter: '=CEILING(', fnKey: 'CEILING(', chips: ['C5*', '(1+$B$1)', '*(1+$B$2)', ',500)'],
      solution: '=CEILING(C5*(1+$B$1)*(1+$B$2),500)',
      alts: ['=ROUNDUP(C5*(1+$B$1)*(1+$B$2)/500,0)*500', '=CEILING.MATH(C5*(1+$B$1)*(1+$B$2),500)', '=CEILING((C5+C5*$B$1)*(1+$B$2),500)', '=LET(food,C5+C5*$B$1,CEILING(food+food*$B$2,500))'],
      frozenTry: '=CEILING(C5*1.05*1.1,500)',
      traps: [
        { code: 'noround', formula: '=C5*(1+$B$1)*(1+$B$2)', title: 'Not rounded yet', plain: 'The rate part is right. Wrap it in CEILING(…, 500) so every amount ends on a coin people have.', reply: 'nobody has Rp {value}. nobody has EVER had Rp {value}. round it <b>up</b> to the nearest 500' },
        { code: 'flat', formula: '=CEILING(C5*(1+$B$1+$B$2),500)', title: 'The service was not taxed', plain: 'Adding 5% and 10% taxes the food only. Multiply by (1+$B$1), then by (1+$B$2).', reply: 'you have Yoga at 48,500 and the receipt makes it 49,000. the tax goes on the <b>service too</b>. he\'ll argue about it, I need to be right' },
        { code: 'nearest', formula: '=MROUND(C5*(1+$B$1)*(1+$B$2),500)', title: 'Some went down', plain: 'MROUND goes to the nearest 500, and that can be lower. CEILING only goes up.', reply: 'Wulan owes 30,030 and you let her go for 30,000. it\'s Rp 30, I know, but this is how I ended up paying for half a chicken last time. <b>up</b>' },
        { code: 'slid', formula: '=CEILING(C5*(1+B1)*(1+B2),500)', title: 'The rates slid down', plain: 'Copied down, B1 and B2 became B2 and B3, then B3 and B4. Pin them: $B$1 and $B$2.', reply: 'my own row is fine and then it falls apart around Nadia, who is already apologising. I think B1 and B2 need the <b>$</b> signs' }
      ],
      replies: {
        pass: [{ who: 'nadia', t: 'paid kak, all in coins. sorry about the weight' }, { who: 'yoga', gone: true }, 'Yoga. we all read that before you deleted it', { who: 'gilang', t: 'ok. now my ayam geprek' }, { who: 'gilang', st: 'angka' }],
        frozen: 'ok so I read the receipt upside down. service and tax are both different, and two prices. I fixed the sheet and your column still wants the old money',
        typed: 'did you do that on your phone? respect. but somebody always goes "oh wait, I had two rice", so it has to be a formula'
      },
      note: { fn: 'CEILING', what: 'CEILING(number, step) rounds up to the next multiple of step. Multiply by (1 + rate) once for each charge that sits on top of the last.', shape: '=CEILING(C5*(1+$B$1)*(1+$B$2),500)' },
      hints: ['Three steps: add the service, add the tax on top of that, then round up to a multiple of 500.', 'Price with both on top is C5*(1+$B$1)*(1+$B$2). CEILING does the rounding up.', 'It looks like =CEILING(C5*(1+$B$1)*(1+$B$2),500).']
    }),

    day({
      id: '12.2', job: ['Minutes late', 'Clock times, a ten minute grace, and Wulan is on her own list.'], from: 'wulan', due: '08:45', title: 'Minutes late from clock times',
      file: 'absensi_januari.xlsx', cols: ['A', 'B', 'C', 'D'], timeCols: ['C'], timeCells: ['B1'], last: 14, out: 'D',
      build: (v) => {
        const a = v === 'alt';
        return grid12({ A1: 'Start time', B1: a ? at12(8, 15) : at12(8, 30), A2: 'Grace (minutes)', B2: a ? 5 : 10 }, ['Name', 'Team', 'Clock in', 'Minutes late'], [
          ['Bu Ratna', 'Finance', at12(6, 52)], ['Pak Hendra', 'General Affairs', at12(7, 5)], ['Maria', 'Accounting', at12(8, 0)],
          ['Nadia', 'Interns', a ? at12(8, 20) : at12(8, 12)], ['Bu Lestari', 'Credit', at12(8, 29)], ['Gilang', 'IT', at12(8, 30)],
          ['Tika', 'Sales Finance', at12(8, 40)], ['Wulan', 'HR', at12(8, 41)], ['Sari', 'Analysts', at12(8, 24)], ['Yoga', 'Brand', a ? at12(9, 3) : at12(8, 58)]]);
      },
      intro: [
        'Halo semuanya! Oh, this one is private. Halo {name}! Wulan, HR',
        'The machine at the door writes down when you came in. It does not write down why, so I get the stories myself, one by one',
        'Our office rule: start time in <b>B1</b>, and a grace of 10 minutes in <b>B2</b>, because the lift has moods',
        '@file',
        'Minutes late in column <b>D</b>, please. Inside the grace, or exactly on it, is <b>0</b>. After the grace we count <b>every minute from the start time</b>',
        'And yes, I\'m on the list. HR does not delete rows'
      ],
      ask: 'Minutes from the start time (B1) for everyone who came in after the grace (B2), 0 for everyone else. Column D, every name.',
      lesson: {
        idea: 'Excel keeps a clock time as a fraction of a day, so one minute is 1/1440.',
        teach: '<p>06:00 is 0.25, 12:00 is 0.5. Subtract two times and you get a piece of a day. A day has 24 × 60 = 1,440 minutes, so <code>(C5-$B$1)*1440</code> turns it into minutes.</p><p>The grace in B2 is in minutes. <code>$B$2/1440</code> makes it a piece of a day, so you can add it to the start time and compare with the clock.</p><p>If real Excel shows the answer as a time, set the cell to Number. The value is right.</p>',
        ex: [['=(C11', 'Tika\'s clock'], ['-C10)', 'minus Gilang\'s clock, in days,'], ['*1440', 'turned into minutes.']],
        exFormula: '=(C11-C10)*1440', exLabel: 'minutes between Gilang and Tika',
        bridge: 'Like a parking ticket: the first minutes are free, and once you are past them they charge from the moment you drove in.'
      },
      starter: '=IF(', fnKey: 'IF(', chips: ['C5>', '$B$1+$B$2/1440', '(C5-$B$1)*1440', ',0)'],
      solution: '=IF(C5>$B$1+$B$2/1440,(C5-$B$1)*1440,0)',
      alts: ['=IF((C5-$B$1)*1440>$B$2,(C5-$B$1)*1440,0)', '=IF(C5>$B$1+TIME(0,$B$2,0),(C5-$B$1)*24*60,0)', '=IF(C5<=$B$1+$B$2/1440,0,ROUND((C5-$B$1)*1440,0))', '=(C5>$B$1+$B$2/1440)*(C5-$B$1)*1440', '=LET(late,(C5-$B$1)*1440,IF(late>$B$2,late,0))'],
      frozenTry: '=IF(C5>TIME(8,40,0),(C5-TIME(8,30,0))*1440,0)',
      traps: [
        { code: 'aftergrace', formula: '=MAX(0,(C5-$B$1)*1440-$B$2)', title: 'Counted from the end of the grace', plain: 'The grace decides who counts as late. Once someone is late, the minutes run from the start time in B1.', reply: 'You gave Yoga 18 minutes. He came in 28 after the start. Past the grace, it counts <b>from the start time</b>. He tried that argument in person already' },
        { code: 'nograce', formula: '=MAX(0,(C5-$B$1)*1440)', title: 'The grace is missing', plain: 'Someone who is exactly 10 minutes late is still inside the grace. Test against B1 plus the grace first.', reply: 'Tika shows 10 minutes. That is exactly the grace, so she gets <b>0</b>. She knows it is exactly the grace. She ran' },
        { code: 'days', formula: '=IF(C5>$B$1+$B$2/1440,C5-$B$1,0)', title: 'That is a fraction of a day', plain: 'Subtracting two times gives days. Multiply by 1440 for minutes.', reply: 'It says I was 0.01 late. I would love that. I think it is in <b>days</b>, and I need minutes' },
        { code: 'early', formula: '=(C5-$B$1)*1440', title: 'Early people got a minus', plain: 'Without a test, coming in early gives a negative number. Use IF, with 0 for anyone inside the grace.', reply: 'Bu Ratna is at {value} minutes. I am not going to be the one who tells her. Early is <b>0</b>' }
      ],
      replies: {
        pass: ['Sent to every manager, mine included. I have a meeting with myself at four about my 11 minutes'],
        frozen: 'New rule from upstairs: we start at 08:15 and the grace is 5. I changed B1 and B2, and your column is still on the old rule',
        typed: 'Typed by hand? I did that for a whole year and my wrist filed a complaint. A formula please, the clock is different every morning'
      },
      note: { fn: 'Times as fractions', what: 'A time is a part of a day. Minutes = difference × 1440, hours = difference × 24.', shape: '=IF(C5>$B$1+$B$2/1440,(C5-$B$1)*1440,0)' },
      hints: ['First a question: did they come in after the start time plus the grace? Then the minutes, or 0.', 'The limit is $B$1+$B$2/1440, because the grace is in minutes and the clock is in days. The minutes are (C5-$B$1)*1440.', 'It looks like =IF(C5>$B$1+$B$2/1440,(C5-$B$1)*1440,0).']
    }),

    day({
      id: '12.3', job: ['Overtime past midnight', 'In at 18:00, out at 02:00. The sheet says minus 16 hours.'], from: 'wulan', due: '09:30', title: 'Hours past midnight with MOD',
      file: 'lembur_stok_opname.xlsx', cols: ['A', 'B', 'C', 'D', 'E'], dateCols: ['B'], timeCols: ['C', 'D'], last: 14, out: 'E',
      build: (v) => {
        const a = v === 'alt', F = on12('01-08'), S = on12('01-09');
        return grid12({ A1: 'Stock count, Cibitung' }, ['Name', 'Night of', 'In', 'Out', 'Hours'], [
          ['Asep', F, at12(18, 0), a ? at12(3, 0) : at12(2, 0)], ['Bayu', F, at12(17, 0), at12(1, 15)], ['Dedi', F, at12(17, 0), at12(21, 30)],
          ['Iwan', F, at12(20, 0), at12(0, 0)], ['Yanto', F, at12(22, 30), at12(4, 0)], ['Asep', S, at12(18, 30), at12(0, 45)],
          ['Bayu', S, at12(17, 0), at12(23, 45)], ['Slamet', S, a ? at12(18, 0) : at12(19, 0), at12(3, 30)], ['Iwan', S, at12(16, 30), at12(22, 0)], ['Yanto', S, at12(21, 0), at12(2, 15)]]);
      },
      intro: [
        'Every January the warehouse counts every box we own. It takes two nights, and this is the entire report I got from Bayu:',
        { fwd: true, t: 'count done. all boxes found. asep also found, asleep on the noodles' },
        'So now I need the overtime. Asep came in at 18:00 and left at 02:00, and my sheet says he worked <b>minus 16 hours</b>. He did not give us 16 hours back',
        '@file',
        'Hours for each line in column <b>E</b>, as a number like 4.5. Most of them went home <b>after midnight</b>. Nobody stayed a full 24 hours, I asked',
        'Payroll closes at eleven, and today I would like to be early for something'
      ],
      ask: 'Hours between In and Out for every line, as a number, also when Out is after midnight. Column E.',
      lesson: {
        idea: 'MOD(end − start, 1) gives the time between two clocks, even across midnight.',
        teach: '<p>18:00 is 0.75 of a day and 02:00 is 0.083. Out minus In is negative, because Excel does not know that 02:00 is on the next day.</p><p><code>MOD(number, 1)</code> adds the missing day when the number is below zero, so −0.667 becomes 0.333. For a shift that ends the same day, nothing changes.</p><p>Then <code>*24</code> turns days into hours.</p>',
        ex: [['=MOD(', 'Bring this back above zero:'], ['-0.25,', 'a quarter of a day before midnight,'], ['1)', 'on a clock that is 1 day long.']],
        exFormula: '=MOD(-0.25,1)', exLabel: 'of a day, which is 18:00',
        bridge: 'Like setting an alarm at 10 at night for 4 in the morning: the phone says it rings in six hours, not eighteen hours ago.'
      },
      starter: '=MOD(', fnKey: 'MOD(', chips: ['D5-C5', ',1)', '*24'],
      solution: '=MOD(D5-C5,1)*24',
      alts: ['=IF(D5<C5,D5+1-C5,D5-C5)*24', '=(D5-C5+(D5<C5))*24', '=(D5+IF(D5<C5,1,0)-C5)*24', '=MOD((D5-C5)*24,24)', '=ROUND(MOD(D5-C5,1)*24,2)'],
      traps: [
        { code: 'negative', formula: '=(D5-C5)*24', title: 'Midnight turned it negative', plain: 'When Out is after midnight it is a smaller number than In. MOD(D5-C5, 1) adds the missing day.', reply: '{value} hours for Asep, that is the number I started with. He went home <b>the next day</b>. MOD is supposed to know about midnight' },
        { code: 'abs', formula: '=ABS(D5-C5)*24', title: 'The minus is gone, the hours are wrong', plain: 'ABS turns −16 into 16. The shift was 8 hours, the rest of the day. Use MOD, or add 1 day when Out is before In.', reply: '{value} hours in one night for Asep? He was <b>asleep on the noodles</b> for part of it, but not that long. In at 18:00, out at 02:00 is 8' },
        { code: 'days', formula: '=MOD(D5-C5,1)', title: 'That is a part of a day', plain: 'MOD gives days. Multiply by 24 for hours.', reply: 'It says {value}. If I pay Asep a third of an hour he will find me. It is in days, I need <b>hours</b>' }
      ],
      replies: {
        pass: ['Payroll has it, and it is not even ten. I looked at the clock twice to enjoy it', 'Asep says thank you. He says the noodles were very comfortable'],
        frozen: 'Two people corrected their times. Asep left an hour later, Slamet came an hour earlier. Your hours stayed where they were',
        typed: 'Typed hours do not notice when someone fixes their time, and somebody always fixes their time. Can it be a formula?'
      },
      note: { fn: 'MOD', what: 'MOD(end − start, 1) is the time between two clocks, across midnight too. × 24 makes it hours.', shape: '=MOD(D5-C5,1)*24' },
      hints: ['Out minus In goes negative when the shift passes midnight. Something has to add the missing day.', 'MOD(D5-C5,1) always lands between 0 and 1 day. Then turn days into hours.', 'It looks like =MOD(D5-C5,1)*24.']
    }),

    day({
      id: '12.4', job: ['An order in ten chat messages', 'Pull the number of cartons out of each one.'], from: 'reza', due: '10:15', title: 'A number out of a message',
      file: 'order_dari_chat.xlsx', cols: ['A', 'B', 'C'], timeCols: ['A'], last: 14, out: 'C',
      build: (v) => {
        const a = v === 'alt';
        return grid12({ A1: 'Client', B1: 'Toko Cucak Berkah' }, ['Sent', 'Message', 'Cartons'], [
          [at12(9, 2), 'Kopi Aren 12 dus ya kak'], [at12(9, 2), a ? 'sambal ijo 18 dus dong' : 'sambal ijo 8 dus dong'], [at12(9, 3), 'mi goreng 100 dus!!'],
          [at12(9, 5), 'toko 2, kopi susu 24 dus'], [at12(9, 5), 'sabun melati 5 dus aja'], [at12(9, 11), a ? 'oh iya, mi soto 120 dus' : 'oh iya, mi soto 60 dus'],
          [at12(9, 12), 'jam 3 ya, terasi 15 dus'], [at12(9, 20), 'Lebaran: kopi 250 dus'], [at12(9, 21), 'mi kari 30 dus, bukan 20'], [at12(9, 34), 'sabun serai 9 dus, udah']]);
      },
      intro: [
        'kak, this shop owner orders by chat. ten messages, he sends one every time he remembers something',
        'he\'s sitting right in front of me. I keep nodding',
        '@file',
        'I pasted the whole chat. <b>dus</b> means cartons, and the number <b>right before the word dus</b> is the order. the other numbers don\'t count, like shop 2, 3 o\'clock and "not 20"',
        'column <b>C</b>, the cartons in each message, as a <b>real number</b> so I can add them up. coffee\'s on me, the good one'
      ],
      ask: 'The number right before " dus" in every message, as a number, in column C.',
      lesson: {
        idea: 'TEXTBEFORE and TEXTAFTER cut a text at a word. VALUE turns digits into a number.',
        teach: '<p><b>1. Cut the end off.</b> <code>TEXTBEFORE(B5, " dus")</code> keeps everything before the word: Kopi Aren 12.</p><p><b>2. Keep the last word.</b> <code>TEXTAFTER(…, " ", -1)</code> cuts at a space. The −1 means the last space, counted from the end, so 12 is left.</p><p><b>3. Make it a number.</b> 12 is still text, and SUM skips text. <code>VALUE(…)</code> fixes that.</p><p>TEXTBEFORE and TEXTAFTER are in Excel 365 and Excel 2024 and later.</p>',
        ex: [['=TEXTBEFORE(', 'Take what comes before'], ['B13,', 'in the message about mi kari,'], ['" dus")', 'the word dus.']],
        exFormula: '=TEXTBEFORE(B13," dus")', exLabel: '',
        bridge: 'Like taking an order by phone: you let the story go past and write down the number before "cartons".'
      },
      starter: '=VALUE(', fnKey: 'VALUE(', chips: ['TEXTAFTER(', 'TEXTBEFORE(', 'B5', '," dus")', '," ",-1))'],
      solution: '=VALUE(TEXTAFTER(TEXTBEFORE(B5," dus")," ",-1))',
      alts: ['=LET(t,TEXTBEFORE(B5," dus"),VALUE(TEXTAFTER(t," ",-1)))', '=TEXTAFTER(TEXTBEFORE(B5," dus")," ",-1)*1', '=--TEXTAFTER(TEXTBEFORE(B5," dus")," ",-1)', '=VALUE(TRIM(RIGHT(SUBSTITUTE(LEFT(B5,FIND(" dus",B5)-1)," ",REPT(" ",20)),20)))'],
      requires: [{ re: /VALUE\s*\(|--|[*\/]\s*1\b|\+\s*0\b|\b1\s*\*|\b0\s*\+|\b(INT|ROUND|ABS|SUM|SUMPRODUCT)\s*\(/i, title: 'Right digits, still text', plain: 'A piece cut out of a text is still text, even when it looks like a number. SUM skips text, so the total would be 0. Wrap the formula in VALUE( ).', reply: 'they look right!! then I added them up and the total is <b>0</b>. he saw the 0, kak. can they be real numbers?' }],
      traps: [
        { code: 'twodigits', formula: '=VALUE(MID(B5,FIND(" dus",B5)-2,2))', title: 'Two characters is not always enough', plain: 'This takes the 2 characters before " dus". 100 becomes 00 and 250 becomes 50. Cut at the last space instead, then the length does not matter.', reply: 'waduh, the 100 cartons of mi goreng came out as <b>0</b> and the 250 as 50. some of his numbers have three digits. he\'s that kind of client' },
        { code: 'words', formula: '=TEXTBEFORE(B5," dus")', title: 'The words are still in front', plain: 'That is everything before " dus". Now keep the part after the last space: TEXTAFTER(…, " ", -1).', reply: '"{value}"... so close. now only the <b>number</b> at the end, the system doesn\'t drink coffee' },
        { code: 'firstspace', formula: '=TEXTAFTER(TEXTBEFORE(B5," dus")," ")', title: 'Cut at the first space', plain: 'Without −1, TEXTAFTER cuts at the first space. −1 starts from the end and cuts at the last one.', reply: 'I got "{value}", so it lost the first word and kept the rest. it should cut at the <b>last</b> space kak' }
      ],
      replies: {
        pass: ['513 cartons. I read it out loud and he said "who ordered all that"', 'I looked at him'],
        frozen: 'he EDITED his messages. after I pasted them. two orders changed, I updated the sheet, and your numbers didn\'t move',
        typed: 'you read all ten and typed them? you\'re kind, but he\'s typing again right now. it needs to be a formula'
      },
      note: { fn: 'TEXTBEFORE, TEXTAFTER, VALUE', what: 'Cut a text before a word, keep the part after the last space (−1), and turn it into a number.', shape: '=VALUE(TEXTAFTER(TEXTBEFORE(B5," dus")," ",-1))' },
      hints: ['Work from the word "dus": what is before it, and what is the last piece of that?', 'TEXTBEFORE(B5," dus") leaves the words and the number. TEXTAFTER(…," ",-1) keeps the last word. VALUE makes it a number.', 'It looks like =VALUE(TEXTAFTER(TEXTBEFORE(B5," dus")," ",-1)).']
    }),

    day({
      id: '12.5', job: ['How many trips', 'Pak Joko asks by voice note. Half a truck does not exist.'], from: 'joko', due: '11:00', title: 'Whole trips with ROUNDUP',
      file: 'muatan_besok.xlsx', cols: ['A', 'B', 'C', 'D'], num: ['B', 'C'], last: 13, out: 'D',
      build: (v) => {
        const a = v === 'alt';
        return grid12({ A1: 'Truck takes (cartons)', B1: a ? 150 : 180 }, ['Area', 'Shops', 'Cartons', 'Trips'], [
          ['Bekasi', 9, 540], ['Cikarang', 6, 395], ['Karawang', 8, a ? 450 : 610], ['Bogor', 3, 90], ['Depok', 5, 275],
          ['Tangerang', 11, 720], ['Serang', 4, 190], ['Sukabumi', 1, 12], ['Cirebon', 7, a ? 505 : 460]]);
      },
      intro: [
        { vn: '0:13', t: 'So. The big truck is back from the workshop. It makes a new noise now, but it is a happy noise. Tomorrow we drive.' },
        '@file',
        { vn: '0:17', t: 'Bayu gave me the cartons for each area. The truck takes what it says in <b>B1</b>. Not one carton more. We tried once, in the rain. We don\'t talk about it.' },
        { vn: '0:19', t: 'Tell me how many <b>trips</b> for each area, column <b>D</b>. Whole trips. If ten cartons are left over, that is one more trip. I can\'t send half a truck, the driver is in the other half.' }
      ],
      ask: 'Cartons ÷ the truck\'s capacity in B1, always up to a whole trip. Every area, column D.',
      lesson: {
        idea: 'ROUNDUP goes up to the next whole number, however small the leftover.',
        teach: '<p><code>C5/$B$1</code> is how many trucks the cartons fill. For Cikarang that is 395 ÷ 180, so 2.19. The 0.19 still needs a truck.</p><p><code>ROUNDUP(number, 0)</code> makes it 3. The 0 means no decimals. A load that fits exactly stays as it is, and that is why it beats adding 1.</p>',
        ex: [['=ROUNDUP(', 'Up to a whole number:'], ['B7/', 'the 8 shops in Karawang,'], ['3,0)', '3 shops for each driver.']],
        exFormula: '=ROUNDUP(B7/3,0)', exLabel: 'drivers for Karawang, at 3 shops each',
        bridge: 'Like the lift at the office: if one person is still standing outside, it has to come back.'
      },
      starter: '=ROUNDUP(', fnKey: 'ROUNDUP(', chips: ['C5', '/$B$1', ',0)'],
      solution: '=ROUNDUP(C5/$B$1,0)',
      alts: ['=CEILING(C5/$B$1,1)', '=CEILING(C5,$B$1)/$B$1', '=QUOTIENT(C5,$B$1)+(MOD(C5,$B$1)>0)', '=-INT(-C5/$B$1)', '=INT(C5/$B$1)+IF(MOD(C5,$B$1)>0,1,0)'],
      frozenTry: '=ROUNDUP(C5/180,0)',
      traps: [
        { code: 'round', formula: '=ROUND(C5/$B$1,0)', title: 'Small leftovers disappeared', plain: 'ROUND goes down when the leftover is under half a truck. Those cartons still need a trip, so use ROUNDUP.', reply: { vn: '0:09', t: 'Zero trips to Sukabumi? There are twelve cartons for Sukabumi. And a lady who stands at the door until they come.' } },
        { code: 'plusone', formula: '=INT(C5/$B$1)+1', title: 'One trip too many when it fits exactly', plain: '540 cartons fill exactly 3 trucks. INT + 1 makes it 4. ROUNDUP leaves an exact fit alone.', reply: { vn: '0:10', t: 'Bekasi is three full trucks, exactly. You gave me four. The fourth one drives there with only the radio.' } },
        { code: 'raw', formula: '=C5/$B$1', title: 'Not whole trips yet', plain: 'The division gives parts of a truck. Wrap it in ROUNDUP(…, 0).', reply: { vn: '0:07', t: 'Two point something trips to Cikarang. The something, does it have wheels? Whole trips, please.' } },
        { code: 'slid', formula: '=ROUNDUP(C5/B1,0)', title: 'B1 slid down', plain: 'Copied down, B1 became B2, which is empty, so row 6 divides by zero. Pin it: $B$1.', reply: { vn: '0:08', t: 'Bekasi has a number. Under it, everything is broken. Like the old road to Cikarang. I think B1 has to stay in its place.' } }
      ],
      replies: {
        pass: [{ vn: '0:12', t: 'Twenty-three trips. Good. There is a lady in Sukabumi who waits for her twelve cartons. I bring her something from the bakery too. She worries.' }],
        frozen: { vn: '0:11', t: 'The happy noise was not a happy noise. We take the other truck, it is smaller. I changed B1 and your trips are still for the big one.' },
        typed: { vn: '0:08', t: 'You counted them yourself? I do that too, on the dashboard, with chalk. But the cartons change until five o\'clock, ya.' }
      },
      note: { fn: 'ROUNDUP', what: 'ROUNDUP(number, 0) goes up to the next whole number. An exact fit stays.', shape: '=ROUNDUP(C5/$B$1,0)' },
      hints: ['How many trucks do the cartons fill, and what happens to the leftover?', 'Divide C5 by $B$1, then round up to 0 decimals.', 'It looks like =ROUNDUP(C5/$B$1,0).']
    }),

    /* Two bookings that touch do it at 10:30 (and at 15:00 on the next day). Those are fractions of a day a computer stores
       exactly, so "<"&D5 in COUNTIFS compares the same in here and in real Excel. Keep any new touching time on a multiple
       of 45 minutes. */
    day({
      id: '12.6', job: ['THREE MEETING ROOMS', 'Eleven bookings. Find the ones that overlap.'], from: 'hendra', due: '11:40', title: 'Clashes with COUNTIFS',
      file: 'ruang_rapat.xlsx', cols: ['A', 'B', 'C', 'D', 'E'], timeCols: ['C', 'D'], dateCells: ['B1'], last: 15, out: 'E',
      build: (v) => {
        const a = v === 'alt';
        return grid12({ A1: 'Bookings for', B1: on12('01-13') }, ['Room', 'Booked by', 'Start', 'End', 'Check'], [
          ['Merak', 'Tika, forecast', at12(9), at12(10, 30)], ['Elang', 'Maria, audit', at12(9), at12(12)], ['Merak', 'Yoga, brand review', at12(10, 30), at12(12)],
          ['Nuri', 'Wulan, interview', at12(9, 30), at12(10, 15)], ['Elang', 'Citra, bank visit', at12(11, 15), at12(12, 30)], ['Nuri', 'Gilang, printer talk', a ? at12(11) : at12(10), a ? at12(12) : at12(11)],
          ['Merak', 'Bu Ratna, budget', at12(13, 30), at12(15)], ['Merak', 'Bayu, racks', a ? at12(15) : at12(14), a ? at12(15, 30) : at12(14, 30)], ['Elang', 'Reza, video call', at12(13, 30), at12(14)],
          ['Elang', 'Pak Anton, distributors', at12(14, 15), at12(16, 30)], ['Nuri', 'Bu Lestari, credit', at12(16, 30), at12(17, 15)]]);
      },
      intro: [
        'GOOD MORNING {name}. THREE MEETING ROOMS, ELEVEN BOOKINGS, AND EVERYBODY WANTS MERAK BECAUSE THE AIR CONDITIONER WORKS THERE',
        'LAST WEEK TWO TEAMS SAT DOWN IN MERAK AT THE SAME TIME. THEY WERE TOO POLITE TO MENTION IT. THEY SHARED THE SNACKS AND ONE TEAM APPROVED THE OTHER TEAM\'S PLAN',
        '@file',
        'COLUMN <b>E</b> PLEASE. IF THE <b>SAME ROOM</b> HAS ANOTHER BOOKING AT AN <b>OVERLAPPING TIME</b>, WRITE <b>CLASH</b> ON BOTH. IF NOT, <b>OK</b>',
        'ONE ENDS AT 10:30 AND THE NEXT ONE STARTS AT 10:30, THAT IS <b>OK</b>. THEY CAN SAY HELLO AT THE DOOR',
        'THERE IS CAKE FROM MBAK SARI IN THE PANTRY. THANK YOU'
      ],
      ask: '"CLASH" when another booking in the same room overlaps this one, "OK" when none does. Starting exactly when another ends is OK. Column E.',
      lesson: {
        idea: 'Two bookings overlap when each one starts before the other one ends.',
        teach: '<p>For the booking in row 5, count the rows in the same room that <b>start before D5</b> and <b>end after C5</b>. Every kind of overlap passes both tests. A booking that only touches does not, because <code>&lt;</code> and <code>&gt;</code> leave out equal times.</p><p><code>COUNTIFS</code> takes the tests in pairs: a range, then a condition such as <code>"&lt;"&amp;D5</code>, the sign joined to the cell.</p><p>Every booking overlaps itself, so the count is at least 1. A clash is <b>more than 1</b>.</p>',
        ex: [['=COUNTIFS($A$5:$A$15,A5,', 'Bookings in the same room as row 5'], ['$C$5:$C$15,', 'whose start time'], ['">="&D5)', 'is at or after the end of row 5.']],
        exFormula: '=COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,">="&D5)', exLabel: 'more bookings in Merak after Tika leaves',
        bridge: 'Like two people and one chair: there is a problem only if the second one sits down before the first one gets up.'
      },
      starter: '=IF(COUNTIFS(', fnKey: 'COUNTIFS(', chips: ['$A$5:$A$15,A5', ',$C$5:$C$15,"<"&D5', ',$D$5:$D$15,">"&C5)', '>1', ',"CLASH","OK")'],
      solution: '=IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,"<"&D5,$D$5:$D$15,">"&C5)>1,"CLASH","OK")',
      alts: ['=IF(SUMPRODUCT(($A$5:$A$15=A5)*($C$5:$C$15<D5)*($D$5:$D$15>C5))>1,"CLASH","OK")', '=IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,"<"&D5,$D$5:$D$15,">"&C5)=1,"OK","CLASH")', '=IF(ROWS(FILTER($A$5:$A$15,($A$5:$A$15=A5)*($C$5:$C$15<D5)*($D$5:$D$15>C5)))>1,"CLASH","OK")'],
      traps: [
        { code: 'touch', formula: '=IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,"<="&D5,$D$5:$D$15,">="&C5)>1,"CLASH","OK")', title: 'Touching is not a clash', plain: '<= and >= also count a booking that starts exactly when another ends. Use < and >.', reply: 'TIKA LEAVES AT 10:30 AND YOGA COMES IN AT 10:30. THAT IS NOT A CLASH, THAT IS GOOD MANNERS. PLEASE LEAVE OUT THE EQUAL TIMES' },
        { code: 'self', formula: '=IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,"<"&D5,$D$5:$D$15,">"&C5)>0,"CLASH","OK")', title: 'Every booking found itself', plain: 'Each row overlaps itself, so the count is never 0. A clash is a count above 1.', reply: 'IT SAYS ALL ELEVEN CLASH. BU LESTARI IS ALONE IN NURI AT HALF PAST FOUR. I THINK SHE IS CLASHING WITH HERSELF' },
        { code: 'room', formula: '=IF(COUNTIFS($C$5:$C$15,"<"&D5,$D$5:$D$15,">"&C5)>1,"CLASH","OK")', title: 'The room is missing', plain: 'This compares times across all rooms. Add the pair $A$5:$A$15,A5 so only the same room counts.', reply: 'TIKA IS IN MERAK AND MARIA IS IN ELANG. THERE IS A WALL BETWEEN THEM. I PAINTED IT. SAME ROOM ONLY PLEASE' },
        { code: 'samestart', formula: '=IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,C5)>1,"CLASH","OK")', title: 'Only the same start time was checked', plain: 'Two bookings can overlap without starting together. Test that the other one starts before this one ends, and ends after this one starts.', reply: 'IT SAYS EVERYTHING IS OK. BUT BAYU WALKS INTO BU RATNA\'S BUDGET MEETING AT TWO O\'CLOCK. I DO NOT WANT TO BE THERE FOR THAT' }
      ],
      replies: {
        pass: ['I CALLED ALL SIX OF THEM. FIVE SAID THEY BOOKED FIRST', 'BU RATNA KEEPS MERAK. NOBODY ASKED WHY'],
        frozen: 'GILANG AND BAYU MOVED THEIR MEETINGS. VERY KIND OF THEM. BUT YOUR COLUMN STILL SAYS CLASH',
        typed: 'YOU CHECKED THEM BY EYE. I DO THIS TOO, WITH A RULER. BUT PEOPLE MOVE THEIR MEETINGS ALL DAY. A FORMULA PLEASE'
      },
      note: { fn: 'Overlap test', what: 'Two periods overlap when each starts before the other ends. Count them with COUNTIFS. More than 1 means someone else is in there.', shape: '=IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,"<"&D5,$D$5:$D$15,">"&C5)>1,"CLASH","OK")' },
      hints: ['When do two meetings overlap? Each one starts before the other one ends. And only in the same room.', 'COUNTIFS with three pairs: the room equals A5, the start is "<"&D5, the end is ">"&C5. Each booking counts itself once.', 'It looks like =IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,"<"&D5,$D$5:$D$15,">"&C5)>1,"CLASH","OK").']
    }),

    day({
      id: '12.7', job: ['The petty cash box', 'It is Rp 20,000 off. Show the balance after every line.'], from: 'maria', due: '13:15', title: 'A running balance',
      file: 'kas_kecil_januari.xlsx', cols: ['A', 'B', 'C', 'D', 'E'], num: ['C', 'D'], dateCols: ['A'], last: 16, out: 'E',
      build: (v) => {
        const a = v === 'alt';
        return grid12({ A1: 'Opening balance', B1: a ? 2500000 : 2000000 }, ['Date', 'What', 'In (Rp)', 'Out (Rp)', 'Balance (Rp)'], [
          [on12('01-04'), 'Drinking water', null, 96000], [on12('01-04'), 'Parking, visitors', null, 20000], [on12('01-05'), 'Printer paper', null, 275000],
          [on12('01-05'), 'Courier to Bandung', null, 48000], [on12('01-06'), 'Birthday cake', null, a ? 345000 : 320000], [on12('01-06'), 'Light bulbs', null, 87500],
          [on12('01-07'), 'Cash returned, Bayu', 25000, null], [on12('01-07'), 'Printer ink', null, 640000], [on12('01-07'), 'Snacks, two meetings', null, 110000],
          [on12('01-08'), 'Food, stock count', null, 385000], [on12('01-11'), 'Top-up from the bank', 1500000, null], [on12('01-11'), 'Plumber, floor 2', null, 250000]]);
      },
      intro: [
        'I counted the petty cash box. Then I counted it again, slower. It is Rp 20,000 away from the book.',
        'I do not mind the Rp 20,000. I mind not knowing which day.',
        '@file',
        'Opening balance is in <b>B1</b>. In is column C, out is column D. Give me the <b>balance after every line</b>, column <b>E</b>. Not only at the end.',
        'Yes, there is a line for snacks. Two meetings, one room. Ask Hendra.'
      ],
      ask: 'The balance after each line: opening balance (B1) plus everything in, minus everything out, up to that line. Column E.',
      lesson: {
        idea: 'Pin the start of a range and let the end move, and SUM becomes a running total.',
        teach: '<p><code>SUM($D$5:D5)</code> looks odd in the first row: from D5 to D5. Copied down it becomes <code>$D$5:D6</code>, then <code>$D$5:D7</code>. The start stays and the end follows the row.</p><p>So the balance on any line is the opening balance, plus everything in so far, minus everything out so far. An empty cell counts as 0.</p>',
        ex: [['=SUM($D$5:', 'Add from the first line, pinned,'], ['D8)', 'down to the fourth line.']],
        exFormula: '=SUM($D$5:D8)', exLabel: 'rupiah out in the first four lines',
        bridge: 'Like the balance column in a savings book: each line remembers everything above it.'
      },
      starter: '=$B$1+', fnKey: 'SUM(', chips: ['$C$5:C5)', '-SUM(', '$D$5:D5)'],
      solution: '=$B$1+SUM($C$5:C5)-SUM($D$5:D5)',
      alts: ['=$B$1+SUM(C$5:C5)-SUM(D$5:D5)', '=SUM($B$1,$C$5:C5)-SUM($D$5:D5)', '=IF(ROW()=5,$B$1,E4)+C5-D5', '=$B$1+SUMPRODUCT($C$5:C5-$D$5:D5)'],
      frozenTry: '=2000000+SUM($C$5:C5)-SUM($D$5:D5)',
      traps: [
        { code: 'restart', formula: '=$B$1+C5-D5', title: 'Every line starts from the opening balance', plain: 'This forgets the lines above. Add everything from row 5 down to this row: SUM($C$5:C5) and SUM($D$5:D5).', reply: 'After the parking you have Rp 1,980,000. The water was paid first. Each line must <b>remember the ones above it</b>. I do.' },
        { code: 'noopening', formula: '=SUM($C$5:C5)-SUM($D$5:D5)', title: 'The opening balance is missing', plain: 'The movements are right. The box did not start empty: add $B$1.', reply: 'Rp {value} after the first line. A cash box cannot be negative. I have looked. Start from <b>B1</b>.' },
        { code: 'whole', formula: '=$B$1+SUM($C$5:$C$16)-SUM($D$5:$D$16)', title: 'The final balance, twelve times', plain: 'Both ends of the range are pinned, so every row adds the whole column. Pin the start only: $C$5:C5.', reply: 'Rp {value} on every line. That is the ending. I asked for the <b>story</b>.' },
        { code: 'swapped', formula: '=$B$1-SUM($C$5:C5)+SUM($D$5:D5)', title: 'In and out are the wrong way round', plain: 'Money in is added and money out is subtracted.', reply: 'We buy water and the balance goes up. I would like to work there. <b>Out</b> is minus.' }
      ],
      replies: {
        pass: ['Rp 1,293,500 on the last line. The box now says the same.', 'The Rp 20,000 was stuck to the lid. We will not discuss this.'],
        frozen: 'The opening balance was wrong, and so was the cake. Both corrected. Your column did not react.',
        typed: 'Typed. So when I correct line 1, I retype eleven more. No.'
      },
      note: { fn: 'Running balance', what: 'SUM($C$5:C5): the start is pinned, the end moves down with the row.', shape: '=$B$1+SUM($C$5:C5)-SUM($D$5:D5)' },
      hints: ['The balance on a line is the opening balance, plus all the ins so far, minus all the outs so far.', '"So far" is a range with a pinned start and a loose end: $C$5:C5. The same for column D.', 'It looks like =$B$1+SUM($C$5:C5)-SUM($D$5:D5).']
    }),

    day({
      id: '12.8', job: ['The same taxi, two photos', 'Mark the second copy and leave the honest one alone.'], from: 'maria', due: '14:00', title: 'Mark the second copy',
      file: 'klaim_biaya.xlsx', cols: ['A', 'B', 'C', 'D', 'E'], num: ['D'], dateCols: ['B'], last: 16, out: 'E',
      build: (v) => {
        const a = v === 'alt', d5 = on12('01-05'), d6 = on12('01-06'), d7 = on12('01-07');
        return grid12({ A1: 'Claims, January' }, ['Name', 'Date', 'For', 'Amount (Rp)', 'Check'], [
          ['Reza', d5, 'Taxi to client', 85000], ['Yoga', d5, 'Coffee with agency', 142000], ['Reza', d5, 'Taxi (client side)', 85000],
          ['Tika', d5, 'Taxi home, late', 85000], ['Pak Anton', d6, 'Lunch, distributor', a ? 475000 : 460000], ['Reza', d6, 'Taxi to client', 85000],
          ['Yoga', d6, 'Printing the deck', 142000], ['Pak Anton', d6, 'Business lunch', 460000], ['Reza', d5, 'taxi, see photo', 85000],
          ['Gilang', d7, 'Cable', 35000], ['Gilang', d7, 'Another cable', a ? 35000 : 55000], ['Yoga', d5, 'Agency alignment', 142000]]);
      },
      intro: [
        'Somebody photographed the same taxi receipt from two angles. The second angle was better.', 'I checked marketing first. It was sales.',
        'Same <b>person</b>, same <b>date</b>, same <b>amount</b>: that is one expense. Ignore the description. People get creative there.',
        '@file',
        'Column <b>E</b>. The first copy is honest, so it gets <b>OK</b>. The second copy, and every one after it, gets <b>DUPLICATE</b>.'
      ],
      ask: '"DUPLICATE" when the same person, date and amount already appeared in a row above, otherwise "OK". Column E.',
      lesson: {
        idea: 'Count only from the top down to this row, and the first copy stays clean.',
        teach: '<p><code>COUNTIFS</code> with three pairs counts the rows where the name, the date and the amount all match this one.</p><p>The trick is the range. <code>$A$5:A5</code> starts at the top and stops at this row, so a claim sees only the ones <b>above it and itself</b>. The first copy counts 1, the second 2, the third 3. Above 1 means it was sent before.</p>',
        ex: [['=COUNTIFS(', 'Count the rows where'], ['$A$5:A13,A13,', 'the name matches row 13, so far,'], ['$D$5:D13,D13)', 'and the amount does too.']],
        exFormula: '=COUNTIFS($A$5:A13,A13,$D$5:D13,D13)', exLabel: 'claims by Reza for Rp 85,000 so far, on any date',
        bridge: 'Like the guard in the lobby: he only knows who has already walked past him.'
      },
      starter: '=IF(COUNTIFS(', fnKey: 'COUNTIFS(', chips: ['$A$5:A5,A5', ',$B$5:B5,B5', ',$D$5:D5,D5)', '>1', ',"DUPLICATE","OK")'],
      solution: '=IF(COUNTIFS($A$5:A5,A5,$B$5:B5,B5,$D$5:D5,D5)>1,"DUPLICATE","OK")',
      alts: ['=IF(COUNTIFS(A$5:A5,A5,B$5:B5,B5,D$5:D5,D5)=1,"OK","DUPLICATE")', '=IF(SUMPRODUCT(($A$5:A5=A5)*($B$5:B5=B5)*($D$5:D5=D5))>1,"DUPLICATE","OK")', '=IF(COUNTIFS($D$5:D5,D5,$B$5:B5,B5,$A$5:A5,A5)>=2,"DUPLICATE","OK")'],
      traps: [
        { code: 'both', formula: '=IF(COUNTIFS($A$5:$A$16,A5,$B$5:$B$16,B5,$D$5:$D$16,D5)>1,"DUPLICATE","OK")', title: 'The first copy is marked too', plain: 'The whole column is pinned, so every copy sees all the others. Let the range end at this row: $A$5:A5.', reply: 'You marked the first one as well. One of them is real, and that person would like to be paid. <b>First copy: OK.</b>' },
        { code: 'nodate', formula: '=IF(COUNTIFS($A$5:A5,A5,$D$5:D5,D5)>1,"DUPLICATE","OK")', title: 'The date is missing', plain: 'The same person can pay the same price on another day. Add the pair for the date: $B$5:B5,B5.', reply: 'Reza took the same taxi on the 5th and on the 6th. That is not a duplicate. That is a job. Check the <b>date</b>.' },
        { code: 'noperson', formula: '=IF(COUNTIFS($B$5:B5,B5,$D$5:D5,D5)>1,"DUPLICATE","OK")', title: 'The person is missing', plain: 'Two people can pay the same amount on the same day. Add the pair for the name: $A$5:A5,A5.', reply: 'Tika and Reza both paid Rp 85,000 on the 5th. Two people. Two taxis. Check the <b>name</b>.' }
      ],
      replies: {
        pass: ['Four claims are going back, with a note. One is from marketing.', 'The note says "no".', { sys: '20 minutes later' }, 'There is a coffee on my desk. From marketing.', 'Where is the receipt.'],
        frozen: 'Two amounts were corrected this afternoon. One duplicate stopped being one, and a new one appeared. You noticed neither.',
        typed: 'You read them all. So did I. There will be forty more on Friday.'
      },
      note: { fn: 'COUNTIFS so far', what: 'A range such as $A$5:A5 counts from the top to this row, so only the second copy and later go above 1.', shape: '=IF(COUNTIFS($A$5:A5,A5,$B$5:B5,B5,$D$5:D5,D5)>1,"DUPLICATE","OK")' },
      hints: ['For each claim, ask: how many times have I seen this person, date and amount from the top down to here?', 'COUNTIFS with three pairs, and ranges that grow: $A$5:A5, $B$5:B5, $D$5:D5. Above 1 means it was there before.', 'It looks like =IF(COUNTIFS($A$5:A5,A5,$B$5:B5,B5,$D$5:D5,D5)>1,"DUPLICATE","OK").']
    }),

    (() => {
      const avg = (c, op) => 'AVERAGEIFS(' + c + '5:' + c + '16,B5:B16,"' + (op || '<') + '"&B1)';
      const pick = (f) => '=INDEX(C4:E4,MATCH(MAX(' + ['C', 'D', 'E'].map(f).join(',') + '),HSTACK(' + ['C', 'D', 'E'].map(f).join(',') + '),0))';
      const SOL = '=LET(p,' + avg('C') + ',k,' + avg('D') + ',j,' + avg('E') + ',XLOOKUP(MAX(p,k,j),HSTACK(p,k,j),C4:E4))';
      return day({
        id: '12.9', job: ['The taste test', 'Which flavour wins with people under 30? One word for a slide.'], from: 'yoga', due: '14:45', title: 'The winner in one group',
        file: 'taste_test_v4_FINAL.xlsx', cols: ['A', 'B', 'C', 'D', 'E'], num: ['B', 'C', 'D', 'E'], last: 16, answerCell: 'B2',
        build: (v) => grid12({ A1: 'Younger than', B1: v === 'alt' ? 40 : 30, A2: 'Winner' }, ['Taster', 'Age', 'Pandan', 'Klepon', 'Jahe'], [
          ['Nadia', 21, 7, 9, 4], ['Bu Lestari', 52, 5, 3, 10], ['Tika', 27, 7, 9, 6], ['Reza', 30, 10, 3, 6], ['Bayu', 41, 5, 3, 10], ['Dian', 24, 8, 8, 5],
          ['Maria', 38, 4, 4, 9], ['Pak Anton', 54, 4, 2, 10], ['Gilang', 28, 8, 7, 5], ['Wulan', 35, 6, 5, 8], ['Sari', 33, 5, 4, 9], ['Pak Hendra', 57, 6, 2, 9]]),
        intro: [
          'Slide 2 is empty, and slide 2 is the entire point of the deck',
          'We\'re choosing the next Kopi Sekejap flavour. We put paper cups in the pantry and everybody gave a score from 1 to 10',
          '<b>Pandan</b>, <b>klepon</b> (the coconut one) and <b>jahe</b> (ginger). Pak Hendra asked for sugar in all three',
          '@file',
          'The insight has to be about young people, so only tasters <b>younger than</b> the age in <b>B1</b>. Exactly that age is out. Sorry Reza',
          'Which flavour has the best <b>average</b> score with them? Its <b>name</b>, in <b>B2</b>. One word, huge font, that\'s the slide'
        ],
        ask: 'In B2: the name of the flavour with the highest average score among tasters younger than B1.',
        lesson: {
          idea: 'Work out one average per flavour, find the highest, then look up its name.',
          teach: '<p><b>1. Three averages.</b> <code>AVERAGEIFS(C5:C16, B5:B16, "&lt;"&amp;B1)</code> averages the pandan scores of everyone younger than B1. The same for D and E.</p><p><b>2. Name them.</b> <code>LET(p, …, k, …, j, …, result)</code> gives each average a short name, so you write it once.</p><p><b>3. From number to name.</b> <code>HSTACK(p,k,j)</code> puts the averages side by side, like the headers above them. <code>XLOOKUP(MAX(p,k,j), HSTACK(p,k,j), C4:E4)</code> finds the highest and returns its header.</p><p>HSTACK is in Excel 365 and Excel 2024 and later.</p>',
          ex: [['=AVERAGEIFS(', 'The average of'], ['E5:E16,', 'the jahe scores'], ['B5:B16,">50")', 'from tasters older than 50.']],
          exFormula: '=AVERAGEIFS(E5:E16,B5:B16,">50")', exLabel: 'out of 10 for jahe, with the over-50s',
          bridge: 'Like judging a cooking contest: first the average for each plate, then you walk to the one that won and read the name on it.'
        },
        starter: '=LET(p,', fnKey: 'AVERAGEIFS(', chips: ['C5:C16', 'B5:B16', '"<"&B1)', 'HSTACK(p,k,j)', 'XLOOKUP(MAX(p,k,j),', 'C4:E4'],
        solution: SOL,
        alts: [
          pick((c) => avg(c)),
          '=LET(p,' + avg('C') + ',k,' + avg('D') + ',j,' + avg('E') + ',m,MAX(p,k,j),IF(p=m,C4,IF(k=m,D4,E4)))',
          '=LET(y,FILTER(C5:E16,B5:B16<B1),a,HSTACK(AVERAGE(CHOOSECOLS(y,1)),AVERAGE(CHOOSECOLS(y,2)),AVERAGE(CHOOSECOLS(y,3))),XLOOKUP(MAX(a),a,C4:E4))',
          '=LET(p,AVERAGE(FILTER(C5:C16,B5:B16<B1)),k,AVERAGE(FILTER(D5:D16,B5:B16<B1)),j,AVERAGE(FILTER(E5:E16,B5:B16<B1)),XLOOKUP(MAX(p,k,j),HSTACK(p,k,j),C4:E4))'
        ],
        frozenTry: SOL.split('"<"&B1').join('"<30"'),
        traps: [
          { code: 'everyone', formula: pick((c) => 'AVERAGE(' + c + '5:' + c + '16)'), title: 'That is everybody\'s winner', plain: 'AVERAGE takes all the tasters. AVERAGEIFS with B5:B16 and "<"&B1 keeps the younger ones.', reply: '{value} wins if you ask the whole office, and that\'s Pak Anton\'s generation talking. For the slide it\'s only people <b>younger than B1</b>' },
          { code: 'edge', formula: pick((c) => avg(c, '<=')), title: 'Exactly that age is out', plain: '"<=" lets in people who are exactly the age in B1. "Younger than" is "<".', reply: 'I get {value} when Reza sneaks in. He turned 30 last week and gave it a 10. <b>Younger than</b> means he\'s out' },
          { code: 'score', formula: '=MAX(' + ['C', 'D', 'E'].map((c) => avg(c)).join(',') + ')', title: 'That is the score, not the name', plain: 'MAX finds the best average. Look it up with XLOOKUP and return the header from C4:E4.', reply: '{value} is a lovely number, but slide 2 needs a <b>flavour</b>. People don\'t order a cup of {value}' }
        ],
        replies: {
          pass: ['{value}. In 200 point font. It\'s so clean I might cry', 'The thank-you slide has 12 names. Yours is at the top, you did the counting', 'Pak Hendra is down as "sugar department"', 'Gilang asked to be taken off. He says people will start asking him things'],
          frozen: 'Leadership says young means under 40 now. I changed B1, and the winner stayed the same. That feels like last quarter\'s insight',
          typed: 'Did you type the name in? The scores are still moving, two people want to taste again. It needs to be live'
        },
        note: { fn: 'Best average, by name', what: 'AVERAGEIFS for each column, MAX for the highest, XLOOKUP back to the header.', shape: '=LET(p,AVERAGEIFS(…),k,AVERAGEIFS(…),j,AVERAGEIFS(…),XLOOKUP(MAX(p,k,j),HSTACK(p,k,j),C4:E4))' },
        hints: [
          'Three steps: an average per flavour for the younger tasters, the highest of the three, then its name from row 4.',
          'One average is AVERAGEIFS(C5:C16,B5:B16,"<"&B1). Name the three p, k and j with LET, then XLOOKUP the MAX in HSTACK(p,k,j) and return C4:E4.',
          'It looks like ' + SOL + '.'
        ]
      });
    })(),

    day({
      id: '12.10', job: ['Licences about to expire', 'Every name due in the next 30 days, in one line.'], from: 'gilang', due: '15:30', title: 'A list in one cell with TEXTJOIN',
      file: 'lisensi.xlsx', cols: ['A', 'B', 'C'], num: ['B'], dateCols: ['C'], dateCells: ['B1'], last: 16, answerCell: 'B3',
      build: (v) => {
        const a = v === 'alt';
        return grid12({ A1: 'As of', B1: on12(a ? '01-20' : '01-12'), A2: 'Days ahead', B2: a ? 40 : 30, A3: 'Expiring' }, ['Licence', 'Users', 'Expires 2027'], [
          ['Antivirus', 140, on12('03-15')], ['Backup', 4, on12('01-19')], ['Design tool', 6, on12('01-10')], ['Payroll', 3, on12('06-30')],
          ['VPN', 60, on12('01-12')], ['Barcode app', 22, on12('02-28')], ['CRM', 35, on12('02-05')], ['Map service', 9, on12('01-04')],
          ['Fonts', 6, on12('02-11')], ['Mail server', 140, on12('04-22')], ['PDF editor', 35, on12('02-12')], ['Video calls', 80, on12('05-31')]]);
      },
      intro: [
        'nobody in design could open anything this morning. they restarted. then they restarted again, to be sure',
        'the licence died on sunday. nobody told me. the licence also didn\'t tell me',
        '@file',
        'i want to see the next ones coming. everything that expires from the date in <b>B1</b> up to <b>B2</b> days later. both ends count',
        'already expired is a different problem, leave those out. i\'m having that conversation in person',
        'names only, one line, in <b>B3</b>, comma and a space between them. i\'ll paste it in the big group so later i can say "i did tell you"'
      ],
      ask: 'In B3: the licences that expire from B1 up to and including B1 + B2 days, in sheet order, joined with ", ".',
      lesson: {
        idea: 'FILTER picks the rows, TEXTJOIN writes them as one line.',
        teach: '<p><b>1. The window.</b> Two tests, both true: <code>C5:C16&gt;=B1</code> and <code>C5:C16&lt;=B1+B2</code>. Dates are day numbers, so B1+B2 is the last day. Multiply the tests to mean "and".</p><p><b>2. The names.</b> <code>FILTER(A5:A16, test × test)</code> keeps the names where both hold.</p><p><b>3. One line.</b> <code>TEXTJOIN(", ", TRUE, …)</code> joins them. The first part goes between the names, and TRUE skips empty ones.</p><p>FILTER is in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=TEXTJOIN(" + ",TRUE,', 'Join with a plus sign:'], ['FILTER(A5:A16,', 'the licences'], ['B5:B16>=100))', 'with 100 users or more.']],
        exFormula: '=TEXTJOIN(" + ",TRUE,FILTER(A5:A16,B5:B16>=100))', exLabel: '',
        bridge: 'Like going through the medicine drawer: the old ones go in the bin, and the ones that run out this month go on one note.'
      },
      starter: '=TEXTJOIN(', fnKey: 'TEXTJOIN(', chips: ['", ",TRUE,', 'FILTER(A5:A16,', '(C5:C16>=B1)', '*(C5:C16<=B1+B2)', '))'],
      solution: '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,(C5:C16>=B1)*(C5:C16<=B1+B2)))',
      alts: ['=TEXTJOIN(", ",TRUE,IF((C5:C16>=B1)*(C5:C16<=B1+B2),A5:A16,""))', '=ARRAYTOTEXT(FILTER(A5:A16,(C5:C16>=B1)*(C5:C16<=B1+B2)))', '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,(C5:C16-B1>=0)*(C5:C16-B1<=B2)))'],
      frozenTry: '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,(C5:C16>=B1)*(C5:C16<=B1+30)))',
      traps: [
        { code: 'expired', formula: '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,C5:C16<=B1+B2))', title: 'Expired ones got in', plain: 'This only checks the end of the window. A date before B1 passes too. Add *(C5:C16>=B1).', reply: 'design tool is on the list. that one\'s dead, we had a small ceremony. only the ones from <b>B1</b> onwards' },
        { code: 'nolimit', formula: '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,C5:C16>=B1))', title: 'No end to the window', plain: 'Everything that is still alive passes. Add *(C5:C16<=B1+B2) to stop at the last day.', reply: 'payroll is in there. it expires in june. if i warn people in january they forget by lunch. stop at <b>B2</b> days' },
        { code: 'edges', formula: '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,(C5:C16>B1)*(C5:C16<B1+B2)))', title: 'Both ends count', plain: '> and < leave out the first and the last day. Use >= and <=.', reply: 'vpn is missing. it expires <b>today</b>. i\'m on it right now, talking to you. both ends count' },
        { code: 'separator', formula: '=TEXTJOIN(",",TRUE,FILTER(A5:A16,(C5:C16>=B1)*(C5:C16<=B1+B2)))', title: 'The space is missing', plain: 'The first part of TEXTJOIN is what goes between the names. Make it ", " with a space.', reply: 'right names, no spaces. in the chat it reads like one very long product. comma <b>and a space</b>' }
      ],
      replies: {
        pass: ['pasted. eleven people saw it, one replied, he asked what a licence is', 'renewing the vpn first. over the vpn'],
        frozen: 'moved the date a week ahead and made it 40 days. same names. either time stopped or something in there is typed',
        typed: 'typed list. ok. and tomorrow you type it again? make it a formula, future you says thanks'
      },
      note: { fn: 'TEXTJOIN with FILTER', what: 'FILTER keeps the names that pass every test. TEXTJOIN puts them in one cell with your separator.', shape: '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,(C5:C16>=B1)*(C5:C16<=B1+B2)))' },
      hints: ['Two jobs: pick the licences inside the window, then write their names in one cell.', 'The window is (C5:C16>=B1)*(C5:C16<=B1+B2), inside FILTER. TEXTJOIN(", ",TRUE,…) goes around it.', 'It looks like =TEXTJOIN(", ",TRUE,FILTER(A5:A16,(C5:C16>=B1)*(C5:C16<=B1+B2))).']
    }),

    day({
      id: '12.11', job: ['The coffee behind rack 4', 'Oldest date first, but only a batch that still has cartons.'], from: 'g_gudang', lead: 'bayu', due: '16:20', title: 'Oldest expiry first',
      file: 'stok_batch.xlsx', cols: ['A', 'B', 'C', 'D'], num: ['D'], dateCols: ['C'], last: 16, answerCell: 'B2',
      build: (v) => {
        const a = v === 'alt';
        return grid12({ A1: 'SKU', B1: a ? 'SNY-IJO' : 'KSJ-ARE', A2: 'Pick batch' }, ['Batch', 'SKU', 'Expires 2027', 'Cartons left'], [
          ['LOT-412', 'KSJ-ARE', on12('05-20'), 60], ['LOT-398', 'SNY-IJO', on12('02-14'), a ? 0 : 35], ['LOT-377', 'KSJ-ARE', on12('01-22'), 0], ['LOT-405', 'MLK-GOR', on12('03-30'), 120],
          ['LOT-391', 'KSJ-ARE', on12('02-14'), 18], ['LOT-420', 'SNY-IJO', on12('06-09'), 48], ['LOT-388', 'MLK-GOR', on12('02-02'), 0], ['LOT-431', 'KSJ-ARE', on12('07-17'), 96],
          ['LOT-383', 'SNY-IJO', on12('01-28'), 0], ['LOT-409', 'KSJ-ARE', on12('04-11'), 40], ['LOT-415', 'MLK-GOR', on12('05-21'), 75], ['LOT-402', 'SNY-IJO', on12('03-03'), 22]]);
      },
      intro: [
        { who: 'nadia', t: 'izin lapor, behind rack 4 there\'s coffee that expires on valentine\'s day. the coffee in FRONT of it is good until july' },
        'waduh. who stacked that',
        { who: 'joko', vn: '0:06', t: 'Not me. I only drive. But I know who was asleep on the noodles.' },
        'ok house rule, for everybody: <b>oldest expiry goes out first</b>. but only a batch that <b>still has cartons</b>, i\'m not sending the guys to an empty shelf again',
        '@file',
        '<b>@{name}</b> the SKU is in <b>B1</b>. which batch do they pick? the <b>batch code</b> in <b>B2</b>. i change B1 for every order ya'
      ],
      ask: 'In B2: the batch code with the earliest expiry date for the SKU in B1, among batches with more than 0 cartons left.',
      lesson: {
        idea: 'Filter to what you may pick, sort it by date, and take the first line.',
        teach: '<p><b>1. Filter.</b> <code>FILTER(A5:D16, (B5:B16=B1)*(D5:D16&gt;0))</code> keeps the batches of this SKU that still have cartons.</p><p><b>2. Sort.</b> <code>SORT(…, 3)</code> orders them by the third column, the expiry date, earliest on top.</p><p><b>3. Take one.</b> <code>INDEX(…, 1, 1)</code> reads row 1, column 1: the batch code.</p><p>Looking up the earliest date on its own is risky. Another product can expire on the same day.</p><p>FILTER and SORT are in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=INDEX(SORT(', 'The code on the first line, after sorting'], ['FILTER(A5:D16,B5:B16="MLK-GOR"),', 'the Mi Lekas Goreng batches'], ['4,-1),1,1)', 'by cartons left, most on top.']],
        exFormula: '=INDEX(SORT(FILTER(A5:D16,B5:B16="MLK-GOR"),4,-1),1,1)', exLabel: '',
        bridge: 'Like the milk at the shop: the old bottles go to the front, and an empty crate is not a bottle.'
      },
      starter: '=INDEX(SORT(', fnKey: 'FILTER(', chips: ['A5:D16', ',(B5:B16=B1)', '*(D5:D16>0)', '),3)', ',1,1)'],
      solution: '=INDEX(SORT(FILTER(A5:D16,(B5:B16=B1)*(D5:D16>0)),3),1,1)',
      alts: ['=TAKE(SORT(FILTER(A5:D16,(B5:B16=B1)*(D5:D16>0)),3),1,1)', '=XLOOKUP(1,(B5:B16=B1)*(D5:D16>0)*(C5:C16=MINIFS(C5:C16,B5:B16,B1,D5:D16,">0")),A5:A16)', '=LET(first,MINIFS(C5:C16,B5:B16,B1,D5:D16,">0"),INDEX(A5:A16,MATCH(1,(B5:B16=B1)*(D5:D16>0)*(C5:C16=first),0)))'],
      frozenTry: '=INDEX(SORT(FILTER(A5:D16,(B5:B16="KSJ-ARE")*(D5:D16>0)),3),1,1)',
      traps: [
        { code: 'empty', formula: '=INDEX(SORT(FILTER(A5:D16,B5:B16=B1),3),1,1)', title: 'That batch is empty', plain: 'It has the earliest date and 0 cartons left. Add *(D5:D16>0) to the filter.', reply: '{value}? they walked to the shelf. nothing there. one spider. only batches that <b>still have cartons</b>' },
        { code: 'othersku', formula: '=XLOOKUP(MINIFS(C5:C16,B5:B16,B1,D5:D16,">0"),C5:C16,A5:A16)', title: 'Same date, other product', plain: 'The date is right, but the lookup finds the first batch with that date, whatever the SKU. Test the SKU and the date together.', reply: '{value} is sambal. same expiry date, wrong shelf. nobody wants that in their coffee bos' },
        { code: 'newest', formula: '=INDEX(SORT(FILTER(A5:D16,(B5:B16=B1)*(D5:D16>0)),3,-1),1,1)', title: 'Newest first', plain: '-1 sorts from late to early. Take out ,-1 with its comma and the earliest date is on top.', reply: '{value} is good until july. that\'s the one from the FRONT, that\'s how we got here. <b>oldest</b> first' },
        { code: 'firstrow', formula: '=XLOOKUP(B1,B5:B16,A5:A16)', title: 'The first in the list, not the oldest', plain: 'XLOOKUP stops at the first row with this SKU. The list is not sorted by date.', reply: '{value} is only the top one in the file. nobody sorted that file, nadia typed it in walking order. look at the <b>expiry date</b>' }
      ],
      replies: {
        pass: ['<b>{value}</b>, siap. 18 cartons, already on the trolley near the door', { who: 'nadia', t: 'kak yoga will be so happy, his coffee is near the door' }, 'yes nad. don\'t tell him why', { who: 'nadia', t: 'I put up a sign. OLD ONES IN FRONT. I drew an arrow, and then I drew a bigger arrow' }, 'nad who told you to do that', { who: 'nadia', t: 'nobody' }, { who: 'bayu', st: 'siap' }],
        frozen: 'next order is sambal ijo so i changed B1, and one batch sold out. your cell still says {value}. that\'s how people end up in front of an empty shelf',
        typed: 'typed from memory? i do that too, that\'s why there\'s coffee behind rack 4. formula bos'
      },
      note: { fn: 'FILTER, SORT, INDEX', what: 'Keep the rows you may use, sort by the date column, read the first line.', shape: '=INDEX(SORT(FILTER(A5:D16,(B5:B16=B1)*(D5:D16>0)),3),1,1)' },
      hints: ['Imagine doing it by hand: cross out other products and empty shelves, sort by date, point at the top one.', 'FILTER(A5:D16,(B5:B16=B1)*(D5:D16>0)) crosses out. SORT(…,3) sorts by expiry. INDEX(…,1,1) points.', 'It looks like =INDEX(SORT(FILTER(A5:D16,(B5:B16=B1)*(D5:D16>0)),3),1,1).']
    }),

    day({
      id: '12.12', job: ['Bank against invoices', 'Paid, short or not paid. Some paid in two parts.'], from: 'ratna', due: '17:20', title: 'Invoices against the bank',
      file: 'rekonsiliasi_bank.xlsx', cols: ['A', 'B', 'C', 'D', 'E', 'F'], num: ['B', 'F'], last: 15, out: 'C', fillLast: 14,
      colRange: { A: 'A5:A14', B: 'B5:B14', C: 'C5:C14', D: 'D5:D14', E: 'E5:E15', F: 'F5:F15' },
      build: (v) => {
        const a = v === 'alt';
        return grid12({ A1: 'Invoices', E1: 'Bank statement' }, ['Invoice', 'Amount (Rp)', 'Status', '', 'Transfer for', 'Received (Rp)'], [
          ['INV-3101', 12400000, null, null, 'INV-3105', 22500000], ['INV-3102', 8750000, null, null, 'INV-3102', 5000000], ['INV-3103', 15200000, null, null, 'INV-3101', 12400000],
          ['INV-3104', 6900000, null, null, 'INV-3106', 4000000], ['INV-3105', 22500000, null, null, a ? 'INV-3103' : 'INV-3098', a ? 15200000 : 6900000], ['INV-3106', 9300000, null, null, 'INV-3104', a ? 6900000 : 6000000],
          ['INV-3107', 4150000, null, null, 'INV-3107', 4150000], ['INV-3108', 18600000, null, null, 'INV-3102', 3750000], ['INV-3109', 7800000, null, null, 'INV-3110', 11050000],
          ['INV-3110', 11050000, null, null, 'INV-3109', 7795000], [null, null, null, null, 'INV-3106', 3000000]]);
      },
      intro: [
        'The bank and the invoice list do not agree.',
        '@file',
        'Every invoice, column <b>C</b>: <b>PAID</b>, <b>SHORT</b> or <b>NOT PAID</b>. Transfers are on the right. Some paid in two parts.'
      ],
      ask: 'Add up the transfers for each invoice. PAID if they reach the amount, SHORT if less came in, NOT PAID if nothing did. Column C.',
      lesson: {
        idea: 'SUMIFS adds every transfer for one invoice, so split payments come together.',
        teach: '<p><b>1. What came in.</b> <code>SUMIFS($F$5:$F$15, $E$5:$E$15, A5)</code> adds the transfers with this invoice number. No transfer gives 0. A lookup would stop at the first one.</p><p><b>2. The verdict.</b> Test nothing first: 0 is also less than the amount, so it must not reach SHORT. Then less than B5 is SHORT, and the rest is PAID.</p><p><code>LET(paid, …, …)</code> names the sum, so you write it once. LET is in Excel 365 and Excel 2021 and later.</p>',
        ex: [['=SUMIFS($F$5:$F$15,', 'Add what was received'], ['$E$5:$E$15,', 'on every transfer for'], ['"INV-3106")', 'this invoice.']],
        exFormula: '=SUMIFS($F$5:$F$15,$E$5:$E$15,"INV-3106")', exLabel: 'rupiah received for INV-3106, in two transfers',
        bridge: 'Like ticking a bank statement with a pencil: collect every payment for the invoice before you decide.'
      },
      starter: '=LET(paid,SUMIFS(', fnKey: 'SUMIFS(', chips: ['$F$5:$F$15', ',$E$5:$E$15', ',A5)', ',IF(paid=0,"NOT PAID",', 'IF(paid<B5,"SHORT","PAID")))'],
      solution: '=LET(paid,SUMIFS($F$5:$F$15,$E$5:$E$15,A5),IF(paid=0,"NOT PAID",IF(paid<B5,"SHORT","PAID")))',
      alts: [
        '=IF(SUMIFS($F$5:$F$15,$E$5:$E$15,A5)=0,"NOT PAID",IF(SUMIFS($F$5:$F$15,$E$5:$E$15,A5)<B5,"SHORT","PAID"))',
        '=IF(COUNTIF($E$5:$E$15,A5)=0,"NOT PAID",IF(SUMIF($E$5:$E$15,A5,$F$5:$F$15)>=B5,"PAID","SHORT"))',
        '=LET(paid,SUMIFS($F$5:$F$15,$E$5:$E$15,A5),IFS(paid>=B5,"PAID",paid>0,"SHORT",TRUE,"NOT PAID"))',
        '=LET(paid,SUMPRODUCT(($E$5:$E$15=A5)*$F$5:$F$15),IF(paid>=B5,"PAID",IF(paid>0,"SHORT","NOT PAID")))'
      ],
      traps: [
        { code: 'firstonly', formula: '=LET(paid,XLOOKUP(A5,$E$5:$E$15,$F$5:$F$15,0),IF(paid=0,"NOT PAID",IF(paid<B5,"SHORT","PAID")))', title: 'Only the first transfer was read', plain: 'A lookup stops at the first match. INV-3102 paid in two parts. SUMIFS adds them.', reply: 'INV-3102 paid twice. You read once.' },
        { code: 'noamount', formula: '=IF(COUNTIF($E$5:$E$15,A5)>0,"PAID","NOT PAID")', title: 'A transfer is not the full amount', plain: 'This checks that something came in, not how much. Compare the sum of the transfers with B5.', reply: 'INV-3104 still owes 900,000.' },
        { code: 'order', formula: '=LET(paid,SUMIFS($F$5:$F$15,$E$5:$E$15,A5),IF(paid<B5,"SHORT",IF(paid=0,"NOT PAID","PAID")))', title: 'Zero is also less than the amount', plain: 'The first true test wins. An invoice with nothing paid stops at SHORT. Test for 0 first.', reply: 'INV-3103 paid nothing. That is not short.' },
        { code: 'byamount', formula: '=IF(COUNTIF($F$5:$F$15,B5)>0,"PAID","NOT PAID")', title: 'Matched on the amount', plain: 'Two invoices can have the same amount, and one invoice can be paid in parts. Match on the invoice number.', reply: 'That 6,900,000 belongs to INV-3098.' }
      ],
      replies: {
        pass: ['ok', { sys: '4 minutes later' }, 'Go home.'],
        frozen: 'Two transfers were corrected. Your column was not.',
        typed: 'You typed it. The bank changes every hour.'
      },
      note: { fn: 'Reconcile with SUMIFS', what: 'Add up the transfers per invoice, then compare: nothing, less, or enough. Test for nothing first.', shape: '=LET(paid,SUMIFS($F$5:$F$15,$E$5:$E$15,A5),IF(paid=0,"NOT PAID",IF(paid<B5,"SHORT","PAID")))' },
      hints: ['For each invoice: how much came in altogether? Then compare it with the amount.', 'SUMIFS($F$5:$F$15,$E$5:$E$15,A5) is what came in. Then three outcomes, and 0 has to be tested before "less than".', 'It looks like =LET(paid,SUMIFS($F$5:$F$15,$E$5:$E$15,A5),IF(paid=0,"NOT PAID",IF(paid<B5,"SHORT","PAID"))).']
    })
  );

  /* Ranks along the way. Chapter 1 ends with a promotion to Analyst. */
  const RANKS = [
    { at: 0, title: 'Junior Analyst' },
    { at: 8, title: 'Analyst' },
    { at: 30, title: 'Senior Analyst' },
    { at: 70, title: 'Lead Analyst' }
  ];

  const CHAPTERS = [{ n: 1, title: 'Your first week', ids: LIST.filter((m) => !m.chapter).map((m) => m.id) }, { n: 2, title: 'Bank Kenari', ids: LIST.filter((m) => m.chapter === 2).map((m) => m.id) }, { n: 3, title: 'Lookups', ids: LIST.filter((m) => m.chapter === 3).map((m) => m.id) }, { n: 4, title: 'Text and dates', ids: LIST.filter((m) => m.chapter === 4).map((m) => m.id) }, { n: 5, title: 'Dynamic arrays', ids: LIST.filter((m) => m.chapter === 5).map((m) => m.id) }, { n: 6, title: 'Reporting', ids: LIST.filter((m) => m.chapter === 6).map((m) => m.id) }, { n: 7, title: 'Power Query', ids: LIST.filter((m) => m.chapter === 7).map((m) => m.id) }, { n: 8, title: 'What-if and loans', ids: LIST.filter((m) => m.chapter === 8).map((m) => m.id) }, { n: 9, title: 'Macros', ids: LIST.filter((m) => m.chapter === 9).map((m) => m.id) }, { n: 10, title: 'The early-warning report', ids: LIST.filter((m) => m.chapter === 10).map((m) => m.id) }, { n: 11, title: 'Real cases', ids: LIST.filter((m) => m.chapter === 11).map((m) => m.id) }, { n: 12, title: 'The rest of the office', ids: LIST.filter((m) => m.chapter === 12).map((m) => m.id) }];
  const DATA_TOTALS = Object.fromEntries([...new Set(DATA.map((d) => d.Distributor))].map((k) => [k, DATA.filter((d) => d.Distributor === k).reduce((a, d) => a + d.Net, 0)]));
  return { DATA_TOTALS, LIST, RANKS, CHAPTERS, target, other, ALT_D5, FIRST, LAST, rows, FAC, B_FIRST, B_LAST, SHEET11, real, range11, table11, sheetRef };
});

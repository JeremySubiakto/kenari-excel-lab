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
      intro: ['Morning {name}! I\'m Tika from Sales Finance. Welcome', 'The warehouse is asking how many cartons we shipped in October. Can you help me get the total?', '@file', 'Please add up the <b>Cartons</b> column and put the total in <b>B2</b>', 'They have been waiting for 20 minutes, so 5 more won\'t hurt'],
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
      traps: [{ code: 'net', formula: '=SUM(' + R('E') + ')', title: 'That is rupiah, not cartons', plain: 'Column E holds Net (Rp). Cartons are in column D.', reply: '{value} is the total in rupiah, from the <b>Net (Rp)</b> column. I need the number of cartons, so please add up the <b>Cartons</b> column' }],
      requires: [{ re: /SUM\s*\(/i, title: 'Right total, long way round', plain: 'Adding cells one by one works today and breaks when a row is added. SUM takes the whole range.', reply: 'The total is right! But please try SUM, so you don\'t have to add the rows one by one' }],
      replies: { pass: ['Thanks! {value} cartons, I\'m sending it to the warehouse now', 'They wrote back, "is that all?"'], frozen: 'I deleted 2 cancelled orders, but the total didn\'t go down. Please use a formula that adds up the column, not numbers you type', typed: 'This number is typed in, so it doesn\'t change when I correct a row. Please use a formula' },
      note: { fn: 'SUM', what: 'Adds every number in a range.', shape: '=SUM(D5:D24)' },
      hints: ['SUM needs one thing inside its brackets: the range to add.', 'Cartons are in column D, rows 5 to 24. Tap the D at the top of the grid.', 'It looks like =SUM(D5:D24).']
    }),

    formula({
      id: '1.2', from: 'bayu', due: '10:15', title: 'Count the deliveries',
      intro: ['Hi {name}, I\'m Bayu from the warehouse', 'I need to know how many deliveries we made in October. The number is for the drivers\' overtime pay', '@file', 'In this file, one row is one delivery. Please count the rows and put the number in <b>B2</b>'],
      ask: 'How many deliveries (one row is one delivery), in <b>B2</b>.',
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
      traps: [{ code: 'summed', formula: '=SUM(' + R('D') + ')', title: 'That adds them up', plain: 'SUM adds the numbers. COUNT says how many there are.', reply: '{value} is the number of cartons, because you added up the column. Please count the rows (the <b>lines</b>) instead, one for each delivery' }],
      requires: [{ re: /COUNTA?\s*\(/i, title: 'Right number, other tool', plain: 'This mission practices COUNT or COUNTA.', reply: 'The number is right. But please try COUNT, it counts the rows by itself' }],
      replies: { pass: ['Thanks, {value} deliveries. I\'m filing their overtime today', 'The drivers already knew the number, it turns out. They said nobody asked them'], frozen: 'I deleted 2 cancelled rows, but the answer is still {value}. Please use a formula that counts the rows, so the number goes down too', typed: 'This number is typed in, but this file changes every day. Please use a formula, so the number changes too' },
      note: { fn: 'COUNT, COUNTA', what: 'COUNT counts numbers. COUNTA counts anything that is not blank.', shape: '=COUNT(D5:D24)' },
      hints: ['You want how many lines, not their total.', 'COUNT counts the cells with numbers in a range, like the Cartons column.', 'It looks like =COUNT(D5:D24).']
    }),

    formula({
      id: '1.3', from: 'tika', due: '11:00', title: 'Average sale',
      intro: ['Pak Anton, our area sales manager, called me. He wants to know the average value of one sale, in rupiah', 'On Thursday he is meeting the distributors, the companies that buy our products and sell them to shops. He wants to bring this number', '@file', 'In this file, one row is one sale. Net (Rp) is the value of that sale after the discount. Please put the average of <b>Net (Rp)</b> in <b>B2</b>'],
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
        { code: 'total', formula: '=SUM(' + R('E') + ')', title: 'That is the total', plain: 'SUM gives the total. AVERAGE divides it by the number of lines.', reply: 'Rp {value} is the total of all the sales in October. I need the <b>average</b> of one sale, so please use AVERAGE' },
        { code: 'cartons', formula: '=AVERAGE(' + R('D') + ')', title: 'That is cartons', plain: 'This averages the Cartons column. Pak Anton asked for rupiah, column E.', reply: '{value} is the average number of cartons. Pak Anton asked for rupiah, so please use the <b>Net (Rp)</b> column' }
      ],
      replies: { pass: ['Thanks! It\'s Rp {value} per sale, I\'m telling Pak Anton now', 'He replied "Ok..."', 'Don\'t worry, he isn\'t angry. He ends every message with three dots'], frozen: 'I deleted 2 cancelled rows. Now there are 18 rows, but your average still divides by 20. Please use AVERAGE, it counts the rows by itself', typed: 'This average is typed in, so it will be wrong when the file changes. Please use a formula' },
      note: { fn: 'AVERAGE', what: 'The total of a range divided by how many numbers it holds. Blanks are skipped.', shape: '=AVERAGE(E5:E24)' },
      hints: ['Average is the total divided by the count. One function does both.', 'Net (Rp) is column E, rows 5 to 24.', 'It looks like =AVERAGE(E5:E24).']
    }),

    formula({
      id: '1.4', from: 'anton', due: '13:30', title: 'Biggest single sale',
      intro: ['Hi {name}, this is Anton from Area Sales...', 'On Thursday I am having satay with the distributors. I want to sit next to the distributor with our biggest single sale in October...', '@file', 'Please find the biggest single sale in October, in rupiah, from the Net (Rp) column. Put it in <b>B2</b>. Thank you, Anton...', 'I only need the number. I will find the name of the distributor myself...'],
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
        { code: 'min', formula: '=MIN(' + R('E') + ')', title: 'That is the smallest', plain: 'MIN returns the smallest number. You want MAX.', reply: 'Rp {value} is our smallest sale. Please find the <b>biggest</b> one...' },
        { code: 'cartons', formula: '=MAX(' + R('D') + ')', title: 'That is cartons', plain: 'This is the biggest order in cartons. Pak Anton asked for rupiah.', reply: '{value} is a number of cartons. I need the biggest sale in <b>rupiah</b>, from the Net (Rp) column...' }
      ],
      replies: { pass: ['Rp {value}, very good. Thank you...', 'Now I will find out which distributor that is. I am paying for the satay...'], frozen: 'Bu Lestari from Credit Control corrected a few rows this morning, but this number did not change. Please use a formula that reads the Net (Rp) column...', typed: 'This number is typed in, and the file can still change. Please use a formula...' },
      after: 'Want to know <i>which</i> distributor it was? That needs XLOOKUP. You will learn it in Chapter 3.',
      note: { fn: 'MAX, MIN', what: 'The biggest, or the smallest, number in a range.', shape: '=MAX(E5:E24)' },
      hints: ['There is a function for the biggest number in a range.', 'MAX, on the Net (Rp) column, E5 to E24.', 'It looks like =MAX(E5:E24).']
    }),

    formula({
      id: '1.5', from: 'g_gudang', due: '14:45', title: 'Deliveries for one distributor',
      intro: [{ who: 'joko', vn: '0:09', t: 'Bayu, I\'m at the warehouse gate. Which truck do I take today, the small one or the big one?' }, 'It depends on the distributor, Pak. If they order often, you take the big truck. One moment, I\'ll check', '<b>@{name}</b> can you help? Pak Joko is our driver coordinator. To choose his truck, I need to know how many deliveries one distributor got in October', '@file', 'The distributor\'s name is in <b>B1</b>. One row is one delivery. Please count the rows with that name and put the number in <b>B2</b>', 'In your formula, click cell B1 instead of typing the name. After this I\'m checking other distributors, so I\'m going to change B1'],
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
      traps: [{ code: 'everyone', formula: '=COUNTA(' + R('B') + ')', title: 'That counts every distributor', plain: 'This counts all the lines. COUNTIF counts only the ones that match B1.', reply: '{value} is every row in the file, for all the distributors. Please count only the rows for <b>{target}</b>, the name in B1' }],
      requires: [{ re: /COUNTIFS?\s*\(/i, title: 'Right number, other tool', plain: 'This mission practices COUNTIF.', reply: 'The number is right. But please try COUNTIF, it counts only the rows with the name you want' }],
      replies: { pass: ['{target} got only {value} deliveries in October. Take the small truck, Pak Joko', { who: 'joko', vn: '0:05', t: 'Okay. I\'m leaving now, before it rains.' }, { sys: '40 minutes later' }, 'Pak Joko, where are you now?', { who: 'joko', vn: '0:03', t: 'At a food stall. I\'m having lunch first.' }], frozen: 'I changed B1 to {other}, but the answer is still {value}. Please click <b>B1</b> in your formula, don\'t type the name', typed: 'This number is typed in, so it doesn\'t change when I change the name in B1. Please use a formula' },
      note: { fn: 'COUNTIF', what: 'Counts the cells in a range that match one condition.', shape: '=COUNTIF(B5:B24,B1)' },
      hints: ['COUNTIF needs two things: where to look, and what to look for.', 'Look in the Distributor column, B5 to B24. What to look for is in B1.', 'It looks like =COUNTIF(B5:B24,B1).']
    }),

    formula({
      id: '1.6', from: 'g_closing', due: '15:30', title: 'Total for one distributor',
      intro: [{ who: 'ratna', t: 'I need October sales per distributor. Today.' }, 'Yes Bu, working on it', { who: 'maria', t: 'How far are you, Tika?' }, 'I have the title', '<b>@{name}</b> can you help me? I need the total <b>Net (Rp)</b> for one distributor, in <b>B2</b>', '@file', 'The distributor\'s name is in <b>B1</b>. Click B1 in your formula, don\'t type the name, because I\'m going to change it'],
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
        { code: 'cartons', formula: '=SUMIFS(' + R('D') + ',' + R('B') + ',B1)', title: 'You added cartons', plain: 'Your total comes from the Cartons column. Tika asked for Net (Rp), so the first range needs to be column E.', reply: '{value} is the number of cartons. Bu Ratna needs rupiah, so please add up the <b>Net (Rp)</b> column' },
        { code: 'all', formula: '=SUM(' + R('E') + ')', title: 'That is every distributor', plain: 'This adds the whole column. Use SUMIFS, so only the rows for B1 count.', reply: 'Rp {value} is the total of all the distributors. Please add up only the rows for <b>{target}</b>, the name in B1' }
      ],
      requires: [{ re: /SUMIFS?\s*\(/i, title: 'Right number, older tool', plain: 'This total is correct. This mission practices SUMIFS.', reply: 'The total is right! But please try SUMIFS, it adds up only the rows with the name you want' }],
      replies: { pass: ['It works! I changed B1 to {other} and the number changed with it', { who: 'ratna', t: 'Ok.' }, 'BU RATNA SAID OK', { who: 'maria', t: 'She is still in this group.' }], frozen: 'I changed B1 to {other}, but the total didn\'t change. I think the name is typed inside your formula. Please click <b>B1</b> instead', typed: 'This total is typed in, but I\'m going to change the name in B1. Please use a formula, so the total changes too' },
      note: { fn: 'SUMIFS', what: 'Adds the rows that match. Column to add, column to test, what to look for.', shape: '=SUMIFS(E5:E24,B5:B24,B1)' },
      hints: ['SUMIFS wants three things here: what to add, where to look, and what to look for.', 'What to add is column E. Where to look is column B. What to look for sits in B1.', 'It looks like =SUMIFS(E5:E24,B5:B24,B1).']
    }),

    formula({
      id: '1.7', from: 'lestari', due: '16:15', title: 'Flag a big order',
      intro: ['Good afternoon, {name}. My name is Lestari, from Credit Control. I must approve every big order before the truck leaves.', 'Last week one big order left without my approval. I heard about it from the truck driver.', 'So I need a formula that marks big orders. Let us try it on one order first, the one in row 5.', '@file', 'The number of cartons is in D5. If it is <b>30 cartons or more</b>, show <b>Big</b>. If it is less, show <b>Normal</b>. Please put the formula in <b>B2</b>.', 'If anything is not clear, please come to my desk. It is the one with the flowers.'],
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
      traps: [{ code: 'flipped', formula: '=IF(D5>=30,"Normal","Big")', title: 'The answers are swapped', plain: 'The true answer comes first, right after the test.', reply: 'It says {value}, so Big and Normal are swapped. In IF, write the test first. Then write the answer for <b>true</b>, and after that the answer for false.' }],
      requires: [{ re: /IF\s*\(/i, title: 'Use IF', plain: 'This mission practices IF.', reply: 'The answer is right. Please build it with IF, so I can copy it to the rows below.' }],
      replies: { pass: ['Thank you. Row 5 is {value}, and I have written it down.', 'I will copy your formula to the other rows myself.', 'This week I hope to know about the big orders before the driver does.'], frozen: 'Row 5 was corrected to {altD5} cartons, but the answer is still {value}. Please make the formula read the number from <b>D5</b>.', typed: 'This answer is typed in, so it will not change when D5 changes. Please use a formula.' },
      after: 'You can copy one formula down to a thousand rows. That is what you learn in the next chapter.',
      note: { fn: 'IF', what: 'A test, the answer if true, the answer if false. Words go in double quotes.', shape: '=IF(D5>=30,"Big","Normal")' },
      hints: ['IF needs three parts: the test, the true answer, and the false answer.', 'The test is D5>=30. The answers are "Big" and "Normal", with quotes.', 'It looks like =IF(D5>=30,"Big","Normal").']
    })
  ];

  /* The macro request: step through it, then answer how many rows it flagged. */
  const macroRows = D.macroSheet();
  const flagged = macroRows.filter((r) => r.dpd > 30).length;
  LIST.push({
    id: '1.8', kind: 'macro', from: 'lestari', due: '17:00', title: 'Read a macro', file: 'piutang_senin.xlsm',
    intro: ['Before you go home, may I have five minutes? I need to run a macro, and I would like you to do it with me. A macro is a list of steps that Excel does by itself.', 'This one marks the distributors who pay late. Until now I have marked them myself, on paper, every Monday.', '@file', 'Please press the Run button under the macro. Each press runs one line of the macro. The End button runs the rest, until the macro is finished.', 'The macro writes REVIEW next to each distributor who is late. When it has finished, please tell me in this chat <b>how many need review</b>.', 'I am afraid to run it alone. Last time I pressed the wrong button, and the printer on the fourth floor printed for two hours.'],
    ask: 'Step through the macro, then answer how many need review.',
    lesson: {
      idea: 'A macro is a list of steps Excel follows, one line at a time.',
      teach: '<p><code>For r = 2 To lastRow</code> repeats the lines inside it once per row. <code>If ... Then</code> decides what to write on each one.</p><p>Step through it line by line and watch the sheet change.</p>',
      bridge: 'Like a written procedure: the same steps for every voucher in the batch.'
    },
    rows: macroRows, answer: flagged,
    choices: [flagged - 1, flagged, flagged + 1].filter((n) => n >= 0),
    replies: { pass: ['{value} distributors. That is the same number I have on paper.', 'Thank you for your patience. On Monday I will run it myself.'], wrong: 'I counted a different number on paper. Please run the macro to the end. The right number is in F1, next to "To review". Then tell me that number here.' },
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
      intro: ['Morning {name}! I\'m Dimas from Bank Kenari. The distributors who buy from your company also borrow money from our bank', 'Some of them pay late. I think they have already borrowed almost the maximum, and I want to check that with numbers', '@file', 'One row is one loan. Limit is the most they can borrow. Outstanding is how much they still owe', 'Please calculate <b>Outstanding ÷ Limit</b> for every row, in column <b>I</b>. Write the formula in <b>I5</b> and copy it down', 'By the way, the coffee in our office is bad. If you visit us, bring your own'],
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
      traps: [{ code: 'flipped', formula: '=D5/E5', title: 'Upside down', plain: 'Limit divided by Outstanding is the other way round. Outstanding goes on top.', reply: 'Every result is above 100%, so I think you divided the wrong way. Please start with <b>Outstanding</b> and divide it by Limit' }],
      replies: { pass: ['I was right. CV Kepodang and UD Srigunting have used more than 90% of their limit, and both of them pay late', 'Thanks, now I have proof'], frozen: 'I updated one Outstanding amount, but the result didn\'t change. Please click E5 (Outstanding) and D5 (Limit) in your formula, don\'t type the numbers', typed: 'These results are typed in, but Outstanding changes every night. Please use a formula, so the numbers are still right tomorrow' },
      note: { fn: 'Copying down', what: 'Relative references move with the formula: E5 becomes E6 on the next row.', shape: '=E5/D5' },
      hints: ['Utilization is Outstanding divided by Limit.', 'Outstanding is column E, Limit is column D, both on row 5.', 'Type =E5/D5 in I5. Kicau copies it down for you.']
    }),
    bank({
      id: '2.2', from: 'citra', due: '10:00', title: 'Provision with a fixed rate', ansLabel: 'Provision (Rp)',
      intro: ['Good morning, {name}. I am Citra from Bank Kenari. Some loans are never paid back, so the bank keeps some money ready for that.', 'This money is called a provision. A new rule came out this morning, so I need the provision for every loan.', '@file', 'The provision is <b>Outstanding × the rate in B1</b>. <br>Outstanding is the money that is not paid back yet. <br>The rate is the part we keep ready, now 1%.', 'Please fill in every row of column <b>I</b>. When you copy a formula down, B1 also changes to the cell below it. Here every row must keep using B1.', 'The official rule is two pages long, but this is all it says.'],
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
      traps: [{ code: 'nodollar', formula: '=E5*B1', title: 'B1 slid down the column', plain: 'Copied down, B1 became B2, then B3, which are empty. After that it hit the words in the Distributor column, so those rows show an error. Pin it as $B$1.', reply: 'Only the first row is right. When the formula is copied down, B1 becomes B2, then B3. Please lock it with dollar signs: <b>$B$1</b>.' }],
      replies: { pass: ['Thank you. Every row uses the same rate.', 'If the rate changes again, I only have to change B1.'], frozen: 'The rate in B1 is 1.5% now, but the provisions still use 1%. Please make the formula read the rate from B1. Write it as <b>$B$1</b>, so it does not move when it is copied.', typed: 'These provisions are typed in, so they will not change when the rate in B1 changes. Please use a formula.' },
      note: { fn: '$ absolute references', what: '$B$1 stays on B1 when copied. F4 adds the $ signs.', shape: '=E5*$B$1' },
      hints: ['Every row needs the same rate, from B1.', 'Copied down, B1 would move. A $ before the letter and the number stops that.', 'It looks like =E5*$B$1.']
    }),
    bank({
      id: '2.3', from: 'citra', due: '11:00', title: 'Review list with OR', ansLabel: 'Status',
      intro: ['On Monday my team talks about the loans that worry us. Please help me choose which loans we should talk about.', 'Last week my team chose one loan, and the reason was "only a feeling, Bu". So now we use a rule.', '@file', 'Write <b>Review</b> if one of these is true, or both: <br>The loan is <b>more than 30 days late</b>. Exactly 30 days does not count. <br>It uses <b>more than 90% of its limit</b>. <br>If both are false, write <b>OK</b>.', 'Please fill in column I, every row. The days are in the Days late column. To see how much of the limit is used, divide Outstanding by Limit.'],
      ask: '<b>Review</b> if days late &gt; 30 OR limit used &gt; 90%, else <b>OK</b>.',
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
      traps: [{ code: 'and', formula: '=IF(AND(F5>30,E5/D5>0.9),"Review","OK")', title: 'AND needs both', plain: 'AND is only true when both tests are true. Citra wants either one, which is OR.', reply: 'UD Pipit Karya is 95 days late, so it should say Review, not {value}. One reason is enough, so please use <b>OR</b>, not AND.' }],
      requires: [{ re: /IF\s*\(/i, title: 'Use IF', plain: 'Write Review or OK with IF.', reply: 'The result is right. Please write it with IF, so my team can read the formula.' }],
      replies: { pass: ['Thank you. Seven loans say Review. We will talk about them on Monday.', 'The loan my team chose last week is one of the seven. This time the rule chose it, not a feeling.'], frozen: 'Two loans changed last night, but their status is still the same. Please make the formula read Outstanding (column E) and Days late (column F) in its own row.', typed: 'These words are typed in. If a late loan is paid tomorrow, it will still say Review. Please use a formula.' },
      note: { fn: 'OR', what: 'TRUE when at least one test is true. Usually inside IF.', shape: '=IF(OR(F5>30,E5/D5>0.9),"Review","OK")' },
      hints: ['Either reason is enough, so the test is OR.', 'The two tests are F5>30 and E5/D5>0.9.', 'It looks like =IF(OR(F5>30,E5/D5>0.9),"Review","OK").']
    }),
    bank({
      id: '2.4', from: 'dimas', due: '11:45', title: 'Healthy loans with AND', ansLabel: 'Health',
      intro: ['Bu Citra, who collects the late payments, has a list of problem loans. I want to make a list of the healthy ones', 'It\'s for my presentation, so there is some good news in it too', '@file', 'Write <b>Healthy</b> if both of these are true: <br>The loan is <b>0 days late</b>. <br>It uses <b>less than 70%</b> of its limit. <br>If not, write <b>Watch</b>, which means we should check that loan often', 'Please fill in column I, every row. The days are in the Days late column. To see how much of the limit is used, divide Outstanding by Limit'],
      ask: '<b>Healthy</b> if days late = 0 AND limit used &lt; 70%, else <b>Watch</b>.',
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
      traps: [{ code: 'or', formula: '=IF(OR(F5=0,E5/D5<0.7),"Healthy","Watch")', title: 'OR lets one pass', plain: 'With OR, a loan that is not late but nearly maxed out counts as healthy. Healthy needs both, which is AND.', reply: 'One loan is 210 days late, and it still says {value}. A healthy loan must pass <b>both</b> tests, so please use AND' }],
      requires: [{ re: /IF\s*\(/i, title: 'Use IF', plain: 'Write Healthy or Watch with IF.', reply: 'The result is right. Please write it with IF, so it works the same way as Bu Citra\'s list' }],
      replies: { pass: ['Thanks, the list is in my presentation now', 'The healthy loans have their own slide, in green. All the other slides are red'], frozen: 'One loan became late last night, but it still says Healthy. Please make the formula read the data in its own row, don\'t type the numbers', typed: 'These words are typed in, so they won\'t change if a loan is late tomorrow. Please use a formula' },
      note: { fn: 'AND', what: 'TRUE only when every test is true. Usually inside IF.', shape: '=IF(AND(F5=0,E5/D5<0.7),"Healthy","Watch")' },
      hints: ['Both conditions must hold, so the test is AND.', 'The tests are F5=0 and E5/D5<0.7.', 'It looks like =IF(AND(F5=0,E5/D5<0.7),"Healthy","Watch").']
    }),
    bank({
      id: '2.5', from: 'citra', due: '13:30', title: 'Collectibility grade with IFS', ansLabel: 'Kol',
      intro: ['Every loan in this file needs a grade from 1 to 5, by how many days late it is. Banks in Indonesia call this grade Kol.', 'Grade 1 is the best and grade 5 is the worst. Almost every credit report in the bank uses it.', '@file', 'The rule, by the Days late column: <br>0 days = grade <b>1</b>. <br>1 to 90 days = grade <b>2</b>. <br>91 to 120 days = grade <b>3</b>. <br>121 to 180 days = grade <b>4</b>. <br>More than 180 days = grade <b>5</b>.', 'Please grade every row, in column I, the Kol column. A loan that is exactly 90 days late is still grade 2.'],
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
      traps: [{ code: 'strict', formula: '=IFS(F5=0,1,F5<90,2,F5<120,3,F5<180,4,TRUE,5)', title: 'Exactly 90 days is grade 2', plain: 'The rule says up to 90, which includes 90. Use <= instead of <.', reply: 'UD Cucak Berkah is exactly 90 days late. In the rule, <b>up to 90</b> days is grade 2. Please use <b>&lt;=</b>, which means less than or equal to.' }],
      requires: [{ re: /\bIFS?\s*\(/i, title: 'Use IFS or IF', plain: 'Grade it with IFS, or nested IFs.', reply: 'The grades are right. Please write the formula with IFS, so you can read the tests in the same order as the rule.' }],
      replies: { pass: ['Every grade is right, also for the loan that is exactly 90 days late. Thank you.', 'We once had a two-hour meeting to decide if day 90 is grade 2 or grade 3.'], frozen: 'One loan became late last night, but its grade is still 1. Please make the formula read Days late in its own row.', typed: 'These grades are typed in, but the days change every day. Please use a formula, so the grades are still right tomorrow.' },
      note: { fn: 'IFS', what: 'Pairs of test and answer. The first true test wins. TRUE catches the rest.', shape: '=IFS(F5=0,1,F5<=90,2,F5<=120,3,F5<=180,4,TRUE,5)' },
      hints: ['Five grades means five test-and-answer pairs, in order.', 'Start with F5=0,1 then F5<=90,2 and so on. Use <= so 90 counts as up to 90.', 'It looks like =IFS(F5=0,1,F5<=90,2,F5<=120,3,F5<=180,4,TRUE,5).']
    }),
    bank({
      id: '2.6', from: 'dimas', due: '14:15', title: 'Months to clear, with IFERROR', ansLabel: 'Months to clear',
      intro: ['I want to know how many months each loan needs until it is fully paid. Nobody asked me for this, I\'m only curious', 'Imagine that every distributor keeps paying the same amount as this month', '@file', 'Please calculate <b>Outstanding ÷ Paid</b> in column I, every row. Outstanding is how much they still owe. Paid is what they paid this month', 'Some of them paid nothing. Their Paid is 0, and Excel can\'t divide by 0, so it shows an error. In those rows, please show <b>No payment</b>'],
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
      traps: [{ code: 'flipped', formula: '=IFERROR(H5/E5,"No payment")', title: 'Upside down', plain: 'Paid divided by Outstanding is the share of the debt paid this month, not the months left. Outstanding goes on top.', reply: '{value} months is too short, so I think you divided the wrong way. Please start with <b>Outstanding</b> and divide it by Paid' }],
      replies: { pass: ['Now the table is easy to read, with no errors', 'I sent the No payment rows to Bu Citra, because her team collects the late payments. She already knew all the names'], frozen: 'One Paid amount changed to 0 last night, but that row doesn\'t say No payment. Please click the Paid cell in your formula, don\'t type the number', typed: 'These numbers are typed in, so they won\'t change when somebody pays. Please use a formula' },
      note: { fn: 'IFERROR', what: 'Shows the formula, or your fallback when it fails. Use it for errors you expect.', shape: '=IFERROR(E5/H5,"No payment")' },
      hints: ['First the division, then what to show if it fails.', 'Outstanding is E5 and Paid is H5. The fallback is "No payment".', 'It looks like =IFERROR(E5/H5,"No payment").']
    }),
    bank({
      id: '2.7', from: 'felix', due: '15:00', title: 'Monthly interest, rounded', ansLabel: 'Interest (Rp)',
      intro: ['Hi {name}, I\'m Felix from Bank Kenari. I visit our clients, the distributors who borrow money from us', 'Today I have to send each client a letter with the interest for this month. The print shop downstairs closes at 3, so I\'m in a hurry', '@file', 'Please calculate one month of interest for every loan, in column I, every row', 'The formula is <b>Outstanding × Rate % ÷ 100 ÷ 12</b>. <br>Outstanding is how much they still owe. <br>Rate % is the interest for one year in percent, so we divide by 100, then by 12 months', 'Please round it to the nearest <b>thousand</b> rupiah, so 123,456 becomes 123,000. Round numbers are easier to read in a letter'],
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
        { code: 'unrounded', formula: '=E5*G5/100/12', title: 'Not rounded', plain: 'The interest is right, but not rounded. Wrap it in ROUND(…,-3).', reply: 'Rp {value} is not rounded yet. Please round it to the nearest <b>thousand</b>, so my clients can read it quickly' },
        { code: 'digits', formula: '=ROUND(E5*G5/100/12,0)', title: 'Rounded to rupiah', plain: '0 rounds to whole rupiah. Thousands is -3.', reply: 'This is rounded to whole rupiah, not to the nearest <b>thousand</b>. In ROUND, please make the last number -3, so the last three digits become 0' }
      ],
      requires: [{ re: /ROUND\s*\(/i, title: 'Use ROUND', plain: 'Round it with ROUND.', reply: 'The numbers are right. But please round them with ROUND, so I can use your formula again next month' }],
      replies: { pass: ['Thanks, I\'m printing the letters now', 'I don\'t like sending these letters. My clients are good people, even the ones who pay late'], frozen: 'One Outstanding amount was corrected last night, but the interest didn\'t change. Please click the Outstanding and Rate % cells in your formula, don\'t type the numbers', typed: 'This interest is typed in. When Outstanding changes, the letter will be wrong, so please use a formula' },
      note: { fn: 'ROUND', what: 'ROUND(x, digits). 2 for cents, 0 for whole, -3 for thousands.', shape: '=ROUND(E5*G5/100/12,-3)' },
      hints: ['Work out the interest, then wrap it in ROUND.', 'The interest is E5*G5/100/12. The nearest thousand is -3 digits.', 'It looks like =ROUND(E5*G5/100/12,-3).']
    }),
    bank({
      id: '2.8', from: 'dimas', due: '15:45', title: 'Count with two conditions', ansLabel: '',
      intro: ['My risk report is almost finished. I still need to know how many loans are late, for each type of loan', '@file', 'The types are in the Type column. WC means working capital, a loan for daily business. TL means term loan, a loan that is paid back every month', 'There is one type in <b>B1</b>, and now it is WC. Please count the loans of that type that are <b>more than 30 days late</b>, and put the number in <b>B2</b>', 'In your formula, click cell B1 instead of typing WC. After this I\'m going to change B1 to TL', 'In my first week here, I thought WC meant the toilet'],
      ask: 'Count the loans of type <b>B1</b> that are more than 30 days late, in <b>B2</b>.',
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
      traps: [{ code: 'onecond', formula: '=COUNTIF(' + BR('C') + ',B1)', title: 'Only one condition', plain: 'That counts every facility of the type, late or not. Add the days-late pair.', reply: '{value} is every loan of this type, also the ones that are not late. Please count only the loans that are <b>more than 30 days late</b>' }],
      requires: [{ re: /COUNTIFS\s*\(/i, title: 'Use COUNTIFS', plain: 'Two conditions call for COUNTIFS.', reply: 'The number is right. But please try COUNTIFS, it can check two conditions at the same time' }],
      replies: { pass: ['{value} loans. It\'s in my report now, thanks', 'The report looks much more serious with a real number in it'], frozen: 'I changed B1 to TL, but the number didn\'t change. I think WC is typed inside your formula. Please click <b>B1</b> instead', typed: 'This number is typed in, but I\'m going to change B1 to TL. Please use a formula, so the number changes too' },
      note: { fn: 'COUNTIFS', what: 'Range and condition pairs. Counts rows that pass them all. Conditions like ">30" go in quotes.', shape: '=COUNTIFS(C5:C21,B1,F5:F21,">30")' },
      hints: ['Two conditions: the type, and days late.', 'Type is in column C, compared with B1. Days late is column F, compared with ">30".', 'It looks like =COUNTIFS(C5:C21,B1,F5:F21,">30").']
    }),
    bank({
      id: '2.9', from: 'citra', due: '16:15', title: 'Biggest late exposure', ansLabel: '',
      intro: ['In 40 minutes I have a meeting with the risk committee, the people who check how safe our loans are. I need one number for them.', '@file', 'Look only at the loans that are <b>more than 30 days late</b>. Please find the <b>biggest outstanding</b> among them, and put it in <b>B2</b>. Outstanding is the money that is not paid back yet.', 'The number goes on page one of my report. Most of them read only that page, and then they look at their phones.'],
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
        { code: 'all', formula: '=MAX(' + BR('E') + ')', title: 'That is every loan', plain: 'MAX looks at every loan. MAXIFS looks only at the late ones.', reply: 'Rp {value} is our biggest loan, but it is not late. Please find the biggest one among the <b>late</b> loans.' },
        { code: 'minifs', formula: '=MINIFS(' + BR('E') + ',' + BR('F') + ',">30")', title: 'That is the smallest', plain: 'MINIFS gives the smallest. You want MAXIFS.', reply: 'Rp {value} is the smallest of the late loans. Please find the <b>biggest</b> one.' }
      ],
      replies: { pass: ['Thank you. Rp {value} is on page one now.', { sys: '1 hour later' }, 'The meeting is over. This time nobody looked at their phone.'], frozen: 'The late loans changed last night, but this number is still the same. Please make the formula read the Outstanding and Days late columns.', typed: 'This number is typed in, so somebody has to find it again every time the loans change. Please use a formula.' },
      note: { fn: 'MAXIFS, MINIFS, AVERAGEIFS', what: 'The biggest, smallest or average of the rows that match.', shape: '=MAXIFS(E5:E21,F5:F21,">30")' },
      hints: ['Biggest, but only among late loans: MAXIFS.', 'Look at Outstanding, column E. The condition is on days late, column F, ">30".', 'It looks like =MAXIFS(E5:E21,F5:F21,">30").']
    }),
    bank({
      id: '2.10', from: 'dimas', due: '16:45', title: 'Weighted average rate', ansLabel: '',
      intro: ['Treasury, the team that manages the bank\'s money, wants to know the average interest rate of all our loans', 'I sent them the normal average, and they only replied "?". A normal average treats every loan the same, big or small', '@file', 'They want big loans to change the average more than small loans. This is an average <b>weighted by outstanding</b>, the money that is not paid back yet', 'There are three steps: <br>First, multiply Rate % by Outstanding in every row. <br>Then add up all the results. <br>Last, divide that by the total Outstanding.', 'Please do all three steps in one formula, in <b>B2</b>'],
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
      traps: [{ code: 'simple', formula: '=AVERAGE(' + BR('G') + ')', title: 'Every loan counts the same', plain: 'AVERAGE treats a small loan like a big one. Weight each rate by its outstanding.', reply: '{value}% is the normal average. <b>Weighted</b> means: multiply each Rate % by its Outstanding, add up the results, then divide by the total Outstanding' }],
      requires: [{ re: /SUMPRODUCT\s*\(/i, title: 'Use SUMPRODUCT', plain: 'This mission practices SUMPRODUCT.', reply: 'The number is right. But please try SUMPRODUCT, it multiplies every row and adds up the results in one step' }],
      replies: { pass: ['Thanks! It\'s {value}%, and I sent it to treasury', 'They replied with one full stop and no words. I think that means yes'], frozen: 'One Outstanding amount was corrected last night, but the average didn\'t change. Please make the formula read the Outstanding and Rate % columns, don\'t type the numbers', typed: 'This average is typed in, but Outstanding changes every day. Please use a formula' },
      note: { fn: 'SUMPRODUCT', what: 'Multiplies ranges row by row and adds. Divide by the total of the weights for a weighted average.', shape: '=SUMPRODUCT(E5:E21,G5:G21)/SUM(E5:E21)' },
      hints: ['Weighted average = sum of outstanding × rate, divided by total outstanding.', 'SUMPRODUCT(E5:E21,G5:G21) does the multiply and add.', 'It looks like =SUMPRODUCT(E5:E21,G5:G21)/SUM(E5:E21).']
    })
  );

  /* The chapter ends in real Excel: download, grade every loan, upload the file back. */
  const kolSolution = '=IFS(F5=0,1,F5<=90,2,F5<=120,3,F5<=180,4,TRUE,5)';
  LIST.push(Object.assign(bank({
    id: '2.11', from: 'citra', due: '17:30', title: 'Grade it in real Excel', ansLabel: 'Kol',
    intro: ['This is my last request for today. Please grade all the loans once more, from 1 to 5, by how many days late they are.', 'This time please do it in <b>real Excel</b>, because my team works in Excel.', '@file', 'Download the file and open it in Excel. Write your formula in column I for every row, save the file, and send it back here.', 'The rule is the same, by the Days late column: <br>0 days = grade 1. <br>1 to 90 days = grade 2. <br>91 to 120 days = grade 3. <br>121 to 180 days = grade 4. <br>More than 180 days = grade 5.'],
    ask: 'In Excel: grade column I, save, and upload the .xlsx.',
    lesson: {
      idea: 'Same formula, real Excel.',
      teach: '<p>Tap <b>Download for Excel</b>, open the file, type the IFS in I5 and double-click the fill handle to copy it down. Save, then tap <b>Upload</b>.</p><p>Kicau reads your file, checks every grade, and checks that column I holds formulas, not typed numbers.</p>',
      bridge: 'Exactly what you will do at work: get a file, fix it, send it back.'
    },
    starter: kolSolution, fnKey: 'IFS(', chips: [],
    solution: kolSolution, alts: [],
    replies: { pass: ['I have your file. I checked five rows by hand and they were all right, so I stopped there.', 'If you ever visit our bank, you do not have to sign in as a visitor. We are one team now.'], wrong: '', typed: 'These grades are typed in, so they may be wrong next month. Please write an IFS formula in I5 and copy it down.' },
    after: 'Chapter 3 is about finding data in a table: VLOOKUP, INDEX and MATCH, and XLOOKUP. I will get more coffee first.',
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
      intro: ['Morning {name}. The warehouse needs the product name for every order in October', 'Some new drivers started today, and they don\'t know the product codes (SKU) yet', '@file', 'The orders only have a SKU. The price list, on the right of the same sheet, has every SKU and its product name', 'Please find each SKU in the price list, and put the product name in column <b>E</b>, for every order'],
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
        { code: 'col', formula: '=VLOOKUP(C5,' + TABLE + ',3,FALSE)', title: 'Column 3 is the category', plain: 'Count from the table\'s first column: SKU is 1, Product is 2.', reply: '{value} is the category. I need the <b>product name</b>. That\'s column 2 of the price list, right next to the SKU' },
        { code: 'nodollar', formula: '=VLOOKUP(C5,G5:K16,2,FALSE)', title: 'The table slid down', plain: 'Copied down, G5:K16 became G6:K17 and so on, and the top products fell out. Pin it as $G$5:$K$16.', reply: 'The top rows are right, but some rows below say #N/A, which means not found. When you copy the formula down, G5:K16 becomes G6:K17. Please lock it with <b>$</b>, like $G$5:$K$16' }
      ],
      replies: { pass: ['Every order has a name now. I\'m printing the list for the drivers', 'Then one driver asked me where to deliver the products', 'He\'s right, I forgot to give him the addresses'], frozen: 'The SKU of 2 orders changed this morning, but the product names didn\'t. Please click the SKU in column C in your formula, don\'t type the code', typed: 'These names are typed in. When a SKU changes, the name won\'t change, so please use a formula' },
      note: { fn: 'VLOOKUP', what: 'Find a value in the first column of a table, return a column from that row. End with FALSE.', shape: '=VLOOKUP(C5,$G$5:$K$16,2,FALSE)' },
      hints: ['Look up the SKU in C5 in the price list, and bring back the name.', 'The table is $G$5:$K$16. The name is its 2nd column. End with FALSE.', 'It looks like =VLOOKUP(C5,$G$5:$K$16,2,FALSE).']
    }),
    shop({
      id: '3.2', from: 'tika', due: '09:30', title: 'Order value from the price list', ansLabel: 'Value (Rp)',
      intro: ['Morning {name}! I\'m making the sales report, and I need the value of every order in rupiah', 'The orders have a product code (SKU) and the number of cartons, but no price. The prices are in the price list, on the right of the same sheet', '@file', 'Please find the SKU of each order in the price list and take its Carton price (Rp). Then put <b>cartons × the carton price</b> in column <b>E</b>, for every order', 'Please get the price with a formula, don\'t type it. Marketing often changes the prices and doesn\'t tell us'],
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
        { code: 'price', formula: '=VLOOKUP(C5,' + TABLE + ',5,FALSE)', title: 'That is the price of one carton', plain: 'Multiply the price by the cartons in D5.', reply: 'Rp {value} is the price of one carton, not the value of the order. Please multiply it by the <b>cartons</b>' },
        { code: 'packs', formula: '=D5*VLOOKUP(C5,' + TABLE + ',4,FALSE)', title: 'Column 4 is packs', plain: 'Column 4 of the price list is packs per carton. The price is column 5.', reply: '{value} is not rupiah. You used the Packs column, which is how many packs are in one carton. The <b>price</b> is column 5 of the price list' }
      ],
      replies: { pass: ['Thanks! Every order has the right value now', 'One order is worth more than my bonus for a whole year. I\'m fine', { sys: '10 minutes later' }, 'I\'m still thinking about that bonus. A whole year'], frozen: 'Marketing changed the prices again this morning, but column E still uses the old ones. Please read the price from the price list with a formula', typed: 'These values are typed in. When a price changes, they will be wrong, so please use a formula' },
      note: { fn: 'Lookup in a formula', what: 'A lookup can be one part of a calculation: =D5*VLOOKUP(...).', shape: '=D5*VLOOKUP(C5,$G$5:$K$16,5,FALSE)' },
      hints: ['Price × cartons. The price comes from the list.', 'The carton price is column 5 of $G$5:$K$16.', 'It looks like =D5*VLOOKUP(C5,$G$5:$K$16,5,FALSE).']
    }),
    shop({
      id: '3.3', from: 'yoga', due: '10:30', title: 'Category with XLOOKUP', ansLabel: 'Category',
      intro: ['Hi {name}, I\'m Yoga from the brand team. I do the marketing for one product, our coffee Kopi Sekejap', 'I\'m making a presentation about coffee sales. The orders only have product codes (SKU), so I can\'t see which ones are coffee', '@file', 'Please find the SKU of each order in the price list on the right. Put its <b>category</b> in column <b>E</b>, for every order, not only the coffee', 'The categories are in the price list too: Noodles, Coffee, Sambal and Soap', 'Please use a formula called <b>XLOOKUP</b>. It finds the SKU and gives you the category'],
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
      traps: [{ code: 'col', formula: '=XLOOKUP(C5,' + PR('G') + ',' + PR('H') + ')', title: 'That returns the name', plain: 'The third part says what to return. Category is column I.', reply: '{value} is the product name. I need the <b>category</b>, which is column I in the price list' }],
      requires: [{ re: /XLOOKUP\s*\(/i, title: 'Try XLOOKUP', plain: 'This request practices XLOOKUP.', reply: 'The result is right! But this request is for practicing XLOOKUP, so please use that one' }],
      replies: { pass: ['Thanks! Now I can take the Coffee orders for my presentation', 'I also learned that every SKU starting with KSJ is Kopi Sekejap. That\'s my own product, and I didn\'t know', 'I saved the presentation as Category_Story_v3_FINAL. Versions 1 and 2 were called FINAL too'], frozen: 'The SKU of some orders changed, but the categories didn\'t. Please click the SKU cell in your formula, don\'t type the code', typed: 'These categories are typed in. When a SKU changes, the category won\'t change, so please use a formula' },
      note: { fn: 'XLOOKUP', what: 'XLOOKUP(what, where to look, what to return). Any direction, exact match by default.', shape: '=XLOOKUP(C5,$G$5:$G$16,$I$5:$I$16)' },
      hints: ['Look for the SKU in the SKU column and return the category column.', 'Where to look is $G$5:$G$16, what to return is $I$5:$I$16.', 'It looks like =XLOOKUP(C5,$G$5:$G$16,$I$5:$I$16).']
    }),
    shop({
      id: '3.4', from: 'g_gudang', due: '11:15', title: 'A new SKU, with if_not_found', ansLabel: 'Product', unknownRow: true,
      intro: [{ who: 'nadia', t: 'Mas Bayu, it\'s Nadia, the intern. One order has a product code (SKU) that isn\'t in the price list. Did I delete that product by mistake?' }, 'No, you didn\'t, Nad. It\'s a new coffee, so it isn\'t in the price list yet', { who: 'joko', vn: '0:06', t: 'Bayu, my drivers are leaving soon. They need a list with the product names, not only the codes.' }, '@file', '<b>@{name}</b> please put the product name of every order in column <b>E</b>, from the price list. If the SKU isn\'t in the price list, show <b>Not in list</b>', '#N/A is Excel\'s error for not found. Please don\'t leave any, because I\'m printing this list for the drivers'],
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
      traps: [{ code: 'nofound', formula: '=XLOOKUP(C5,' + PR('G') + ',' + PR('H') + ')', title: 'The new SKU shows #N/A', plain: 'Add a fourth part to XLOOKUP: what to show when nothing matches.', reply: 'Row 9 still says #N/A, because its SKU isn\'t in the price list. At the end of your XLOOKUP, please add a comma and "<b>Not in list</b>", with the quotes' }],
      replies: { pass: [{ who: 'nadia', t: 'The new coffee says Not in list now. I\'m so glad I didn\'t delete anything' }, 'I printed the list. Pak Joko, where are you? I\'ll bring it to you', { sys: '1 hour later' }, { who: 'joko', st: 'makan' }, 'Okay, enjoy your lunch, Pak. I\'ll leave the list in your truck'], frozen: 'The SKU of some orders changed this morning, but the product names didn\'t. Please click the SKU cell in your formula, don\'t type the code', typed: 'These names are typed in. When a SKU changes, the name won\'t change, so please use a formula' },
      note: { fn: 'XLOOKUP if_not_found', what: 'The fourth part of XLOOKUP is shown when nothing matches. IFNA does the same for VLOOKUP.', shape: '=XLOOKUP(C5,$G$5:$G$16,$H$5:$H$16,"Not in list")' },
      hints: ['Same lookup as before, plus what to show when the SKU is missing.', 'Add ,"Not in list" as the fourth part of XLOOKUP.', 'It looks like =XLOOKUP(C5,$G$5:$G$16,$H$5:$H$16,"Not in list").']
    }),
    shop({
      id: '3.5', from: 'bayu', due: '13:15', title: 'SKU from a name, with INDEX and MATCH',
      intro: ['Can you make me a formula that finds the product code (SKU) from the product name?', 'Drivers call the warehouse and only tell me the product name, but our system asks for the SKU', '@file', 'The product name is in <b>B1</b>. Please find its SKU in the price list on the right and put it in <b>B2</b>', 'Please use INDEX and MATCH, two formulas that work together. The laptop in the warehouse has an old Excel, and XLOOKUP doesn\'t work there'],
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
      traps: [{ code: 'position', formula: '=MATCH(B1,' + PR('H') + ',0)', title: 'That is the position', plain: 'MATCH gives the position. Wrap it in INDEX to get the SKU at that position.', reply: '{value} is the position in the price list, not the SKU. Please put your MATCH inside <b>INDEX</b>, so it gives the SKU at that position' }],
      requires: [{ re: /INDEX\s*\(/i, title: 'Try INDEX and MATCH', plain: 'This request practices INDEX with MATCH.', reply: 'The SKU is right, but this formula doesn\'t work on the old laptop in the warehouse. Please use INDEX and MATCH' }],
      replies: { pass: ['The SKU is {value}, and it\'s in the system now. Thanks', 'By the way, marketing started selling a new coffee and nobody told us. They say they sent an email to the warehouse', 'I didn\'t know the warehouse had an email address'], frozen: 'I changed B1 to another product, but the SKU is still the old one. Please click B1 in your formula, don\'t type the product name', typed: 'This SKU is typed in. The name in B1 changes every time a driver calls, so please use a formula' },
      note: { fn: 'INDEX and MATCH', what: 'MATCH finds the position, INDEX returns the value there. Looks in any direction.', shape: '=INDEX($G$5:$G$16,MATCH(B1,$H$5:$H$16,0))' },
      hints: ['First find the position of the name in the list, then read the SKU at the same position.', 'MATCH(B1,$H$5:$H$16,0) gives the position. INDEX($G$5:$G$16, that position) gives the SKU.', 'It looks like =INDEX($G$5:$G$16,MATCH(B1,$H$5:$H$16,0)).']
    }),
    shop({
      id: '3.6', from: 'reza', due: '14:00', title: 'Discount with HLOOKUP',
      intro: ['Hi kak {name}, I\'m Reza. I sell our products to shops in Bandung', 'I\'m in a shop now, and the owner wants to know his discount. Can you check it for me?', '@file', 'The discount table is at the top right of the sheet. Row 1 has the product categories. Row 2 has the discount for each category', 'The owner\'s category is in <b>B1</b>. Please find the discount for it and put it in <b>B2</b>', 'I told him I\'m checking the system. The system is you'],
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
      traps: [{ code: 'row', formula: '=HLOOKUP(B1,$H$1:$K$2,1,FALSE)', title: 'Row 1 is the category', plain: 'Row 1 of the table is the category itself. The discount is row 2.', reply: '{value} is the name of the category, not the discount. The discount is in <b>row 2</b>, right below the category' }],
      replies: { pass: ['It\'s {value}%. I told him, and he nodded right away', 'Thanks kak, I owe you a coffee. I wrote it down so I don\'t forget'], frozen: 'I changed B1 to Sambal, but the discount is still the same. Please click B1 in your formula, don\'t type the category', typed: 'This discount is typed in, but the discounts change every three months. Please read it from the table with a formula' },
      note: { fn: 'HLOOKUP', what: 'Like VLOOKUP, but searches the top row and returns the value from the row number you give.', shape: '=HLOOKUP(B1,$H$1:$K$2,2,FALSE)' },
      hints: ['The table runs across: categories in row 1, discounts in row 2.', 'Look for B1 in $H$1:$K$2 and return row 2, exact match.', 'It looks like =HLOOKUP(B1,$H$1:$K$2,2,FALSE).']
    }),
    shop({
      id: '3.7', from: 'nadia', due: '14:45', title: 'Shelf position with XMATCH',
      intro: ['Hi kak {name}, may I ask you something? I\'m Nadia, the intern', 'Mas Bayu from the warehouse asked me to get a product from the shelves. I don\'t know where it is', 'The shelves are in the same order as the price list. The first product in the list is also the first one on the shelves', '@file', 'The product code (SKU) is in <b>B1</b>. Please find its <b>position</b> in the price list and put the number in <b>B2</b>', 'The first product in the list is position 1. The row with the column names doesn\'t count'],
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
      traps: [{ code: 'namecol', formula: '=XMATCH(B1,' + PR('H') + ')', title: 'That list is names', plain: 'B1 holds a SKU, so look in the SKU column, G.', reply: 'It says #N/A, which means not found. Your formula looks in the product names, but the SKUs are in column <b>G</b>' }],
      replies: { pass: ['It\'s at position {value}, and I found it, kak! Thank you so much', 'Mas Bayu was surprised that I came back so fast. When he was new here, it took him half an hour'], frozen: 'I changed B1 to another SKU, but the position is still the same. Please click B1 in your formula, don\'t type the SKU', typed: 'This position is typed in. B1 changes every time Mas Bayu needs another product, so please use a formula' },
      note: { fn: 'XMATCH, MATCH', what: 'The position of a value in a list. MATCH needs 0 for exact.', shape: '=XMATCH(B1,$G$5:$G$16)' },
      hints: ['You want the position, not a value.', 'XMATCH looks for B1 in the SKU list $G$5:$G$16.', 'It looks like =XMATCH(B1,$G$5:$G$16).']
    }),
    shop({
      id: '3.8', from: 'anton', due: '15:30', title: 'Pick a measure with CHOOSE',
      intro: ['People often ask me for three sales numbers, and each one is in a different report. I want to see them all in one place...', '@file', 'These are the three choices: <br><b>1 is total cartons, <br>2 is the number of orders, <br>3 is the average cartons per order</b>...', 'I will type 1, 2 or 3 in <b>B1</b>. Then <b>B2</b> should show the sales number for that choice. Please write that formula in B2. Thank you, Anton...'],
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
      traps: [{ code: 'order', formula: '=CHOOSE(B1,COUNT(' + R('D') + '),SUM(' + R('D') + '),AVERAGE(' + R('D') + '))', title: 'The order is mixed up', plain: 'The first answer is for 1, the second for 2. Total cartons comes first.', reply: 'I typed 1 and got {value}, which is the number of orders. Choices 1 and 2 are swapped. <b>1 is total cartons</b>...' }],
      requires: [{ re: /CHOOSE\s*\(/i, title: 'Try CHOOSE', plain: 'This request practices CHOOSE.', reply: 'The answer is right. The formula is shorter with CHOOSE, so please try that...' }],
      replies: { pass: ['It works. I type 1, 2 or 3, and the number changes...', 'I got the idea from a game my son plays. I sent him a video of this, and he asked, "How do you win, Pa?"...'], frozen: 'I typed 3 in B1, but I still see the number for choice 1. Please make the formula read B1...', typed: 'This number is typed in, so nothing happens when I change B1. Please use a formula...' },
      note: { fn: 'CHOOSE', what: 'CHOOSE(n, answer 1, answer 2, …) returns the answer at position n.', shape: '=CHOOSE(B1,SUM(D5:D24),COUNT(D5:D24),AVERAGE(D5:D24))' },
      hints: ['B1 says which answer. CHOOSE lists the answers in order.', 'The three answers are SUM, COUNT and AVERAGE of D5:D24.', 'It looks like =CHOOSE(B1,SUM(D5:D24),COUNT(D5:D24),AVERAGE(D5:D24)).']
    })
  );
  LIST.push(Object.assign(shop({
    id: '3.9', from: 'tika', due: '17:00', title: 'Lookups in real Excel', ansLabel: 'Product',
    intro: ['I need the product name of every order again. This time please do it in <b>real Excel</b>', 'Since March I have filled in these names one by one, with copy and paste. I want to see the right way to do it', '@file', 'Download the file, open it in Excel, and fill column <b>E</b> with a formula. It should find each SKU in the price list and show the product name', 'You can use VLOOKUP, XLOOKUP, or INDEX and MATCH. All of them work, so take the one you remember best', 'When you\'re done, save the file and send it back here'],
    ask: 'In Excel: product name for every order in column E, then upload.',
    lesson: {
      idea: 'Lookups, in real Excel.',
      teach: '<p>Tap <b>Download for Excel</b>, type your lookup in E5, double-click the fill handle, save and upload.</p><p>When you drag over a range, Excel writes it without $ signs. Add them to the price list range before you copy down.</p>',
      bridge: 'The same job you will do with any master file at work.'
    },
    starter: '=XLOOKUP(', fnKey: 'XLOOKUP(', chips: [],
    solution: '=XLOOKUP(C5,' + PR('G') + ',' + PR('H') + ')', alts: [],
    rowReply: 'Row {row} says {got}. The SKU in that row is {key}, and in the price list that is {want}. Please check your formula', keyCol: 'C',
    replies: { pass: ['All the product names are right, thank you', 'So it\'s only one formula, copied down', 'AND I HAVE DONE IT BY HAND SINCE MARCH'], wrong: '', typed: 'These names are typed in one by one. Please fill column E with a formula, so the names change when the orders change' },
    after: 'That was Chapter 3. Chapter 4 is about text and dates: LEFT, MID, TRIM, TEXT, EOMONTH and NETWORKDAYS. You will also count how many days late each invoice is.',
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
      intro: ['Good morning, {name}. This is Maria from Accounting.', 'I need the branch code of every invoice. I want to sort the list by branch before lunch.', '@file', 'Every reference in the Reference column ends with a <b>3-letter branch code</b>. For example, INV-1023-BKS ends with BKS, and BKS is Bekasi.', 'Please put the code in column <b>F</b>, every row.'],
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
      traps: [{ code: 'left', formula: '=LEFT(A5,3)', title: 'That is the start', plain: 'LEFT reads from the start. The branch is at the end, which is RIGHT.', reply: '{value} is the first 3 letters, and they are the same in every row. The branch code is at the <b>end</b>.' }],
      replies: { pass: ['Thank you. The list is sorted by branch now.', 'Bekasi has only one invoice for the whole month. Maybe they forgot to send some, so I am calling them now.'], frozen: 'I corrected one reference, but its branch code is still the old one. Please use a formula that reads the Reference column.', typed: 'These codes are typed in. When I correct a reference, the code will not change, so please use a formula.' },
      note: { fn: 'LEFT, RIGHT', what: 'Characters from the start, or the end, of a text.', shape: '=RIGHT(A5,3)' },
      hints: ['The branch is the last 3 characters.', 'RIGHT reads from the end of A5.', 'It looks like =RIGHT(A5,3).']
    }),
    inv({
      id: '4.2', from: 'maria', due: '09:15', title: 'Invoice number with MID', ansLabel: 'Number',
      intro: ['From the same file, I now need the number of every invoice.', 'I will compare the numbers with the paper invoices, one by one.', '@file', 'The invoice number is the <b>4 digits in the middle</b> of each reference. For example, the number of INV-1023-BKS is 1023.', 'Please put only those 4 digits in column <b>F</b>, every row. Leave out the letters and the dashes.'],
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
      traps: [{ code: 'offbyone', formula: '=MID(A5,4,4)', title: 'One character early', plain: 'Position 4 is the dash. The digits start at 5.', reply: '{value} starts with a dash, and the last digit is missing. Please start one character <b>later</b>, at the first digit.' }],
      replies: { pass: ['Thank you. All the numbers match the paper invoices.', 'I wrote in the office group, "The invoice list is ready." Pak Anton from Sales answered right away, "Very good..."', 'I had not sent the file yet.'], frozen: 'I corrected one reference, but its invoice number is still the old one. Please use a formula that reads the Reference column.', typed: 'These numbers are typed in. When a reference changes, the number must change too, so please use a formula.' },
      note: { fn: 'MID', what: 'MID(text, start, how many). Count every character, dashes too.', shape: '=MID(A5,5,4)' },
      hints: ['Start after INV- and take 4 characters.', 'INV- is 4 characters, so start at 5.', 'It looks like =MID(A5,5,4).']
    }),
    inv({
      id: '4.3', from: 'nadia', due: '10:00', title: 'Clean names with TRIM and UPPER', ansLabel: 'Clean name',
      intro: ['Kak, can you help me clean the distributor names in the invoice list? Kak Maria from Accounting is going to use it', 'I typed all the names myself, on the bus. Some have extra spaces, and some are in small letters', '@file', 'The names I typed are in column B. Please put the clean names in column <b>F</b>, every row', 'Please write every name with <b>no extra spaces, in CAPITALS</b>. Between two words, keep one space', 'Next time I will type at my desk'],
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
        { code: 'notrim', formula: '=UPPER(B5)', title: 'The spaces are still there', plain: 'UPPER changes the letters only. Wrap the name in TRIM first.', reply: 'All the names are in capitals now, kak, but some still have extra spaces, for example row 6. Please remove them with TRIM' },
        { code: 'noupper', formula: '=TRIM(B5)', title: 'Not in capitals', plain: 'TRIM fixed the spaces. Now wrap it in UPPER.', reply: 'The extra spaces are gone, kak, but some names still have small letters. Please put them all in <b>CAPITALS</b>' }
      ],
      replies: { pass: ['Thank you kak, all the names are clean now', 'Kak Maria asked who cleaned the list, so I gave her your name', 'I\'m glad she didn\'t ask who made the mess'], frozen: 'Kak, I typed one name again, but the clean name in column F didn\'t change. Please use a formula that reads column B', typed: 'Kak, the names in column F are typed in. Tomorrow I want to correct more names, so please use a formula' },
      note: { fn: 'TRIM, UPPER, LOWER, PROPER', what: 'TRIM removes extra spaces. UPPER, LOWER and PROPER change the capitals.', shape: '=UPPER(TRIM(B5))' },
      hints: ['Two jobs: remove spaces, make capitals.', 'TRIM(B5) removes the spaces. UPPER(...) makes capitals.', 'It looks like =UPPER(TRIM(B5)).']
    }),
    inv({
      id: '4.4', from: 'tika', due: '10:45', title: 'Amount as text with TEXT', ansLabel: 'For the letter',
      intro: ['I\'m preparing the letters that ask our distributors to pay. Can you help me with the amounts?', 'Last month the letters said 4351200, with no Rp and no commas, so they were hard to read', '@file', 'Please use a formula to show every number in the Amount column like this: <b>Rp 4,351,200</b>. Put it in column <b>F</b>, every row', 'Our office uses commas for the thousands, not dots. The result can be text, because it\'s only for the letters', 'One distributor asked me if the number in his letter was his bill or a phone number'],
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
      traps: [{ code: 'notext', formula: '="Rp "&E5', title: 'No commas', plain: 'Joining a number gives the raw digits. TEXT adds the commas.', reply: 'It says {value}. The Rp is right, but there are no commas yet. Please put the amount inside TEXT with "#,##0", which adds the commas' }],
      replies: { pass: ['Thanks! I\'m printing the letters now. The amounts don\'t look like phone numbers any more', { sys: '20 minutes later' }, 'Somebody made a sticker of my face and sent it to the office group', { st: 'tika' }, 'Who made this?'], frozen: 'One amount was corrected, but column F still shows the old one. Please use a formula that reads the Amount column', typed: 'These amounts are typed in. They can still change before I print the letters, so please use a formula' },
      note: { fn: 'TEXT, &', what: 'TEXT(number, format) writes a number as text. & joins texts.', shape: '="Rp "&TEXT(E5,"#,##0")' },
      hints: ['"Rp " joined with the amount, formatted.', 'TEXT(E5,"#,##0") gives the commas. Join with &.', 'It looks like ="Rp "&TEXT(E5,"#,##0").']
    }),
    inv({
      id: '4.5', from: 'felix', due: '11:30', title: 'Payment reference by joining', ansLabel: 'Payment ref',
      intro: ['Hi, this is Felix from Bank Kenari. Can you make a payment code for every invoice?', 'The distributors in this list are my clients, and they pay each invoice with its code. If a code is wrong, the money waits for a week and they call me', '@file', 'The code has three parts, with a dash between them: <br>KNR, the same for every invoice. <br>The invoice number. <br>The branch code.', 'The number and the branch are in the Reference column. For example, INV-1023-BKS becomes <b>KNR-1023-BKS</b>', 'Please put the code in column <b>F</b>, for every invoice'],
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
      traps: [{ code: 'nodash', formula: '="KNR"&MID(A5,5,4)&RIGHT(A5,3)', title: 'The dashes are missing', plain: 'Add "-" between the parts.', reply: '{value} has no <b>dashes</b> between the parts. Please add one after KNR and one after the invoice number. In a formula you write it as "-", with the quotes' }],
      replies: { pass: ['Thanks, every payment arrived today. Nothing had to wait', 'No client called me. I had to check if my phone was on'], frozen: 'One reference changed, but its payment code is still the old one. Please use a formula that reads the Reference column', typed: 'These codes are typed in. When a reference changes, the code won\'t change, so please use a formula' },
      note: { fn: '&, CONCAT, TEXTJOIN', what: 'Join texts. TEXTJOIN puts a separator between every part.', shape: '="KNR-"&MID(A5,5,4)&"-"&RIGHT(A5,3)' },
      hints: ['Three parts with dashes: KNR, the number, the branch.', 'The number is MID(A5,5,4), the branch RIGHT(A5,3). Join with &.', 'It looks like ="KNR-"&MID(A5,5,4)&"-"&RIGHT(A5,3).']
    }),
    inv({
      id: '4.6', from: 'lestari', due: '13:00', title: 'Due date by adding days', ansLabel: 'Due date', ansDate: true,
      intro: ['Good afternoon, {name}. I call our distributors about their payments, so I need the due date of every invoice. The due date is the last day to pay.', 'Yesterday I called a distributor too early. He answered politely, "It is not due yet, Bu."', '@file', 'The due date is the invoice date plus the number of days in the <b>Terms</b> column. Please put it in column <b>F</b>, every row.', 'For example, an invoice of 5 October with 30 days is due on 4 November.'],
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
      traps: [{ code: 'fixed', formula: '=C5+30', title: 'Not every term is 30 days', plain: 'Some distributors get 45 days. Use the terms in column D.', reply: 'This gives every invoice 30 days, but some of them have 45. Please take the number of days from the <b>Terms</b> column.' }],
      replies: { pass: ['Thank you. I have printed the list and put it next to my telephone.', 'From now on I look at the list first, and then I call.'], frozen: 'One distributor got 60 days this morning, but the due date did not change. Please use a formula that reads the Terms column.', typed: 'These dates are typed in. When the terms change, the dates will not change, so please use a formula.' },
      note: { fn: 'Date + days', what: 'Dates are day numbers, so date + days gives a later date.', shape: '=C5+D5' },
      hints: ['Due date = invoice date + terms.', 'The date is C5 and the terms are D5.', 'It looks like =C5+D5.']
    }),
    inv({
      id: '4.7', from: 'maria', due: '13:45', title: 'Month end with EOMONTH', ansLabel: 'Month end', ansDate: true,
      intro: ['For every invoice, I need the last day of its month. For example, an invoice of 5 October gets 31 October.', 'On Friday we finish the accounts of the month, so every invoice must be in the right month.', '@file', 'The date of each invoice is in the Invoice date column. Please put the <b>last day of that month</b> in column <b>F</b>, every row.', 'Last year somebody put a November invoice in October. After that, we moved that person to marketing.'],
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
      traps: [{ code: 'nextmonth', formula: '=EOMONTH(C5,1)', title: 'That is next month', plain: '1 means one month later. This month is 0.', reply: '{value} is the end of the next month. In EOMONTH, the number after the date must be <b>0</b>, which means the same month.' }],
      replies: { pass: ['Every invoice is in the right month now. We can finish the accounts on Friday.', 'Yesterday one invoice disappeared from this file. Tika said, "It got deleted, Kak."', 'I asked, "Did it delete itself, or did somebody delete it?"', 'Tika answered, "Somebody deleted it, Kak. It was me."'], frozen: 'I corrected one invoice date to September, but column F still says the end of October. Please use a formula that reads the invoice date.', typed: 'These dates are typed in. When I correct an invoice date, column F will not change, so please use a formula.' },
      note: { fn: 'EOMONTH', what: 'EOMONTH(date, months): the last day of the month, months later or earlier.', shape: '=EOMONTH(C5,0)' },
      hints: ['You want the last day of the same month.', 'EOMONTH with 0 months.', 'It looks like =EOMONTH(C5,0).']
    }),
    inv({
      id: '4.8', from: 'citra', due: '14:30', title: 'Days past due', ansLabel: 'Days late', top: asOf,
      intro: ['Good afternoon. My team at Bank Kenari needs to know how many days late each invoice is.', 'We use that number to decide who we call first.', '@file', 'The due date is the invoice date plus the number of days in the Terms column.', 'Please count how many days each invoice is <b>past its due date</b>, up to the date in <b>B1</b>. Put the number in column <b>F</b>, every row.', 'For example, an invoice due on 10 November is 10 days late on 20 November. If an invoice is not due yet, show <b>0</b>.'],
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
        { code: 'negative', formula: '=$B$1-(C5+D5)', title: 'Negative for invoices not due', plain: 'An invoice not due yet comes out negative. Wrap it in MAX(0, …).', reply: 'Row 5 is right, {value} days late. Row 13 is not due yet, so it should show <b>0</b>, not a number below zero. Please use MAX with 0 and your result. MAX takes the bigger number.' },
        { code: 'nodollar', formula: '=MAX(0,B1-(C5+D5))', title: 'B1 slid down the column', plain: 'Copied down, B1 became B2, B3 and so on. Pin it as $B$1.', reply: 'Only the first invoice is right. When the formula is copied down, B1 becomes B2, then B3. Please lock it with dollar signs: <b>$B$1</b>.' }
      ],
      replies: { pass: ['Thank you. The days are right, and nothing is below zero.', 'From tomorrow I will open this file every morning, before my email.'], frozen: 'I changed B1 to tomorrow, but the days did not go up. Please do not type the date in your formula. Read it from <b>$B$1</b>.', typed: 'These days are typed in, so they will be wrong tomorrow. Please use a formula.' },
      note: { fn: 'Days between dates', what: 'Later date − earlier date = days. MAX(0, …) stops negatives.', shape: '=MAX(0,$B$1-(C5+D5))' },
      hints: ['Days late = as-of date − due date, never below 0.', 'The due date is C5+D5. The as-of date is $B$1.', 'It looks like =MAX(0,$B$1-(C5+D5)).']
    }),
    inv({
      id: '4.9', from: 'citra', due: '15:15', title: 'Working days with NETWORKDAYS', ansLabel: 'Working days', top: asOf,
      intro: ['Please help me count how many working days have passed since each invoice date.', 'The auditor, who checks our reports, counts only working days. We count every day, so our numbers are never the same.', '@file', '<b>Working days</b> are Monday to Friday. Please count them from each invoice date up to the date in <b>B1</b>. Put the number in column F, every row.', 'Count the first and the last day too. Count public holidays as normal days.', 'The auditor and I have argued about this since Tuesday.'],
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
      traps: [{ code: 'calendar', formula: '=$B$1-C5', title: 'Those are calendar days', plain: 'Subtraction counts weekends too. NETWORKDAYS skips them.', reply: '{value} is every day, also Saturday and Sunday. <b>Working</b> days only, please. The NETWORKDAYS formula leaves out Saturday and Sunday.' }],
      replies: { pass: ['The auditor agrees with this number. Thank you.', 'He asked for the phone number of the person who counted it, and I gave him yours.', 'So I am sorry if he calls you.'], frozen: 'I changed B1 and one invoice date, but the working days are still the same. Please read both dates from the sheet, the invoice date and <b>$B$1</b>.', typed: 'These numbers are typed in. When the date in B1 changes, they will not change, so please use a formula.' },
      note: { fn: 'NETWORKDAYS', what: 'Working days between two dates. The first and the last day count too, if they are working days. Add holidays as a third part.', shape: '=NETWORKDAYS(C5,$B$1)' },
      hints: ['Working days, not calendar days.', 'NETWORKDAYS from C5 to $B$1.', 'It looks like =NETWORKDAYS(C5,$B$1).']
    }),
    inv({
      id: '4.10', from: 'lestari', due: '16:00', title: 'Review date with EDATE', ansLabel: 'Review date', ansDate: true,
      intro: ['Good afternoon. Every invoice needs a review date. On that day I check if the distributor still pays on time.', 'If a distributor starts to have problems, I want to know early, before the debt grows.', '@file', 'The review date is <b>3 months after the invoice date</b>, on the same day of the month. For example, an invoice of 5 October gets 5 January.', 'Please put it in column F, every row.'],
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
      traps: [{ code: 'days90', formula: '=C5+90', title: '90 days is not always 3 months', plain: 'Months are 28 to 31 days long. EDATE keeps the same day of the month.', reply: '{value} is 90 days after the invoice date. Three months is not always 90 days, so the day is wrong. Please add 3 <b>months</b> with EDATE.' }],
      replies: { pass: ['Thank you. I have copied all the dates to the calendar on my wall.', 'I wrote them in pencil, so I can change them later.'], frozen: 'One invoice date changed, but its review date did not. Please use a formula that reads the invoice date.', typed: 'These dates are typed in. When an invoice date changes, the review date will not change, so please use a formula.' },
      note: { fn: 'EDATE', what: 'EDATE(date, months): the same day of the month, months later.', shape: '=EDATE(C5,3)' },
      hints: ['Move the date by 3 whole months.', 'EDATE from C5, 3 months.', 'It looks like =EDATE(C5,3).']
    })
  );
  LIST.push(Object.assign(inv({
    id: '4.11', from: 'citra', due: '17:00', title: 'Aging in real Excel', ansLabel: 'Days late', top: asOf,
    intro: ['My team is waiting for one file. It should show how many days late each invoice is.', 'They work in <b>real Excel</b>, so please make it there.', '@file', 'Download the file and open it in Excel. In column F, write how many days late each invoice is, for every row.', 'Count from the due date to the date in <b>B1</b>. The due date is the invoice date plus the number of days in the Terms column.', 'If an invoice is not due yet, show <b>0</b>. When you are done, save the file and send it back here.'],
    ask: 'In Excel: days past due as of B1, 0 if not due yet, every row, then upload.',
    lesson: {
      idea: 'Dates in real Excel.',
      teach: '<p>Download, type your formula in F5, copy it down, save, upload.</p><p>If Excel shows a date instead of a number in column F, change the format to Number. The value is still right.</p>',
      bridge: 'The aging you will do every month-end.'
    },
    starter: '=MAX(0,', fnKey: '', chips: [],
    solution: '=MAX(0,$B$1-(C5+D5))', alts: [],
    rowReply: 'Row {row} says {got}, but invoice {key} is {want} days late. Please count from its due date to the date in B1.', keyCol: 'A',
    replies: { pass: ['Thank you, all the days are right. The file is in our team folder now.', 'My whole team opened it at the same time. Now I cannot open it myself.'], wrong: '', typed: 'These days are typed in, so they will be wrong tomorrow. Please use a formula in column F.' },
    after: 'That was Chapter 4. Chapter 5 is about dynamic arrays: FILTER, SORT, UNIQUE, SEQUENCE and LET. You write one formula, and Excel fills in the other cells.',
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
      intro: ['Morning! Which distributors bought something in October? I need a list of their names', 'Yesterday I asked two people how many there are. One said four, the other said six. So I want to see the list myself', '@file', 'In the Distributor column, the same name can be on many rows. Please list each name <b>once</b>, with one UNIQUE formula in <b>G5</b>', 'You only type in G5. Excel then fills in the other names below it by itself'],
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
      traps: [{ code: 'dupes', formula: '=' + R('B'), title: 'Every row, duplicates and all', plain: 'That copies the whole column. UNIQUE keeps each name once.', reply: 'Some names are in this list many times. I need each name <b>once</b>, so please use UNIQUE. It removes the repeated names' }],
      requires: [{ re: /UNIQUE\s*\(/i, title: 'Use UNIQUE', plain: 'This request practices UNIQUE.', reply: 'The list is right! Can you do it with UNIQUE, though? The formula is shorter' }],
      replies: { pass: ['It works! There are five distributors. I\'m taking the list to today\'s meeting', { sys: '1 hour later' }, 'I told them it\'s five. The two people from yesterday both said, "Yes, that\'s what I meant"'], frozen: 'I changed one distributor\'s name in the data, but this list still shows the old name. Please make the formula read the Distributor column', typed: 'The names look typed, so a new distributor will not appear in the list. Please use one UNIQUE formula in G5' },
      note: { fn: 'UNIQUE, spilling', what: 'UNIQUE(range) returns each value once. One formula spills into the cells below.', shape: '=UNIQUE(B5:B24)' },
      hints: ['One function returns each value once.', 'UNIQUE on the Distributor column, B5:B24.', 'It looks like =UNIQUE(B5:B24).']
    }),
    arr({
      id: '5.2', from: 'anton', due: '09:45', title: 'Sorted with SORT', heads: ['Distributor'], spillSize: [1, 20],
      intro: ['Good morning. May I have a list of our distributors, in order from A to Z...', 'The list I have is not in any order. I needed five minutes to find UD Murai Niaga...', '@file', 'Please make one formula in <b>G5</b>, with SORT and UNIQUE. It should show each name once, sorted <b>A to Z</b>. Thank you, Anton', 'A murai is also a bird. The security guard heard me say "Murai, Murai", and he thought I had lost my bird...'],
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
      traps: [{ code: 'unsorted', formula: '=UNIQUE(' + R('B') + ')', title: 'Not sorted yet', plain: 'Wrap UNIQUE in SORT.', reply: 'The names are right, but they are not in order from A to Z yet. Please write <b>SORT</b> first, and put UNIQUE inside its brackets...' }],
      requires: [{ re: /SORT\s*\(/i, title: 'Use SORT', plain: 'This request practices SORT.', reply: 'The order is right. But please use SORT, because the formula is shorter...' }],
      replies: { pass: ['Thank you, the list is in order now. I saved it on my phone...', 'UD Murai Niaga is easy to find now. It is the last name on the list...'], frozen: 'I changed one distributor\'s name in the data, but this list still shows the old name. Please make the formula read the Distributor column...', typed: 'The names look typed, so a new distributor will not appear in the list. Please use SORT and UNIQUE in one formula in G5...' },
      note: { fn: 'SORT', what: 'SORT(list, column, 1 or -1). Nest it: SORT(UNIQUE(…)).', shape: '=SORT(UNIQUE(B5:B24))' },
      hints: ['Remove duplicates, then sort.', 'SORT around UNIQUE(B5:B24).', 'It looks like =SORT(UNIQUE(B5:B24)).']
    }),
    arr({
      id: '5.3', from: 'reza', due: '10:30', title: 'One distributor\'s rows with FILTER', heads: ['Product', 'Cartons', 'Net (Rp)'], spillSize: [3, 20], top: pick,
      intro: ['Kak {name}, in 20 minutes I\'m meeting the owner of one of our distributors. I need a list of everything we sold to him', 'He remembers all his orders, so I must not make a mistake', '@file', 'The distributor\'s name is in <b>B1</b>. Please show every sale to that distributor, with one FILTER formula in <b>G5</b>', 'I only need <b>product, cartons and net</b> (columns C to E). Net is the value of the sale in rupiah', 'Click B1 in your formula, don\'t type the name. I have another meeting after this, so I will change the name in B1'],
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
      traps: [{ code: 'wide', formula: '=FILTER(A5:E24,B5:B24=B1)', title: 'Too many columns', plain: 'Start from column C: product, cartons and net.', reply: 'The date and the distributor\'s name are in this list too. I only need <b>product, cartons and net</b>. They are in columns C to E, kak' }],
      replies: { pass: ['Thanks kak, the list helped a lot! He named two of his orders, and I named all the others', 'He thinks I remembered them all, so he gave me a plate of fried snacks'], frozen: 'I changed B1 to {other}, but I still see the sales of the first distributor. In FILTER, please write the condition as <b>B5:B24=B1</b>, kak. It means: the distributor is the same as B1', typed: 'The rows look typed, so they don\'t change when I change the name in B1. Please use one FILTER formula in G5, kak' },
      note: { fn: 'FILTER', what: 'FILTER(what to return, test). Returns only the rows that pass.', shape: '=FILTER(C5:E24,B5:B24=B1)' },
      hints: ['Return columns C to E, only where the distributor is B1.', 'The test is B5:B24=B1.', 'It looks like =FILTER(C5:E24,B5:B24=B1).']
    }),
    arr({
      id: '5.4', from: 'dimas', due: '11:15', title: 'Two conditions, and None', heads: ['Product'], spillSize: [1, 20],
      top: (v) => ({ A1: 'Distributor', B1: target, A2: 'Min cartons', B2: v === 'alt' ? 60 : 20 }),
      intro: ['I\'m checking which products one distributor buys in large orders', 'If an order is small, maybe the distributor is only trying the product. If it is large, the product really sells', '@file', 'The distributor\'s name is in <b>B1</b>. An order is large if it has 20 cartons or more. That number is in B2', 'Please list the products from this distributor\'s large orders, so <b>at least B2 cartons</b>. Use one FILTER formula in <b>G5</b>', 'If there is no large order, show the word <b>None</b>'],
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
      traps: [{ code: 'onecond', formula: '=FILTER(C5:C24,B5:B24=B1,"None")', title: 'Only one condition', plain: 'Add the cartons test with *.', reply: 'The small orders are still in this list. Please add one more condition to FILTER: the order must be <b>at least B2</b> cartons' }],
      replies: { pass: ['It works! I typed a very high number in B2. No order is that large, so the list says None', 'I think I was right: small orders are only for trying a product. But I have only checked one distributor'], frozen: 'I changed B2 to 60. No order is that big, but the list does not say None. Please check two things. The conditions must read B1 and B2. And the last part of FILTER must be <b>"None"</b>', typed: 'The products look typed, so they don\'t change when I change B1 or B2. Please use one FILTER formula in G5' },
      note: { fn: 'FILTER with AND, if_empty', what: 'Multiply tests for AND. The third part shows when nothing matches.', shape: '=FILTER(C5:C24,(B5:B24=B1)*(D5:D24>=B2),"None")' },
      hints: ['Two tests together, and something to show when empty.', 'Multiply (B5:B24=B1)*(D5:D24>=B2). Third part "None".', 'It looks like =FILTER(C5:C24,(B5:B24=B1)*(D5:D24>=B2),"None").']
    }),
    arr({
      id: '5.5', from: 'yoga', due: '13:00', title: 'Biggest sales first with SORTBY', heads: ['Product'], spillSize: [1, 20],
      intro: ['Hi! I\'m making a ranking of our October sales, with the biggest sale at the top', 'I will show it at the meeting with the whole office', '@file', 'Please list the <b>products</b>, sorted by <b>net</b>, the biggest first. Net is the value of the sale in rupiah. Use one SORTBY formula in <b>G5</b>', 'One row is one sale, so the same product can be in the list more than once', 'My own product is coffee, so I hope that coffee is number one'],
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
      traps: [{ code: 'asc', formula: '=SORTBY(' + R('C') + ',' + R('E') + ',1)', title: 'Smallest first', plain: '1 sorts smallest first. Biggest first is -1.', reply: 'The smallest sale is at the top of this list. <b>Biggest first</b>, please: write -1 as the last part of SORTBY. It means from big to small' }],
      requires: [{ re: /SORT(BY)?\s*\(/i, title: 'Use SORTBY', plain: 'This request practices SORTBY.', reply: 'The order is right! Can you do it with SORTBY, though? The formula is shorter' }],
      replies: { pass: ['The list is on my slide now. Number one is sambal, our chili sauce', 'The first coffee is only at number 5. So I called the slide "Top 5"'], frozen: 'One sale was corrected, but the order of this list did not change. The formula must sort by the Net (Rp) column', typed: 'The list looks typed, so the order will not change when a number is corrected. Please use one SORTBY formula in G5' },
      note: { fn: 'SORTBY', what: 'SORTBY(list, sort by, 1 or -1). Sort by a column you do not show.', shape: '=SORTBY(C5:C24,E5:E24,-1)' },
      hints: ['Sort the products by another column.', 'SORTBY(C5:C24, by E5:E24, biggest first is -1).', 'It looks like =SORTBY(C5:C24,E5:E24,-1).']
    }),
    arr({
      id: '5.6', from: 'hendra', due: '13:45', title: 'Line numbers with SEQUENCE', heads: ['No.'], spillSize: [1, 20],
      intro: ['GOOD AFTERNOON {name}. I AM HENDRA FROM GENERAL AFFAIRS. I LOOK AFTER THE PRINTERS. I ALWAYS WRITE LIKE THIS, I AM NOT ANGRY', 'I WANT TO PRINT THIS SALES DATA, SO EVERY LINE NEEDS A NUMBER. LAST MONTH THE PAGES FELL ON THE FLOOR, AND NOBODY KNEW THE RIGHT ORDER', '@file', 'PLEASE NUMBER THE LINES <b>1, 2, 3</b> AND SO ON, UNTIL THE LAST LINE', 'ONE SEQUENCE FORMULA IN <b>G5</b> IS ENOUGH. EXCEL PUTS THE OTHER NUMBERS BELOW IT. THANK YOU'],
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
      traps: [{ code: 'row', formula: '=ROW(' + R('A') + ')', title: 'Those are row numbers', plain: 'ROW gives the sheet\'s row numbers, 5 to 24. SEQUENCE starts at 1.', reply: 'THE NUMBERS START AT {value}. THOSE ARE THE <b>SHEET\'S</b> ROW NUMBERS, FROM THE LEFT SIDE OF THE SCREEN. PLEASE START AT 1' }],
      requires: [{ re: /SEQUENCE\s*\(/i, title: 'Use SEQUENCE', plain: 'This request practices SEQUENCE.', reply: 'THE NUMBERS ARE RIGHT. BUT PLEASE USE SEQUENCE. THAT FORMULA IS MADE FOR COUNTING 1, 2, 3' }],
      replies: { pass: ['THANK YOU, EVERY LINE HAS A NUMBER NOW', 'IF THE PAGES FALL ON THE FLOOR AGAIN, I AM NOT AFRAID', { st: 'makasih' }], frozen: 'I ADDED A LINE TO THE DATA, BUT IT DID NOT GET A NUMBER. PLEASE PUT THE FORMULA ROWS INSIDE SEQUENCE. IT COUNTS THE LINES FOR US', typed: 'THE NUMBERS LOOK TYPED, SO A NEW LINE WILL NOT GET A NUMBER. PLEASE USE ONE SEQUENCE FORMULA IN G5' },
      note: { fn: 'SEQUENCE', what: 'SEQUENCE(rows, columns, start, step) spills a list of numbers.', shape: '=SEQUENCE(ROWS(A5:A24))' },
      hints: ['One function makes 1, 2, 3…', 'SEQUENCE with the number of rows, ROWS(A5:A24).', 'It looks like =SEQUENCE(ROWS(A5:A24)).']
    }),
    arr({
      id: '5.7', from: 'citra', due: '14:30', title: 'Name the parts with LET', top: (v) => ({ ...pick(v), A2: 'Average sale (Rp)' }),
      intro: ['Good afternoon. I need the average value of the sales to one distributor. It is for a meeting later today.', 'Yesterday I opened a very long formula, and I did not understand it. So this one must be easy to read.', '@file', 'One row is one sale, and Net is its value in rupiah. For the distributor in <b>B1</b>, please calculate <b>total net divided by the number of sales</b>. The result goes in <b>B2</b>.', 'Please use <b>LET</b>. It gives a name to each part of a formula. Here the parts are the total and the number of sales. You can call them total and count.'],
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
      traps: [{ code: 'total', formula: '=LET(total,SUMIFS(E5:E24,B5:B24,B1),total)', title: 'That is the total', plain: 'Divide the total by the count.', reply: 'Rp {value} is the total of their sales. I need the <b>average</b>, so please divide the total by the number of sales.' }],
      requires: [{ re: /LET\s*\(/i, title: 'Use LET', plain: 'This request practices LET.', reply: 'The number is right, but the formula does not use LET yet. Please write it with LET, so that I can read it.' }],
      replies: { pass: ['The average is Rp {value} per sale. I read the formula once and understood it.', 'I sent the file to Dimas, who is in my team, and he added a chart. He says I asked for it when we met in the lift.', 'In the lift I was on the phone. I was not talking to Dimas.'], frozen: 'I changed the name in B1, but the average did not change. In the formula, please click <b>B1</b> and do not type the name.', typed: 'B2 has a typed number, not a formula. Please write it with LET.' },
      note: { fn: 'LET', what: 'LET(name, value, …, result) names parts of a formula.', shape: '=LET(total,SUMIFS(…),count,COUNTIFS(…),total/count)' },
      hints: ['Name the total, name the count, then divide.', 'total is SUMIFS(E5:E24,B5:B24,B1). count is COUNTIFS(B5:B24,B1).', 'It looks like =LET(total,SUMIFS(E5:E24,B5:B24,B1),count,COUNTIFS(B5:B24,B1),total/count).']
    })
  );
  LIST.push(Object.assign(arr({
    id: '5.8', from: 'tika', due: '16:00', title: 'FILTER in real Excel', heads: ['Product', 'Cartons', 'Net (Rp)'], spillSize: [3, 20], top: pick,
    intro: ['My team wants an example file with the FILTER formula. Please make it in <b>real Excel</b>, on a laptop', 'I showed them FILTER today, and now they all want the file before 4 o\'clock', '@file', 'Download this file and type one FILTER formula in <b>G5</b>. It should show every sale to the distributor in <b>B1</b>', 'I need the columns Product, Cartons and Net (Rp). Then save the file and send it back in this chat'],
    ask: 'In Excel: FILTER in G5 for the distributor in B1, then upload.',
    lesson: { idea: 'Spilling, in real Excel.', teach: '<p>Type the FILTER in G5 only. Excel fills the rest. Save and upload.</p><p>Excel 2019 and older do not spill. You need Excel 365, or Excel 2021 and later.</p>', bridge: 'A live report in one cell.' },
    starter: '=FILTER(', fnKey: '', chips: [],
    solution: '=FILTER(C5:E24,B5:B24=B1)', alts: [],
    rowReply: 'Row {row} shows {got}, but it should show {want}. Please check your formula: it needs columns C to E, and the distributor must be the same as B1',
    replies: { pass: ['It works! I sent the file to everyone in my team', { sys: '2 hours later' }, 'They all asked for this file. So far I\'m the only one who has opened it'], wrong: '', typed: 'There is no formula in G5, the rows are typed. Please type one FILTER formula in G5 only. Excel fills the cells below it' },
    after: 'Next is Chapter 6, where we make reports: PivotTables, charts, conditional formatting and data validation.',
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
      intro: ['Morning {name}! This week we make the monthly report. I need the total sales in October for each distributor', 'You don\'t need a formula this time. Excel has the PivotTable, a table that adds up the data for you', '@file', 'Please make a <b>PivotTable</b> with the total <b>net per distributor</b>. Net is the value of the sale in rupiah', 'You will see boxes with names. Put Distributor in the box called Rows, and Net in the box called Values. Then choose Sum', 'After this, other people will ask you for numbers from the same file, so be ready'],
      ask: 'PivotTable: Distributor in Rows, Sum of Net in Values.',
      lesson: { idea: 'A PivotTable groups rows and adds them up, without a single formula.', teach: '<p>Drag a field into <b>Rows</b> to list each value once, and a number field into <b>Values</b> to add it up. Excel does the SUMIFS for you.</p><p>Here: tap a field, then tap where it goes.</p>', bridge: 'Like a trial balance from the general ledger: one line per account, with the total.' },
      want: { rows: 'Distributor', cols: null, val: 'Net', agg: 'Sum' },
      replies: { pass: ['Wow, that was fast! The totals are in my report now', 'I used to do this by hand every month. It took a whole Sunday afternoon'], rows: 'I need the <b>distributors</b> down the side, one on each row. Please put Distributor in the Rows box', cols: 'There is still something in the Columns box. Please remove it', val: 'These numbers are not rupiah. Please put <b>Net</b> in the Values box', agg: 'These numbers are not added up. I need the <b>total</b>, so please choose Sum', other: 'The PivotTable is not right yet. Please put Distributor in Rows and Net in Values, then choose Sum' },
      hints: ['Distributor goes in Rows, Net in Values.', 'Tap Distributor, then Rows. Tap Net, then Values.', 'Values should say Sum of Net.'],
      note: { fn: 'PivotTable', what: 'Rows list each value once, Values add up a number field. No formulas needed.', shape: 'Rows: Distributor · Values: Sum of Net' }
    }),
    report({
      id: '6.2', kind: 'pivot', from: 'bayu', due: '09:45', title: 'Cartons by category',
      intro: ['Morning. How many cartons did we ship in October, for each product category? I need the totals', 'On Saturday we move all the racks in the warehouse. The category with the most cartons goes near the door', '@file', 'Please make a PivotTable with the total <b>cartons</b> for each <b>category</b>. There are four: noodles, coffee, sambal (our chili sauce) and soap', 'My team thinks noodles will be the biggest. I think it\'s coffee'],
      ask: 'PivotTable: Category in Rows, Sum of Cartons.',
      lesson: { idea: 'Change one field and the same PivotTable answers a new question.', teach: '<p>This time Category goes in Rows, not Distributor, and Cartons in Values, not Net.</p><p>A PivotTable never changes the data. It only changes the view.</p>', bridge: 'Like the same ledger summarised by department instead of by account.' },
      want: { rows: 'Category', cols: null, val: 'Cartons', agg: 'Sum' },
      replies: { pass: ['Thanks! The biggest is sambal, so sambal goes near the door. All of us were wrong', 'Everyone who helps on Saturday gets a free lunch. On the lunch list, one name is there twice, and my name is not there at all', 'I\'m the one who ordered the lunch'], rows: 'There is no row for each <b>category</b> yet. Please put Category in the Rows box', cols: 'There is still something in the Columns box. Please remove it', val: 'I need the number of <b>cartons</b>, and this is something else. Please put Cartons in the Values box', agg: 'These numbers are not the totals. Please choose Sum', other: 'The PivotTable is not right yet. Please put Category in Rows and Cartons in Values, then choose Sum' },
      hints: ['Category in Rows, Cartons in Values.', 'Values should be Sum of Cartons.', 'Remove anything in Columns.'],
      note: { fn: 'PivotTable rows', what: 'Any field can go in Rows. Change it to answer a new question.', shape: 'Rows: Category · Values: Sum of Cartons' }
    }),
    report({
      id: '6.3', kind: 'pivot', from: 'anton', due: '10:30', title: 'A cross-tab with Columns',
      intro: ['Good morning. On Thursday I have a meeting. For that I need one table with our sales per distributor and per product category...', 'In that meeting everyone asks about their own product. With one table, I can point to the answer...', '@file', 'Please make a PivotTable like this: <br>The distributors go <b>down the side</b> (Rows). <br>The categories go <b>across the top</b> (Columns). <br>The total net in rupiah goes in the middle (Values). <br>Thank you, Anton', 'One man in that meeting always has a question. When I answer it, he has another one...'],
      ask: 'Rows: Distributor, Columns: Category, Values: Sum of Net.',
      lesson: { idea: 'Columns split the numbers across the top.', teach: '<p>A field in <b>Columns</b> makes one column per value, with grand totals on both sides.</p><p>This is a cross-tab: two ways of grouping at once.</p>', bridge: 'Like a matrix of cost centre by expense type.' },
      want: { rows: 'Distributor', cols: 'Category', val: 'Net', agg: 'Sum' },
      replies: { pass: ['Thank you. Now I can see every distributor and every category in one table...', 'I hope the man with the questions is on holiday this Thursday...'], rows: 'The distributors are not <b>down the side</b> yet. Please put Distributor in the Rows box...', cols: 'I also need the <b>categories across the top</b>. Please put Category in the Columns box...', val: 'These numbers are not rupiah. Please put Net in the Values box...', agg: 'These numbers are not the totals. Please choose Sum...', other: 'The boxes are not right yet. Please put Distributor in Rows, Category in Columns and Net in Values, then choose Sum...' },
      hints: ['Three boxes: Rows, Columns, Values.', 'Distributor in Rows, Category in Columns.', 'Net in Values as Sum.'],
      note: { fn: 'PivotTable columns', what: 'A field in Columns splits the values across the top. Two groupings at once.', shape: 'Rows: Distributor · Columns: Category · Values: Sum of Net' }
    }),
    report({
      id: '6.4', kind: 'pivot', from: 'joko', due: '11:15', title: 'Count of deliveries',
      intro: [{ vn: '0:09', t: 'Hello {name}, Pak Joko here. I manage the drivers. I want to know how many times we went to each distributor in October.' }, { vn: '0:08', t: 'I don\'t have enough drivers at the moment. I need to know where we go most often, and then I can plan their work.' }, '@file', { vn: '0:09', t: 'One row in the list is one delivery. So please <b>count the rows</b> for each distributor. That gives me the number of <b>deliveries</b>.' }, { vn: '0:09', t: 'Mbak Tika says you can use a PivotTable. Put Distributor in Rows, and choose Count. Then Excel counts the rows for you.' }],
      ask: 'Rows: Distributor, Values: Count.',
      lesson: { idea: 'Values can count instead of add.', teach: '<p>Switch Values from <b>Sum</b> to <b>Count</b> and the PivotTable counts the filled cells of that field, here one per row, like COUNTIF for every distributor at once.</p><p>Average works the same way.</p>', bridge: 'Like counting vouchers per account.' },
      want: { rows: 'Distributor', cols: null, agg: 'Count' },
      replies: { pass: [{ vn: '0:07', t: 'Thank you. We went to CV Kepodang and CV Kutilang the most, six times each.' }, { vn: '0:07', t: 'I thought so. My drivers go there so often that they know every hole in the road.' }], rows: { vn: '0:06', t: 'I need one row for each <b>distributor</b>. Please put Distributor in the Rows box.' }, cols: { vn: '0:04', t: 'There is still something in the Columns box. Please remove it.' }, agg: { vn: '0:06', t: 'This is not the number of deliveries. I asked how <b>many</b> times, so please choose Count.' }, other: { vn: '0:06', t: 'The table is not right yet. Please put Distributor in the Rows box, then choose Count.' } },
      hints: ['You want how many, not how much.', 'Put Distributor in Rows and anything in Values, then pick Count.', 'Values should say Count.'],
      note: { fn: 'Count in a PivotTable', what: 'Switch Values to Count to count rows per group.', shape: 'Rows: Distributor · Values: Count' }
    }),
    report({
      id: '6.5', kind: 'pivot', from: 'g_closing', due: '13:00', title: 'Share of total', showPct: true,
      intro: [{ who: 'ratna', t: 'I need each distributor\'s share of our October sales, in percent. I will show it to the other directors.' }, 'Yes Bu, we will make it now', '@file', '<b>@{name}</b> can you make this one? First, make a PivotTable with the total net for each distributor. Net is the value of the sale in rupiah', 'Then show each total as a <b>% of the grand total</b>, so a percentage of all our sales. The button for it is next to Average', { who: 'maria', t: 'All the percentages together must be 100%. I will check that.' }],
      ask: 'Rows: Distributor, Sum of Net, shown as % of grand total.',
      lesson: { idea: 'Show Values As changes how a number is shown.', teach: '<p>In Excel, right-click a value, <b>Show Values As</b>, <b>% of Grand Total</b>. The totals become shares that add up to 100%.</p><p>Here: tap <b>% of grand total</b>.</p>', bridge: 'Like a common-size income statement: every line as a % of revenue.' },
      want: { rows: 'Distributor', cols: null, val: 'Net', agg: 'Sum', pct: true },
      replies: { pass: [{ who: 'maria', t: 'Together they are 100.0%. I checked.' }, { who: 'ratna', t: 'Good.' }, { sys: '10 minutes later' }, 'Mama, can you bring the laundry inside? It\'s going to rain', 'Sorry Bu, wrong chat. That was for my mother at home', { who: 'ratna', t: 'Is the laundry inside now?' }], rows: 'There is no row for each distributor yet. Please put Distributor in the Rows box', cols: 'There is still something in the Columns box. Please remove it', val: 'The percentages must come from <b>net</b>, the value in rupiah. Please put Net in the Values box', agg: 'We need the total sales first, and then the percentages. Please choose Sum', pct: 'These numbers are still rupiah, but Bu Ratna wants percentages. Please show them as a <b>% of the grand total</b>, with the button next to Average', other: 'The PivotTable is not right yet. Please check these four: <br>Distributor is in Rows. <br>Net is in Values. <br>Sum is chosen. <br>% of grand total is chosen.' },
      hints: ['Same as the first PivotTable, shown as percentages.', 'Distributor in Rows, Sum of Net in Values.', 'Tap % of grand total.'],
      note: { fn: 'Show Values As', what: '% of grand total turns totals into shares.', shape: 'Sum of Net · % of grand total' }
    }),
    report({
      id: '6.6', kind: 'pivot', from: 'yoga', due: '13:45', title: 'Average order by product',
      intro: ['For each product, how much is one sale on average? I need that for my presentation', 'I think sambal sales are always big. I want to check that before I write it on a slide', '@file', 'One row in this file is one sale. Please make a PivotTable with the <b>average net per sale, by product</b>. Net is the value of the sale in rupiah', 'I need the average, not the total. So please choose Average, not Sum'],
      ask: 'Rows: Product, Values: Average of Net.',
      lesson: { idea: 'Average in a PivotTable gives the mean per group.', teach: '<p>Switch Values to <b>Average</b>: each product shows its average net per sale.</p>', bridge: 'Like average ticket size by product line.' },
      want: { rows: 'Product', cols: null, val: 'Net', agg: 'Average' },
      replies: { pass: ['Sambal sales are big on average, so I wrote "as expected" on the slide', 'The biggest average is actually soap, not sambal. I did not write that on the slide'], rows: 'There is no row for each <b>product</b> yet. Please put Product in the Rows box', cols: 'There is still something in the Columns box. Please remove it', val: 'I need the average of <b>net</b>, the value in rupiah. Please put Net in the Values box', agg: 'These numbers are not the average. I need the <b>average</b> per sale, so please choose Average', other: 'The PivotTable is not right yet. Please put Product in Rows and Net in Values, then choose Average' },
      hints: ['By product, an average.', 'Product in Rows, Net in Values.', 'Switch Sum to Average.'],
      note: { fn: 'Average in a PivotTable', what: 'Average shows the mean per group.', shape: 'Rows: Product · Values: Average of Net' }
    }),
    report({
      id: '6.7', kind: 'chart', from: 'anton', due: '14:30', title: 'A column chart',
      intro: ['Good afternoon. My slides need one chart, with our sales per distributor...', 'My slides are full of numbers. With a chart, people can see the difference right away...', '@file', 'Please make a <b>column</b> chart of <b>net by distributor</b>, with one bar for each distributor. The height of the bar shows their sales in rupiah. Thank you, Anton', 'At the last meeting, somebody fell asleep during my slides. It was me...'],
      ask: 'A column chart of Net by Distributor.',
      lesson: { idea: 'Pick the chart that fits the question.', teach: '<p><b>Column or bar</b>: compare amounts between groups. <b>Line</b>: change over time. <b>Pie</b>: parts of one whole, only with a few slices.</p><p>In Excel: select the data or a PivotTable, Insert, then the chart. Excel draws exactly what you select, so if the data has no total per group yet, build the PivotTable first.</p>', bridge: 'Like choosing the right exhibit for an audit report.' },
      want: { type: 'Column', cat: 'Distributor', val: 'Net' },
      nudges: { type: 'Column and Bar both compare groups. This request asks for <b>Column</b>, with the bars standing up.', cat: 'The groups along the bottom are the <b>distributors</b>.', val: 'The heights should be <b>Net</b>.', other: 'Check the type, the categories and the values.' },
      replies: { pass: ['Thank you, the chart is on my slide now...', 'I can read it from the back of the room. I think this time I will stay awake...'], type: 'It is hard to compare the distributors in this type of chart. Please choose the <b>column</b> chart...', cat: 'I need the <b>distributors</b> along the bottom, one under each bar. Under "Categories (axis)", please choose Distributor...', val: 'The bars do not show rupiah yet. Under Values, please choose <b>Net</b>...', other: 'The chart is not right yet. Please check these three: <br>Chart type: Column. <br>Categories (axis): Distributor. <br>Values: Net...' },
      hints: ['Comparing groups: column chart.', 'Categories: Distributor. Values: Net.', 'Column, Distributor, Net.'],
      note: { fn: 'Column charts', what: 'Column or bar to compare groups, line for time, pie for a few parts of a whole.', shape: 'Column · Net by Distributor' }
    }),
    report({
      id: '6.8', kind: 'chart', from: 'yoga', due: '15:15', title: 'A pie for shares',
      intro: ['My presentation needs one more chart. It is about our four product categories: noodles, coffee, sambal and soap', 'Each one is a part of our October sales. People must see right away how big each part is', '@file', 'Please make a <b>pie</b> chart, a circle cut into slices. It should show how the total <b>net splits between the four categories</b>. Net is the value of the sales in rupiah', 'A pie chart is hard to read when it has many slices. This one has only four, so it\'s fine'],
      ask: 'A pie chart of Net by Category.',
      lesson: { idea: 'A pie shows parts of one whole.', teach: '<p>Use a pie only for a few parts that add up to 100%. Four categories is fine. Twenty products is not.</p>', bridge: 'Like a revenue mix chart in an annual report.' },
      want: { type: 'Pie', cat: 'Category', val: 'Net' },
      nudges: { type: 'Parts of one whole, with only four parts, is a <b>Pie</b>.', cat: 'The slices are the <b>categories</b>.', val: 'The slices should be sized by <b>Net</b>.', other: 'Check the type, the categories and the values.' },
      replies: { pass: ['Thanks! The chart is in my presentation, so now it\'s finished', { st: 'final' }, { sys: '3 minutes later' }, 'I opened it again. My product is coffee, and coffee has only 22%. So I changed the text to 25%', 'The coffee slice did not get bigger. OK, I changed the text back to 22%'], type: 'This chart is not a circle with slices. Please choose the <b>pie</b> chart', cat: 'I need one slice for each <b>category</b>. Under "Categories (axis)", please choose Category', val: 'The size of the slices does not come from rupiah yet. Under Values, please choose <b>Net</b>', other: 'The chart is not right yet. Please check these three: <br>Chart type: Pie. <br>Categories (axis): Category. <br>Values: Net.' },
      hints: ['Parts of a whole: pie.', 'Categories: Category. Values: Net.', 'Pie, Category, Net.'],
      note: { fn: 'Pie charts', what: 'Parts of one whole, only for a few slices.', shape: 'Pie · Net by Category' }
    }),
    report({
      id: '6.9', kind: 'rule', rule: 'cf', from: 'lestari', due: '16:00', title: 'Highlight big sales', startCfg: { style: 'green' },
      intro: ['Good afternoon. This is the list of our sales in October. I want the big sales to have a color, so that I can find them quickly.', 'The list is long, and my eyes are not as good as they were.', '@file', 'Please use conditional formatting, a rule that adds a color by itself. Every cell with <b>Net above 5,000,000</b> becomes <b>green</b>. Net is the value of the sale in rupiah.', 'A sale of exactly 5,000,000 does not need a color.'],
      ask: 'Conditional formatting: Net greater than 5,000,000, green fill.',
      lesson: { idea: 'Conditional formatting colors cells by their value.', teach: '<p>In Excel: select the numbers, not the header. To Excel any text is greater than any number, so the header would be colored too. Then Home, <b>Conditional Formatting</b>, Highlight Cells Rules, Greater Than. The color follows the numbers when they change.</p>', bridge: 'Like ticking the big items on a listing for review.' },
      want: { col: 'Net', op: '>', a: 5000000, style: 'green' },
      nudges: { col: 'The rule goes on the <b>Net</b> column.', op: 'Above means <b>greater than</b>.', a: 'The threshold is <b>5000000</b>.', style: 'Pick <b>Green fill</b>.', other: 'Check the column, the condition, the number and the color.' },
      replies: { pass: ['Thank you. Now I can find the big sales quickly. I do not have to read the list line by line.'], col: 'The rule does not look at the Net column yet. Please choose <b>Net</b>.', op: 'I need the sales above 5 million. Please choose <b>greater than</b>.', a: 'The limit is not 5 million yet. Please type <b>5,000,000</b>.', style: 'The color is not green yet. Please choose the green fill.', other: 'The rule is not right yet. Please check these four: <br>The column is Net. <br>The condition is "greater than". <br>The number is 5,000,000. <br>The color is green.' },
      hints: ['Net, greater than, 5000000, green.', 'Pick Net, then greater than.', 'Type 5000000 and pick Green fill.'],
      note: { fn: 'Conditional formatting', what: 'Colors cells by a rule, and follows the values when they change.', shape: 'Net > 5,000,000 · green fill' }
    }),
    report({
      id: '6.10', kind: 'rule', rule: 'dv', from: 'g_gudang', due: '16:30', title: 'Stop bad entries with validation', startCfg: { op: 'between' },
      intro: [{ who: 'joko', vn: '0:08', t: 'Bayu, there is an order here for one thousand cartons. I only have one truck. It will not fit.' }, { who: 'nadia', t: 'I\'m sorry Pak, that was me. I typed 1000, but it should be 10 cartons' }, '@file', '<b>@{name}</b> can you help us? Please add a rule to the <b>Cartons</b> column, so that Excel refuses a wrong number like 1000', 'The column may only accept <b>whole numbers from 1 to 100</b>. 1 and 100 are also allowed'],
      ask: 'Data validation on Cartons: a whole number between 1 and 100.',
      lesson: { idea: 'Data validation refuses entries that break a rule.', teach: '<p>In Excel: select the column, Data, <b>Data Validation</b>, Allow: Whole number, between 1 and 100. A wrong entry gets an error message. Only typing is checked: a pasted value can still get in.</p><p>It also powers dropdown lists, with Allow: List.</p>', bridge: 'Like an input control in a system: type a wrong value and it is refused.' },
      want: { col: 'Cartons', op: 'between', a: 1, b: 100 },
      nudges: { col: 'The rule goes on <b>Cartons</b>.', op: 'Pick <b>between</b>.', a: 'The lowest allowed is <b>1</b>.', b: 'The highest allowed is <b>100</b>.', other: 'Check the column and the two limits.' },
      replies: { pass: [{ who: 'nadia', t: 'I typed 1000 again to test it, and Excel refused it' }, 'Good, so the rule works. Thank you', { who: 'joko', vn: '0:04', t: 'And the order for ten cartons? Do I take it today or not?' }, 'Ah yes, Pak. I\'ll get it ready for you now'], col: 'The rule is on another column. Please choose <b>Cartons</b>, because that is where we type wrong numbers', op: 'The condition is not right yet. Please choose between, then type 1 and 100', a: 'The smallest number is not right yet. Please type <b>1</b>', b: 'The biggest number is not right yet. Please type <b>100</b>', other: 'The rule is not right yet. Please check these three: <br>The column is Cartons. <br>The smallest number is 1. <br>The biggest number is 100.' },
      hints: ['Cartons, between 1 and 100.', 'Pick Cartons, then type 1 and 100.', 'From 1 to 100.'],
      note: { fn: 'Data validation', what: 'Refuses entries that break a rule. Also used for dropdown lists.', shape: 'Cartons · whole number between 1 and 100' }
    })
  );
  LIST.push(report({
    id: '6.11', kind: 'excel', pivotCheck: true, from: 'tika', due: '17:00', title: 'A real PivotTable in Excel',
    intro: ['Our finance director, Bu Ratna, wants the total sales per distributor. She wants to open the file and check the numbers herself', 'So please make this one in <b>real Excel</b>, on a laptop', '@file', 'Download this file and make a <b>PivotTable</b> in it, with the total net for each distributor. Net is the value of the sale in rupiah', 'Then save the file and send it back in this chat'],
    ask: 'In Excel: a PivotTable of Sum of Net by Distributor, then upload.',
    lesson: { idea: 'A PivotTable in real Excel.', teach: '<p>Click inside the data, Insert, <b>PivotTable</b>, OK. Tick Distributor and Net (Rp) in the field list. Save and upload.</p><p>Kicau finds your PivotTable on any sheet and checks every distributor\'s total.</p>', bridge: 'The report you will build every month-end.' },
    replies: { pass: ['All the totals are right! Bu Ratna opened the file while I was standing next to her', 'She asked, "Who made this?" I said, "We did, Bu"', 'You made the table and I carried the laptop'], typed: '', wrong: '' },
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
      intro: ['Good afternoon. For the meeting on Thursday, I need a table of our sales per distributor. In the meeting, I want to choose the product category myself...', 'Today I practiced my presentation. Someone asked, "And how much is it for sambal only?" I had no answer...', '@file', 'Please make a PivotTable in Excel with the total net for each distributor. Then add a <b>slicer</b> for Category. It gives me one button for each category, and I <b>click</b> the one I want...', 'Please click <b>Sambal</b> on the slicer before you save, because they will ask about sambal first. Then send the file back here. Thank you, Anton'],
      ask: 'In Excel: net by distributor, with a Category slicer set to Sambal, then upload.',
      lesson: { idea: 'A slicer is a set of buttons that filters a PivotTable.', teach: '<p>Click inside the PivotTable, then <b>PivotTable Analyze</b>, <b>Insert Slicer</b>, tick <b>Category</b>, OK. Click <b>Sambal</b> on the slicer: the PivotTable shows Sambal sales only.</p><p>Kicau reads the totals your PivotTable saved, so it checks they are the Sambal ones. Category in the Filters box, set to Sambal, gives the same numbers; the slicer is the one Anton can click in a meeting.</p>', bridge: 'Like the filter buttons on a dashboard.' },
      replies: { pass: ['Thank you. Sambal is chosen, and I can see the numbers. CV Kepodang and CV Kutilang bought the most...', 'Now I am ready. I hope that someone asks about sambal again on Thursday...'], typed: '', wrong: '' },
      pivotAll: 'There are still sales that are <b>not Sambal</b>. Please choose Sambal only, then save the file again...',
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
        link: { reply: 'The number is right, but the formula is only a cell address. It will be wrong again when someone sorts the table. Please use GETPIVOTDATA', hint: 'Turn on <b>Generate GetPivotData</b> (PivotTable Analyze, the arrow next to Options), then type = in that cell again and click the total. Or type it all: <code>=GETPIVOTDATA("Net (Rp)",A3,"Distributor","CV Kepodang Niaga")</code>, where A3 is any cell of your PivotTable.' },
        calc: { reply: 'The number is right, but you calculated it from the data. My slide must follow the PivotTable, so please take it from there with GETPIVOTDATA', hint: 'Build the PivotTable, then in an empty cell type <b>=</b> and click CV Kepodang Niaga\'s total in it. Excel writes GETPIVOTDATA for you. Save, then upload again.' },
        other: { reply: 'I found your GETPIVOTDATA formula, but the number is not right yet. I need the net of <b>CV Kepodang Niaga</b>, so please check the name in the formula', hint: 'Check the item at the end: "Distributor","CV Kepodang Niaga". And the value field is Net (Rp). If a slicer or filter is still on, like Sambal from the last request, clear it and save again: the number has to cover every category.' },
        none: { reply: 'I can\'t find a GETPIVOTDATA formula in this file. Please add it, save the file and send it again', hint: 'Build the PivotTable, then in an empty cell type <b>=</b> and click CV Kepodang Niaga\'s total. Excel writes GETPIVOTDATA for you. Save, then upload again.' }
      },
      intro: ['My slide needs one number, the total net of the distributor CV Kepodang Niaga. Can you help me before you go home?', 'Last time I took it from cell B6 of a PivotTable. Then someone sorted the table, and B6 had the number of another distributor. My slide was wrong for two weeks', '@file', 'Please make a PivotTable in Excel with the total net for each distributor', 'Then type a GETPIVOTDATA formula in any empty cell. It takes <b>CV Kepodang Niaga\'s net</b> from that table. It looks for the name, so the number stays right after sorting', 'Then save the file and send it back in this chat'],
      ask: 'In Excel: a PivotTable, then a GETPIVOTDATA cell with CV Kepodang Niaga\'s net, then upload.',
      lesson: { idea: 'GETPIVOTDATA asks the PivotTable for a number by name, not by position.', teach: '<p>Build the PivotTable. In an empty cell type <code>=</code> and click Kepodang\'s total. Excel writes something like <code>=GETPIVOTDATA("Net (Rp)",$A$3,"Distributor","CV Kepodang Niaga")</code>.</p><p>It finds the number by field and item name, so sorting or refreshing the PivotTable does not break it, as long as Kepodang still shows in it. If Excel writes a plain address like <code>=B6</code>, Generate GetPivotData is off: it is under PivotTable Analyze, the arrow next to Options. You can also type the formula yourself.</p>', bridge: 'Like quoting a figure by its account name, not its line number.' },
      replies: { pass: ['It works! I sorted the table five times, and the number for Kepodang is still right', 'My slide was wrong for two weeks and nobody saw it. Please don\'t tell anyone', 'Bu Ratna wants the same report for November, so I will ask you again next month'], typed: '', wrong: '' },
      after: 'Keep that file. I keep all of mine, in a folder called In Case. It has two thousand emails, and so far I have needed one of them: a recipe for steamed cake. Next is Chapter 7, where we clean messy files with Power Query: import, clean, merge and unpivot.',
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
      intro: ['Hi {name}, I\'m Gilang from IT. Can you help me clean a file?', 'Our old system sends a sales file every morning. It\'s messy, so the sales team can\'t use it', '@file', 'The columns are called Column1, Column2 and so on. Their real names are in the first row. There are also empty rows', 'Please clean it with Power Query, the tool in Excel for cleaning data. I need <b>proper headers, no blank rows</b>. Headers are the column names', 'You need two steps: "Use first row as headers" and "Remove blank rows"'],
      ask: 'Use the first row as headers, then remove blank rows.',
      lesson: { idea: 'Power Query cleans data in steps, and replays them every time.', teach: '<p>Each thing you do becomes an <b>applied step</b>. When a new file comes, save it over the old one, with the same name in the same folder, and click Refresh: every step runs again.</p><p>In Excel: Data, <b>From Text/CSV</b>, then Transform Data.</p>', bridge: 'Like a written procedure for preparing a ledger extract, done by the machine.' },
      replies: { pass: ['It\'s clean now, thanks. Excel remembers the steps, so tomorrow\'s file needs only one click', 'People have complained about this file since 2019. Now they can stop', 'Oh, here is a new complaint', { fwd: true, t: 'Mas Gilang, my laptop won\'t turn on' }, { st: 'restart' }], cols: 'The column names are not right yet. If you still see Column1 and Column2, please use the first row as headers', rows: 'The number of rows is not right. I think there are still blank rows in it. Please remove them', values: 'Some values in the table have changed. You only need two steps: use the first row as headers, then remove the blank rows', other: 'The file is not clean yet. First use the first row as headers, then remove the blank rows' },
      hints: ['Two steps: headers, then blanks.', 'Add "Use first row as headers".', 'Then add "Remove blank rows".'],
      note: { fn: 'Power Query basics', what: 'Every action is an applied step that replays on Refresh.', shape: 'Use first row as headers → Remove blank rows' }
    }),
    query({
      id: '7.2', from: 'tika', due: '09:15', title: 'Trim text and fix a number column',
      sources: { main: { name: 'penjualan_kotor.xlsx', head: ['Date', 'Distributor', 'Product', 'Cartons', 'Net'], rows: sales5.map((r, i) => [r[0], messy(r[1], i), r[2], r[3], 'Rp ' + r[4].toLocaleString('de-DE')]) } },
      ops: ['trim', 'number', 'remove', 'blank'], solutionSteps: [{ op: 'trim', col: 'Distributor' }, { op: 'number', col: 'Net' }],
      intro: ['Something is wrong with this sales file from one of our branches. When I add up the sales, the total is 0. Can you help me fix it?', 'There are two problems. The <b>distributor names have extra spaces</b>. And <b>Net is text</b>, not a number, for example "Rp 4.351.200". Net is the value of the sale', '@file', 'In Power Query, please use "Trim" on Distributor, to remove the extra spaces. Then use "Change type to number" on Net', 'When I saw the 0, I shouted "WHAT?" and the whole office looked at me'],
      ask: 'Trim Distributor, and change Net to a number.',
      lesson: { idea: 'Clean text and set the right data type.', teach: '<p><b>Trim</b> removes extra spaces. <b>Change type</b> to a whole number makes Net add up again. A dot marks each extra space here, so you can see it.</p><p>Real Excel differs in two ways. Trim in Power Query removes the spaces at the start and the end only, not the double ones in the middle. And text like "Rp 4.351.200" needs Change Type, Using Locale, Indonesian, so the dots are read as thousands separators. If it still gives an error, take "Rp" out first with Replace Values.</p>', bridge: 'Like re-keying amounts from a printout into proper numbers.' },
      replies: { pass: ['Now I can add it up!! The total is not 0 any more', 'I shouted again, but this time I was happy'], cols: 'A column is missing or has another name, and I still need all of them. Please remove the step that changed the columns', rows: 'The number of rows has changed, but it should stay the same. Please remove the step that took some rows away', values: 'There are still extra spaces, or Net is still text. Please check the Distributor column and the Net column', other: 'The file is not fixed yet. Please use "Trim" on Distributor, and "Change type to number" on Net' },
      hints: ['Two columns need fixing.', 'Trim on Distributor.', 'Change type to number on Net.'],
      note: { fn: 'Trim and change type', what: 'Trim removes the spaces at the start and the end of a text. Change type makes text into numbers.', shape: 'Trim Distributor → Change type Net' }
    }),
    query({
      id: '7.3', from: 'yoga', due: '10:00', title: 'Filter rows, remove a column',
      sources: { main: { name: 'penjualan_kategori.xlsx', head: ['Date', 'Distributor', 'Product', 'Category', 'Cartons', 'Net'], rows: rows.map((r) => [r.date.slice(8) + ' ' + MONS[+r.date.slice(5, 7) - 1], r.distributor, r.product, r.category, r.cartons, r.net]) } },
      ops: ['filter', 'remove', 'trim'], solutionSteps: [{ op: 'filter', col: 'Category', val: 'Coffee' }, { op: 'remove', col: 'Date' }],
      intro: ['My next slide is only about coffee sales. Can you prepare the data for it?', 'Last time, one soap sale was on my coffee slide by mistake. We talked about soap for half an hour', '@file', 'In Power Query, please keep <b>only the Coffee rows</b>, so the rows where Category is Coffee. Then <b>remove the Date column</b>', 'If people see dates, they will all ask questions about the dates'],
      ask: 'Keep only Category = Coffee, and remove the Date column.',
      lesson: { idea: 'Filter rows and remove columns, as steps.', teach: '<p>A filter in Power Query is a step: it keeps working when new rows arrive. Removing a column is a step too.</p>', bridge: 'Like a standing report that only shows one cost centre.' },
      replies: { pass: ['Good, there is only coffee in it. I put the data on my slide', { sys: '15 minutes later' }, 'People liked the slide. I told them it was teamwork', 'Then someone asked for the dates of the sales. I told them to ask you'], cols: 'The Date column is still there, or another column is missing. Please remove only the Date column', rows: 'The number of rows is not right. Please keep only the rows where Category is Coffee', values: 'Some values are different from the original file. Please keep the Coffee rows, remove the Date column and change nothing else', other: 'The data is not right yet. Please keep only the rows where Category is Coffee, then remove the Date column' },
      hints: ['One filter, one column removed.', 'Keep rows where Category is Coffee.', 'Remove column Date.'],
      note: { fn: 'Filter and remove', what: 'Filters and removed columns are steps that keep working on new data.', shape: 'Keep Category = Coffee → Remove Date' }
    }),
    query({
      id: '7.4', from: 'maria', due: '10:45', title: 'Append two branch files',
      sources: { main: { name: 'jakarta.xlsx', head: ['Date', 'Distributor', 'Product', 'Cartons', 'Net'], rows: sales5.slice(0, 10) }, other: { name: 'bandung.xlsx', head: ['Date', 'Distributor', 'Product', 'Cartons', 'Net'], rows: sales5.slice(10) } },
      ops: ['append', 'remove', 'blank'], solutionSteps: [{ op: 'append' }],
      intro: ['I need the sales of our Jakarta and Bandung branches in one table.', 'They are in two files now, so I cannot calculate the total of both.', '@file', 'This is the Jakarta file. The Bandung file has the same columns, and it is ready in Power Query.', 'Please put the rows of bandung.xlsx under the rows of jakarta.xlsx. <b>Stack them into one table.</b> The step is called Append.'],
      ask: 'Append bandung.xlsx under jakarta.xlsx.',
      lesson: { idea: 'Append stacks tables with the same columns, one under the other.', teach: '<p>Home, <b>Append Queries</b>. Next month, save the new files over these two and click Refresh: they stack again. A new branch has to be added to the Append first.</p><p>Merge is different: it adds columns side by side.</p>', bridge: 'Like consolidating two branch ledgers into one.' },
      replies: { pass: ['It is one table now, with all the rows of both branches. Thank you.', 'The Bandung branch complained because they are at the bottom. They say B comes before J in the alphabet.', 'They are right about the alphabet. I will not change the table.'], cols: 'The columns have changed, but they should stay the same. Please only put one table under the other.', rows: 'The number of rows is not right. Please add bandung.xlsx under jakarta.xlsx, and add it only once.', values: 'Some values are different from the two files. Please only put one table under the other, and do not change the values.', other: 'The table is not right yet. Please use the Append step to put bandung.xlsx under jakarta.xlsx.' },
      hints: ['Stack the second file under the first.', 'Add the Append step.', 'Append adds bandung.xlsx.'],
      note: { fn: 'Append', what: 'Stacks tables with the same columns.', shape: 'jakarta.xlsx + bandung.xlsx' }
    }),
    Object.assign(query({
      id: '7.5', from: 'bayu', due: '11:30', title: 'Merge in the category',
      sources: { main: { name: 'pesanan.xlsx', head: ['Date', 'Distributor', 'SKU', 'Cartons'], rows: rows.map((r) => [r.date.slice(8) + ' ' + MONS[+r.date.slice(5, 7) - 1], r.distributor, r.sku, r.cartons]) }, lookup: { name: 'daftar_harga.xlsx', head: ['SKU', 'Product', 'Category'], rows: D.PRODUCTS.map((x) => [x.sku, x.name, x.category]) } },
      ops: ['merge', 'remove', 'trim'], solutionSteps: [{ op: 'merge', col: 'SKU' }],
      intro: ['Can you add the product category to our list of orders?', 'Each category now has its own place in the warehouse. But the orders only show a product code, so my team doesn\'t know where to go', '@file', 'The categories are in our price list, a table called daftar_harga. It is ready in Power Query', 'Please add the <b>Category</b> column to the orders. The step is called Merge. It finds the right category with <b>SKU</b>, the product code', 'My team is standing in the middle of the warehouse now, waiting for your answer'],
      ask: 'Merge with the price list on SKU, bringing in Category.',
      lesson: { idea: 'Merge is a lookup for whole tables.', teach: '<p>Home, <b>Merge Queries</b>: pick the matching column in both tables, then expand the column you need. It works like VLOOKUP for an entire table.</p>', bridge: 'Like matching a sub-ledger to the master file by code.' },
      replies: { pass: ['Thank you, now my team knows where to go for every order', 'My team is working again. Only I am still standing in the middle'], cols: 'The columns are not right yet. Please keep all the columns of the orders, and add one <b>Category</b> column from the price list', rows: 'The number of orders has changed, but it should stay the same. Please add the category and don\'t remove any rows', values: 'Some categories are wrong. Please remove the Merge step, then add it again and choose SKU', other: 'The orders have no category yet. Please add the Merge step and choose SKU' },
      hints: ['Match on the code both tables share.', 'Merge, matching on SKU.', 'Merge on SKU brings in Category.'],
      note: { fn: 'Merge', what: 'Joins two tables on a matching column, like VLOOKUP for a whole table.', shape: 'Merge pesanan with daftar_harga on SKU' }
    }), { mergeCol: 'Category' }),
    Object.assign(query({
      id: '7.6', from: 'citra', due: '13:30', title: 'Unpivot months into rows',
      sources: { main: { name: 'dpd_bulanan.xlsx', head: ['Distributor', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'], rows: dpdTable } },
      ops: ['unpivot', 'remove', 'filter'], solutionSteps: [{ op: 'unpivot', col: 'Distributor' }],
      intro: ['Good afternoon, {name}. Please help me with our report on late payments. For every distributor, it shows the number of days late in each month.', 'Now every month has its own column. I want to make a chart, and for that I need one row for each month.', '@file', 'In Power Query, please turn the month columns into rows. The step is called Unpivot.', 'The new table has three columns: <b>Distributor, Month, Days late</b>. For example, one row is: UD Kedasi Prima, Oct, 6.'],
      ask: 'Unpivot every month column into Month and Days late rows.',
      lesson: { idea: 'Unpivot turns columns into rows.', teach: '<p>Select the column to keep, then <b>Unpivot Other Columns</b>. Each month becomes its own row, with the month name in one column and the number in another. Real Excel calls those columns Attribute and Value, and you rename them.</p><p>Long data is what PivotTables love.</p>', bridge: 'Like turning a monthly schedule into a journal with one line per month.' },
      replies: { pass: ['Thank you, this is what I need. I can make my chart now.', 'The old report was too wide for one sheet of paper. October was always alone on page two.'], cols: 'The columns are not right yet. I need three columns: <b>Distributor, Month, Days late</b>.', rows: 'The number of rows is not right. Every distributor needs one row for every month. Please unpivot all the month columns.', values: 'Some values are different from the old report. Please move the months into rows, and do not change the values.', other: 'The table is not right yet. Please unpivot the month columns, and keep the Distributor column as it is.' },
      hints: ['Keep Distributor, turn the months into rows.', 'Unpivot other columns, keeping Distributor.', 'Pick Unpivot, then Distributor.'],
      note: { fn: 'Unpivot', what: 'Turns month columns into Month and value rows: long data for PivotTables.', shape: 'Unpivot other columns than Distributor' }
    }), { unpivotNames: ['Month', 'Days late'] }),
    Object.assign(query({
      id: '7.7', from: 'dimas', due: '14:15', title: 'Group by distributor',
      sources: { main: { name: 'fasilitas.xlsx', head: ['Facility', 'Distributor', 'Type', 'Outstanding'], rows: FAC.map((f) => [f.facility_id, f.distributor, f.type === 'Term Loan' ? 'TL' : 'WC', f.outstanding]) } },
      ops: ['group', 'remove', 'filter'], solutionSteps: [{ op: 'group', col: 'Distributor' }],
      intro: ['I need a report for my manager at Bank Kenari. How much does each distributor still have to pay back to the bank?', 'In this file, one row is one loan. Some distributors have two loans, so their name is there twice', '@file', 'Please make <b>one line per distributor</b>, with their <b>total outstanding</b>. Outstanding is the money they still have to pay back. If they have two loans, add them together', 'In Power Query, the step is called Group By. I don\'t need the other columns'],
      ask: 'Group by Distributor, summing Outstanding.',
      lesson: { idea: 'Group By summarises rows into one line per group.', teach: '<p>Transform, <b>Group By</b>: pick the column to group on, and Sum for the number. Like a PivotTable, but as a clean table you can load anywhere.</p>', bridge: 'Like exposure per borrower, adding up every facility.' },
      replies: { pass: ['Oh, there are only 14 distributors! I thought there were 17, because I counted the loans', 'Yesterday I looked for the other 3 all day. They do not exist'], cols: 'The columns are not right yet. I only need <b>Distributor</b> and the total outstanding', rows: 'The number of rows is not right. I need one row for each distributor, and all of them must be there', values: 'Some totals are not right. Please check that you add up the Outstanding column', other: 'The result is not right yet. Please add the Group By step and choose Distributor' },
      hints: ['One line per distributor.', 'Group By Distributor.', 'It sums Outstanding for you.'],
      note: { fn: 'Group By', what: 'One row per group, with a total. A PivotTable as a clean table.', shape: 'Group by Distributor, Sum of Outstanding' }
    }), { groupSum: 'Outstanding' })
  );
  LIST.push(report({
    id: '7.8', chapter: 7, kind: 'excel', pivotCheck: true, from: 'tika', due: '16:30', title: 'Power Query in real Excel', file: 'penjualan_oktober.xlsx',
    xstep: 'Load the data into Power Query, <b>Group By</b> Distributor with Sum of Net, Close &amp; Load, then save',
    pivotMiss: 'I can\'t find the right total for <b>{miss}</b>. is it grouped by Distributor, with Net summed?',
    pivotHint: 'In Power Query: Transform, <b>Group By</b> Distributor, Operation Sum, Column Net (Rp). Close &amp; Load, save, then upload again.',
    intro: ['Every month I make the same report: the total sales per distributor. I want Excel to do it for me. When there is new data, I click Refresh, and the report is ready', '@file', 'Please make it in <b>real Excel</b>, on a laptop. Download this file first', 'Load the data into Power Query and use the step <b>Group By Distributor</b>. Choose Sum for the Net column. Net is the value of the sale in rupiah', 'Then click Close &amp; Load, and Excel puts the result on a new sheet. Save the file and send it back in this chat', 'Next month I will click once, and then go out to buy cilok, my favorite snack'],
    ask: 'In Excel: Power Query Group By Distributor, Sum of Net, then upload.',
    lesson: { idea: 'Power Query in real Excel.', teach: '<p>Click in the data, Data, <b>From Table/Range</b>. In the editor: Transform, <b>Group By</b> Distributor, Operation Sum, Column Net (Rp). Close &amp; Load puts the result on a new sheet.</p><p>On a Mac, Power Query works in Excel 365, with fewer buttons than on Windows.</p>', bridge: 'The same steps, every month, with one Refresh.' },
    replies: { pass: ['It works! I clicked Refresh and went out to buy cilok. When I came back, the report was ready', 'I bought two bags of cilok. One is for you'], typed: '', wrong: '' },
    after: 'Next is Chapter 8, about loans and what-if questions. A what-if question is: if I change this number, what happens to the result? We use Goal Seek, Data Tables, PMT, IPMT, NPV and IRR. The names look scary, but they are all about monthly payments and profit.',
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
      intro: ['Morning {name}! A client wants to borrow money from my bank, Bank Kenari. He asked me how much he has to pay every month', '@file', 'The numbers are in the file: <br><b>B1</b> is the loan. <br><b>B2</b> is the interest rate for one year. <br><b>B3</b> is the number of months.', 'Please calculate the <b>monthly installment</b> with the PMT formula, and put it in <b>B4</b>. The installment is the amount he pays every month', 'PMT normally gives a negative number. Please make it positive, because he is already nervous'],
      ask: 'Monthly installment in <b>B4</b>, positive.',
      lesson: { idea: 'PMT works out a fixed installment for a loan.', teach: '<p><code>PMT(rate per period, number of periods, loan)</code>. The rate is yearly, so divide by 12 for monthly payments.</p><p>Excel shows money you pay out as negative. Put a minus in front of the loan to get a positive installment.</p>', ex: [['=PMT(0.12/12,', '1% a month,'], ['12,', 'for 12 months,'], ['-12000000)', 'on 12 million.']], exFormula: '=PMT(0.12/12,12,-12000000)', exLabel: 'rupiah a month', bridge: 'Like an annuity table in your finance class, done in one cell.' },
      starter: '=PMT(', fnKey: 'PMT(', chips: ['B2/12', ',B3', ',-B1)'],
      solution: '=PMT(B2/12,B3,-B1)', alts: ['=-PMT(B2/12,B3,B1)', '=PMT(B2/12,B3,B1)*-1'],
      traps: [{ code: 'annual', formula: '=PMT(B2,B3,-B1)', title: 'The rate is yearly', plain: 'Payments are monthly, so the rate must be monthly too: B2/12.', reply: 'Rp {value} a month is too much. The rate in B2 is <b>per year</b>, but he pays every month. In your formula, please divide B2 by 12' }, { code: 'sign', formula: '=PMT(B2/12,B3,B1)', title: 'Negative installment', plain: 'Excel shows payments as negative. Use -B1 to make it positive.', reply: 'The number is right, but it is negative. Please put a minus in front of <b>B1</b>, and the result becomes positive' }],
      replies: { pass: ['It\'s Rp {value} a month. I sent it to my client right away', 'He wrote back, "Good, with that number I can sleep"'], frozen: 'I changed the loan and the number of months, but B4 did not change. In your formula, please click B1, B2 and B3, don\'t type the numbers', typed: 'The number in B4 is typed, so it will not change when the loan changes. Please use a formula' },
      note: { fn: 'PMT', what: 'PMT(rate per period, periods, -loan). Divide a yearly rate by 12.', shape: '=PMT(B2/12,B3,-B1)' },
      hints: ['Rate per month, number of months, the loan.', 'The rate per month is B2/12. The loan is -B1 for a positive result.', 'It looks like =PMT(B2/12,B3,-B1).']
    }),
    loan({
      id: '8.2', from: 'dimas', due: '09:45', title: 'Interest in month 1 with IPMT', top: ans('Interest, month 1 (Rp)', 'B4'),
      intro: ['I need a payment plan for a client with a loan. How much interest does he pay in month 1?', 'Every month he pays an installment. One part is interest, and the rest pays back the loan. In month 1 the interest is the highest, because he still owes everything', '@file', 'The loan, the interest rate per year and the number of months are in the file', 'How much of <b>installment 1</b> is <b>interest</b>? Please use the IPMT formula. Put the answer in <b>B4</b> in rupiah, as a positive number'],
      ask: 'The interest part of installment 1, positive, in <b>B4</b>.',
      lesson: { idea: 'IPMT gives the interest part of one installment.', teach: '<p><code>IPMT(rate, period, periods, -loan)</code>. The interest part is biggest in the first installment and shrinks every month, while the principal part grows. <code>PPMT</code> gives the principal part.</p>', ex: [['=IPMT(0.12/12,', '1% a month,'], ['1,12,', 'month 1 of 12,'], ['-12000000)', 'on 12 million.']], exFormula: '=IPMT(0.12/12,1,12,-12000000)', exLabel: 'rupiah of interest in month 1', bridge: 'Like the first line of an amortization schedule.' },
      starter: '=IPMT(', fnKey: 'IPMT(', chips: ['B2/12', ',1', ',B3', ',-B1)'],
      solution: '=IPMT(B2/12,1,B3,-B1)', alts: ['=-IPMT(B2/12,1,B3,B1)', '=B1*B2/12'],
      traps: [{ code: 'pmt', formula: '=PMT(B2/12,B3,-B1)', title: 'That is the whole installment', plain: 'PMT is interest plus principal. IPMT is the interest part only.', reply: 'This is the whole installment, so the part that pays back the loan is still in it. I only need the <b>interest</b>. The formula for that is IPMT' }],
      replies: { pass: ['Thanks! The interest is Rp {value}, almost a third of the installment', 'I wrote it in the plan in very big letters. I hope he reads it'], frozen: 'I changed the loan, the rate and the number of months, but B4 did not change. Please make your formula read B1, B2 and B3', typed: 'The number in B4 is typed, so it will be wrong when the loan changes. Please use a formula' },
      note: { fn: 'IPMT, PPMT', what: 'IPMT is the interest part of one installment, PPMT the principal part.', shape: '=IPMT(B2/12,1,B3,-B1)' },
      hints: ['Interest part of installment number 1.', 'IPMT(rate per month, 1, months, -loan).', 'It looks like =IPMT(B2/12,1,B3,-B1).']
    }),
    loan({
      id: '8.3', from: 'felix', due: '10:30', title: 'Total interest over the loan', top: ans('Total interest (Rp)', 'B4'),
      intro: ['The wife of my client called me. Before he takes the loan, she wants to know how much interest they will pay to the bank', '@file', 'How much is the <b>interest in total</b>, over the whole loan? Please put the answer in <b>B4</b>', 'You can calculate it like this: <br>Get the monthly installment with PMT, as a positive number. <br>Multiply it by the number of months. <br>Subtract the loan.', 'She is still on the phone. She said she will wait for the number'],
      ask: 'All installments minus the loan, in <b>B4</b>.',
      lesson: { idea: 'Total interest is everything paid minus what was borrowed.', teach: '<p>Installment × number of months is everything they pay. Take away the loan, and what is left is interest.</p>', ex: [['=PMT(0.12/12,12,-12000000)', 'One installment'], ['*12-12000000', 'times 12, minus the loan.']], exFormula: '=PMT(0.12/12,12,-12000000)*12-12000000', exLabel: 'rupiah of interest in a year', bridge: 'Like finance charges in a loan disclosure.' },
      starter: '=PMT(', fnKey: 'PMT(', chips: ['B2/12,B3,-B1)', '*B3', '-B1'],
      solution: '=PMT(B2/12,B3,-B1)*B3-B1', alts: ['=B3*PMT(B2/12,B3,-B1)-B1', '=-CUMIPMT(B2/12,B3,B1,1,B3,0)'],
      traps: [{ code: 'total', formula: '=PMT(B2/12,B3,-B1)*B3', title: 'That is everything they pay', plain: 'That includes the loan itself. Subtract B1.', reply: 'This is everything they pay to the bank, so the money they borrowed is still in it. Please subtract the <b>loan</b>. The rest is the interest' }],
      replies: { pass: ['The interest is Rp {value} in total. I read it to her slowly on the phone', 'She was quiet for a moment. Then she asked for a discount'], frozen: 'I changed the loan, the rate and the number of months, but the total interest did not change. Please make your formula read B1, B2 and B3', typed: 'The number in B4 is typed, so it will not change when the number of months changes. Please use a formula' },
      note: { fn: 'Total interest', what: 'Installment × months − loan.', shape: '=PMT(B2/12,B3,-B1)*B3-B1' },
      hints: ['Everything paid, minus the loan.', 'Everything paid is the installment times B3.', 'It looks like =PMT(B2/12,B3,-B1)*B3-B1.']
    }),
    loan({
      id: '8.4', from: 'dimas', due: '11:15', title: 'Is the project worth it? NPV', extra: 'cash', answerCell: 'B4', top: ans('NPV (Rp)', 'B4'),
      intro: ['A client wants a loan from my bank to build a warehouse. I need to know if the warehouse will make a profit', 'It costs <b>Rp 400 juta now</b>, which is 400 million rupiah. After that, it brings in money for 5 years', '@file', 'All the amounts are in <b>B8:B13</b>. Year 0 is the cost today. Years 1 to 5 are the money that comes in', 'Money next year is worth a bit less than money today. The discount rate in <b>B5</b> says how much less per year', 'Please calculate the <b>NPV</b> in <b>B4</b>. It is the profit, counted in the value of money today. Count year 0 too. That cost is paid today, so it keeps its full value'],
      ask: 'NPV of the cash flows at the rate in B5, year 0 included, in <b>B4</b>.',
      lesson: { idea: 'NPV discounts future cash to today.', teach: '<p><code>NPV(rate, year 1 to year 5)</code> discounts each year back to today. Excel\'s NPV assumes the first value comes one period from now, here one year, so add year 0 on its own: <code>NPV(…)+B8</code>.</p><p>Above 0 means the project earns more than the rate.</p>', ex: [['=NPV(B5,', 'Discount at B5'], ['B9:B13)', 'years 1 to 5.']], exFormula: '=NPV(B5,B9:B13)', exLabel: 'rupiah: the future cash, in today\'s money', bridge: 'Like the present value of a lease liability.' },
      starter: '=NPV(', fnKey: 'NPV(', chips: ['B5', ',B9:B13)', '+B8'],
      solution: '=NPV(B5,B9:B13)+B8', alts: ['=B8+NPV(B5,B9:B13)'],
      traps: [{ code: 'year0', formula: '=NPV(B5,B8:B13)', title: 'Year 0 was discounted too', plain: 'NPV treats its first value as one year away. Leave year 0 out and add it after.', reply: 'The result is a bit too low. The Rp 400 juta is paid <b>now</b>, so it keeps its full value. Please start NPV from B9, and write +<b>B8</b> after it. B8 is already negative, so a plus is right' }],
      replies: { pass: ['The NPV is Rp {value}. It is positive, so the warehouse earns more than it costs', 'Felix works with this client. This morning he ordered a cake to celebrate, before he knew the answer. Luckily it is good news'], frozen: 'I changed the discount rate and the money from year 5, but B4 did not change. Please make your formula read B5 and B8:B13', typed: 'The number in B4 is typed, but the money from each year can still change. Please use a formula' },
      note: { fn: 'NPV', what: 'NPV(rate, future cash flows) + the cash flow today.', shape: '=NPV(B5,B9:B13)+B8' },
      hints: ['Discount years 1 to 5, then add year 0.', 'NPV(B5,B9:B13), then +B8.', 'It looks like =NPV(B5,B9:B13)+B8.']
    }),
    loan({
      id: '8.5', from: 'citra', due: '13:00', title: 'Its return with IRR', extra: 'cash', answerCell: 'B4', top: ans('IRR', 'B4'),
      intro: ['Good afternoon. A client wants a loan to build a warehouse. I need to know the profit per year, as a percentage of the cost.', 'If it is above 10%, I will take the plan to our committee. The committee decides who gets a loan.', '@file', 'The numbers are in B8:B13. The first one is the cost. The others are the money that comes in each year.', 'That percentage is the <b>return per year</b>. Please use the <b>IRR</b> formula with all these numbers. The result goes in <b>B4</b>.'],
      ask: 'The IRR of the cash flows in B8:B13, in <b>B4</b>.',
      lesson: { idea: 'IRR is the rate where NPV is zero.', teach: '<p><code>IRR(all cash flows)</code>, year 0 included. If IRR is above our discount rate, the project is worth doing.</p><p>It needs at least one negative and one positive value.</p>', ex: [['=IRR(', 'The return of'], ['B8:B12)', 'year 0 to year 4 only.']], exFormula: '=IRR(B8:B12)', exLabel: 'a year, if it stopped after year 4', bridge: 'Like the effective rate of a bond.' },
      starter: '=IRR(', fnKey: 'IRR(', chips: ['B8:B13', ')'],
      solution: '=IRR(B8:B13)', alts: ['=IRR(B8:B13,0.1)'], precision: 4,
      traps: [{ code: 'noinvest', formula: '=IRR(B9:B13)', title: 'Year 0 is missing', plain: 'IRR needs the investment too, year 0, as a negative value.', reply: 'The result is the error #NUM!, because the cost of Rp 400 juta at the start is missing. Please start the IRR formula from <b>B8</b>, not from B9.' }],
      replies: { pass: ['The result is {value}. That is above 10%, so I will take the plan to the committee. Thank you.', 'Dimas, who is in my team, has already made a drawing of the warehouse. He even chose the color of the paint. Under it he wrote, "as directed by Bu Citra".', 'I have never said a word about paint.'], frozen: 'I changed the money from year 5, but B4 stayed the same. Please make your formula read B8:B13.', typed: 'The number in B4 is typed, so I cannot show the committee where it comes from. Please use a formula.' },
      note: { fn: 'IRR', what: 'IRR(all cash flows, year 0 included): the rate where NPV is zero.', shape: '=IRR(B8:B13)' },
      hints: ['All cash flows, year 0 included.', 'IRR of B8:B13.', 'It looks like =IRR(B8:B13).']
    }),
    Object.assign(loan({
      id: '8.6', from: 'felix', due: '13:45', title: 'Installments for every rate', extra: 'rates',
      intro: ['My client has a lot of questions. How much does he pay every month if the interest rate is 8%? And if it is 9%?', 'I don\'t want to answer them one by one, so I will give him a table with all the rates', '@file', 'Please calculate the monthly installment for <b>every rate from 8% to 14%</b>, as a positive number. The rates are in <b>A8:A14</b>', 'Write the formula in B8, next to the first rate, then copy it down in column <b>B</b>. Only the rate changes. The loan and the number of months must stay the same'],
      ask: 'Installment for each rate in A8:A14, positive, in B8, copied down.',
      lesson: { idea: 'A what-if table: one formula, copied down, each row trying a different input.', teach: '<p>Point at the rate on the row (A8, which moves) and pin the loan and months ($B$1, $B$3).</p><p>Excel also has a built-in <b>Data Table</b> (Data, What-If Analysis) that does the same from one formula.</p>', ex: [['=PMT(A8/12,', 'The rate on this row,'], ['$B$3,-$B$1)', 'the same months and loan.']], exFormula: '=PMT(A8/12,$B$3,-$B$1)', exLabel: 'rupiah at 8%', bridge: 'Like a sensitivity table in a valuation.' },
      starter: '=PMT(', fnKey: 'PMT(', chips: ['A8/12', ',$B$3', ',-$B$1)'],
      solution: '=PMT(A8/12,$B$3,-$B$1)', alts: ['=-PMT(A8/12,$B$3,$B$1)'],
      traps: [{ code: 'nodollar', formula: '=PMT(A8/12,B3,-B1)', title: 'B1 and B3 slid down', plain: 'Copied down, B1 and B3 moved too. Pin them with $.', reply: 'Only the first row is right. When you copied the formula down, B1 became B2, and B3 became B4. Please add dollar signs, so they stay the same: <b>$B$1</b> and <b>$B$3</b>' }],
      replies: { pass: ['I gave the table to my client. Thank you!', 'He looked at it and had no more questions. That is the first time since I met him'], frozen: 'I changed the loan and the number of months, but the table did not change. Please make your formula read the loan from B1 and the months from B3', typed: 'The numbers in the table are typed, so they don\'t change when the loan changes. Please write a formula in the first row, then copy it down' },
      note: { fn: 'What-if table', what: 'One formula, copied down, with the input that changes relative and the rest pinned.', shape: '=PMT(A8/12,$B$3,-$B$1)' },
      hints: ['The rate moves with the row, the loan and months do not.', 'Use A8 for the rate, $B$3 and $B$1 for the rest.', 'It looks like =PMT(A8/12,$B$3,-$B$1).']
    }), { fill: { col: 'B', first: 8, last: 14 }, answerCell: 'B8' })
  );
  LIST.push({
    id: '8.7', chapter: 8, kind: 'goal', from: 'felix', due: '14:30', title: 'Goal Seek the loan size', file: 'kalkulator_kredit.xlsx',
    cells: loanSheet({ A4: 'Installment (Rp)', B4: '=PMT(B2/12,B3,-B1)' }, false), cols: LCOLS, num: ['B'], dateCols: [], first: 1, last: 6, answerCell: 'B4',
    intro: ['My client talked to his wife about the loan. They can pay <b>Rp 15,000,000 a month</b>', 'With that amount every month, <b>how big a loan</b> can they take?', '@file', 'The loan is in B1. The formula for the monthly installment is already in B4', 'Please use <b>Goal Seek</b>. This tool in Excel tries many numbers until the result is right. Here it changes the loan in B1, until B4 is 15,000,000'],
    ask: 'Goal Seek: set B4 to 15,000,000 by changing B1.',
    lesson: { idea: 'Goal Seek works a formula backwards.', teach: '<p>Data, What-If Analysis, <b>Goal Seek</b>: set the cell with the formula, to the value you want, by changing one input. Excel tries values until it fits.</p>', bridge: 'Like working out the gross amount from a net payment.' },
    want: { set: 'B4', to: 15000000, change: 'B1' }, startCfg: {},
    nudges: { set: 'Set the cell with the installment formula, <b>B4</b>.', to: 'The target is <b>15000000</b>.', change: 'The loan size is in <b>B1</b>.', other: 'Check all three boxes.' },
    replies: { pass: ['Thank you! The biggest loan they can take is in B1 now. I will tell my client', 'He asked me to wait a moment, because he wants to call his wife first'], set: 'The Set cell box is not right yet. Please choose <b>B4</b>, because the installment formula is there', to: 'The To value box is not right yet. Please type <b>15,000,000</b>, the amount they can pay every month', change: 'The By changing cell box is not right yet. We are looking for the <b>loan size</b>, so please choose B1', other: 'The result is not right yet. Please check the three boxes of Goal Seek: <br>Set cell: B4. <br>To value: 15,000,000. <br>By changing cell: B1.' },
    hints: ['Set B4, to 15000000, by changing B1.', 'Set cell is the formula cell, B4.', 'By changing B1, the loan.'],
    note: { fn: 'Goal Seek', what: 'Set a formula cell to a value by changing one input.', shape: 'Set B4 to 15,000,000 by changing B1' }
  });
  LIST.push(Object.assign(loan({
    id: '8.8', from: 'citra', due: '16:00', title: 'PMT in real Excel', top: ans('Installment (Rp)', 'B4'),
    intro: ['I need a file in <b>real Excel</b> that calculates the monthly installment of a client. It is for the committee that decides who gets a loan.', '@file', 'Please download this file on a laptop. The loan, the interest rate per year and the number of months are already in it.', 'Calculate the monthly installment in <b>B4</b> with the <b>PMT</b> formula. It must be a positive number.', 'Then save the file and send it back to me.', 'I check every file before I use it, also my own.'],
    ask: 'In Excel: PMT in B4, positive, then upload.',
    lesson: { idea: 'PMT in real Excel.', teach: '<p>Type the PMT in B4, save, upload. Excel may show it in red with brackets if the sign is negative. Use -B1.</p>', bridge: 'The calculator you will use in every credit meeting.' },
    starter: '=PMT(', fnKey: '', chips: [], solution: '=PMT(B2/12,B3,-B1)', alts: [],
    rowReply: 'B4 shows {got}, but the installment should be {want}. Please check your PMT formula: the rate must be divided by 12, and the result must be positive.',
    replies: { pass: ['I have checked it. There is a formula in B4, and the result is right. Thank you.', 'I have some advice. Do not tell your family that you can calculate installments now.', 'I told my family at a party, and everyone asked me to calculate theirs. I was so busy that I had lunch at four o\'clock.'], wrong: '', typed: 'B4 has a typed number, not a formula. Please use PMT, then send the file again.' },
    after: 'Next is Chapter 9, where we write macros. It has variables, loops, InputBox, what to do when there is an error, and a button for the whole team.',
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
      intro: ['Good morning, {name}. My first macro is almost ready. A macro is a list of steps that Excel does by itself. Could you help me finish it?', 'It adds up what all our distributors still owe, so I do not need my calculator any more.', '@file', 'Please write the one empty line in this macro. It adds each distributor\'s <b>outstanding</b>, the amount they still owe, to the total. At the end, the macro shows the total in <b>F1</b>.', 'I have been trying since seven this morning, and it does not work yet.'],
      ask: 'Write the line that adds each row\'s outstanding to total.',
      lesson: { idea: 'A variable remembers a value while the macro runs.', teach: '<p><code>total = total + Cells(r, 2).Value</code> takes the old total, adds this row\'s number, and stores it back. Run the loop and total grows row by row.</p><p>Without <code>total +</code>, each row would replace the last one.</p>', bridge: 'Like a running balance column, kept in the macro\'s head.' },
      replies: { pass: ['The total is the same as on my calculator. Thank you.', 'This is the first macro I have ever written. I mean, that we have written.'], wrong: 'F1 is not the sum of the Outstanding column yet. For each distributor, please take the total so far and add the outstanding to it.' },
      hints: ['Add this row\'s balance to what total already has.', 'Outstanding is column 2.', 'total = total + Cells(r, 2).Value'],
      note: { fn: 'VBA variables', what: 'A running total: total = total + value, inside a loop.', shape: 'total = total + Cells(r, 2).Value' }
    }),
    vba({
      id: '9.2', due: '09:45', title: 'Loop to the last row', macroName: 'MarkLate',
      code: ['Sub MarkLate()', '    Dim r As Long, lastRow As Long', '    lastRow = Cells(Rows.Count, 1).End(xlUp).Row', '    ___', '        If Cells(r, 3).Value > 30 Then', '            Cells(r, 4).Value = "LATE"', '        Else', '            Cells(r, 4).Value = "OK"', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'For r = 2 To lastRow', choices: ['For r = 2 To 5', 'For r = 2 To lastRow', 'For r = 1 To lastRow'],
      intro: ['Could you help me with another macro? This one writes a status in column D: LATE for distributors who are more than 30 days late, and OK for the others.', 'Last week a new distributor was added at the bottom of the list, and I forgot to check it. So the macro must check every row.', '@file', 'The macro repeats the same steps for each distributor. This is called a loop. Please write the empty line. It <b>starts the loop</b>.', 'The loop must go from row 2, the first distributor, to the <b>last row</b>. The macro already knows the last row. In the code, its number is called lastRow.'],
      ask: 'Write the For line: from row 2 to the last row.',
      lesson: { idea: 'For … To repeats lines, once per row.', teach: '<p><code>For r = 2 To lastRow</code> runs the lines down to <code>Next r</code> with r = 2, 3, 4 … up to lastRow. Row 1 is the header, so start at 2.</p><p>lastRow is found by jumping up from the bottom of column A, so it follows the data.</p>', bridge: 'Like going down a batch voucher by voucher.' },
      replies: { pass: ['Every distributor has a status now, from top to bottom. Thank you.', 'The one I forgot last week is already 95 days late. I will telephone them today.'], wrong: 'This is not right yet. Please start at row 2, so the column titles do not change. Please end at the last row, so we do not miss anybody.' },
      hints: ['Start after the header, end at the last row.', 'The header is row 1. The last row is in lastRow.', 'For r = 2 To lastRow'],
      note: { fn: 'For loops', what: 'For r = 2 To lastRow … Next r: once per data row.', shape: 'For r = 2 To lastRow' }
    }),
    vba({
      id: '9.3', due: '10:30', title: 'Decide with If', macroName: 'FlagKol3', altSheet: Object.assign({}, MSHEET, { C2: 45, C4: 90, C6: 91 }),
      code: ['Sub FlagKol3()', '    Dim r As Long', '    For r = 2 To ' + LAST_M, '        ___', '            Cells(r, 4).Value = "KOL 3+"', '        Else', '            Cells(r, 4).Value = "OK"', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'If Cells(r, 3).Value > 90 Then', choices: ['If Cells(r, 3).Value > 90 Then', 'If Cells(r, 2).Value > 90 Then', 'If Cells(r, 3).Value < 90 Then'],
      intro: ['Citra from Bank Kenari has telephoned me. Her bank lends money to our distributors.', 'She would like every loan that is <b>more than 90 days late</b> to be marked <b>KOL 3+</b>. That is the bank\'s name for a problem loan. Exactly 90 days does not count.', '@file', 'The macro writes the mark in column D. Please write the empty line, the one that starts with <b>If</b>. It checks one thing: Days late is more than 90.', 'Citra usually sends a message. When she telephones, it is important.'],
      ask: 'Write the If line: days late (column 3) more than 90.',
      lesson: { idea: 'If … Then decides what happens on each row.', teach: '<p><code>If Cells(r, 3).Value &gt; 90 Then</code> runs the next lines only when the test is true. <code>Else</code> runs when it is false. <code>End If</code> closes it.</p>', bridge: 'Like an approval rule applied to each file.' },
      replies: { pass: ['Three loans are marked KOL 3+. They are the same three that Citra read to me on the telephone. Thank you.'], wrong: 'The wrong loans are marked. Please check the <b>days late</b> in the If line. The condition is more than 90.', fixed: 'Today\'s list is right. Then I tried last month\'s list, and the wrong loans were marked. Please check the condition: <b>more than 90</b> days late.' },
      hints: ['Test days late, column 3.', 'More than 90 is > 90.', 'If Cells(r, 3).Value > 90 Then'],
      note: { fn: 'If … Then … Else', what: 'Runs lines only when a test is true; Else covers the rest.', shape: 'If Cells(r, 3).Value > 90 Then' }
    }),
    vba({
      id: '9.4', due: '11:15', title: 'Write text with &', macroName: 'ReviewNotes',
      code: ['Sub ReviewNotes()', '    Dim r As Long', '    For r = 2 To ' + LAST_M, '        If Cells(r, 3).Value > 30 Then', '            ___', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'Cells(r, 4).Value = Cells(r, 1).Value & " - REVIEW"', choices: ['Cells(r, 4).Value = "REVIEW"', 'Cells(r, 4).Value = Cells(r, 1).Value & " - REVIEW"', 'Cells(r, 1).Value = Cells(r, 1).Value & " - REVIEW"'],
      intro: ['I would like column D to show the names of the distributors who pay late.', 'When I ask my team to review the late distributors, they always ask me, "Which ones, Bu?"', '@file', 'The macro already finds the distributors that are more than 30 days late. Please write the empty line. It fills column D.', 'Column D needs the distributor\'s <b>name</b>, and then " - REVIEW". For example: <b>CV Kepodang Niaga - REVIEW</b>. The names in column A must not change.'],
      ask: 'Write the line that puts the name & " - REVIEW" in column 4.',
      lesson: { idea: '& joins text in VBA too.', teach: '<p><code>Cells(r, 1).Value &amp; " - REVIEW"</code> joins the name with the words. Put the result in column 4 so the name in column 1 stays clean.</p>', bridge: 'Like writing a note next to each exception.' },
      replies: { pass: ['Column D is complete, and the names in column A have not changed. Thank you.', 'I have sent the list to my team. Now they ask me, "By when, Bu?"'], wrong: 'This is not right yet. Column D needs the distributor\'s name and then " - REVIEW". Please leave the names in column A as they were.' },
      hints: ['Column 4 gets the name joined with " - REVIEW".', 'Join with &: Cells(r, 1).Value & " - REVIEW".', 'Cells(r, 4).Value = Cells(r, 1).Value & " - REVIEW"'],
      note: { fn: 'Joining text in VBA', what: '& joins texts. Write to another column so the source stays clean.', shape: 'Cells(r, 4).Value = Cells(r, 1).Value & " - REVIEW"' }
    }),
    vba({
      id: '9.5', due: '13:00', title: 'Loop until a blank with Do While', macroName: 'CountList',
      code: ['Sub CountList()', '    Dim r As Long, n As Long', '    r = 2', '    ___', '        n = n + 1', '        r = r + 1', '    Loop', '    MsgBox n & " distributors on the list"', 'End Sub'],
      solutionLine: 'Do While Cells(r, 1).Value <> ""', choices: ['Do While r < 5', 'Do While Cells(r, 1).Value <> ""', 'Do While n < 10'],
      intro: ['Bu Ratna, our Finance Director, asked me how many distributors are on my list. I do not know the exact number.', 'The list is still growing, so I would like a macro that counts them.', '@file', 'The macro counts the names in column A from top to bottom. Then it shows the number in a message box, a small window.', 'Please write the empty line. The macro must go down from name to name and stop at the first empty cell. So it counts <b>until column A is empty</b>.', 'I told Bu Ratna "several". She is still standing at my desk.'],
      ask: 'Write the Do While line: keep going while column A is not empty.',
      lesson: { idea: 'Do While repeats until a test turns false.', teach: '<p><code>Do While Cells(r, 1).Value &lt;&gt; ""</code> keeps looping while the cell is not empty. <code>&lt;&gt;</code> means not equal, and <code>""</code> is empty.</p><p>Always move r forward inside, or the loop never ends.</p>', bridge: 'Like reading a list until the first blank line.' },
      replies: { pass: ['The message box shows the right number. Thank you.', 'I told Bu Ratna. She said "Ok." and went back to her room.'], wrong: 'The number in the message box is not the number of distributors in column A. Please keep counting, and stop only at the first empty cell.' },
      hints: ['Stop at the first empty cell in column A.', 'Not empty is <> "".', 'Do While Cells(r, 1).Value <> ""'],
      note: { fn: 'Do While … Loop', what: 'Repeats while a test is true. Move forward inside the loop.', shape: 'Do While Cells(r, 1).Value <> ""' }
    }),
    vba({
      id: '9.6', due: '13:45', title: 'Color the risky names', macroName: 'ColorRisk',
      code: ['Sub ColorRisk()', '    Dim r As Long', '    For r = 2 To ' + LAST_M, '        If Cells(r, 3).Value > 90 Then', '            ___', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'Cells(r, 1).Interior.Color = vbYellow', choices: ['Cells(r, 1).Interior.Color = vbYellow', 'Cells(r, 3).Value = vbYellow', 'Cells(1, 1).Interior.Color = vbYellow'],
      intro: ['Could you put some color in my list? I want to see quickly who has been late for a long time.', 'I used to mark them on paper with a yellow marker. Then somebody cleaned my desk, and the paper was gone.', '@file', 'The macro already finds the distributors that are more than 90 days late. Please write the empty line. It adds the color.', 'The distributor\'s <b>name</b> in column A must be <b>yellow</b>. The other columns stay as they are.'],
      ask: 'Write the line that colors column 1 yellow on that row.',
      lesson: { idea: '.Interior.Color sets a cell\'s fill.', teach: '<p><code>Cells(r, 1).Interior.Color = vbYellow</code> colors the fill. <code>.Value</code> changes the content, <code>.Interior</code> the background.</p>', bridge: 'Like highlighting with a marker, row by row.' },
      replies: { pass: ['Everyone who is more than 90 days late now has a yellow name. Thank you.', 'This time the list is in Excel, so nobody can throw it away when they clean my desk.'], wrong: 'The color is not in the right place. Please color only the <b>name</b> in column A, in the rows that are more than 90 days late.' },
      hints: ['Color, not value. Column 1, this row.', 'Use .Interior.Color with vbYellow.', 'Cells(r, 1).Interior.Color = vbYellow'],
      note: { fn: 'Interior.Color', what: '.Interior.Color sets the fill; .Value sets the content.', shape: 'Cells(r, 1).Interior.Color = vbYellow' }
    })
  );
  LIST.push({
    id: '9.7', chapter: 9, kind: 'excel', valuesOnly: true, from: 'lestari', due: '15:30', title: 'Run a macro in real Excel', file: 'piutang_senin.xlsx',
    cells: MSHEET, cols: ['A', 'B', 'C', 'D'], num: ['B', 'C'], dateCols: [], headRow: 1, first: 2, last: LAST_M, answerCell: 'D2', fill: { col: 'D', first: 2, last: LAST_M },
    wantValues: macroRows.map((r) => (r.dpd > 30 ? 'LATE' : 'OK')), solution: '', rowReply: 'In row {row}, {key} says {got}, but it should be {want}. Please compare your code with the lesson, then run it again.', keyCol: 'A',
    intro: ['Until now we have tried our macros only here, in this chat. Today I would like to see one work in <b>real Excel</b>.', 'If it works, I no longer have to mark the late distributors by hand every Monday.', '@file', 'Please download this file. In Excel, add <b>MarkLate</b>, our macro that writes LATE or OK. The code and the steps are in the lesson from Mbak Sari.', 'Then run the macro. Column D will say LATE for more than 30 days late, and OK for the others. Save the file and send it back to me.', 'I once pressed the wrong button, and the printer on the fourth floor printed for two hours. So this time I have unplugged the printer.'],
    ask: 'In Excel: run MarkLate so column D says LATE or OK, then upload.',
    xstep: 'With <b>Sheet1</b> showing, add <b>MarkLate</b> in the Visual Basic Editor, run it with F5, then save',
    lesson: { idea: 'A macro in real Excel.', teach: '<p>Windows: Alt+F11. Mac: Tools, Macro, Visual Basic Editor. Insert, Module, paste this macro, run it with F5. It works on the sheet that is showing, so have Sheet1 in front when you run it.</p>' + macroCode('9.2') + '<p>To use the macro again later, save an .xlsm copy first. Then save as .xlsx for Kicau: the macro is dropped, its results stay, and that is what Kicau checks. If Excel asks about a macro-free workbook, click Yes.</p>', bridge: 'Your Monday job, done in one click.' },
    replies: { pass: ['I have received the file, and every status is right. Thank you.', 'When I saw it, I said "wow" out loud. I was alone in the room.', 'I have connected the printer on the fourth floor again.'], wrong: '', typed: '' },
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
      intro: ['This macro marks the distributors who pay late. I would like it to <b>ask me</b> for the limit first: after how many days is a distributor LATE?', 'The limit is not always the same. Our collections team uses 30 days, the auditors want 60, and the bank wants 90.', 'Today I have already changed the number inside the macro eleven times.', '@file', 'Please write the empty line. Every time the macro runs, a box must ask me for the limit. In the code, my answer is called limit. LATE and OK in column D follow it.', 'This time I will type <b>60</b>, for the auditors.'],
      ask: 'Write the line that asks for the limit with InputBox and keeps the answer in limit.',
      lesson: { idea: 'InputBox asks the person running the macro for a value.', teach: '<p><code>limit = InputBox("Mark as LATE above how many days?")</code> opens a box with your question, and what is typed goes into limit.</p><p>InputBox always gives text. limit is declared <code>As Long</code>, so VBA turns "60" into the number 60. Cancel gives empty text, which is not a number, and the macro stops with Type mismatch. MsgBox has no place to type an answer; InputBox has.</p>', bridge: 'Like a form field a colleague fills in before you run the report.' },
      replies: { pass: ['The box asked me, I typed 60, and everyone more than 60 days late is marked. Thank you.', 'Pak Anton from sales suggested a limit of 120 days. I tried it, and then nobody was late.', 'He was very happy with that. For the auditors, the limit is still 60.'], wrong: 'I typed 60, but column D does not follow it. In the code, my answer must be called limit. That is the name the macro looks for.', noask: 'The macro ran, but it never asked me for the limit. Please use InputBox. It shows a box with a question, and I can type my answer there.', fixed: 'It is right for 60. When I typed <b>90</b>, nothing changed. Please take the limit from the number I type.' },
      hints: ['The macro must ask, then keep the answer in limit.', 'InputBox("…") asks. Put limit = in front of it.', 'limit = InputBox("Mark as LATE above how many days?")'],
      note: { fn: 'InputBox', what: 'Asks for a value while the macro runs. It gives text; a Long variable turns it into a number.', shape: 'limit = InputBox("Mark as LATE above how many days?")' }
    }),
    me({
      id: '9.9', due: '16:30', title: 'Check what is not a number', macroName: 'MarkLateSafe', sheet: ESHEET_NA,
      code: ['Sub MarkLateSafe()', '    Dim r As Long, days As Long', '    For r = 2 To ' + LAST_E, '        ___', '            days = Cells(r, 3).Value', '            If days > 30 Then', '                Cells(r, 4).Value = "LATE"', '            Else', '                Cells(r, 4).Value = "OK"', '            End If', '        Else', '            Cells(r, 4).Value = "CHECK"', '        End If', '    Next r', 'End Sub'],
      solutionLine: 'If IsNumeric(Cells(r, 3).Value) Then', choices: ['If Cells(r, 3).Value <> "" Then', 'If IsNumeric(Cells(r, 3).Value) Then', 'If IsNumeric(Cells(r, 2).Value) Then'],
      intro: ['My macro suddenly stopped in the middle of the list. It marks the distributors who pay late.', 'Somebody typed <b>n/a</b> in the Days late column, where the macro needs a number. Excel says "Type mismatch", which means the wrong kind of value.', '@file', 'Please write the empty If line. It asks: is Days late a number?', 'The next lines are ready. If yes, column D says LATE or OK. If no, it says <b>CHECK</b>. So the macro does not stop, and can <b>carry on with the rest</b> of the list.', 'I did not type that n/a.'],
      ask: 'Write the If line: only when days late (column 3) is a number.',
      lesson: { idea: 'IsNumeric tests a value before you use it as a number.', teach: '<p><code>IsNumeric(Cells(r, 3).Value)</code> is True for 45 or "45", and False for "n/a". Inside an If, only what can be used as a number reaches <code>days = …</code>, and the Else branch writes CHECK.</p><p>Putting "n/a" into a Long is what raised Type mismatch, error 13.</p>', bridge: 'Like checking a form is filled in properly before you key it into the system.' },
      replies: { pass: ['The macro reached the last row, and the row with n/a says CHECK. Thank you.', 'Now I know who typed that n/a.'], wrong: 'Column D is not right yet. CHECK is only for a row where Days late is not a number. All other rows say LATE or OK.', stopped: 'The macro stopped again. Excel says: <b>{stop}</b>. Please check that Days late is a number before the macro uses it.' },
      hints: ['Test the days-late value before it goes into days.', 'IsNumeric(…) is True when the value can be used as a number. Days late is column 3.', 'If IsNumeric(Cells(r, 3).Value) Then'],
      note: { fn: 'IsNumeric', what: 'True when a value can be used as a number. Test before you calculate.', shape: 'If IsNumeric(Cells(r, 3).Value) Then' }
    }),
    me({
      id: '9.10', due: '17:00', title: 'Catch the error with On Error GoTo', macroName: 'TotalLate', sheet: ESHEET_NA,
      code: ['Sub TotalLate()', '    Dim r As Long, days As Long, total As Double', '    ___', '    For r = 2 To ' + LAST_E, '        days = Cells(r, 3).Value', '        If days > 30 Then', '            total = total + Cells(r, 2).Value', '        End If', '    Next r', '    Range("F1").Value = total', '    Exit Sub', 'BadValue:', '    MsgBox "Row " & r & " is not a number: " & Cells(r, 3).Value', 'End Sub'],
      solutionLine: 'On Error GoTo BadValue', choices: ['On Error Resume Next', 'On Error GoTo BadValue', 'On Error GoTo 0'],
      intro: ['Our collections team needs the <b>total outstanding</b>, the amount still owed, of all distributors more than 30 days late. This macro puts it in <b>F1</b>.', 'There is one problem. One row still says n/a in Days late. If the macro skips that row, the total may be wrong and nobody will know.', '@file', 'So this time, the macro must stop and tell me <b>which row</b> is wrong. My message is ready, at the bottom of the macro. That part is called BadValue.', 'Please write the empty line. It tells Excel: if there is an error, go to BadValue.'],
      ask: 'Write the line that sends any error to BadValue.',
      lesson: { idea: 'On Error GoTo sends the macro to your own message when a line fails.', teach: '<p><code>On Error GoTo BadValue</code>: from here on, if a line fails, the macro jumps to the label <code>BadValue:</code> instead of stopping with the grey box. Err.Number tells you which error it was.</p><p><code>Exit Sub</code> above the label keeps a normal run out of the error message. <code>On Error Resume Next</code> skips the failing line in silence: here the bad row would borrow the row above\'s days late, and the total would be quietly wrong.</p>', bridge: 'Like a rule in a procedure manual: when something is off, stop and report the line.' },
      replies: { pass: ['The macro stopped and said "Row 6 is not a number: n/a". So collections did not get a wrong total from me. Thank you.', 'Then I went to see the person who typed it. They said sorry before I said anything.'], wrong: 'F1 shows a total, but row 6 says n/a and nobody told me. If there is an error, the macro must go to BadValue. Please do not skip the error.', stopped: 'I still get Excel\'s own error box: <b>{stop}</b>. I would like to see my own message. Please send every error to BadValue.' },
      hints: ['Errors should jump to the BadValue: label at the bottom.', 'On Error GoTo, then the label name.', 'On Error GoTo BadValue'],
      note: { fn: 'On Error GoTo', what: 'Jump to your own handler when a line fails. Exit Sub above the label keeps normal runs out.', shape: 'On Error GoTo BadValue … Exit Sub … BadValue:' }
    })
  );
  LIST.push({
    id: '9.11', chapter: 9, kind: 'excel', valuesOnly: true, from: 'lestari', due: '17:30', title: 'A button for the team, in real Excel', file: 'piutang_akhir_bulan.xlsx',
    cells: ESHEET, cols: ['A', 'B', 'C', 'D'], num: ['B', 'C'], dateCols: [], headRow: 1, first: 2, last: LAST_E, answerCell: 'D2', fill: { col: 'D', first: 2, last: LAST_E },
    wantValues: MONTH_END.map((r) => (r[2] > 90 ? 'LATE' : 'OK')), solution: '', rowReply: 'In row {row}, {key} says {got}, but it should be {want}. Please click the button again and type 90. Still wrong? Please compare your code with the lesson.', keyCol: 'A',
    xstep: 'Add <b>MarkLateBy</b>, put a <b>button</b> on <b>Sheet1</b> that runs it, click it and type <b>90</b>, then save',
    intro: ['Next week I am on leave for three days. My team will mark the late distributors while I am away.', 'They are afraid to open the macro code, so they need a button to click.', '@file', 'In <b>real Excel</b>, please add MarkLateBy, the macro that asks for the limit. Then put a <b>button</b> on the sheet that runs it. The code and the steps are in the lesson from Mbak Sari.', 'After that, please test it. Click the button once and type <b>90</b>, the bank\'s limit. Save the file and send it back to me.', 'My last leave was two years ago, so I am a little nervous.'],
    ask: 'In Excel: a button that runs MarkLateBy, clicked with 90, then upload.',
    lesson: { idea: 'A button runs a macro with one click.', teach: '<p>Add MarkLateBy first: Alt+F11 (Mac: Tools, Macro, Visual Basic Editor), Insert, Module, paste this.</p>' + macroCode('9.8') + '<p>Show the <b>Developer</b> tab. Windows: File, Options, Customize Ribbon, tick Developer. Mac: Excel, Preferences, Ribbon &amp; Toolbar, tick Developer. Then Developer, Insert, <b>Button</b> under Form Controls (Mac: Developer, <b>Button</b>), draw it on Sheet1, pick <b>MarkLateBy</b> in Assign Macro, OK. Right-click it to rename it.</p><p>Click the button, type 90, then save twice. First as .xlsm for the team: that one keeps the macro. Then as .xlsx for Kicau: it checks the statuses in column D.</p>', bridge: 'Like a shortcut on the desktop: nobody needs to know what is behind it.' },
    replies: { pass: ['I have received the file. Only CV Kepodang Niaga is more than 90 days late, and the bank says the same. Thank you.', 'I am going to visit my sister in Solo. The laptop stays in the office.', 'My telephone stays on. I hope nobody has to call.'], wrong: '', typed: '' },
    after: 'Next is Chapter 10, the final report. We put Rasa Kenari\'s sales and Bank Kenari\'s days late together, in one early-warning list.',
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
      intro: [{ sys: 'Citra created Rasa Kenari x Bank Kenari' }, 'Good morning. In this group we look for distributors who start to have trouble with their loans. Then we can help them early.', 'There are two signs: their sales fall, and they pay later than before. Your company, Rasa Kenari, has the sales. Our bank has the loans.', '@file', '<b>@{name}</b>, we start with the sales. For each distributor, how much did <b>net sales change from May to October, as a %</b>?', 'First take October minus May, then divide by the May sales. Fill column <b>F</b>, every row. If sales fell, the number is negative.', { who: 'anton', t: 'Good morning, sales team...' }, { who: 'lestari', t: 'Pak Anton, this is not the sales group. This is the group with the bank.' }, { who: 'anton', t: 'Oh, good morning, bank...' }],
      ask: 'October ÷ May − 1, every row, in column F.',
      lesson: { idea: 'A change in % is new ÷ old − 1.', teach: '<p><code>C5/B5-1</code>: −0.35 means sales fell 35%. Format it as a percentage in Excel.</p>', ex: [['=C5', 'October'], ['/B5-1', 'over May, minus 1.']], exFormula: '=C5/B5-1', exLabel: 'for the first distributor', bridge: 'Like a variance analysis: actual over prior, minus one.' },
      starter: '=', fnKey: 'C5/B5-1', chips: ['C5', '/B5', '-1'],
      solution: '=C5/B5-1', alts: ['=(C5-B5)/B5'],
      traps: [{ code: 'flipped', formula: '=B5/C5-1', title: 'Upside down', plain: 'New over old: October on top.', reply: 'Here UD Srigunting Utama\'s sales <b>grew</b> by about 400%, but in fact they fell. You have May and October in the wrong places. First take October minus May, then divide by the May sales.' }, { code: 'rupiah', formula: '=C5-B5', title: 'That is rupiah', plain: 'That is the change in rupiah. Put it in brackets, then divide by May for a %.', reply: 'This is the change in rupiah, October minus May. Please divide it by the May sales, so it becomes a <b>%</b>.' }],
      replies: { pass: ['Thank you. Three distributors had the biggest falls: Srigunting, Tekukur and Pipit.', { who: 'anton', t: 'It is only the season. Sales will go up again...' }, 'Thank you, Pak. Next we will look at their loans.'], frozen: 'One distributor\'s October sales were corrected, but your % did not change. The formula in each row must use the May and October sales of that row.', typed: 'The percentages are typed, so they stay the same when the sales change. Please use a formula.' },
      note: { fn: '% change', what: 'new ÷ old − 1. Negative means a fall.', shape: '=C5/B5-1' },
      hints: ['New divided by old, minus 1.', 'October is C5, May is B5.', 'It looks like =C5/B5-1.']
    }),
    ew({
      lead: 'dimas', id: '10.2', from: 'g_dua', due: '09:45', title: 'Days late, the change', ansLabel: 'Days late change',
      intro: ['Dimas here, from the bank. Now the loans: which distributors pay later than in May?', 'If a distributor\'s sales fall and it also pays later, it may be in trouble', '@file', '<b>@{name}</b>, how many <b>more days late</b> is each distributor in <b>October than in May</b>?', 'Column F is empty again. Please fill every row: October minus May. If they are later now, the number is positive', { who: 'lestari', t: 'I think I know one distributor who will be on that list.' }],
      ask: 'October days late − May days late, every row.',
      lesson: { idea: 'A change in days is a plain subtraction.', teach: '<p><code>E5-D5</code>: positive means they slipped further behind.</p>', ex: [['=E5', 'October days late'], ['-D5', 'minus May.']], exFormula: '=E5-D5', exLabel: 'days for the first distributor', bridge: 'Like the movement column in an aging roll-forward.' },
      starter: '=', fnKey: 'E5-D5', chips: ['E5', '-D5'],
      solution: '=E5-D5', alts: ['=-(D5-E5)'],
      traps: [{ code: 'flipped', formula: '=D5-E5', title: 'Upside down', plain: 'October minus May.', reply: 'Here Pipit and Srigunting are <b>better</b> by 95 days, but in fact they pay later. The two months are in the wrong order. It has to be October minus May' }],
      replies: { pass: ['Now I can see it. Kepodang, Pipit and Srigunting are much later than in May. Kedasi Prima is later too, but not as much', { who: 'lestari', t: 'Kepodang is the one I was thinking of. We wrote them a reminder letter in early August. Pak Anton said he would deliver it.' }, { sys: '4 minutes later' }, { who: 'anton', t: 'The letter is still in my car...' }], frozen: 'This morning, the days late of one distributor went up, but column F didn\'t change. The formula in each row has to use the days late of that row', typed: 'These numbers are typed, but the days late change every night. Can you use a formula?' },
      note: { fn: 'Change in days', what: 'October − May. Positive means worse.', shape: '=E5-D5' },
      hints: ['October minus May.', 'E5 minus D5.', 'It looks like =E5-D5.']
    }),
    ew({
      lead: 'citra', id: '10.3', from: 'g_dua', due: '10:30', title: 'The warning flag', ansLabel: 'Flag',
      intro: [{ who: 'dimas', t: 'Bu Citra, three distributors sell less than in May, and they also pay later' }, { who: 'anton', t: 'Maybe that is a coincidence...' }, 'We do not want to guess, so we use one rule. We will call the distributors with a warning first.', '@file', '<b>@{name}</b>, column F is empty again. This time, please write <b>WARNING</b> or <b>OK</b> in every row.', 'It is a WARNING when both of these are true: <br>Sales fell <b>more than 10%</b> from May to October. <br>The distributor is <b>more than 30 days late</b> in October. <br>Everything else is OK, including exactly 10% or exactly 30 days.'],
      ask: 'WARNING if sales change < −10% AND October days late > 30, else OK.',
      lesson: { idea: 'Put everything together: IF, AND, a % change and a comparison.', teach: '<p><code>IF(AND(C5/B5-1&lt;-0.1, E5&gt;30), "WARNING", "OK")</code>. Both signals must agree: one alone could be noise.</p>', ex: [['=AND(', 'Both true:'], ['C5/B5-1<-0.1,', 'sales fell more than 10%,'], ['E5>30)', 'and more than 30 days late?']], exFormula: '=AND(C5/B5-1<-0.1,E5>30)', exLabel: 'for the first distributor', bridge: 'Like an audit red flag that needs two indicators.' },
      starter: '=IF(AND(', fnKey: 'IF(AND(', chips: ['C5/B5-1<-0.1', ',E5>30)', ',"WARNING","OK")'],
      solution: '=IF(AND(C5/B5-1<-0.1,E5>30),"WARNING","OK")', alts: ['=IF(AND(C5/B5<0.9,E5>30),"WARNING","OK")', '=IF(OR(C5/B5-1>=-0.1,E5<=30),"OK","WARNING")'],
      traps: [{ code: 'or', formula: '=IF(OR(C5/B5-1<-0.1,E5>30),"WARNING","OK")', title: 'OR flags too many', plain: 'With OR, one signal alone is a warning. The rule needs both.', reply: 'CV Tekukur Rejeki and UD Kedasi Prima have a WARNING here. For each of them, only one condition is true. It has to be <b>both</b>. In the formula, that is AND.' }, { code: 'onlylate', formula: '=IF(E5>30,"WARNING","OK")', title: 'Only one signal', plain: 'Late alone is not enough. Add the sales test with AND.', reply: 'UD Kedasi Prima has a WARNING because it is late, but its sales grew 26%. The <b>sales have to fall too</b>. Please add that condition.' }],
      replies: { pass: ['Thank you. Three distributors have a WARNING: Kepodang, Pipit and Srigunting. The others are OK.', { who: 'anton', t: 'All right. I will call them one by one...' }], frozen: 'CV Nuri Makmur is 35 days late since this morning, and its sales fell 19%. It should be a WARNING now, but your answer did not change. The formula must check the sales and the days late in each row.', typed: 'WARNING and OK are typed, so they do not change when a distributor pays. Please use a formula.' },
      note: { fn: 'Early-warning flag', what: 'IF(AND(sales fell > 10%, days late > 30), "WARNING", "OK").', shape: '=IF(AND(C5/B5-1<-0.1,E5>30),"WARNING","OK")' },
      hints: ['Two tests, both must be true.', 'C5/B5-1<-0.1 and E5>30, inside AND, inside IF.', 'It looks like =IF(AND(C5/B5-1<-0.1,E5>30),"WARNING","OK").']
    }),
    ew({
      id: '10.4', from: 'dimas', due: '11:15', title: 'Count the warnings in one cell', top: { A2: 'Warnings' },
      intro: ['I\'m making slides for the credit committee. Those are the people at our bank who decide about loans', 'They want to see one number first: how many distributors have a WARNING. Those distributors may have trouble paying', '@file', 'Please count <b>how many</b> distributors have both signs: sales down more than 10%, and more than 30 days late in October', 'Please use one formula in <b>B2</b>, without an extra column. We open this file in the meeting, so it has to be tidy', 'I offered to make a chart too. Citra said no'],
      ask: 'The number of warnings, in one formula, in <b>B2</b>.',
      lesson: { idea: 'SUMPRODUCT can count rows that pass several tests at once.', teach: '<p>Each test gives TRUE or FALSE per row. Multiplying two lists gives 1 only where both are true, and SUMPRODUCT adds them.</p><p><code>SUMPRODUCT((test 1)*(test 2))</code>.</p>', ex: [['=SUMPRODUCT(', 'Add up'], ['(' + ER('E') + '>30)*1)', '1 for each distributor more than 30 days late.']], exFormula: '=SUMPRODUCT((' + ER('E') + '>30)*1)', exLabel: 'distributors are more than 30 days late', bridge: 'Like a count of exceptions that meet two criteria.' },
      starter: '=SUMPRODUCT(', fnKey: 'SUMPRODUCT(', chips: ['(' + ER('C') + '/' + ER('B') + '-1<-0.1)', '*(' + ER('E') + '>30)', ')'],
      solution: '=SUMPRODUCT(' + RULE + ')', alts: ['=ROWS(FILTER(' + ER('A') + ',' + RULE + '))', '=SUM(' + RULE + ')'],
      traps: [{ code: 'onlylate', formula: '=COUNTIF(' + ER('E') + ',">30")', title: 'Only one signal', plain: 'That counts every distributor more than 30 days late, whether sales fell or not. Add the sales test.', reply: '{value} is everyone who is more than 30 days late. For a WARNING I need the <b>sales to fall too</b>, by more than 10%' }],
      replies: { pass: ['It\'s {value}. That number is now alone on my first slide, and the slide looks very empty', 'So I put my chart on slide 2. It\'s only a small one'], frozen: 'The data of two distributors changed this morning, but B2 is still the same. The formula has to read the sales columns and the days late column', typed: 'B2 has a typed number in it. The data can still change before the meeting, so can you make it a formula?' },
      note: { fn: 'Counting with two tests', what: 'SUMPRODUCT((test 1)*(test 2)) counts the rows where both are true.', shape: '=SUMPRODUCT((C5:C18/B5:B18-1<-0.1)*(E5:E18>30))' },
      hints: ['Multiply two lists of TRUE/FALSE and add them.', '(C5:C18/B5:B18-1<-0.1)*(E5:E18>30) inside SUMPRODUCT.', 'It looks like =SUMPRODUCT((C5:C18/B5:B18-1<-0.1)*(E5:E18>30)).']
    }),
    ew({
      id: '10.5', from: 'anton', due: '13:00', title: 'List them with FILTER', spillRows: 14,
      intro: ['Please help me with a list of the distributors that have a WARNING. They may have trouble paying the bank...', 'I want to visit each of them before the bank calls...', '@file', 'Show me the <b>names</b> of all distributors with both signs: sales down more than 10%, and more than 30 days late in October...', 'One formula in <b>G5</b> is enough. Excel fills in the other names below it, and the list changes when the data changes...', 'If no distributor has a WARNING, it should say <b>"None"</b>. I hope it says that next month... Thank you, Anton'],
      ask: 'FILTER the names of the warning distributors into G5, "None" if empty.',
      lesson: { idea: 'The same two tests, used to filter a list.', teach: '<p><code>FILTER(names, (test 1)*(test 2), "None")</code> spills only the names that pass both tests. FILTER is in Excel 365 and Excel 2021 and later.</p>', ex: [['=FILTER(' + ER('A') + ',', 'The names'], ['(' + ER('E') + '>30),"None")', 'of those more than 30 days late, or None if there are none.']], exFormula: '=ROWS(FILTER(' + ER('A') + ',(' + ER('E') + '>30),"None"))', exLabel: 'names', bridge: 'Your watch list, always up to date.' },
      starter: '=FILTER(', fnKey: 'FILTER(', chips: [ER('A'), ',' + RULE, ',"None")'],
      solution: '=FILTER(' + ER('A') + ',' + RULE + ',"None")', alts: ['=FILTER(' + ER('A') + ',' + RULE + ')'],
      traps: [{ code: 'onlylate', formula: '=FILTER(' + ER('A') + ',' + ER('E') + '>30,"None")', title: 'Only one signal', plain: 'Add the sales test with *.', reply: 'This list has everyone who is late. Please keep only the ones whose <b>sales fell too</b>, by more than 10%...' }],
      replies: { pass: ['Three names, thank you. They are in Semarang, Malang and Palembang, so I am booking my tickets now...', 'I have known them for twenty years. I called the one in Semarang, and he asked me what I want to eat...', 'I asked Citra to change the word WARNING to "needs a hello". She said no...'], frozen: 'The data has changed, but the list of names has not. The formula has to read the sales columns and the days late column...', typed: 'The names are typed, so the list will not change when the data changes. Please use a formula...' },
      note: { fn: 'FILTER with two tests', what: 'FILTER(names, (test 1)*(test 2), "None"): a live watch list.', shape: '=FILTER(A5:A18,(C5:C18/B5:B18-1<-0.1)*(E5:E18>30),"None")' },
      hints: ['FILTER the names with both tests.', 'Names A5:A18; tests multiplied; "None" as the third part.', 'It looks like =FILTER(A5:A18,(C5:C18/B5:B18-1<-0.1)*(E5:E18>30),"None").']
    })
  );
  LIST.push(Object.assign(ew({
    id: '10.6', from: 'citra', due: '16:00', title: 'The final report, in real Excel', ansLabel: 'Flag',
    intro: ['The credit committee meets at four this afternoon. They decide about loans, and they want to know which distributors are at risk.', 'They are not in this chat, so I will send them a file from <b>real Excel</b>.', '@file', 'Please download the file and write <b>WARNING / OK</b> in column <b>F</b>, every row. Write one formula for the first distributor, then copy it down.', 'It is a WARNING when both of these are true: <br>Sales fell more than 10% from May to October. <br>The distributor is more than 30 days late in October. <br>Everything else is OK.', 'When it is ready, please save the file and send it back to me.'],
    ask: 'In Excel: the warning flag in F5:F18, then upload.',
    lesson: { idea: 'Everything you learned, in one file.', teach: '<p>One formula in F5, the fill handle, save, upload. Add conditional formatting for WARNING if you like: it does not affect the upload.</p>', bridge: 'This is the report a real analyst sends.' },
    starter: '', fnKey: '', chips: [], solution: '=IF(AND(C5/B5-1<-0.1,E5>30),"WARNING","OK")', alts: [],
    rowReply: 'Row {row} says {got}, but {key} should be {want}. Please check both conditions in that row.', keyCol: 'A',
    replies: { pass: ['Thank you, the committee has the file. I have called the three distributors with a WARNING. All three answered, and we can still help all three.', 'In the meeting, slide 2 had a small chart from Dimas. Under it he had written "Bu Citra asked for this chart". I never asked for a chart.', 'It now has Dimas\'s own name under it.'], wrong: '', typed: 'WARNING and OK are typed, not a formula. When the data changes next month, they will be wrong. Please write one formula and copy it down.' },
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
      intro: ['Morning {name}! I\'m writing the warehouse report for the end of the year. I need the value of every Q4 sale (October to December) in rupiah', 'The sales are in <b>penjualan_q4.xlsx</b>. The prices are in another file, <b>master_produk.xlsx</b>, because marketing often changes them. Both files are open', '@file', 'Please fill column <b>E</b>, every row: <b>cartons × the carton price</b>', 'To find the price, look for the product code (SKU) in master_produk.xlsx. The carton price is in the 4th column'],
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
        { code: 'price', formula: '=VLOOKUP(C5,' + PROD('penjualan_q4.xlsx') + ',4,FALSE)', title: 'That is the price of one carton', plain: 'Multiply the carton price by the cartons in D5.', reply: 'Rp {value} is the price of one carton. Multiply it by the <b>cartons</b> in column D, then you have the value of the whole row' },
        { code: 'col', formula: '=D5*VLOOKUP(C5,' + PROD('penjualan_q4.xlsx') + ',3,FALSE)', title: 'Column 3 is the category', plain: 'Count the columns of the product master from A: SKU 1, Product 2, Category 3, Carton price 4.', reply: 'Every row says #VALUE!, because you took column 3. That is the <b>category</b>, a word and not a number. The price is in column <b>4</b>' },
        { code: 'nodollar', formula: '=D5*VLOOKUP(C5,[master_produk.xlsx]Produk!A5:D16,4,FALSE)', title: 'The product master slid down', plain: 'Copied down, A5:D16 became A6:D17 and so on, and the first products fell out of the table. Keep the $ Excel adds: $A$5:$D$16.', reply: 'The rows at the bottom say #N/A. The price table moved down when you copied the formula. Please lock it with <b>$</b>, so it stays $A$5:$D$16' }
      ],
      replies: { pass: ['Good, every row has its value now. When a price changes, I only have to change one number in master_produk.xlsx', 'More than half of the total value is soap. Coffee is second', 'I told Yoga, the manager of our coffee brand. He made a slide about it, with the title "Coffee is number two"'], frozen: 'Marketing changed three prices in master_produk.xlsx this morning, but column E still has the old values. The formula has to take the price from that file', typed: 'These values are typed, so they won\'t change when a price changes. Please use a formula that takes the price from master_produk.xlsx' },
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
        intro: ['I\'m finishing the sales report for Q4. I need the <b>net</b> sales. That is the value after the discount', 'Last year I sent the value before the discount by mistake. I had to write an email to say sorry', '@file', 'Please fill column <b>E</b>, every row: <b>cartons × carton price × (1 − discount % ÷ 100)</b>. With a 3% discount, 97% of the value is left', 'The price and the discount are in master_produk.xlsx. Every category has its own discount, so there are two steps', 'First, find the product code (SKU) on the <b>Produk</b> sheet. The 3rd column is the category, the 4th is the carton price. <br>Then find that category on the <b>Diskon</b> sheet. The discount is in the 2nd column, and 3 means 3%'],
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
          { code: 'nodiv', formula: '=D5*' + PRICE + '*(1-' + DISC + ')', title: 'The % was not divided by 100', plain: 'Diskon stores 3 for 3%. 1 − 3 is −2, so every line with a discount turns negative. Divide the discount by 100 first: (1-…/100).', reply: 'I get Rp {value}, and that is below zero. On the Diskon sheet, <b>3</b> means 3%. So it needs <b>÷ 100</b> before you subtract it' },
          { code: 'gross', formula: '=D5*' + PRICE, title: 'That is the gross, before the discount', plain: 'Cartons × carton price is the gross. Take the category discount off: ×(1 − discount % ÷ 100).', reply: 'Rp {value} is the value before the discount. I need the value <b>after</b> the discount of the category, from the Diskon sheet' },
          { code: 'sku', formula: '=D5*' + PRICE + '*(1-VLOOKUP(C5,' + DK + ',2,FALSE)/100)', title: 'Diskon found no match', plain: 'Diskon lists categories (Noodles, Coffee, Sambal, Soap), not SKU codes. Find the category first with VLOOKUP(C5,…,3,FALSE), then look that up in Diskon. End every VLOOKUP with FALSE so it matches exactly.', reply: 'I get #N/A, so Excel didn\'t find it. The Diskon sheet only has <b>categories</b>, like Coffee, and no SKU codes. Find the category on the Produk sheet first, then its discount' },
          { code: 'brackets', formula: '=D5*' + PRICE + '*1-' + DISC + '/100', title: 'The brackets went missing', plain: 'Without brackets, Excel multiplies first and then subtracts the discount ÷ 100, a few hundredths of a rupiah, from the total. Wrap it: *(1-…/100).', reply: 'Rp {value} is almost the same as before the discount. Please put <b>(1 − discount ÷ 100)</b> in brackets. Then Excel calculates that part first' }
        ],
        replies: { pass: ['Thanks! The first row is Rp {value}, after the 3% discount for Coffee. My calculator says the same', 'I sent the report. Bu Ratna, our Finance Director, wrote back, "Who made this."', 'I said you did. I also told her that I made all the old reports by hand, on Sundays', 'She wrote, "I know. The files were always saved on a Sunday."'], frozen: 'Marketing changed two discounts this morning. Coffee is now 4% and Sambal is 1%, but column E still has the old values. Please take the discount from the Diskon sheet', typed: 'Did you type these? The discounts still change a lot, and typed numbers don\'t change with them. A formula please' },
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
        intro: ['Good morning. A distributor would like to renew its loan at our bank. Before we say yes, I want to know how much it really sells.', 'It sells the products of your company, Rasa Kenari. Its Q4 sales are in <b>penjualan_q4.xlsx</b>. Our loans are in <b>buku_pinjaman.xlsx</b>. Both files are open.', '@file', 'The loan number is in <b>B1</b> of the sales file. First, find that number in the loan file, in the column Facility (our word for a loan). The distributor\'s name is next to it.', 'Then put the <b>total cartons</b> of that distributor in <b>B2</b>. Please use one formula for both steps, because I will type other loan numbers in B1.', 'My colleague Felix says that this distributor sells a lot. Felix says that about everyone, so I am checking it.'],
        ask: 'Total cartons in the sales lines for the distributor with the loan number (Facility) in B1, in <b>B2</b>.',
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
          { code: 'col', formula: '=SUMIF(B5:B22,VLOOKUP(B1,' + T7 + ',3,FALSE),D5:D22)', title: 'SUMIF found nothing to add', plain: 'A total of 0 means no line matched, or nothing was added. The criteria has to be a distributor name: in the loan book, Facility is column 1 and Distributor is column 2. Then check the order: names B5:B22 first, cartons D5:D22 last.', reply: 'I get {value} cartons, but this distributor did have sales. Please check your SUMIF. It must look for the distributor\'s <b>name</b>, from column <b>2</b> of the loan file. Its last part must be the cartons, <b>D5:D22</b>.' },
          { code: 'dates', formula: '=SUMIF(B5:B22,' + LOOK + ',A5:A22)', title: 'Those are dates added up', plain: 'The third part of SUMIF is what gets added. Column A holds the dates. The cartons are in D5:D22.', reply: 'I get {value} cartons, which is far too many. You added up the <b>dates</b> in column A. Please add up the cartons in column <b>D</b>.' },
          { code: 'count', formula: '=COUNTIF(B5:B22,' + LOOK + ')', title: 'That counts the lines', plain: 'COUNTIF counts how many sales lines match. Citra needs the cartons on those lines added up: SUMIF, with D5:D22 as the third part.', reply: '{value} is the number of <b>sales lines</b> of this distributor. I need the <b>cartons</b> on those lines, added up.' },
          { code: 'name', formula: '=' + LOOK, title: 'That is the borrower, not the cartons', plain: 'This VLOOKUP finds who owns the facility, which is the first step. Now use it as the criteria of a SUMIF that adds their cartons.', reply: 'Yes, loan F111 belongs to {value}, but that is only the name. Please use that name in a SUMIF that adds up their <b>cartons</b>.' }
        ],
        replies: {
          pass: ['Thank you. This distributor is 75 days late, but it still sold {value} cartons in Q4. So it sells well, and only the payments are late.', 'Felix was right this time. Please do not tell him.'],
          frozen: 'I changed B1 to F114, and the total is wrong. Please let VLOOKUP find the name from the number in B1. Then SUMIF has to add up all the sales rows, from row 5 to row 22.',
          typed: 'This total is typed, so it is right for one loan only. I have 13 more loans to check. Please use a formula that reads B1.'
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
        intro: ['Good afternoon {name}. My sales team has to pay the distributors their commission for Q4. Many of them are already asking me about it, so please help me...', 'The commission depends on how much of their target they sold. The sales are in <b>ringkasan_q4.xlsx</b>, the targets are in <b>target_2026.xlsx</b>. Both files are open...', '@file', 'First the achievement: <b>Net Q4 ÷ that distributor\'s Q4 target</b>. Find the target by the distributor\'s name', 'Then the rate, the % that we pay for that achievement: <br>at least 120% = 5% <br>at least 100% = 3% <br>at least 80% = 1% <br>below 80% = 0 <br>So exactly 120% also gets 5%', 'Last, the commission in rupiah: <b>Net Q4 × rate</b>. Please fill column <b>C</b> for every distributor...', 'Three distributors are exactly at 120%, 100% or 80%. If their amount is wrong, they will call me... Thank you, Anton'],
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
          { code: 'order', formula: '=B5*IF(' + ACH + '>=0.8,1%,IF(' + ACH + '>=1,3%,IF(' + ACH + '>=1.2,5%,0)))', title: 'Everyone from 80% up gets 1%', plain: 'IF stops at the first test that is true. 132% is also at least 80%, so testing 80% first gives everyone above it 1%. Test the highest tier first: 120%, then 100%, then 80%.', reply: 'CV Nuri Makmur reached 132% but gets only 1%, because your formula checks 80% first. Please start with the highest one: <b>120%</b>, then 100%, then 80%...' },
          { code: 'edge', formula: '=B5*' + tiers(ACH, '>'), title: 'On the line counts', plain: '"At least 120%" includes exactly 120%. With > the three distributors on the line drop a tier. Use >= in every test.', reply: 'UD Jalak Sentosa reached exactly 120% but gets only 3%. The rule says <b>at least</b> 120%. Please use <b>&gt;=</b>, which means more than or equal to...' },
          { code: 'rate', formula: '=' + tiers(ACH, '>='), title: 'That is the rate, not rupiah', plain: 'The IF gives the rate: 5%, 3%, 1% or 0. Multiply it by Net Q4 in B5 for the commission in rupiah.', reply: 'I see 0.05 and 0.03 here. That is the rate, 5% and 3%. Please multiply it by <b>Net Q4</b> in column B, so it becomes rupiah...' },
          { code: 'flipped', formula: '=B5*' + tiers(FLIP, '>='), title: 'Achievement upside down', plain: 'Target ÷ net gives the weakest distributor the biggest number. Achievement is Net Q4 in B5 divided by the target.', reply: 'CV Tekukur Rejeki reached only 60% of its target, but it gets the highest rate. The two numbers are in the wrong order. It should be <b>net ÷ target</b>...' }
        ],
        replies: {
          pass: ['Thank you, everything is correct. Eleven distributors get a commission this quarter...', 'The three that are exactly on a limit are right too: UD Jalak Sentosa, UD Murai Niaga and CV Rangkong Lestari. So nobody will call me...', { sys: '30 minutes later' }, 'One of them did call. He only wanted to say thank you, and it took 20 minutes...'],
          frozen: 'CV Kutilang Abadi has more sales now, and one target was corrected, but your column has not changed. Please let the formula read both files...',
          typed: 'These amounts are typed. They will be wrong when a target changes, so please use a formula...'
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
        intro: ['Good afternoon, {name}. There are ten new orders on my desk, and every one of them says "urgent". I have to decide which ones we can send.', 'The orders are in <b>persetujuan_order.xlsx</b>. Our distributors buy from us with a loan from Bank Kenari. So I check their loans first, in the bank\'s file <b>buku_pinjaman.xlsx</b>. Both files are open.', '@file', 'Look for the distributor\'s name in column B of the bank\'s file. Next to it are the limit (the most they may borrow), the outstanding (what they owe now) and the days late.', 'There are three answers: <br><b>HOLD</b> (we wait) if the distributor is <b>more than 60 days late</b>. <br>Also HOLD if what it owes now <b>plus this order</b> (column B of the order file) is <b>more than its limit</b>. <br><b>APPROVE</b> (we send it) if there is no HOLD and it is 0 days late. <br><b>REVIEW</b> (I look at it first) for all the others.', 'Please write the answer in column <b>C</b> of the order file, every row, in capital letters.'],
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
          { code: 'and', formula: '=IF(AND(' + V(4) + '>60,' + V(3) + '+B5>' + V(2) + '),"HOLD",IF(' + V(4) + '=0,"APPROVE","REVIEW"))', title: 'AND needs both tests to be true', plain: 'The rule holds an order when either test is true. That is OR, not AND.', reply: 'UD Cucak Berkah says APPROVE, but with this order it owes Rp 1,000,000 more than its limit. One of the two reasons is enough for a HOLD. So please use <b>OR</b>, not AND.' },
          { code: 'noorder', formula: '=IF(OR(' + V(4) + '>60,' + V(3) + '>' + V(2) + '),"HOLD",IF(' + V(4) + '=0,"APPROVE","REVIEW"))', title: 'The new order is missing', plain: 'The limit test is outstanding plus this order, B5, against the limit.', reply: 'UD Srigunting Utama says APPROVE. It may borrow only Rp 1,500,000 more, and this order is Rp 2,000,000. Please add <b>this order</b> (B5 for the first row) to the outstanding, and then compare it with the limit.' },
          { code: 'swap', formula: '=IF(' + HOLD + ',"HOLD",IF(' + V(4) + '=0,"REVIEW","APPROVE"))', title: 'APPROVE and REVIEW are swapped', plain: '0 days late is APPROVE. The ones paying late, but not more than 60 days and still within the limit, get REVIEW.', reply: 'CV Nuri Makmur is 0 days late, but it says REVIEW. You have APPROVE and REVIEW in the wrong places. <b>0 days late</b> is APPROVE, and the others are REVIEW.' },
          { code: 'atlimit', formula: '=IF(OR(' + V(4) + '>60,' + V(3) + '+B5>=' + V(2) + '),"HOLD",IF(' + V(4) + '=0,"APPROVE","REVIEW"))', title: 'Exactly at the limit is not over it', plain: 'The rule says more than the limit. Use > instead of >=.', reply: 'CV Kutilang Abadi says HOLD, but with this order it owes exactly Rp 50,000,000. That is its limit, and not <b>more than</b> its limit. Please use <b>&gt;</b>, not &gt;=.' }
        ],
        replies: {
          pass: ['Four orders have to wait, three can go today, and I will look at three myself. Thank you.', 'Pak Anton from sales has already telephoned. He asked if CV Bangau Sejahtera could be a REVIEW, because the owner is a good person.', 'I said that our rule does not ask about that. It asks how many days late they are, and the answer is 75.'],
          frozen: 'The bank sent a new loan file this morning. UD Seriti Jaya is now 65 days late, but column C still says REVIEW. The formula must read the loan file.',
          typed: 'These answers are typed, so they do not change when the bank sends a new loan file. A formula, please.'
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
        intro: ['At the end of every year, our bank gives each loan a grade. We call it Kol. It goes from 1, the best, to 5, the worst.', 'Could you grade all the loans in <b>buku_pinjaman.xlsx</b>?', '@file', 'Please write the grade in column <b>H</b>, every row. It depends on the days late in column E: <br>0 days = <b>1</b>. <br>1 to 90 days = <b>2</b>. <br>91 to 120 days = <b>3</b>. <br>121 to 180 days = <b>4</b>. <br>More than 180 days = <b>5</b>.', 'There is one exception: a loan with <b>Y</b> in column F. It is restructured, which means that we made the payments smaller. It is <b>never better than grade 2</b>, so it can be 2, 3, 4 or 5, but not 1.', 'For example, with 0 days late it is a 2. With 130 days late it is a 4, the same as any other loan.'],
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
          { code: 'noflag', formula: '=' + G, title: 'The restructuring rule is missing', plain: 'By days late F104 is a 1, since it pays on time. It is restructured (Y in column F), so Bank Kenari\'s rule lifts it to 2. Wrap the grade: IF(F5="Y", MAX(grade,2), grade).', reply: 'F104 is a 1 here, but it has a Y in column F, so it is <b>restructured</b>. Please add that rule. Its grade is never better than 2.' },
          { code: 'min', formula: '=IF(F5="Y",MIN(' + G + ',2),' + G + ')', title: 'MIN made the bad loans look better', plain: 'MIN keeps the smaller number, so F107 and F114, both grade 4, dropped to 2. Never better than 2 means at least 2: the bigger number, MAX.', reply: 'F107 is 130 days late, so it should be a 4, but here it is a 2. The rule must not make a loan look <b>better</b>. Please take the bigger number, with MAX and not MIN.' },
          { code: 'strict', formula: '=IF(F5="Y",MAX(' + GS + ',2),' + GS + ')', title: 'Exactly 90 days is grade 2', plain: 'Up to 90 includes 90, and up to 180 includes 180. Use <= on every edge, not <.', reply: 'F102 is exactly 90 days late and should be a 2. F114 is exactly 180 days late and should be a 4. Please use <b>&lt;=</b>, which means less than or equal to.' },
          { code: 'flat', formula: '=IF(F5="Y",2,' + G + ')', title: 'A floor, not a fixed grade', plain: 'The rule puts a floor under the grade: at least 2. F107 and F114 are grade 4 by days late and stay 4. Compare the grade with 2 and keep the bigger one.', reply: 'All restructured loans are a 2 here, but F114 is 180 days late and should be a 4. The 2 is only a <b>floor</b>, the lowest number they can get. A 3, 4 or 5 stays as it is.' }
        ],
        replies: {
          pass: ['Thank you, this is correct. Loan F104 is paid on time, but it is restructured, so its grade is 2.', 'Every year somebody asks me why it is not a 1. This year the question came after five minutes.'],
          frozen: 'Last night CV Nuri Makmur became 31 days late and UD Pipit Karya was restructured. Both should be a 2 now, but your grades did not change. The formula must read columns E and F.',
          typed: 'The grades are typed, but the days late change every day. Please use a formula, so the grades change with them.'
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
        intro: ['I\'m writing a report about late loans for the credit committee, the people at our bank who decide about loans. They want the total for each region', 'There are seven regions, so I need one formula that works for all of them. The loans are in <b>buku_pinjaman.xlsx</b>, and my report is <b>memo_risiko.xlsx</b>. Both files are open', '@file', 'In my report, the region is in <b>B1</b>. <b>B2</b> says how many days late is still OK, now 30. I will change both cells, so the formula has to read them', 'In <b>B3</b>, I need the <b>total Outstanding</b> of that region, the money they still owe. Add up only the loans that are <b>more than B2 days late</b>. So a loan that is exactly 30 days late is not in the total', 'In the loan file, Outstanding is column D, Days late is column E and Region is column G', 'If this works, I can have dinner at home tonight'],
        ask: 'Total Outstanding in the region in <b>B1</b>, loans more than <b>B2</b> days late, in <b>B3</b>.',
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
          { code: 'quoted', formula: '=SUMIFS(' + P('D') + ',' + P('G') + ',B1,' + P('E') + ',">B2")', title: 'No facility passed the conditions', plain: 'A total of 0 means nothing matched. Inside quotes, ">B2" compares the days late with the text B2, and B2 with no sign asks for exactly the number in B2. Keep the sign in quotes and join the cell outside: ">"&B2.', reply: 'I get Rp {value}, but CV Kepodang Niaga is 95 days late, so there should be a total. Inside the quotes, B2 is only text for Excel. Put it outside the quotes: "&gt;"&amp;B2' },
          { code: 'region', formula: '=SUMIF(' + P('G') + ',B1,' + P('D') + ')', title: 'Every facility in the region', plain: 'With one condition, every facility in the region is in the total, late or not. Use SUMIFS, where the range to add comes first, and add the pair for days late.', reply: 'Rp {value} is all the loans in Jawa Tengah. UD Seriti Jaya is in there, and it is only 15 days late. Please add the condition <b>more than B2 days late</b>' },
          { code: 'allregions', formula: '=SUMIF(' + P('E') + ',">"&B2,' + P('D') + ')', title: 'Every region', plain: 'That is every late facility in the loan book. Use SUMIFS, where the range to add comes first, and add the region pair, so only the region in B1 counts.', reply: 'Rp {value} is the late loans of all seven regions. Please add a condition for the region, so only the region in <b>B1</b> counts' },
          { code: 'limit', formula: '=SUMIFS(' + P('C') + ',' + P('G') + ',B1,' + P('E') + ',">"&B2)', title: 'That is the limit, not the outstanding', plain: 'Column C is the limit the bank agreed to. What they owe today is Outstanding, column D. The first range in SUMIFS is the one it adds.', reply: 'Rp {value} is the total <b>limit</b>, the most they may borrow. I need what they still owe. That is <b>Outstanding</b>, column D' }
        ],
        replies: {
          pass: ['Nice, it works. In Jawa Tengah, the loans more than 30 days late add up to Rp {value}. It\'s in my report now', 'For the next region I only change two cells, so I can go home early', 'But I want to make one more chart first'],
          frozen: 'I changed B1 to Sulawesi and B2 to 35, and now the total is wrong. Please check two things. The formula has to read B1 and B2. And it has to use <b>"&gt;"</b>, not "&gt;=", because exactly 35 days doesn\'t count',
          typed: 'This total is typed, so it stays the same when I change the region in B1. Can you use a formula that reads B1 and B2?'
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
        intro: [{ who: 'joko', vn: '0:07', t: 'Bayu, the shipping company gave one of my drivers a new price list. The prices went up.' }, 'Thanks, Pak. Then we have to calculate the shipping cost of every sale again', { who: 'nadia', t: 'Mas, the price depends on the area and the product category. The sales file doesn\'t have those two' }, 'They are in two other files. Look for the distributor in <b>target_2026.xlsx</b> to get its <b>Area</b>. Look for the product code (SKU) in <b>master_produk.xlsx</b> to get its category', '@file', 'The new price list is <b>tarif_kirim.xlsx</b>, a table. The areas are in A5:A11, from top to bottom. The categories are in B4:E4, from left to right. Inside are the rates, the price for one carton', '<b>@{name}</b> please fill column <b>E</b> with the shipping cost, every row: <b>cartons × the rate where that Area and that category cross</b>. All the files are open'],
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
          { code: 'approx', formula: '=D5*INDEX(' + TBL + ',MATCH(' + AREA + ',' + REG + '),MATCH(' + CAT + ',' + HDR + '))', title: 'Each MATCH needs its 0', plain: 'Without the 0, MATCH assumes the list is sorted A to Z. The rate card is not sorted, so the practice sheet finds nothing (#N/A), and desktop Excel can land on a wrong rate without any warning. End both MATCHes with ,0. Both 0s already there? Then check that the VLOOKUPs bring back the Area (column 2) and the category (column 3), and that every range keeps its $.', reply: 'Column E says #N/A. Excel thinks the price list is sorted from A to Z, and it isn\'t. Please write <b>,0</b> at the end of both MATCHes, so Excel looks for exactly the same word' },
          { code: 'swap', formula: '=D5*INDEX(' + TBL + ',' + COL + ',' + ROW + ')', title: 'Row first, then column', plain: 'INDEX takes the row number first and the column number second. The regions are the rows and the categories are the columns. Here the category went in as the row and the region as the column. A region past the 4th column gives #REF!, and the other lines read the wrong box, unless the two numbers happen to be the same. If the order is right, check that the categories are $B$4:$E$4, the same columns as the rates $B$5:$E$11.', reply: 'Some rows say #REF!, because two parts of INDEX are in the wrong order. First comes the <b>row</b>, the area. Then comes the <b>column</b>, the category' },
          { code: 'shift', formula: '=D5*INDEX(' + sheetRef(BK, SHEET11.Tarif.book, 'Tarif') + '$A$5:$E$11,' + ROW + ',' + COL + ')', title: 'The ranges do not line up with the rates', plain: 'INDEX counts rows and columns from the top-left box of its own range. The rates are $B$5:$E$11. Start INDEX at column A or at row 4 and every read moves one box, so some lines land on a region name or a heading (#VALUE!). Keep the regions on the same rows, $A$5:$A$11, and the categories in the same columns, $B$4:$E$4.', reply: 'Some rows say #VALUE!, because your INDEX table includes the names of the areas or the categories. The rates start at <b>B5</b>, so the table is $B$5:$E$11' },
          { code: 'rate', formula: '=INDEX(' + TBL + ',' + ROW + ',' + COL + ')', title: 'That is the rate for one carton', plain: 'INDEX gives the rate per carton. Multiply it by the cartons in D5.', reply: 'Rp {value} is the cost of one carton, but the first row has 53 cartons. Please multiply it by the <b>cartons</b> in column D' }
        ],
        replies: {
          pass: ['Good, every row has its shipping cost. The numbers come from four files, and one formula was enough', 'By the way, who made the sticker of Pak Joko in this group? It\'s really good', { who: 'nadia', t: 'I did, Mas. I also made one for "sorry"' }, { who: 'nadia', st: 'maaf' }, { who: 'joko', vn: '0:04', t: 'Don\'t delete mine, Mbak. I use it every day.' }],
          frozen: 'The rates for Sumatera and Sulawesi went up again this morning, but column E still has the old costs. The formula has to read the rates from tarif_kirim.xlsx',
          typed: 'These costs are typed, so they are wrong when the rates go up again. Please use a formula'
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
      intro: ['When our distributors pay their loan late, the bank charges a late fee. Before I approve more orders, I would like to know the fee of each distributor.', 'The loans are in <b>buku_pinjaman.xlsx</b>. Column D is the outstanding, what they still owe. Column E is the days late.', '@file', 'The first 7 days late are free. The bank calls them grace days. So a loan that is 15 days late pays for 15 − 7 = 8 days.', 'Late fee = <b>outstanding × the fee per day late (%) ÷ 100 × the days late beyond the grace days</b>. Please write it in column <b>H</b>, every row.', 'The fee has two limits: <br>It is never below 0. A loan that is 3 days late pays 0. <br>It is never above the <b>fee cap</b>, the most that the bank charges.', 'The grace days, the fee % and the fee cap are on the second sheet, <b>Aturan</b>, which means rules. Please read them from there, because the bank often changes them.'],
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
        { code: 'nomax', formula: '=MIN(Aturan!$B$7,D5*Aturan!$B$6/100*(E5-Aturan!$B$5))', title: 'On-time loans get a negative fee', plain: 'A loan with fewer days late than the grace days gives a minus fee. Wrap the fee in MAX(0, ...) so it never goes below 0.', reply: 'F101, CV Nuri Makmur, has a fee of <b>minus</b> Rp 231,000, but it is not late at all. The fee should be 0. Please use <b>MAX(0, ...)</b>, with your own formula in the place of the dots.' },
        { code: 'nocap', formula: '=MAX(0,D5*Aturan!$B$6/100*(E5-Aturan!$B$5))', title: 'Some fees went over the cap', plain: 'Very late loans pass the cap in Aturan!$B$7. Take the smaller of the cap and the fee with MIN.', reply: 'F109, CV Tekukur Rejeki, has a fee of Rp 19,107,000, but the highest fee is <b>Rp 5,000,000</b>. Please take the smaller of the two with <b>MIN</b>.' },
        { code: 'nograce', formula: '=MIN(Aturan!$B$7,MAX(0,D5*Aturan!$B$6/100*E5))', title: 'The grace days were charged too', plain: 'Only the days beyond the grace days count. Subtract Aturan!$B$5 from the days late in E5.', reply: 'F106, UD Seriti Jaya, is 15 days late and pays for all 15 days here. The first 7 days are free. Please subtract the <b>grace days</b> from the days late.' },
        { code: 'nodollar', formula: '=MIN(Aturan!B7,MAX(0,D5*Aturan!B6/100*(E5-Aturan!B5)))', title: 'The rule cells slid down', plain: 'Copied down, Aturan!B5 became Aturan!B6, then B7, and below the rules the cells are empty. Pin them with $: Aturan!$B$5, Aturan!$B$6, Aturan!$B$7.', reply: 'Every fee is 0 here, but CV Kepodang Niaga is 95 days late. The Aturan cells moved down when you copied the formula. Please click each one in the formula and press <b>F4</b>. That locks it with <b>$</b>.' }
      ],
      frozenTry: '=MIN(Aturan!$B$7,MAX(0,D5*0.1/100*(E5-Aturan!$B$5)))',
      replies: {
        pass: ['Thank you. Five distributors have the highest fee, Rp 5,000,000.', 'CV Kepodang Niaga gets three messages today: a commission from Pak Anton, a late fee from the bank, and an order that has to wait. All three are right.', 'Pak Joko, who plans our trucks, has asked me if their order may leave. Most of the time I hear about it after the truck has left.'],
        frozen: 'The bank changed all three rules this morning: 5 grace days, 0.15% a day and a cap of Rp 4,000,000. Your fees still follow the old rules. Please read them from the Aturan sheet.',
        typed: 'These fees are typed. They will be wrong when the bank changes its rules, and it often does. A formula, please.'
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
        intro: ['I have one last request this year. Our credit committee is waiting for the <b>watch list for 2027</b>, the distributors that we have to watch next year.', 'Please make it in <b>real Excel</b>, with two files. The sales are in <b>ringkasan_q4.xlsx</b> and the loans are in <b>buku_pinjaman.xlsx</b>. Please download both and open both.', '@file', 'A distributor is <b>WATCH</b> when both of these are true: <br>It is <b>more than 30 days late</b>. <br>Its outstanding, what it still owes, is <b>more than half of its Q4 net sales</b>. <br>Everything else is <b>OK</b>.', 'The Q4 net sales are in column B of ringkasan_q4.xlsx. The days late and the outstanding are in the loan file. The rows there are in another order, so look for each distributor <b>by name</b>.', 'Write the formula in <b>C5</b> of ringkasan_q4.xlsx and copy it down to <b>C18</b>. Please use capital letters for WATCH and OK.', 'Then save ringkasan_q4.xlsx and upload it here. After that, we can both go home.'],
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
        rowReply: 'Row {row} says {got}, but {key} should be {want}. Please look for {key} by name in the loan file, then check its days late and its outstanding.', keyCol: 'A',
        replies: {
          pass: ['Thank you. Six distributors are WATCH and eight are OK. I have sent the list to the committee.', 'CV Kutilang Abadi is 45 days late, but it owes only about a third of its Q4 sales. That is why it is OK.', 'Only one lamp is still on at my office, and it is mine. I am turning it off now. Happy new year.'],
          wrong: '',
          typed: 'The answers in C5 to C18 are typed. They will be wrong when the loan file changes. Please write one formula in C5 and copy it down.'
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
        'Yesterday I paid for lunch for <b>nine people</b>. Now I want to tell everyone how much they owe me, but I haven\'t calculated it yet',
        { who: 'nadia', t: 'Kak, I only have Rp 500 coins. Can you round the amount?' },
        'Sure, I\'ll round it for everyone. Then it\'s easy to pay',
        '@file',
        '<b>@{name}</b> please fill column <b>D</b> for every name. Take the price and add <b>5% service</b> (B1). Then add <b>10% tax</b> (B2) on the price <b>plus</b> the service',
        'At the end, always round it <b>up</b> to the next <b>Rp 500</b>. So 30,030 becomes 30,500',
        'I\'m asking you because you didn\'t eat with us. Nobody can say you made your own lunch cheaper'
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
        { code: 'noround', formula: '=C5*(1+$B$1)*(1+$B$2)', title: 'Not rounded yet', plain: 'The rate part is right. Wrap it in CEILING(…, 500) so every amount ends on a coin people have.', reply: 'Rp {value} is not rounded yet, so nobody can pay it in cash. Please round it <b>up</b> to the next 500' },
        { code: 'flat', formula: '=CEILING(C5*(1+$B$1+$B$2),500)', title: 'The service was not taxed', plain: 'Adding 5% and 10% taxes the food only. Multiply by (1+$B$1), then by (1+$B$2).', reply: 'Yoga owes 48,500 here, but it should be 49,000. The tax is on the <b>service too</b>. So first add the service, and then the tax' },
        { code: 'nearest', formula: '=MROUND(C5*(1+$B$1)*(1+$B$2),500)', title: 'Some went down', plain: 'MROUND goes to the nearest 500, and that can be lower. CEILING only goes up.', reply: 'Wulan owes 30,030, but here it became 30,000. We always round <b>up</b>, so it should be 30,500' },
        { code: 'slid', formula: '=CEILING(C5*(1+B1)*(1+B2),500)', title: 'The rates slid down', plain: 'Copied down, B1 and B2 became B2 and B3, then B3 and B4. Pin them: $B$1 and $B$2.', reply: 'The first row is right, but the rows below it are wrong. B1 and B2 moved down when you copied the formula. Please lock both with <b>$</b>: $B$1 and $B$2' }
      ],
      replies: {
        pass: ['Thanks! I sent everyone their amount. Yoga, your ayam pop is Rp 49,000', { who: 'yoga', t: 'I already paid you' }, 'I didn\'t get anything, Yoga', { who: 'yoga', t: 'I mean, I was going to' }],
        frozen: 'I read the receipt wrong, so I changed the service, the tax and two prices in the sheet. Column D is still the same. In the formula, please click the cells, don\'t type the numbers',
        typed: 'Did you type these? There is always somebody whose order was written down wrong. Please use a formula, then the amount changes with it'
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
        'Hi {name}, I\'m Wulan from HR. The managers asked me for a report: how many minutes late was each person?',
        'The machine at the door only saves the time when you came in. That is column C. We have to calculate the minutes ourselves',
        '@file',
        'The start time is in <b>B1</b>. Up to 10 minutes late is still OK. We call that the grace, and it is in <b>B2</b>',
        'Please fill column <b>D</b> for every name. If someone came early, or not later than the grace, write <b>0</b>. Exactly 10 minutes late is also 0',
        'If someone came after the grace, count <b>every minute from the start time</b>. I was 11 minutes late myself, so my number is 11, not 1'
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
        { code: 'aftergrace', formula: '=MAX(0,(C5-$B$1)*1440-$B$2)', title: 'Counted from the end of the grace', plain: 'The grace decides who counts as late. Once someone is late, the minutes run from the start time in B1.', reply: 'Yoga has 18 minutes here, but he came in 28 minutes after the start time. If someone is later than the grace, we count <b>from the start time</b>' },
        { code: 'nograce', formula: '=MAX(0,(C5-$B$1)*1440)', title: 'The grace is missing', plain: 'Someone who is exactly 10 minutes late is still inside the grace. Test against B1 plus the grace first.', reply: 'Tika has 10 minutes here. That is exactly the grace, so it should be <b>0</b>. Please use IF: the minutes for people who came after the grace, and 0 for everyone else' },
        { code: 'days', formula: '=IF(C5>$B$1+$B$2/1440,C5-$B$1,0)', title: 'That is a fraction of a day', plain: 'Subtracting two times gives days. Multiply by 1440 for minutes.', reply: 'It says I was 0.01 late. Excel counts time in <b>days</b>, and one day has 1,440 minutes. Please multiply it by 1,440' },
        { code: 'early', formula: '=(C5-$B$1)*1440', title: 'Early people got a minus', plain: 'Without a test, coming in early gives a negative number. Use IF, with 0 for anyone inside the grace.', reply: 'Bu Ratna has {value} minutes, because she came in early. If someone is early, it should be <b>0</b>' }
      ],
      replies: {
        pass: ['Thank you! I sent the report to all the managers. My own name is in it too', 'The rule is that everyone who was late has to talk to HR. So this afternoon I have to talk to myself'],
        frozen: 'I changed B1 to 08:15 and B2 to 5 minutes, but column D still follows the old rule. In the formula, please click B1 and B2, don\'t type the numbers',
        typed: 'Did you type these one by one? People come in at a different time every day. A formula please, then it works tomorrow too'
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
        'Hi, this is Wulan from HR. I\'m calculating the overtime of the warehouse team. They worked two nights to count all the stock, and the salary team needs their hours before 11',
        'Asep came in at 18:00 and left at 02:00. That is 8 hours, but my sheet says <b>minus 16 hours</b>, because he left on the next day',
        '@file',
        'Please calculate how many hours each person worked, from In to Out. Fill column <b>E</b>, every row, with a number like 4.5. That means four and a half hours',
        'Most people left <b>after midnight</b>, but some left before midnight. The formula has to be right for both',
        'Bayu from the warehouse says they found all the stock. They also found Asep, asleep on the noodle boxes'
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
        { code: 'negative', formula: '=(D5-C5)*24', title: 'Midnight turned it negative', plain: 'When Out is after midnight it is a smaller number than In. MOD(D5-C5, 1) adds the missing day.', reply: 'I still see {value} hours for Asep, because he left <b>the next day</b>. Please try MOD. It can calculate hours past midnight' },
        { code: 'abs', formula: '=ABS(D5-C5)*24', title: 'The minus is gone, the hours are wrong', plain: 'ABS turns −16 into 16. The shift was 8 hours, the rest of the day. Use MOD, or add 1 day when Out is before In.', reply: '{value} hours for Asep is too much. From 18:00 to 02:00 is only <b>8 hours</b>. It\'s not enough to take away the minus, so please try MOD' },
        { code: 'days', formula: '=MOD(D5-C5,1)', title: 'That is a part of a day', plain: 'MOD gives days. Multiply by 24 for hours.', reply: 'It says {value} for Asep, because Excel counts time in days. One day has 24 hours, so please multiply it by 24. Then it is in <b>hours</b>' }
      ],
      replies: {
        pass: ['The salary team has the hours now, and it\'s not even ten o\'clock. Thank you!', 'Asep says thank you too. He also says the noodle boxes are very soft'],
        frozen: 'Two people corrected their times. Asep left at 03:00 and Slamet came in at 18:00, but your hours are still the same. The formula has to read In and Out in every row',
        typed: 'Did you calculate these yourself? There is always somebody who corrects their time later. Can it be a formula?'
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
        'Kak, this is Reza from sales in Bandung. A shop owner sent me his order by chat, and I need the number of cartons from every message',
        'He sent a new message every time he remembered a product. So now there are ten messages, and I put them all in the file',
        '@file',
        'Please fill column <b>C</b> with the number of cartons in each message. The messages are in Bahasa, and there a carton is called <b>dus</b>',
        'Take only the number <b>right before the word dus</b>. For example, "toko 2, kopi susu 24 dus" gives 24. The 2 is the number of the shop, so we don\'t need it',
        'It has to be a <b>real number</b>. If it is still text, I can\'t add it up',
        'The shop owner is sitting in front of me and waiting for the total. Until then, I smile and nod'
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
      requires: [{ re: /VALUE\s*\(|--|[*\/]\s*1\b|\+\s*0\b|\b1\s*\*|\b0\s*\+|\b(INT|ROUND|ABS|SUM|SUMPRODUCT)\s*\(/i, title: 'Right digits, still text', plain: 'A piece cut out of a text is still text, even when it looks like a number. SUM skips text, so the total would be 0. Wrap the formula in VALUE( ).', reply: 'The numbers look right kak, but for Excel they are still text. When I add them up, the total is <b>0</b>. Please make them numbers with VALUE' }],
      traps: [
        { code: 'twodigits', formula: '=VALUE(MID(B5,FIND(" dus",B5)-2,2))', title: 'Two characters is not always enough', plain: 'This takes the 2 characters before " dus". 100 becomes 00 and 250 becomes 50. Cut at the last space instead, then the length does not matter.', reply: 'The order of 100 cartons became <b>0</b>, and the one of 250 became 50. Your formula takes only two digits. Please take the whole number, even when it has three digits' },
        { code: 'words', formula: '=TEXTBEFORE(B5," dus")', title: 'The words are still in front', plain: 'That is everything before " dus". Now keep the part after the last space: TEXTAFTER(…, " ", -1).', reply: 'I get "{value}", so the name of the product is still there. I only need the <b>number</b> right before the word dus' },
        { code: 'firstspace', formula: '=TEXTAFTER(TEXTBEFORE(B5," dus")," ")', title: 'Cut at the first space', plain: 'Without −1, TEXTAFTER cuts at the first space. −1 starts from the end and cuts at the last one.', reply: 'I get "{value}", because only the first word is gone. Please cut at the <b>last</b> space before the number' }
      ],
      replies: {
        pass: ['Thank you kak! The total is 513 cartons. I read it to the shop owner', 'He was shocked. "That\'s a lot. Who ordered all that?"', 'I looked at him and said nothing'],
        frozen: 'The shop owner changed two of his messages, and I changed them in the sheet too. Column C is still the same. The formula has to read the message in every row',
        typed: 'Did you read all ten and type the numbers? He is still sending new messages, kak. With a formula, I only have to add a row'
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
        { vn: '0:12', t: 'Hello, this is Pak Joko. I plan the trucks. Tomorrow we deliver to nine areas, and I don\'t know how many trips each area needs.' },
        '@file',
        { vn: '0:11', t: 'The cartons for each area are in column C. In <b>B1</b> you see how many cartons one truck can take. Not one carton more.' },
        { vn: '0:15', t: 'Please write the number of <b>trips</b> in column <b>D</b>, for every area. Whole numbers, and always round up. If ten cartons are left over, that is one more trip.' },
        { vn: '0:05', t: 'I can\'t send half a truck. Where would the driver sit?' }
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
        { code: 'round', formula: '=ROUND(C5/$B$1,0)', title: 'Small leftovers disappeared', plain: 'ROUND goes down when the leftover is under half a truck. Those cartons still need a trip, so use ROUNDUP.', reply: { vn: '0:09', t: 'Sukabumi has zero trips here, but it has twelve cartons. A few cartons are also one trip. Please round up.' } },
        { code: 'plusone', formula: '=INT(C5/$B$1)+1', title: 'One trip too many when it fits exactly', plain: '540 cartons fill exactly 3 trucks. INT + 1 makes it 4. ROUNDUP leaves an exact fit alone.', reply: { vn: '0:08', t: 'Bekasi has four trips here, but its cartons fill exactly three trucks. When it is exact, please don\'t add another trip.' } },
        { code: 'raw', formula: '=C5/$B$1', title: 'Not whole trips yet', plain: 'The division gives parts of a truck. Wrap it in ROUNDUP(…, 0).', reply: { vn: '0:07', t: 'Cikarang has two point something trips. A truck can\'t do that. Please round it up to a whole number.' } },
        { code: 'slid', formula: '=ROUNDUP(C5/B1,0)', title: 'B1 slid down', plain: 'Copied down, B1 became B2, which is empty, so row 6 divides by zero. Pin it: $B$1.', reply: { vn: '0:09', t: 'Bekasi has a number, but all the areas below it are broken. B1 moved down when you copied the formula. Please lock it with the dollar sign.' } }
      ],
      replies: {
        pass: [{ vn: '0:06', t: 'Twenty-three trips. Thank you. Now I can make a plan for the drivers.' }, { vn: '0:08', t: 'Yoga from the office says Sukabumi is close, he saw it on the map. The map has never driven a truck.' }, { vn: '0:10', t: 'I will drive to Sukabumi myself. It\'s only twelve cartons, but there is a lady who always waits for them in front of her shop. I will bring her some bread.' }],
        frozen: { vn: '0:10', t: 'Tomorrow we use a smaller truck, so I changed B1. But your trips are still for the big truck. Please let the formula use B1.' },
        typed: { vn: '0:08', t: 'Did you count this yourself? The cartons can still change until five o\'clock. Please use a formula.' }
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
        'GOOD MORNING {name}. HENDRA FROM GENERAL AFFAIRS HERE. I MANAGE THE MEETING ROOMS. PLEASE FIND THE BOOKINGS THAT OVERLAP: SAME ROOM, SAME TIME',
        'LAST WEEK TWO TEAMS CAME TO THE SAME ROOM AT THE SAME TIME. NOBODY WANTED TO BE RUDE, SO THEY HAD ONE MEETING TOGETHER',
        '@file',
        'THERE ARE THREE ROOMS AND ELEVEN BOOKINGS. COLUMN A IS THE ROOM, C IS THE START TIME AND D IS THE END TIME',
        'PLEASE FILL COLUMN <b>E</b>. IF THE <b>SAME ROOM</b> HAS TWO BOOKINGS AT AN <b>OVERLAPPING TIME</b>, EVEN FOR A FEW MINUTES, WRITE <b>CLASH</b> ON BOTH. IF NOT, WRITE <b>OK</b>',
        'IF ONE ENDS AT 10:30 AND THE NEXT ONE STARTS AT 10:30, THAT IS <b>OK</b>',
        'THERE IS CAKE IN THE PANTRY. PLEASE TAKE SOME. THANK YOU'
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
        { code: 'touch', formula: '=IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,"<="&D5,$D$5:$D$15,">="&C5)>1,"CLASH","OK")', title: 'Touching is not a clash', plain: '<= and >= also count a booking that starts exactly when another ends. Use < and >.', reply: 'TIKA ENDS AT 10:30 AND YOGA STARTS AT 10:30. THAT IS OK, BUT IT SAYS CLASH. PLEASE USE &lt; AND &gt;, WITHOUT THE EQUAL SIGN' },
        { code: 'self', formula: '=IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,"<"&D5,$D$5:$D$15,">"&C5)>0,"CLASH","OK")', title: 'Every booking found itself', plain: 'Each row overlaps itself, so the count is never 0. A clash is a count above 1.', reply: 'ALL ELEVEN SAY CLASH, BUT NOBODY ELSE HAS BU LESTARI\'S ROOM AT HER TIME. THE FORMULA ALSO COUNTS HER OWN BOOKING, SO SHE GETS 1. ONLY MORE THAN 1 IS A CLASH' },
        { code: 'room', formula: '=IF(COUNTIFS($C$5:$C$15,"<"&D5,$D$5:$D$15,">"&C5)>1,"CLASH","OK")', title: 'The room is missing', plain: 'This compares times across all rooms. Add the pair $A$5:$A$15,A5 so only the same room counts.', reply: 'TIKA IS IN THE MERAK ROOM AND MARIA IS IN THE ELANG ROOM, BUT IT SAYS CLASH. PLEASE COMPARE ONLY BOOKINGS IN THE SAME ROOM' },
        { code: 'samestart', formula: '=IF(COUNTIFS($A$5:$A$15,A5,$C$5:$C$15,C5)>1,"CLASH","OK")', title: 'Only the same start time was checked', plain: 'Two bookings can overlap without starting together. Test that the other one starts before this one ends, and ends after this one starts.', reply: 'EVERYTHING SAYS OK, BUT BAYU STARTS AT 14:00 AND BU RATNA IS STILL IN THAT ROOM. LOOK FOR A BOOKING THAT STARTS BEFORE THIS ONE ENDS, AND ENDS AFTER THIS ONE STARTS' }
      ],
      replies: {
        pass: ['THANK YOU. SIX BOOKINGS HAVE A CLASH, AND I HAVE CALLED ALL SIX PEOPLE', 'FIVE OF THEM SAID THAT THEY BOOKED FIRST. NUMBER SIX IS BU RATNA, OUR FINANCE DIRECTOR. SHE DID NOT HAVE TO SAY ANYTHING'],
        frozen: 'GILANG AND BAYU HAVE MOVED THEIR MEETINGS, BUT COLUMN E STILL SAYS CLASH. THE FORMULA HAS TO READ THE TIMES IN EVERY ROW',
        typed: 'YOU TYPED THESE ONE BY ONE. PEOPLE MOVE THEIR MEETINGS ALL DAY. A FORMULA PLEASE'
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
        'Good afternoon, Maria from Accounting here. Please calculate how much petty cash we have after every line in this file.',
        'Petty cash is the money that we keep in a box at the office. The box now has Rp 20,000 less than the file says. With a balance on every line, I can find out on which day it happened.',
        '@file',
        'The opening balance is in <b>B1</b>. Column C is money in, and column D is money out.',
        'Please write the <b>balance after every line</b> in column <b>E</b>, not only the last one. It is the balance before that line, plus money in, minus money out.'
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
        { code: 'restart', formula: '=$B$1+C5-D5', title: 'Every line starts from the opening balance', plain: 'This forgets the lines above. Add everything from row 5 down to this row: SUM($C$5:C5) and SUM($D$5:D5).', reply: 'The parking line says Rp 1,980,000. But the drinking water, one line above it, is not subtracted yet. Each line must <b>remember the ones above it</b>, from the first line on.' },
        { code: 'noopening', formula: '=SUM($C$5:C5)-SUM($D$5:D5)', title: 'The opening balance is missing', plain: 'The movements are right. The box did not start empty: add $B$1.', reply: 'After the first line you have Rp {value}. That is below zero, and a cash box cannot be below zero. Please start with the opening balance in <b>B1</b>.' },
        { code: 'whole', formula: '=$B$1+SUM($C$5:$C$16)-SUM($D$5:$D$16)', title: 'The final balance, twelve times', plain: 'Both ends of the range are pinned, so every row adds the whole column. Pin the start only: $C$5:C5.', reply: 'Every line says Rp {value}. That is the last balance. I need the balance <b>line by line</b>. In row 5 you add up to row 5, in row 6 up to row 6, and so on.' },
        { code: 'swapped', formula: '=$B$1-SUM($C$5:C5)+SUM($D$5:D5)', title: 'In and out are the wrong way round', plain: 'Money in is added and money out is subtracted.', reply: 'We bought water, and here the balance goes up. <b>Out</b> is money that we paid. Please subtract it.' }
      ],
      replies: {
        pass: ['Thank you. The last balance is Rp 1,293,500, and now the box says the same.', 'The Rp 20,000 was in the box all the time. It was stuck to the lid.', 'We will not talk about this.'],
        frozen: 'I corrected the opening balance and one number in column D. Column E did not change. The formula must read B1 and all the lines, from the first one.',
        typed: 'These are typed. When I correct one line, all the balances below it are wrong. I need a formula.'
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
        'This is Maria from Accounting. I am checking expense claims, the money that we pay back to our people. Some claims were sent more than once, and I want to mark the extra ones.',
        'If we do not mark them, we pay for the same thing twice.',
        '@file',
        'Two claims are the same if the <b>person</b> (column A), the <b>date</b> (B) and the <b>amount</b> (D) are the same. The column "For" does not matter.',
        'Please fill column <b>E</b>. When a claim comes for the first time, write <b>OK</b>. When the same claim comes again below it, write <b>DUPLICATE</b>.',
        'There is one taxi receipt with two photos. The second photo is better, but we still pay only once.'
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
        { code: 'both', formula: '=IF(COUNTIFS($A$5:$A$16,A5,$B$5:$B$16,B5,$D$5:$D$16,D5)>1,"DUPLICATE","OK")', title: 'The first copy is marked too', plain: 'The whole column is pinned, so every copy sees all the others. Let the range end at this row: $A$5:A5.', reply: 'The claim that came first also says DUPLICATE, but we do have to pay that one. Please count from the first row down to this row, not the whole column. <b>First copy: OK.</b>' },
        { code: 'nodate', formula: '=IF(COUNTIFS($A$5:A5,A5,$D$5:D5,D5)>1,"DUPLICATE","OK")', title: 'The date is missing', plain: 'The same person can pay the same price on another day. Add the pair for the date: $B$5:B5,B5.', reply: 'Reza took a taxi on the 5th and another one on the 6th. Those are two different claims. Please check the <b>date</b> too.' },
        { code: 'noperson', formula: '=IF(COUNTIFS($B$5:B5,B5,$D$5:D5,D5)>1,"DUPLICATE","OK")', title: 'The person is missing', plain: 'Two people can pay the same amount on the same day. Add the pair for the name: $A$5:A5,A5.', reply: 'Tika and Reza both paid Rp 85,000 for a taxi on the 5th. They are two different people. Please check the <b>name</b> too.' }
      ],
      replies: {
        pass: ['Four claims go back, and we do not pay them. One of them is from marketing.', { sys: '20 minutes later' }, 'There is a coffee on my desk, from marketing.', 'I asked them for the receipt.'],
        frozen: 'Two amounts were corrected, but column E did not change. The formula must read the name, the date and the amount in every row.',
        typed: 'You typed these one by one. On Friday I get forty more claims. I need a formula.'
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
          'Hi, I\'m Yoga, the brand manager of our coffee, Kopi Sekejap. We\'re going to make one new flavour, and I want to know which one young people like best',
          'We have three: <b>Pandan</b> (a sweet green leaf), <b>klepon</b> (coconut and palm sugar) and <b>jahe</b> (ginger). Yesterday 12 people in the office tried them all and gave each one a score from 1 to 10',
          '@file',
          'Please use only the scores of people who are <b>younger than</b> the age in <b>B1</b>. That is 30 now, and someone who is exactly 30 doesn\'t count',
          'Which flavour has the highest <b>average</b> score from these people? Please show only its <b>name</b> in <b>B2</b>, with one formula and no extra cells',
          'I feel sorry for Reza from sales. Last week he was still 29. Now he is 30, so his scores don\'t count'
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
          { code: 'everyone', formula: pick((c) => 'AVERAGE(' + c + '5:' + c + '16)'), title: 'That is everybody\'s winner', plain: 'AVERAGE takes all the tasters. AVERAGEIFS with B5:B16 and "<"&B1 keeps the younger ones.', reply: '{value} wins if we count the whole office. I need only the people who are <b>younger than B1</b>' },
          { code: 'edge', formula: pick((c) => avg(c, '<=')), title: 'Exactly that age is out', plain: '"<=" lets in people who are exactly the age in B1. "Younger than" is "<".', reply: 'I get {value}, because Reza is counted too, and he is exactly 30. <b>Younger than</b> B1 is &lt;, not &lt;=' },
          { code: 'score', formula: '=MAX(' + ['C', 'D', 'E'].map((c) => avg(c)).join(',') + ')', title: 'That is the score, not the name', plain: 'MAX finds the best average. Look it up with XLOOKUP and return the header from C4:E4.', reply: '{value} is the highest average, but I need the name of the <b>flavour</b>. Please look for that average and show the name above it, from C4 to E4' }
        ],
        replies: {
          pass: ['Thanks! The winner is {value}. It\'s on my slide now, one word on the whole page', 'On the last slide I say thank you to the 12 people who tried the coffee. Gilang from IT asked me to remove his name', 'He says people already ask him about the printer every day. He doesn\'t want them to ask him about coffee too'],
          frozen: 'The directors say that young means under 40, so I changed B1. The winner is still the same. The formula has to read B1',
          typed: 'Did you type the name? Two more people want to try the coffee, so the scores can still change. It has to be a formula'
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
        'Hi, Gilang from IT. I need a list of the software licences that expire soon',
        'This morning the design team couldn\'t open their program. The licence expired on Sunday, and nobody told me',
        '@file',
        'Today\'s date is in <b>B1</b>. I want to look 30 days ahead, and that number is in <b>B2</b>',
        'Find the licences that expire from today up to 30 days from now. The first and the last day count too. Leave out the ones that expired before today',
        'I only need the names, all in <b>B3</b>, with a comma and a space between them',
        'I\'ll send the list to everyone. Then nobody can say they didn\'t know'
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
        { code: 'expired', formula: '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,C5:C16<=B1+B2))', title: 'Expired ones got in', plain: 'This only checks the end of the window. A date before B1 passes too. Add *(C5:C16>=B1).', reply: 'Design tool is on the list, but it already expired on Sunday. Take only licences with a date from <b>B1</b> or later' },
        { code: 'nolimit', formula: '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,C5:C16>=B1))', title: 'No end to the window', plain: 'Everything that is still alive passes. Add *(C5:C16<=B1+B2) to stop at the last day.', reply: 'Payroll is on the list, but it expires in June. The last day is the date in B1 plus the days in <b>B2</b>' },
        { code: 'edges', formula: '=TEXTJOIN(", ",TRUE,FILTER(A5:A16,(C5:C16>B1)*(C5:C16<B1+B2)))', title: 'Both ends count', plain: '> and < leave out the first and the last day. Use >= and <=.', reply: 'VPN is not on the list, but it expires <b>today</b>. The first and the last day count too. Use &gt;= for the first day and &lt;= for the last day' },
        { code: 'separator', formula: '=TEXTJOIN(",",TRUE,FILTER(A5:A16,(C5:C16>=B1)*(C5:C16<=B1+B2)))', title: 'The space is missing', plain: 'The first part of TEXTJOIN is what goes between the names. Make it ", " with a space.', reply: 'The names are right, but there is no space between them. Put a comma <b>and a space</b> between them' }
      ],
      replies: {
        pass: ['Thanks. I sent the list to the office chat', 'Eleven people read it. One replied, and he asked me what a licence is'],
        frozen: 'I changed B1 to next week and B2 to 40 days, but the list is the same. The formula has to read B1 and B2',
        typed: 'You typed the list. Tomorrow the date is different, so make it a formula'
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
        { who: 'nadia', t: 'Mas Bayu, I found old coffee behind rack 4. It expires on 14 February. The new coffee in front of it is good until July' },
        'So people always take the new boxes and forget the old ones. New rule: <b>oldest expiry goes out first</b>. What expires first leaves first',
        '@file',
        '<b>@{name}</b> can you find the batch that has to go out first? A batch is a group of boxes that came in together. The product code (SKU) is in <b>B1</b>',
        'Take the batch with the earliest expiry date that <b>still has cartons</b>. Please put its <b>batch code</b> in <b>B2</b>',
        'I change B1 for every new order, so the formula has to read B1',
        { who: 'joko', vn: '0:04', t: 'I didn\'t put those boxes there. I only drive.' }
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
        { code: 'empty', formula: '=INDEX(SORT(FILTER(A5:D16,B5:B16=B1),3),1,1)', title: 'That batch is empty', plain: 'It has the earliest date and 0 cartons left. Add *(D5:D16>0) to the filter.', reply: '{value} has the earliest date, but there are no cartons left. Please look only at batches that <b>still have cartons</b>' },
        { code: 'othersku', formula: '=XLOOKUP(MINIFS(C5:C16,B5:B16,B1,D5:D16,">0"),C5:C16,A5:A16)', title: 'Same date, other product', plain: 'The date is right, but the lookup finds the first batch with that date, whatever the SKU. Test the SKU and the date together.', reply: '{value} is sambal, not coffee. It has the same expiry date as the coffee. Please check the SKU in B1 too' },
        { code: 'newest', formula: '=INDEX(SORT(FILTER(A5:D16,(B5:B16=B1)*(D5:D16>0)),3,-1),1,1)', title: 'Newest first', plain: '-1 sorts from late to early. Take out ,-1 with its comma and the earliest date is on top.', reply: '{value} is good until July, so that one can wait. Please take the <b>oldest</b> one, with the earliest date' },
        { code: 'firstrow', formula: '=XLOOKUP(B1,B5:B16,A5:A16)', title: 'The first in the list, not the oldest', plain: 'XLOOKUP stops at the first row with this SKU. The list is not sorted by date.', reply: '{value} is only the first one in the file, and the file is not sorted by date. Please look for the earliest <b>expiry date</b>' }
      ],
      replies: {
        pass: ['Good, it\'s batch <b>{value}</b>. It has 18 cartons. We put them next to the door, so they go out first', { who: 'nadia', t: 'Mas, I put a sign on rack 4. It says OLD ONES IN FRONT' }, 'Nice. Who asked you to do that?', { who: 'nadia', t: 'Nobody, Mas. It was my own idea' }, 'Yes, boss', { who: 'bayu', st: 'siap' }],
        frozen: 'The next order is sambal, so I changed B1, and one batch has no cartons left. B2 still says {value}. The formula has to read B1 and the cartons',
        typed: 'Did you type the code? Every order is for another product. Please use a formula that reads B1'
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
        'Our invoices, the bills we send, do not match the money in the bank. I want to know which invoices are not fully paid.',
        '@file',
        'The bank transfers are on the right: the invoice number in column E, the money in column F. Add them up for each invoice, because some were paid in two parts.',
        'Compare that with the invoice amount in column B, and fill column <b>C</b> for every invoice: <br><b>PAID</b> if all the money came in. <br><b>SHORT</b> if only a part came in. <br><b>NOT PAID</b> if nothing came in.'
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
        { code: 'firstonly', formula: '=LET(paid,XLOOKUP(A5,$E$5:$E$15,$F$5:$F$15,0),IF(paid=0,"NOT PAID",IF(paid<B5,"SHORT","PAID")))', title: 'Only the first transfer was read', plain: 'A lookup stops at the first match. INV-3102 paid in two parts. SUMIFS adds them.', reply: 'INV-3102 was paid with two transfers. You counted only one. Add up both.' },
        { code: 'noamount', formula: '=IF(COUNTIF($E$5:$E$15,A5)>0,"PAID","NOT PAID")', title: 'A transfer is not the full amount', plain: 'This checks that something came in, not how much. Compare the sum of the transfers with B5.', reply: 'INV-3104 says PAID, but it still owes Rp 900,000. Compare the transfers with the invoice amount.' },
        { code: 'order', formula: '=LET(paid,SUMIFS($F$5:$F$15,$E$5:$E$15,A5),IF(paid<B5,"SHORT",IF(paid=0,"NOT PAID","PAID")))', title: 'Zero is also less than the amount', plain: 'The first true test wins. An invoice with nothing paid stops at SHORT. Test for 0 first.', reply: 'INV-3103 says SHORT, but it paid nothing. Check first if the total is 0. That is NOT PAID.' },
        { code: 'byamount', formula: '=IF(COUNTIF($F$5:$F$15,B5)>0,"PAID","NOT PAID")', title: 'Matched on the amount', plain: 'Two invoices can have the same amount, and one invoice can be paid in parts. Match on the invoice number.', reply: 'The transfer of 6,900,000 is for INV-3098, not for INV-3104. Look at the invoice number, not at the amount.' }
      ],
      replies: {
        pass: ['Ok. Now I know which ones to ask about.', { sys: '4 minutes later' }, 'It is late. Please go home.'],
        frozen: 'Two transfers were corrected. Column C did not change. The formula must read the transfers.',
        typed: 'This is typed. The transfers change every hour. Use a formula.'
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

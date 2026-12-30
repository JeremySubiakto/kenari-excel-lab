/*
 * The people of Kicau: Rasa Kenari's colleagues, the mentor, and Bank Kenari's team. Everyone here is invented.
 * Each colleague has two pictures in assets/people/: small-<key>.webp for the chat and big-<key>.webp for the card that
 * opens when you tap a face. bg is the tint behind the face while it loads, about is the line they wrote about themselves,
 * and pic says what the big picture shows.
 * Classic script: window.KicauPeople.
 */
(function (root) {
  'use strict';

  const PEOPLE = {
    tika: { name: 'Tika Rahayu', short: 'Tika', role: 'Sales Finance', org: 'Rasa Kenari', bg: '#E4CDB6', about: 'Sorry for the short notice', pic: 'at her busy desk, phone in hand', off: 'Hmm, I don\'t get {value}. Can you check the column and the rows you used?' },
    bayu: { name: 'Bayu Prakoso', short: 'Bayu', role: 'Warehouse Supervisor', org: 'Rasa Kenari', bg: '#C9D4C6', about: 'At the warehouse. Send me a voice note', pic: 'at the loading bay', off: '{value}? I have a different number. Please check the column and the rows' },
    anton: { name: 'Pak Anton', short: 'Pak Anton', role: 'Area Sales Manager', org: 'Rasa Kenari', bg: '#C6CFD5', about: 'On the road... will reply', pic: 'beside his car at a rest stop', off: 'I have a different number, not {value}. Please check the column and the rows...' },
    lestari: { name: 'Bu Lestari', short: 'Bu Lestari', role: 'Credit Control', org: 'Rasa Kenari', bg: '#DDC9D0', about: 'A due date is a date.', pic: 'at her tidy desk with binders', off: 'My answer is not {value}. Would you check the column and the rows, please?' },
    sari: { name: 'Mbak Sari', short: 'Mbak Sari', role: 'Senior Analyst, your mentor', org: 'Rasa Kenari', bg: '#DAD2EE', about: 'Coffee first, then formulas.', pic: 'at her desk, with a coffee and a formula on a card' },
    citra: { name: 'Citra', short: 'Citra', role: 'Head of Collection', org: 'Bank Kenari', bank: true, bg: '#C3CCDA', about: 'The rule first, then the request.', pic: 'in a bank meeting room', off: '{value} does not match my numbers. Please check the column and the rows.' },
    dimas: { name: 'Dimas', short: 'Dimas', role: 'Portfolio Analyst', org: 'Bank Kenari', bank: true, bg: '#C3DBEB', about: 'one more chart', pic: 'at his desk in the bank, two charts behind him', off: 'I calculated it twice, and I don\'t get {value}. Can you check the column and the rows you used?' },
    /* The rest of the office. off is what they say about a wrong number. */
    reza: { name: 'Reza Mahendra', short: 'Reza', role: 'Field Sales, Bandung', org: 'Rasa Kenari', bg: '#F1D6A4', about: 'With a client, back soon', pic: 'outside a small shop, his helmet on the counter', off: 'Kak, I don\'t think it\'s {value}. Can you check the column and the rows again?' },
    yoga: { name: 'Yoga Aditya', short: 'Yoga', role: 'Brand Manager, Kopi Sekejap', org: 'Rasa Kenari', bg: '#D8CCBA', about: 'final_v4_REALLY_FINAL', pic: 'in front of a wall of coffee packs', off: '{value} is different from the number on my slide. Can you check the column and the rows?' },
    maria: { name: 'Maria Simanjuntak', short: 'Maria', role: 'Accounting and Tax', org: 'Rasa Kenari', bg: '#CED7DE', about: 'We close the books on Friday.', pic: 'at the accounts desk, beside her printing calculator', off: '{value} is wrong. Check the column first, then the rows.' },
    wulan: { name: 'Wulan Safitri', short: 'Wulan', role: 'Human Resources', org: 'Rasa Kenari', bg: '#F0D3CE', about: 'Gentle reminder: read the announcement', pic: 'by the notice board, with a box of new lanyards', off: 'Hmm, {value} doesn\'t look right to me. Could you check the column and the rows again?' },
    hendra: { name: 'Pak Hendra', short: 'Pak Hendra', role: 'General Affairs', org: 'Rasa Kenari', bg: '#C3D9D1', about: 'PRINTER ON FLOOR 3 IS ALIVE AGAIN', pic: 'in the supply room, with the snacks for the meeting', off: '{value} IS NOT THE NUMBER I HAVE. PLEASE CHECK THE COLUMN AND THE ROWS. THANK YOU' },
    nadia: { name: 'Nadia Putri', short: 'Nadia', role: 'Intern, Sales Finance', org: 'Rasa Kenari', bg: '#E4D5A6', about: 'Sorry if I reply late', pic: 'at the corner desk by the photocopier', off: 'Sorry kak, I don\'t get {value}. Can you check the column and the rows? Maybe I am the one who is wrong' },
    gilang: { name: 'Gilang Pratama', short: 'Gilang', role: 'IT Support', org: 'Rasa Kenari', bg: '#C7CFD9', about: 'Have you tried a restart?', pic: 'in the server room, headphones around his neck', off: 'It\'s not {value}. Check the column and the rows again' },
    joko: { name: 'Pak Joko', short: 'Pak Joko', role: 'Driver Coordinator', org: 'Rasa Kenari', bg: '#BDD8E3', about: 'Please send me voice notes', pic: 'in the truck yard, recording a voice note', off: '{value}? No, that is not the answer. Please look at the column and the rows again.' },
    ratna: { name: 'Bu Ratna', short: 'Bu Ratna', role: 'Finance Director', org: 'Rasa Kenari', bg: '#D9CFC5', about: 'In a meeting.', pic: 'at her desk, with one sheet of paper', off: '{value} is wrong. Check the column and the rows.' },
    felix: { name: 'Felix Gunawan', short: 'Felix', role: 'Relationship Manager', org: 'Bank Kenari', bank: true, bg: '#C8D9EC', about: 'Lunch with a client', pic: 'in the lobby of Bank Kenari', off: 'Hmm, {value} doesn\'t look right. Can you check the column and the rows again?' },
    /* Team chats. lead is who the request comes from when a request does not name one. */
    g_closing: { name: 'Closing Oktober', short: 'Closing', group: true, lead: 'tika', members: ['tika', 'maria', 'ratna', 'bayu', 'anton'], org: 'Rasa Kenari' },
    g_gudang: { name: 'Gudang Cibitung', short: 'Gudang', group: true, lead: 'bayu', members: ['bayu', 'joko', 'nadia'], org: 'Rasa Kenari' },
    g_lunch: { name: 'Makan Siang Lt. 3', short: 'Makan Siang', group: true, lead: 'tika', members: ['tika', 'yoga', 'nadia', 'gilang'], org: 'Rasa Kenari' },
    g_info: { name: 'Info Lantai 3', short: 'Info Lantai 3', group: true, lead: 'hendra', members: ['hendra', 'wulan', 'gilang', 'tika', 'maria', 'ratna', 'yoga', 'nadia', 'bayu', 'reza', 'anton', 'lestari', 'sari'], org: 'Rasa Kenari' },
    g_dua: { name: 'Rasa Kenari x Bank Kenari', short: 'the joint chat', group: true, bank: true, lead: 'citra', members: ['citra', 'dimas', 'lestari', 'anton'], org: 'Rasa Kenari and Bank Kenari' },
    me: { name: 'You', short: 'You', role: 'Junior Analyst', org: 'Rasa Kenari' }
  };

  /* A team chat has no role: its line under the name says who is in it, in the language of the chat. */
  function whoIsIn(w) {
    for (const p of Object.values(PEOPLE)) if (p.group) {
      const names = p.members.map((k) => PEOPLE[k].short);
      p.role = names.length > 4 ? names.slice(0, 3).join(', ') + ' ' + w.and + ' ' + (names.length - 2) + ' ' + w.others : names.join(', ') + ' ' + w.and + ' ' + w.you;
    }
  }
  whoIsIn({ and: 'and', you: 'you', others: 'others' });

  /* The pictures sit next to this script's folder, wherever the page is served from. */
  const here = root.document && root.document.currentScript && root.document.currentScript.src;
  const DIR = here ? new URL('../../people/', here).href : 'assets/people/';
  const picture = (key, size) => DIR + size + '-' + key + '.webp';

  /** A colleague's face. You are your own initial, because nobody here has seen your picture yet. */
  function face(key) {
    if (key !== 'me') return `<img class="face" src="${picture(key, 'small')}" alt="" width="216" height="216" decoding="sync" draggable="false" style="background:${PEOPLE[key].bg}">`;
    const letter = (String(api.me || '').match(/[\p{L}\p{N}]/u) || [''])[0];
    return letter
      ? `<svg viewBox="0 0 40 40" class="face mine" aria-hidden="true"><rect width="40" height="40"/><text x="20" y="20" dy=".355em" text-anchor="middle">${[...letter.toUpperCase()][0]}</text></svg>`
      : '<svg viewBox="-6 -6 36 36" class="face mine" aria-hidden="true"><rect x="-6" y="-6" width="36" height="36"/><use href="#i-user" width="24" height="24"/></svg>';
  }

  /** An avatar: the face, plus a green dot when online, or grey when locked. With card it is a button that opens their card;
      quiet is for places where the name stands right next to it, so a screen reader does not say it twice. */
  function avatar(key, size, opt) {
    const o = opt || {};
    const p = PEOPLE[key];
    const said = o.quiet ? 'aria-hidden="true"' : `role="img" aria-label="${p.name}${p.group ? ', team chat' : ''}"`;
    if (p.group) return `<span class="av grp${o.dim ? ' dim' : ''}" style="--s:${size}px" ${said}><i class="g1">${face(p.members[1])}</i><i class="g2">${face(p.members[0])}</i></span>`;
    if (o.card) return `<button type="button" class="av" style="--s:${size}px" data-card="${key}" aria-label="${p.name}, open their card">${face(key)}</button>`;
    return `<span class="av${o.dim ? ' dim' : ''}" style="--s:${size}px" ${said}>${face(key)}${o.on ? '<i class="on"></i>' : ''}</span>`;
  }

  /* Stickers people made from each other's faces, with the words on them. */
  const STICKERS = { siap: 'SIAP BOS', angka: 'ANGKANYA?', restart: 'UDAH COBA RESTART?', makan: 'POSISI MAKAN', makasih: 'TERIMA KASIH', tika: 'TIKA.', mantap: 'MANTAP...', maaf: 'maaf kak', ngopi: 'NGOPI DULU', final: 'FINAL BANGET', dikit: 'DIKIT LAGI BU', tempo: 'JATUH TEMPO' };
  const sticker = (name) => DIR.replace(/people\/$/, 'stickers/') + name + '.webp';
  /* me is the learner's name, set by the app. */
  const api = { PEOPLE, STICKERS, sticker, face, avatar, picture, whoIsIn, me: '' };
  root.KicauPeople = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/*
 * What the colleagues say in Bahasa, the way people in Jakarta really type it. One entry per request, with the same
 * parts as in missions.js: intro, replies, and the answers to known mistakes (traps, requires, rowReply, gpd).
 * A request without an entry here is told in English. Classic script: window.KicauTalk.
 */
(function (root) {
  'use strict';

  /* about is the line on their card, off is for a wrong number nobody expected. */
  const people = {
    tika: { about: 'maaf ya dadakan', off: 'hmm aku dapetnya bukan {value}. kolom sama barisnya ambil yang mana?' },
    bayu: { about: 'di gudang. VN aja', off: '{value}? beda sm punya sy bos. cek lg kolom sm barisnya' },
    anton: {
      about: 'Di jalan... nanti dibalas...',
      off: '{value}... beda dengan catatan sy... tolong dicek kolom dan barisnya ya...'
    },
    lestari: { about: 'Jatuh tempo ya jatuh tempo.', off: 'Hasil saya bukan {value}. Boleh dicek lagi kolom dan barisnya?' },
    sari: { about: 'Ngopi dulu, baru rumus' },
    citra: {
      about: 'Aturannya dulu, baru permintaannya.',
      off: '{value} tidak sama dengan angka saya. Mohon dicek kolom dan barisnya.'
    },
    dimas: { about: 'satu grafik lagi', off: 'hmm, di sini dapetnya bukan {value}. yang masuk kolom sama baris yang mana?' },
    reza: {
      about: 'lagi di toko, bentar ya',
      off: 'kak, {value} kayaknya bukan deh, beliau geleng2. boleh cek kolom sama barisnya?'
    },
    yoga: {
      about: 'final_v4_BENERAN_FINAL',
      off: '{value} kok beda ya sama yang di deck. Kolom sama barisnya udah bener belum?'
    },
    maria: { about: 'Closing Jumat. Lewat itu masuk bulan depan.', off: '{value} salah. Cek kolomnya. Lalu barisnya.' },
    wulan: {
      about: 'Pengumumannya dibaca ya',
      off: 'Hmm {value} kayaknya belum pas kak. Boleh dicek lagi kolom sama barisnya?'
    },
    hendra: {
      about: 'PRINTER LANTAI 3 SUDAH HIDUP LAGI',
      off: '{value} TIDAK SAMA DENGAN CATATAN SAYA. MOHON DICEK KOLOM DAN BARISNYA YA. TERIMA KASIH'
    },
    nadia: {
      about: 'maaf slow respon',
      off: 'maaf kak, aku dapetnya bukan {value}. kolom sama barisnya bener yang itu ga? bisa jadi aku yang salah'
    },
    gilang: { about: 'udah coba restart?', off: '{value}? bukan itu. cek kolom sama barisnya' },
    joko: { about: 'VN saja ya', off: '{value}? Bukan, bukan itu. Coba dilihat lagi kolom sama barisnya ya.' },
    ratna: { about: 'Rapat.', off: '{value} salah.' },
    felix: { about: 'lagi sama nasabah', off: 'hmm kalo {value}, nasabah saya bisa kaget. boleh cek kolom sama barisnya?' }
  };

  /* Lines that belong to no request. */
  const said = {
    gone: 'Pesan ini telah dihapus',
    typing: 'mengetik…',
    fwd: 'Diteruskan',
    stopped: 'Macronya berhenti di tengah. Kata Excel: <b>{stop}</b>',
    unread: '{n} pesan belum dibaca',
    nextday: 'Besoknya',
    nofile: 'File ini belum bisa dibuka. Yang dikirim file .xlsx yang tadi di-download?',
    nototal: 'Total untuk <b>{miss}</b> belum ketemu. Net sudah di-Sum, Distributor sudah di Rows?',
    rowsays: 'Di baris {row} tertulis {got}. {key} telat {days} hari, jadi menurut aturan kita seharusnya {want}.',
    empty: 'kosong',
    getone: 'Download filenya',
    getmany: 'Download {n} filenya, buka semua di Excel',
    dopivot: 'Insert PivotTable: Distributor di Rows, Sum of Net di Values, lalu simpan',
    dospill: 'Ketik satu rumus di {a} di Excel, isinya turun sendiri, lalu simpan',
    dofill: 'Ketik rumusnya di {a} di Excel, tarik ke bawah sampai {b}, lalu simpan',
    doone: 'Ketik rumusnya di {a} di Excel, lalu simpan',
    sendback: 'Kirim balik filenya',
    torun: 'Yang mau dijalanin',
    did: 'Yang barusan terjadi',
    ran: 'Selesai',
    novars: 'Belum ada variabel',
    typed: 'ngetik',
    cancel: 'kosong (Cancel)',
    macstop: 'Macronya berhenti di sini:',
    days: 'Minggu,Senin,Selasa,Rabu,Kamis,Jumat,Sabtu',
    before: 'sebelum mulai',
    used: 'yang tadi dipake',
    example: 'Contohnya, dibaca per potong',
    seen: 'Pernah liat yang kayak gini?',
    life: 'Gampangnya:',
    result: 'Hasilnya:',
    working: 'Lagi dihitung…',
    presend: 'sebelum dikirim',
    cup: 'Ngopi sama Mbak Sari',
    cupno: 'cangkir ke-{n}',
    noline: 'Kicau nggak bisa jalanin baris itu: ',
    spelling: 'Cek ejaan sama kurungnya.',
    howmany: 'Jadi minggu ini ada berapa yang harus saya telepon?',
    welcome: 'Hai! Kamu analis yang baru ya? Aku tanya tiga hal dulu, abis itu kita keliling kantor',
    coffee: 'Ini kopi ke-{n} aku hari ini, maaf ya kalo aku nguap. ',
    finale: 'Selamat ya {name}. Dari bab 8 sebenernya udah nggak ada yang bisa aku ajarin. Aku diem aja.',
    sari: [
      'Hai {name}! Aku Sari, mejanya dua di kiri kamu. Minggu ini kamu sama aku dulu ya',
      'Di sini gini: nanti ada yang chat, selalu ada filenya, biasanya ada ceritanya juga. Baca dulu ceritanya, klik cellnya buat nyusun rumus, terus kirim balik',
      'Kalo mentok, klik cangkir kopi di sebelah rumusnya, nanti aku ke situ. Sehari maksimal tiga cangkir, kata dokter. Lebih dari itu tetep aku bantu, tapi agak pelan',
      'Yang pertama nanti Tika, Sales Finance. Ngetiknya cepet, jelasinnya belakangan. Anaknya baik kok'
    ],
    citra: [
      'Halo {name}, saya Citra dari Bank Kenari. Hampir semua distributor yang kemarin dihitung itu nasabah kredit kami.',
      'Kata Bu Lestari, macronya dibaca dulu, baru dijalankan. Saya suka orang yang begitu.',
      'Ada daftar penagihan untuk dikerjakan. Dibuka besok pagi saja. Sekarang pulang dulu.'
    ],
    dimas: [
      'selamat ya udah jadi Analyst. aku Dimas, yang pegang portofolio kreditnya',
      'data penjualan di sana sama data pinjaman di sini itu orangnya sama loh, 14 distributor. setauku belum pernah ada yang naro dua2nya sebelahan. nah, kebayang kan'
    ]
  };

  const requests = {
    '1.1': {
      intro: [
        'pagi {name}! aku Tika, Sales Finance. maaf ya baru sejam masuk, mouse aja belum dapet, udah aku todong',
        'orang truknya nanya oktober kita kirim berapa. aku jawab 5 menit ya',
        'itu 20 menit yang lalu',
        '@file',
        'tolong totalin kolom <b>Cartons</b> buat 5 distributor ini, hasilnya di <b>B2</b> ya'
      ],
      replies: {
        pass: ['{value} karton, udah aku kirim ke orangnya', 'dia bales "kok dikit"'],
        frozen: 'ada 2 order batal, barisnya udah aku hapus. totalnya kok diem aja ya, diketik manual?',
        typed: 'eh ini diketik ya? barisnya aku benerin, angkanya ga ikut berubah. jadiin rumus ya'
      },
      traps: {
        net: 'buset {value} karton? gudangnya ga bakal muat. itu <b>Net (Rp)</b> yang kejumlah, aku butuhnya <b>Cartons</b>'
      },
      requires: 'angkanya bener! tapi tadi mba sari lewat, liat cellnya ditambahin satu2, mukanya langsung gitu. pake SUM aja ya'
    },
    '1.2': {
      intro: [
        'halo {name}, sy bayu gudang',
        'file dari tika tulisannya oktober, tp ga ada yg tau itu brp kali kirim',
        '@file',
        '1 baris itu 1x kirim. hitung ada berapa baris, taruh di <b>B2</b> ya',
        'sopir 3 orang udh nungguin dari tadi, nanyain lemburan'
      ],
      replies: {
        pass: [
          '{value} kali kirim. siap, lemburannya sy ajuin hari ini',
          'sopirnya ternyata udh tau dari tadi',
          'katanya ga ada yg nanya'
        ],
        frozen: '2 baris batal udh sy hapus, hasilnya masih {value}. harusnya ikut berkurang bos, pake rumus',
        typed: 'ngitungnya pake jari ya bos? mantap. tp filenya tiap hari ganti, pake rumus aja'
      },
      traps: { summed: '{value} kiriman? truknya cuma 3 bos. itu yg kejumlah kartonnya, sy butuh ada berapa <b>baris</b>' },
      requires: 'angkanya bener bos. tp kata mba sari yg ini pake COUNT, sy jg ga tau knp'
    },
    '1.3': {
      intro: [
        'eh barusan Pak Anton telpon. dari mobil, di speaker',
        'dia mau tau sekali jual tuh biasanya berapa rupiah, per baris. aku tanya buat apa pak, katanya "nanti juga tahu"',
        '@file',
        'filenya sama kayak yang tadi. tolong rata-rata <b>Net (Rp)</b> per baris, di <b>B2</b> ya'
      ],
      replies: {
        pass: [
          'Rp {value} per baris, udah aku terusin',
          'dia bales "Ok..."',
          'titiknya tiga, berarti seneng. kalo dua baru aku deg2an wkwk'
        ],
        frozen: '2 baris yang batal udah aku buang, rata-ratanya jadi aneh. isinya tinggal 18 tapi masih dibagi 20. pake AVERAGE biar dia ngitung sendiri ya',
        typed: 'angkanya masih gerak tiap hari, kalo diketik besok udah beda. jadiin rumus ya'
      },
      traps: {
        total: 'Rp {value} sebaris? itu sebulan penuh kayaknya. kalo sekali jual segitu aku udah minta naik gaji. aku butuh <b>rata-rata</b>nya',
        cartons: '{value}... itu cartons. dia mintanya rupiah, kolom <b>Net (Rp)</b>'
      }
    },
    '1.4': {
      intro: [
        'Siang {name}... sy Anton, Area Sales...',
        'Kamis siang sy makan sate dengan para distributor... masih bingung harus duduk sebelah siapa...',
        '@file',
        'Tolong penjualan yang paling besar di bulan Oktober, dalam rupiah... taruh di <b>B2</b> ya... Thx, Anton'
      ],
      replies: {
        pass: ['Rp {value}... mantap... sekarang sy tahu satenya buat siapa...'],
        frozen: 'Tadi pagi Bu Lestari sdh betulkan beberapa baris... angkanya kok tdk berubah ya... ini diketik?',
        typed: 'Dicari pakai mata ya... sy dulu juga begitu... tapi filenya berubah terus... pakai rumus ya...'
      },
      traps: {
        min: 'Rp {value}... ini yang paling kecil... nanti sy salah duduk... tolong yang <b>paling besar</b> ya...',
        cartons: '{value} ini apa... karton ya... tolong dalam <b>rupiah</b>, kolom Net (Rp)...'
      },
      after: 'Mau tau itu distributor yang <i>mana</i>? Nanti pake XLOOKUP, masih beberapa bab lagi'
    },
    '1.5': {
      intro: [
        { who: 'joko', vn: '0:09', t: 'Bayu, saya sudah di gerbang ini. Bawa truk yang kecil apa yang besar? Ada berapa toko?' },
        'bentar pak',
        { who: 'nadia', t: 'ini campur semua ya mas distributornya' },
        'iya',
        '@file',
        '<b>@{name}</b> nama distributornya di <b>B1</b>. hitung ada berapa baris yang namanya itu, jawabannya di <b>B2</b> ya bos',
        'B1 nya diklik aja, jgn diketik. kmrn ada yg ngetik kurang 1 huruf, hasilnya 0. sopirnya kirain libur'
      ],
      replies: {
        pass: [
          '{target} {value} kali kirim. truk kecil aja pak',
          { who: 'joko', vn: '0:05', t: 'Siap. Saya jalan sekarang, sebelum hujan.' },
          { sys: '40 menit kemudian' },
          'posisi pak',
          { who: 'joko', vn: '0:02', t: 'Posisi makan.' }
        ],
        frozen: 'B1 udh sy ganti jadi {other}, hasilnya masih {value}. klik <b>B1</b> nya bos, namanya jgn diketik',
        typed: 'ngitung manual ya? B1 nya sy ganti terus seharian bos, pake rumus'
      },
      traps: { everyone: '{value} itu semua baris bos. sy butuh <b>{target}</b> doang, yg di B1' },
      requires: 'angkanya bener bos. tp coba pake COUNTIF ya, di sini kepake tiap hari'
    },
    '1.6': {
      intro: [
        { who: 'ratna', t: 'Angka Oktober per distributor.' },
        'dikit lagi Bu',
        { who: 'maria', t: 'Sampai mana?' },
        'judulnya udah',
        { who: 'maria', t: 'Tika.' },
        '<b>@{name}</b> tolongin. nama distributornya di <b>B1</b>, aku butuh total <b>Net (Rp)</b> nya di <b>B2</b>',
        '@file',
        'B1 nya diklik ya, jangan diketik. mau aku ganti2 sampe 5 distributor sebelum Bu Ratna selesai meeting'
      ],
      replies: {
        pass: [
          'jalan! B1 aku ganti {other}, angkanya ikut',
          { who: 'ratna', idle: {  } },
          { who: 'ratna', t: 'Ok' },
          'OK KATANYA',
          'ga pake titik lagi',
          { who: 'maria', t: 'Beliau masih di grup ini.' }
        ],
        frozen: 'B1 udah aku ganti jadi {other}, angkanya ga gerak. namanya diketik di dalem rumusnya ya? klik <b>B1</b> aja',
        typed: 'B1 nya aku ganti tiap setengah menit loh. jangan diketik, harus rumus'
      },
      traps: {
        cartons: '{value}? ini cartons kayaknya. Bu Ratna taunya rupiah, kolom <b>Net (Rp)</b>',
        all: 'Rp {value} itu semuanya digabung. aku butuh <b>{target}</b> aja'
      },
      requires: 'angkanya bener! tapi kata mba sari pake SUMIFS ya, nanti bisa ditambahin syarat lain'
    },
    '1.7': {
      intro: [
        'Selamat sore, {name}. Saya Lestari, Credit Control. Kita belum sempat kenalan. Meja saya yang ada anggreknya.',
        'Order besar harus saya tanda tangani dulu sebelum truknya jalan. Minggu lalu ada satu yang lolos, dan saya tahunya dari sopir.',
        'Kalau baris 5 isinya <b>30 karton atau lebih</b>, mohon ditulis <b>Big</b> di <b>B2</b>. Selain itu <b>Normal</b>.',
        '@file'
      ],
      replies: {
        pass: [
          'Terima kasih. Baris 5 hasilnya {value}, sudah saya catat.',
          'Ke bawahnya nanti saya salin sendiri. Semoga minggu ini saya tahu lebih dulu daripada sopirnya.'
        ],
        frozen: 'Bayu sudah mengoreksi baris 5 menjadi {altD5} karton, tetapi hasilnya masih {value}. Mohon rumusnya melihat ke <b>D5</b>, ya.',
        typed: 'Apakah ini diketik? Kalau baris 5 berubah, hasilnya tidak akan ikut. Mohon dibantu dengan rumus.'
      },
      traps: {
        flipped: 'Hasilnya {value}, padahal seharusnya sebaliknya. Yang ditulis lebih dulu adalah jawaban kalau syaratnya <b>terpenuhi</b>.'
      },
      requires: 'Jawabannya sudah benar. Boleh dibuat dengan IF? Nanti mau saya salin ke bawah.',
      after: 'Satu rumus disalin ke bawah, seribu baris langsung keisi. Itu bab berikutnya'
    },
    '1.8': {
      intro: [
        'Sebelum pulang, boleh saya minta waktunya lima menit?',
        'Tiap Senin saya menandai distributor yang telat satu per satu. Bulan Maret Sari sudah membuatkan macro untuk itu. Sampai sekarang belum pernah saya jalankan.',
        'Saya tidak berani menjalankan yang saya tidak mengerti. Terakhir kali saya coba, printer lantai 4 mencetak dua jam tidak berhenti.',
        '@file',
        'Boleh ditemani menjalankannya, selangkah demi selangkah? Saya perlu tahu <b>ada berapa yang perlu di-review</b>.'
      ],
      replies: {
        pass: [
          '{value}. Sama dengan yang saya tandai di kertas.',
          'Terima kasih, tadi sabar sekali. Hari Senin saya tekan sendiri tombolnya.'
        ],
        wrong: 'Hitungan saya berbeda. Boleh dijalankan sampai langkah terakhir, lalu lihat F1?'
      }
    },
    '2.1': {
      intro: [
        'pagi {name}, udah ngopi belum? kopi di sini jangan diharapin ya',
        'dari kemaren ada yang ganjel. yang suka telat bayar tuh kok kayaknya yang limitnya udah mepet semua',
        'baru feeling sih, belum ada buktinya',
        '@file',
        '<b>Outstanding</b> dibagi <b>Limit</b>, buat semua baris, di kolom <b>I</b>. tulis di <b>I5</b> terus tarik ke bawah ya'
      ],
      replies: {
        pass: [
          'nah kan. CV Kepodang sama UD Srigunting, dua2nya di atas 90%',
          'bentar, aku liatin dulu',
          { sys: '20 menit kemudian' },
          'masih aku liatin'
        ],
        frozen: 'barusan aku update satu Outstanding, kok hasilnya nggak gerak ya. klik <b>E5</b> sama <b>D5</b> aja, angkanya jangan diketik',
        typed: 'oh ini diketik ya? outstandingnya berubah tiap malem, jadi besok pagi udah basi. jadiin rumus ya'
      },
      traps: {
        flipped: 'hah di atas 100% semua? bisa masuk berita kita. kayaknya kebalik deh, harusnya <b>Outstanding</b> dibagi Limit'
      }
    },
    '2.2': {
      intro: [
        'Selamat pagi, {name}. Kebijakan yang baru sudah keluar tadi pagi. Dua halaman, isinya satu kalimat: setiap kredit harus ada cadangannya, untuk jaga-jaga.',
        'Besar cadangannya <b>Outstanding dikali rate di B1</b>.',
        '@file',
        'Kolom <b>I</b>, semua baris. Semuanya memakai B1 yang sama, jadi waktu rumusnya disalin ke bawah, B1 jangan ikut turun.'
      ],
      replies: {
        pass: ['Baik. Rate-nya sudah sama di semua baris.', 'Nanti pasti berubah lagi. Saya tinggal mengganti B1.'],
        frozen: 'Belum makan siang, kebijakannya sudah berubah lagi. B1 sekarang 1.5%, cadangannya masih dihitung 1%. Rumusnya harus mengambil dari <b>$B$1</b>.',
        typed: 'Kalau rate di B1 berubah, tujuh belas baris ini harus diketik ulang semua. Mohon pakai rumus.'
      },
      traps: {
        nodollar: 'Baru baris pertama yang benar. Di bawahnya 0, lalu #VALUE! semua. Waktu disalin ke bawah, B1 ikut turun jadi B2, lalu B3. Mohon dikunci pakai dolar: <b>$B$1</b>.'
      }
    },
    '2.3': {
      intro: [
        'Setiap Senin saya dan tim membahas kredit mana saja yang perlu diperhatikan.',
        'Minggu lalu ada satu nama yang masuk daftar. Saya tanya alasannya. Dijawab, "perasaan saja, Bu".',
        'Jadi mulai sekarang ada aturannya. <b>Review</b> kalau telatnya <b>lebih dari 30 hari</b>, ATAU pemakaian limitnya <b>lebih dari 90%</b>. Salah satu sudah cukup. Selain itu <b>OK</b>.',
        '@file',
        'Kolom I, semua baris. Yang tepat 30 hari belum termasuk.'
      ],
      replies: {
        pass: ['Baik. Yang Review ada tujuh, kami bahas hari Senin.', 'Nama yang minggu lalu itu masuk juga.'],
        frozen: 'Semalam ada dua kredit yang berubah, tetapi statusnya masih yang kemarin. Rumusnya harus membaca kolom F dan E di baris masing-masing.',
        typed: 'Ini diketik satu per satu? Kalau besok ada yang bayar, tulisannya tetap Review. Kasihan nasabahnya. Rumus saja, ya.'
      },
      traps: {
        and: 'UD Pipit Karya telat 95 hari, di sini tertulis {value}. Satu alasan sudah cukup, jadi <b>OR</b>, bukan AND.'
      },
      requires: 'Isinya sudah benar. Rumusnya mohon pakai IF, supaya tim saya bisa membacanya sendiri.'
    },
    '2.4': {
      intro: [
        'Bu Citra udah pegang daftar yang bikin kepikiran. aku mau kebalikannya, biar ada kabar baiknya juga',
        '<b>Healthy</b> kalo telatnya <b>0 hari</b> dan limit yang kepake <b>kurang dari 70%</b>, harus dua-duanya. selain itu <b>Watch</b>',
        '@file',
        'di kolom I lagi, semua baris. yang ketat ya, ini mau aku pajang di slide'
      ],
      replies: {
        pass: ['sip', 'yang Healthy aku kasih slide sendiri, backgroundnya ijo. jarang2 soalnya'],
        frozen: 'ini ada yang baru telat kok masih Healthy. kayaknya rumusnya belum baca dari barisnya deh',
        typed: 'kalo diketik gini, besok ada yang telat pun tulisannya tetep Healthy. slide aku jadi bohong dong. pake rumus ya'
      },
      traps: { or: 'hah yang telat 210 hari kok {value}? sehat dari mana. harus lolos <b>dua-duanya</b>, jadi AND' },
      requires: 'hasilnya udah bener. tapi pake IF ya, biar sama kayak punyanya Bu Citra'
    },
    '2.5': {
      intro: [
        'Setiap kredit di bank ini punya kolektibilitas, disingkat Kol, dari 1 sampai 5. Patokannya berapa hari telatnya:',
        '0 hari = <b>1</b> · sampai 90 = <b>2</b> · sampai 120 = <b>3</b> · sampai 180 = <b>4</b> · lebih dari itu = <b>5</b>',
        '@file',
        'Mohon diisi di kolom I, semua baris. "Sampai 90" artinya hari ke-90 masih masuk 2.'
      ],
      replies: {
        pass: [
          'Semuanya benar, termasuk yang tepat di hari ke-90.',
          'Untuk hari yang satu itu, kami pernah rapat dua jam.'
        ],
        frozen: 'Ada yang kemarin belum telat dan hari ini sudah, tetapi di sini Kol-nya masih 1. Mohon rumusnya membaca <b>Days late</b> di barisnya sendiri.',
        typed: 'Kol-nya jangan diketik, pakai rumus. Yang diketik hanya benar sampai besok pagi.'
      },
      traps: {
        strict: 'Hampir. UD Cucak Berkah telatnya tepat 90 hari, dan <b>sampai 90</b> itu masih Kol 2. Pakai <b>&lt;=</b>.'
      },
      requires: 'Boleh ditulis dengan IFS? Dibacanya urut, sama seperti kebijakannya. Auditor kami senang yang seperti itu.'
    },
    '2.6': {
      intro: [
        'eh lagi iseng nih',
        'kalo semua orang bayarnya kayak bulan ini terus, berapa bulan lagi ya lunasnya',
        '@file',
        '<b>Outstanding</b> dibagi <b>Paid</b>, di kolom I, semua baris. yang bulan ini nggak bayar pasti keluarnya #DIV/0!, di situ munculin <b>No payment</b> aja',
        'udah nggak bayar, pake tanda seru segala'
      ],
      replies: {
        pass: [
          'nah gini kan adem diliatnya',
          'yang No payment aku terusin ke Bu Citra ya. kayaknya beliau udah tau duluan sih'
        ],
        frozen: 'ada yang Paid nya barusan jadi 0, tapi di sini masih keluar angka. harusnya kan No payment. Paid nya diklik ya, jangan diketik',
        typed: 'tiap ada yang bayar angkanya geser, masa mau diketik ulang terus. dirumusin aja ya'
      },
      traps: { flipped: 'lunas dalam {value} bulan? mau dong. kebalik itu, <b>Outstanding</b> yang dibagi Paid' }
    },
    '2.7': {
      intro: [
        'halo {name}, saya Felix, yang ketemu nasabahnya langsung',
        'surat tagihannya harus keluar hari ini, tempat print di bawah jam 3 udah tutup',
        '@file',
        'bunga per bulan = <b>Outstanding × Rate % ÷ 100 ÷ 12</b>, semua baris, di kolom I. dibulatkan ke <b>ribuan terdekat</b> ya',
        'pernah ada surat yang masih pake koma, nasabahnya nelepon saya. yang ditanyain komanya haha'
      ],
      replies: {
        pass: ['sip, saya print sekarang', 'ini orangnya baik2 semua loh kak', 'yang telat juga'],
        frozen: 'semalem ada saldo yang dibetulin kak, bunganya nggak ikut gerak. rumusnya ambil dari barisnya ya, kalo kekirim gini saya yang minta maaf',
        typed: 'saldonya berubah terus kak, kalo diketik suratnya bisa salah. yang ketemu orangnya saya loh. tolong pake rumus ya'
      },
      traps: {
        unrounded: 'Rp {value}? buntutnya masih panjang kak. dibulatkan ke <b>ribuan</b> terdekat ya, biar nasabahnya enak baca',
        digits: 'udah dibulatkan, tapi baru sampe rupiahnya. kalo ke <b>ribuan</b> terdekat, angka terakhir di ROUND nya <b>-3</b>'
      },
      requires: 'angkanya udah bener. pake ROUND ya kak, biar bulan depan saya tinggal ganti filenya'
    },
    '2.8': {
      intro: [
        'lagi nulis memo risiko, ada satu kalimat yang masih bolong. "dari fasilitas ini, ___ di antaranya telat"',
        '@file',
        'tipe fasilitasnya di <b>B1</b>, WC atau TL. hitung ada berapa fasilitas tipe itu yang telat <b>lebih dari 30 hari</b>, jawabannya di <b>B2</b>',
        'B1 nya diklik aja, nanti mau aku ganti2',
        'btw WC itu Working Capital, TL itu Term Loan. minggu pertama di sini aku bingung, kok WC ada limitnya'
      ],
      replies: {
        pass: ['{value}. jadi juga kalimatnya', 'pas udah ada angkanya kok malah serem ya'],
        frozen: 'B1 udah aku ganti jadi TL, hasilnya masih segitu. "WC" nya diketik di dalem rumus ya? klik <b>B1</b> aja',
        typed: 'kalo dihitung manual, begitu B1 aku ganti ke TL ya ngitung lagi dari awal. pake rumus ya'
      },
      traps: {
        onecond: '{value} itu semua yang tipenya sama, yang lancar juga keitung. aku cari yang telat <b>lebih dari 30 hari</b> aja'
      },
      requires: 'angkanya bener. tapi tadi aku dititipin pesen sama Mbak Sari, pake COUNTIFS katanya'
    },
    '2.9': {
      intro: [
        'Rapat komite risiko 40 menit lagi. Mereka membaca halaman pertama, lalu membuka HP.',
        'Jadi di halaman pertama saya taruh satu angka saja. Dari fasilitas yang telatnya <b>lebih dari 30 hari</b>, berapa <b>Outstanding yang paling besar</b>?',
        '@file',
        'Hasilnya di <b>B2</b>.'
      ],
      replies: {
        pass: ['Rp {value}. Saya taruh di halaman pertama.', { sys: '1 jam kemudian' }, 'Tidak ada yang membuka HP.'],
        frozen: 'Daftar telatnya berubah sejak semalam, ada yang baru masuk. Angka ini masih yang kemarin. Mohon diambil langsung dari kolomnya.',
        typed: 'Hari telatnya bertambah terus, tanggal merah juga. Kalau diketik, besok harus dicari lagi. Tolong dihitung dengan rumus.'
      },
      traps: {
        all: 'Rp {value} itu kredit terbesar kami, dan bayarnya lancar. Jangan diganggu. Saya mencari yang terbesar di antara yang <b>telat</b>.',
        minifs: 'Rp {value} itu yang paling kecil di antara yang telat. Saya perlu yang <b>paling besar</b>.'
      }
    },
    '2.10': {
      intro: [
        'treasury minta rata-rata bunga kita. aku kasih rata-rata biasa',
        'dibales "?"',
        'gitu doang',
        'oke aku paham sekarang, pinjaman kecil nggak bisa dianggep sama kayak yang gede',
        '@file',
        'jadi aku butuh weighted average, rata-rata <b>Rate %</b> yang <b>dibobot pake Outstanding</b>. jawabannya di <b>B2</b> ya'
      ],
      replies: {
        pass: ['{value}%, udah aku kirim', 'dibales "."', 'aku anggep lulus'],
        frozen: 'aneh deh, barusan ada saldo yang dikoreksi tapi rata-ratanya nggak geser sama sekali. angkanya diketik di dalem rumus?',
        typed: 'besok saldonya udah beda, nanti aku dikirimin tanda tanya lagi. jangan diketik ya, pake rumus'
      },
      traps: {
        simple: '{value}% itu rata-rata biasa, persis yang bikin aku dapet tanda tanya. di situ pinjaman Rp 50 juta ngaruhnya sama kayak yang gede. yang <b>dibobot</b> ya'
      },
      requires: 'angkanya bener. tapi pake SUMPRODUCT ya, treasury pasti ngecek rumusnya juga'
    },
    '2.11': {
      intro: [
        'Sejak pagi semuanya kita kerjakan di chat. Tim saya bekerja langsung di <b>Excel</b>, jadi yang terakhir ini juga.',
        'Mohon daftar penagihannya di-download, kolom I diisi Kol untuk semua kredit, lalu filenya dikirim kembali ke saya.',
        '@file',
        'Aturannya saya tulis lagi supaya tidak perlu scroll ke atas: 0 hari = 1, sampai 90 = 2, sampai 120 = 3, sampai 180 = 4, lebih dari itu = 5.',
        'Hari ke-90 tetap masuk 2. Rapatnya tidak perlu diulang.'
      ],
      replies: {
        pass: [
          'Sudah saya terima. Lima baris saya hitung sendiri, benar semua, jadi saya berhenti di situ.',
          'Besok di lobi tidak perlu mengisi buku tamu lagi.'
        ],
        wrong: '',
        typed: 'Kol-nya diketik, belum rumus. Hari ini benar, bulan depan belum tentu. Mohon pakai IFS di I5, lalu disalin ke bawah.'
      },
      after: 'Bab 3 isinya nyari data: VLOOKUP, INDEX sama MATCH, terus XLOOKUP. Aku isi kopi dulu ya'
    },
    '3.1': {
      intro: [
        'pagi bos, sopir baru pada masuk hari ini',
        'di kertas ordernya cuma ada kode SKU. td ada yg nanya, KSJ-ARE itu jalan mana',
        'itu kopi',
        '@file',
        'tolong nama produknya ditulis di kolom <b>E</b>, semua order ya. price list yang di kanan lengkap, ada SKU sama namanya'
      ],
      replies: {
        pass: ['udh ada namanya semua. aman', 'sopir yg tadi nanya lg, alamatnya mana', 'bener jg. blm sy kasih'],
        frozen: 'tadi pagi 2 order ganti SKU, namanya masih yg lama bos. SKU nya diklik aja, jgn diketik di dalem rumus',
        typed: 'diketik satu2 ya bos? besok SKU nya ganti, namanya ga ikut. pake rumus aja'
      },
      traps: {
        col: '{value}? itu kategorinya bos. sy butuh <b>nama produk</b>, kolom 2 di price list',
        nodollar: 'yg atas bener, makin ke bawah malah #N/A. pas ditarik ke bawah price listnya ikut turun bos, kunci dulu pake <b>$</b>'
      }
    },
    '3.2': {
      intro: [
        'pagi kak, lagi kosong ga',
        '@file',
        'aku anggep kosong ya wkwk',
        'tiap order nilainya berapa? <b>Cartons</b> dikali <b>Carton price (Rp)</b> dari price list, hasilnya di kolom <b>E</b> ya',
        'harganya jangan diketik, ambil dari price list. marketing kalo ganti harga ga pernah bilang2'
      ],
      replies: {
        pass: [
          'sip, tiap order udah ada nilainya',
          'ada satu order yang lebih gede dari bonus aku setaun',
          'gapapa',
          { sys: '10 menit kemudian' },
          'setaun loh'
        ],
        frozen: 'hadeh, tadi pagi marketing ganti harga lagi. price listnya udah berubah, kolom E nya belom. harganya ambil dari price list ya',
        typed: 'yah ini angka mati. minggu depan harganya ganti lagi, kita ngetik ulang dari atas dong. jadiin rumus ya'
      },
      traps: {
        price: 'Rp {value} buat satu order? itu harga sekarton kayaknya. dikali <b>Cartons</b> dulu ya',
        packs: '{value} itu bukan rupiah deh, kayaknya yang keambil Packs. <b>Carton price (Rp)</b> adanya di kolom 5'
      }
    },
    '3.3': {
      intro: [
        'Halo kak {name}, aku Yoga dari brand, yang megang Kopi Sekejap',
        'Lagi bikin deck, butuh tau order mana aja yang Kopi Sekejap. Tapi di filenya cuma ada kode SKU',
        'Yang KSJ itu kayaknya aku',
        '@file',
        'Tolong isiin <b>category</b> tiap order di kolom <b>E</b>: Noodles, Coffee, Sambal, atau Soap. Kata Mbak Sari pake <b>XLOOKUP</b>, itu yang lebih baru'
      ],
      replies: {
        pass: [
          'Oke masuk, aku filter Coffee aja. Decknya udah aku save, Category_Story_v3_FINAL',
          'Ternyata bener, KSJ itu aku'
        ],
        frozen: 'Ada order yang direvisi, categorynya masih yang lama. Rumusnya udah baca kolom SKU belum ya kak?',
        typed: 'Di agency aku yang lama juga diketik gini, datanya ganti dikit, decknya salah semua. Bisa dijadiin rumus nggak kak'
      },
      traps: { col: '{value} itu nama produknya kak. Yang aku butuh <b>category</b>, adanya di kolom I' },
      requires: 'Hasilnya udah bener. Cuma buat yang ini Mbak Sari mintanya XLOOKUP, aku nggak berani nawar'
    },
    '3.4': {
      intro: [
        { who: 'nadia', t: 'maaf mas, ini ada order yang SKU nya ga ada di price list. aku salah hapus ya?' },
        'bukan nad, itu kopi baru. marketing launching kmrn. sales dikabarin, satpam dikabarin, gudang doang yg kagak',
        { who: 'joko', vn: '0:06', t: 'Terus ini di surat jalannya saya tulis apa? Namanya nggak ada.' },
        '@file',
        '<b>@{name}</b> tolong isi nama produknya lagi, semua order, di kolom <b>E</b>. kalo SKU nya tidak ada di price list, isinya <b>Not in list</b>, jangan #N/A',
        'kalo #N/A nya ikut ke print, nanti sy ditanya lagi itu jalan mana'
      ],
      replies: {
        pass: [
          { who: 'nadia', t: 'oh keluarnya Not in list. berarti bukan aku ya' },
          'dari awal jg bukan nad',
          { who: 'joko', vn: '0:05', t: 'Bayu, di surat jalannya saya tulis Not in list juga?' },
          'jgn pak, tulis kopi aja',
          { sys: '1 jam kemudian' },
          'posisi pak',
          { who: 'joko', st: 'makan' }
        ],
        frozen: 'ada order yg diganti barusan, nama produknya diem aja. rumusnya ambil dari SKU nya ya bos',
        typed: 'jgn diketik bos. kalo marketing launching lagi kita ga bakal dikabarin, pake rumus biar ketauan'
      },
      traps: { nofound: 'baris 9 masih #N/A bos. di XLOOKUP ada tempatnya, bagian ke-4 diisi <b>Not in list</b>' }
    },
    '3.5': {
      intro: [
        'skrg kebailk bos',
        '*kebalik',
        'sopir telp mesinnya ga dimatiin, teriak2 nyebut nama produk. sistem mintanya SKU',
        '@file',
        'nama produknya di <b>B1</b>. SKU nya tolong taruh di <b>B2</b> ya bos',
        'pake INDEX sama MATCH ya. SKU nya di sebelah kiri nama, VLOOKUP ga bisa. laptop gudang udh tua, XLOOKUP ga ada'
      ],
      replies: {
        pass: [
          '{value}. siap bos, udh sy input',
          'td sy tanya marketing, kopi baru kok ga bilang2. katanya udh diemail ke gudang',
          'sy baru tau gudang punya email'
        ],
        frozen: 'yg telp udh ganti orang, B1 udh ganti produk. SKU nya masih yg tadi bos, belum baca <b>B1</b> kyknya',
        typed: 'tiap 10 menit ada yg telp bos, produknya beda terus. kalo diketik ga kekejar, pake rumus'
      },
      traps: { position: '{value}? itu urutannya bos, bukan SKU. masukin ke dalem <b>INDEX</b>, nanti yg keluar SKU nya' },
      requires: 'SKU nya bener, tp di laptop gudang ga jalan bos. belinya aja waktu nadia masih sekolah. pake INDEX sama MATCH ya'
    },
    '3.6': {
      intro: [
        'kak {name}, Reza Bandung. maaf langsung nodong, orangnya udah di depan saya',
        'beliau nanya diskonnya berapa. saya jawab "bentar pak, saya cek di sistem"',
        'sistemnya ya kakak',
        '@file',
        'kategorinya di <b>B1</b> kak. tabel diskonnya yang paling atas, bacanya ke samping, bukan ke bawah. diskonnya berapa persen, taruh di <b>B2</b> ya',
        'saya pura2 scroll dulu hehe'
      ],
      replies: {
        pass: ['{value}% kak, udah saya bacain. beliau manggut2', 'saya utang kopi satu ya. saya catet kok'],
        frozen: 'sekarang beliau nanya yang Sambal kak. B1 udah saya ganti, diskonnya masih sama kayak tadi. rumusnya ambil dari <b>B1</b> ya',
        typed: 'diskonnya ganti tiap kuartal kak, kalo diketik nanti saya salah janji ke orangnya. pake rumus ya, ambil dari tabelnya'
      },
      traps: {
        row: '{value}? itu nama kategorinya lagi kak, kalo itu mah beliau juga udah tau. diskonnya ada di <b>baris 2</b>'
      }
    },
    '3.7': {
      intro: [
        'permisi kak {name}, izin bertanya. aku Nadia yang magang, maaf ganggu ya',
        'Mas Bayu minta diambilin barang di rak. price listnya urut sesuai rak, jadi kalo tau urutannya aku ga perlu ngitung dari ujung lagi',
        '@file',
        'SKU nya di <b>B1</b> kak. dia di <b>urutan</b> ke berapa di price list? taruh di <b>B2</b> ya, kalo ga ngerepotin'
      ],
      replies: {
        pass: [
          'urutan {value}, ketemu kak! makasih banyak yaa',
          'oh iya tadi aku nanya Pak Hendra, kalo mau print A3 gimana. dijawab NAIK LIFT, BELOK KIRI',
          'udah aku ikutin kak, printernya emang di situ sih'
        ],
        frozen: 'kak, B1 nya udah aku ganti SKU lain tapi urutannya tetep sama. itu diketik ya, atau aku yang salah pencet?',
        typed: 'kak, titipan Mas Bayu nambah terus, SKU nya ganti2. boleh pake rumus aja ga? kasian kakaknya kalo ngetik satu2'
      },
      traps: {
        namecol: 'aduh kok #N/A ya kak. kayaknya nyarinya di nama produk, padahal SKU nya di kolom <b>G</b>. udah aku cek dua kali sih, cuma takut aku yang salah'
      }
    },
    '3.8': {
      intro: [
        'Anak sy yang bungsu kasih lihat game di HP... satu tombol dipencet, layarnya ganti semua...',
        'Sy mau yang begitu untuk penjualan...',
        '@file',
        'Di <b>B1</b> nanti sy ketik 1, 2, atau 3... <b>1 untuk total karton, 2 untuk banyaknya order, 3 untuk rata-rata karton per order</b>... yang sy pilih muncul di <b>B2</b> ya... Thx, Anton'
      ],
      replies: {
        pass: [
          'Jalan... sdh sy pencet 1, 2, 3, 1, 2, 3...',
          'Sy kirim videonya ke anak sy... dibalas, "menangnya gimana Pa"...'
        ],
        frozen: 'B1 sy ketik 3... yang keluar masih yang pertama... tolong ikut <b>B1</b> ya...',
        typed: 'Kalau diketik, sy pencet juga tdk ada yang berubah... seperti tombol tutup pintu di lift kita... pakai rumus ya...'
      },
      traps: { order: 'Pilihan 1 keluarnya {value}... sepertinya tertukar... <b>1 itu total karton</b> ya...' },
      requires: 'Sdh jalan... tapi kata Mbak Sari, untuk yang begini ada CHOOSE... pakai itu saja ya...'
    },
    '3.9': {
      intro: [
        'kak jangan ketawa ya',
        'dari maret nama produknya aku copy paste satu2',
        'kalo Pak Anton nanya, kakak ga tau apa2 ya',
        '@file',
        'download filenya, buka di <b>Excel beneran</b>, isi kolom <b>E</b> pake nama produk tiap order. save, terus kirim balik ke sini ya',
        'VLOOKUP, XLOOKUP, INDEX sama MATCH, bebas. rumusnya mau aku print, tempel di monitor'
      ],
      replies: {
        pass: ['namanya bener semua, aku klik satu2 isinya rumus', 'AKU DARI MARET LOH'],
        wrong: '',
        typed: 'lah kakak malah ikutan aku, diketik satu2 wkwk. kolom E nya pake rumus ya, biar ngikut ordernya'
      },
      rowReply: 'baris {row} isinya {got}, padahal SKU {key} di price list itu {want}',
      after: 'Abis ini bab 4, teks sama tanggal: LEFT, MID, TRIM, TEXT, EOMONTH, NETWORKDAYS, terus ngitung telatnya berapa hari'
    },
    '4.1': {
      intro: [
        '{name}. Maria, Accounting. Angka yang waktu itu, Bu Ratna sampai jawab "ok". Bagus.',
        'Di sistem billing lama semuanya jadi satu kolom. <b>3 huruf terakhir</b> di Reference itu kode cabang. BKS artinya Bekasi.',
        '@file',
        'Kode cabangnya taruh di kolom <b>F</b>, semua baris. Mau saya urutkan per cabang sebelum makan siang.'
      ],
      replies: {
        pass: ['Sudah urut. Bekasi cuma satu faktur.', 'Saya telepon Bekasi.'],
        frozen: 'Satu Reference saya koreksi. Cabangnya masih yang lama. Pakai rumus.',
        typed: 'Ini diketik. Koreksi saya masih banyak, kodenya tidak akan ikut. Jadikan rumus.'
      },
      traps: { left: '{value} itu huruf depannya, makanya sama semua. Cabangnya di <b>belakang</b>.' }
    },
    '4.2': {
      intro: [
        'Kode cabang tadi saya kirim ke grup closing. Pak Anton menjawab "Bagus sekali...", Bayu "mantap".',
        'Filenya belum saya lampirkan.',
        'Sekarang nomornya. File yang sama.',
        'Contoh: INV-1023-BKS. Nomor fakturnya <b>4 angka di tengah</b>. Sisanya tidak perlu.',
        '@file',
        'Angkanya saja, di kolom <b>F</b>, semua baris.'
      ],
      replies: {
        pass: ['Rapi.', 'Itu pujian. Kata Tika perlu saya jelaskan.'],
        frozen: 'Tadi pagi ada Reference yang dibetulkan. Di sini masih nomor lamanya. Ambil dari Reference.',
        typed: 'Diketik? Nomornya harus ikut Reference. Pakai rumus.'
      },
      traps: { offbyone: '{value}. Tanda stripnya terbawa. Mulai <b>satu karakter</b> lebih ke kanan.' }
    },
    '4.3': {
      intro: [
        'kak, kata mba sari kalo mau nanya ga usah izin2 dulu',
        'jadi langsung aja ya hehe, file ini berantakan gara2 aku',
        'nama distributornya aku yang ngetik, semuanya. di bus, jalannya bolong2, mana ibu sebelah ketiduran di pundak aku lagi',
        'ada yang spasinya kelebihan, ada yang hurufnya kecil semua, ada yang GEDE SEMUA',
        '@file',
        'bisa minta tolong dirapiin di kolom <b>F</b> ga kak, semua baris? <b>spasi yang kelebihan dibuang, hurufnya KAPITAL semua</b>'
      ],
      replies: {
        pass: [
          'makasii kak, jadi enak diliatnya',
          'barusan Mas Bayu nanya, ini siapa yang beresin, rapi bener',
          'aku bilang sistem'
        ],
        frozen: 'kak, barusan aku ngetik ulang satu nama, kolom F nya ga ikut ganti. bisa pake rumus aja ga?',
        typed: 'besok ada yang mau aku ketik ulang lagi kak, di bus juga. kalo pake rumus jadinya langsung rapi sendiri'
      },
      traps: {
        notrim: 'hurufnya udah kapital semua! tapi spasinya masih ada yang dobel kak, baris 6 tuh. kayaknya pas lewat polisi tidur',
        noupper: 'spasinya udah bersih kak! tapi masih ada yang huruf kecil. bisa <b>KAPITAL</b> semua ga?'
      }
    },
    '4.4': {
      intro: [
        'eh surat tagihan udah mau diprint, tolongin dulu ya sebelum kejadian lagi',
        'bulan lalu di suratnya ketulis 4351200 doang. ga ada Rp, ga ada koma',
        'dipigura sama yang nerima. aku dikirimin fotonya wkwk',
        '@file',
        'di kolom <b>F</b> tolong tiap Amount dijadiin tulisan ya, pake Rp sama koma, semua baris. jadinya kayak gini: <b>Rp 4,351,200</b>'
      ],
      replies: {
        pass: [
          'nah gini dong, baru kayak surat beneran',
          'kalo yang ini mah boleh dipigura',
          { sys: '20 menit kemudian' },
          { st: 'tika' },
          'siapa sih yang bikin stiker ini',
          'yang penting kak maria ga liat'
        ],
        frozen: 'ada 1 amount yang dikoreksi, yang di kolom F masih angka lama. harusnya ikut berubah, pake rumus ya',
        typed: 'angkanya suka dikoreksi sampe detik terakhir sebelum diprint. kalo diketik gini ga ikut, jadiin rumus ya'
      },
      traps: {
        notext: 'Rp nya udah ada, tapi jadinya {value}. angkanya masih dempet semua, kayak yang di foto itu. pake TEXT ya, formatnya "#,##0"'
      }
    },
    '4.5': {
      intro: [
        'siang kak, mau nitip satu. kecil kok',
        'nasabah saya bayarnya lewat virtual account, sistem nyocokinnya dari nomor referensi. kurang satu strip aja uangnya nyangkut seminggu',
        'kalo nyangkut, teleponnya ke saya',
        '@file',
        'referensinya KNR, nomor faktur, kode cabang, dipisah strip: <b>KNR-1023-BKS</b>. di kolom <b>F</b>, semua faktur ya'
      ],
      replies: {
        pass: [
          'masuk semua, nggak ada yang nyangkut',
          'dari tadi nggak ada yang telepon. sampe saya cek, hp nya nyala apa nggak'
        ],
        frozen: 'barusan ada reference yang diganti, payment refnya masih yang lama. nanti nyangkut lagi seminggu, ambil dari Reference ya',
        typed: 'waduh, diketik ya? ada satu angka aja yang meleset, uangnya udah nyangkut. ambil dari Reference pake rumus'
      },
      traps: { nodash: '{value}? sistemnya minta ada <b>strip</b>nya. kenapanya saya juga nggak tau' }
    },
    '4.6': {
      intro: [
        'Selamat siang, {name}. Kemarin saya menelepon satu distributor soal fakturnya. Beliau menjawab, sopan sekali, "Belum jatuh tempo, Bu."',
        'Saya hitung ulang, ternyata beliau benar. Saya sampai minta maaf dua kali.',
        'Temponya sudah ditambah Pak Anton. Saya tahunya dari distributornya.',
        'Jatuh temponya dihitung dari tanggal faktur, ditambah jumlah hari di kolom <b>Terms</b>.',
        '@file',
        'Mohon tanggal jatuh temponya ditulis di kolom <b>F</b>, semua baris. Mulai besok saya lihat kolom itu dulu, baru menelepon.'
      ],
      replies: {
        pass: ['Terima kasih. Sudah saya cetak dan saya taruh di sebelah telepon.'],
        frozen: 'Tadi pagi ada satu distributor yang diberi 60 hari, tetapi jatuh temponya tidak bergeser. Mohon harinya diambil dari kolom Terms dengan rumus, ya.',
        typed: 'Kalau Terms-nya berubah, tanggal yang diketik tidak ikut, dan saya harus minta maaf lagi. Mohon dibantu dengan rumus.'
      },
      traps: {
        fixed: 'Ada yang Terms-nya 45 hari, bukan 30. Kalau semuanya dihitung 30, nanti saya menelepon sebelum waktunya lagi. Mohon diambil dari kolom <b>Terms</b>.'
      }
    },
    '4.7': {
      intro: [
        'Closing hari Jumat. Tadi ada yang tanya, Senin pagi masih boleh tidak.',
        'Tidak.',
        '@file',
        'Di sebelah tiap faktur, tulis <b>tanggal terakhir di bulan faktur itu</b>, supaya masuk closing yang benar. Kolom <b>F</b>, semua baris.',
        'Tahun lalu ada yang memasukkan faktur November ke Oktober. Orangnya sekarang di marketing.'
      ],
      replies: {
        pass: [
          'Semua faktur sudah di bulannya masing-masing. Jumat bisa tutup.',
          'Kemarin kurang satu. Kata Tika kehapus.',
          'Saya tanya, kehapus atau dihapus.',
          'Dihapus.'
        ],
        frozen: 'Satu tanggal faktur saya koreksi, ternyata September. Di kolom F masih akhir Oktober. Harus rumus.',
        typed: 'Dua puluh tanggal, diketik semua. Kalau fakturnya dikoreksi, ini tidak ikut. Pakai EOMONTH.'
      },
      traps: {
        nextmonth: '{value} itu akhir bulan berikutnya. Untuk bulan yang sama, angkanya <b>0</b>. Tahun lalu awalnya juga begini.'
      }
    },
    '4.8': {
      intro: [
        'Di laporan yang lama ada faktur yang telatnya minus empat hari.',
        'Itu namanya belum jatuh tempo.',
        '@file',
        'Per tanggal di <b>B1</b>, tiap faktur sudah <b>lewat jatuh tempo berapa hari</b>? Tulis di kolom <b>F</b>, semua baris. Kalau belum jatuh tempo, atau jatuh temponya tepat hari itu, isinya <b>0</b>.'
      ],
      replies: {
        pass: ['Terima kasih, yang minus sudah tidak ada. File ini saya buka tiap pagi, sebelum email.'],
        frozen: 'B1 saya ganti ke tanggal besok, tetapi tidak ada yang telatnya bertambah. Tanggalnya diketik di dalam rumus? Ambil dari <b>$B$1</b>.',
        typed: 'Ini diketik, jadi angkanya berhenti di hari ini. Besok pagi file ini saya buka lagi. Mohon pakai rumus.'
      },
      traps: {
        negative: 'Ada yang hasilnya {value}. Itu belum jatuh tempo, jadi belum boleh kami tagih. Isinya <b>0</b>, pakai MAX.',
        nodollar: 'Yang ada angkanya hanya faktur pertama. B1 ikut bergeser waktu rumusnya disalin ke bawah. Kunci dengan <b>$B$1</b>.'
      }
    },
    '4.9': {
      intro: [
        'Auditor menghitung hari kerja, kami menghitung hari kalender. Sejak Selasa belum ada yang mengalah.',
        '@file',
        'Mohon dihitung <b>hari kerja</b>nya, Senin sampai Jumat, dari tanggal faktur sampai tanggal di <b>B1</b>. Tanggal awal dan akhirnya ikut dihitung. Semua baris, di kolom F.'
      ],
      replies: {
        pass: [
          'Auditornya setuju. Lalu beliau bertanya siapa yang membuat file ini.',
          'Saya jawab jujur. Mohon maaf sebelumnya.'
        ],
        frozen: 'B1 saya ganti, tetapi jumlah hari kerjanya tetap. Rumusnya harus mengambil dari <b>$B$1</b>.',
        typed: 'Auditornya pasti mencoba tanggal lain di B1, dan angka yang diketik tidak akan bergerak. Mohon dengan rumus.'
      },
      traps: {
        calendar: '{value} itu Sabtu dan Minggunya ikut dihitung. Angka itu yang kami debatkan sejak Selasa. Yang saya perlukan hari <b>kerja</b>.'
      }
    },
    '4.10': {
      intro: [
        'Kalau orangnya diajak bicara sebelum ada tunggakan, lima menit selesai. Kalau sesudahnya, bisa satu sore.',
        'Jadi tiap distributor saya jadwalkan review kredit <b>3 bulan setelah tanggal faktur</b>, di tanggal yang sama. Faktur 5 Oktober, review-nya 5 Januari.',
        '@file',
        'Mohon diisi di kolom F, semua baris.',
        'Nanti semuanya saya salin ke kalender dinding. Kalender dari toko bangunan, kotaknya besar-besar.'
      ],
      replies: {
        pass: ['Sudah masuk kalender semua. Saya tulis dengan pensil, siapa tahu ada yang bayar lebih dulu.'],
        frozen: 'Satu tanggal faktur berubah, tetapi jadwal review-nya tetap di tanggal semula. Mohon dengan rumus, supaya ikut bergeser.',
        typed: 'Kalau tanggalnya diketik, nanti fakturnya dikoreksi dan saya datang di hari yang salah. Boleh dibuat dengan rumus?'
      },
      traps: {
        days90: 'Di sini tertulis {value}, tanggalnya jadi bergeser. Yang saya maksud 3 <b>bulan</b>, bukan 90 hari. Kata Sari, untuk ini ada EDATE.'
      }
    },
    '4.11': {
      intro: [
        'Kolom yang saya buka tiap pagi itu rupanya dilihat tim saya. Sekarang semuanya minta, dan mereka kerjanya langsung di <b>Excel</b>.',
        'Mohon registernya di-download. Di kolom F, hitung tiap faktur sudah lewat jatuh tempo berapa hari per tanggal di <b>B1</b>, semua baris. Kalau belum jatuh tempo, isinya <b>0</b>. Simpan, lalu kirim kembali.',
        '@file'
      ],
      replies: {
        pass: [
          'Terima kasih, hari telatnya benar semua. Filenya sudah saya taruh di folder tim.',
          'Barusan mau saya buka lagi. Kata Excel, sedang dipakai orang lain.'
        ],
        wrong: '',
        typed: 'Harinya diketik, bukan rumus. Besok semua yang telat jadi salah, masing-masing tepat satu hari.'
      },
      rowReply: 'Di baris {row} tertulis {got}. Faktur {key} seharusnya lewat jatuh tempo {want} hari, per tanggal di B1.',
      after: 'Bab 5 itu dynamic array: FILTER, SORT, UNIQUE, SEQUENCE sama LET. Rumusnya satu, isinya turun sendiri ke bawah'
    },
    '5.1': {
      intro: [
        'mau nanya, agak malu sih. distributor di oktober itu sebenernya ada berapa ya',
        'tadi di satu meeting gue denger tiga jawaban',
        'yang ngomong dua orang',
        '@file',
        'tolong bikinin daftar nama distributornya, tiap nama <b>sekali</b> aja, dari satu rumus di <b>G5</b>. ke bawahnya biar dia ngisi sendiri'
      ],
      replies: {
        pass: [
          'satu rumus doang ternyata. gue biasanya Remove Duplicates, abis itu dicek lagi pake mata',
          'oke gue bawa ke meeting',
          { sys: '1 jam kemudian' },
          'gue bilang lima',
          'dua2nya jawab "nah itu maksud saya"'
        ],
        frozen: 'tadi pagi ada baris yang distributornya diganti, daftarnya nggak ikut. rumusnya ambil dari kolom Distributor ya',
        typed: 'kalo diketik, besok ada distributor baru terus jawabannya beda lagi. satu rumus aja di G5 ya'
      },
      traps: {
        dupes: 'ada yang muncul tiga empat kali nih. tiap nama <b>sekali</b> aja, kayaknya gara2 ini jawabannya pada beda'
      },
      requires: 'daftarnya udah bener. tapi pake UNIQUE ya, rumusnya mau gue contek buat bulan depan'
    },
    '5.2': {
      intro: [
        'Sy dikirimi daftar distributor... tidak urut sama sekali...',
        'Tadi di parkiran sy cari UD Murai lima menit, sambil sebut2 namanya... satpam tanya, burungnya lepas ya Pak...',
        '@file',
        'Tolong diurutkan <b>A sampai Z</b>, tiap nama satu kali saja... satu rumus di <b>G5</b> ya... Thx, Anton'
      ],
      replies: {
        pass: ['Mantap... semua ketemu sebelum satenya datang...'],
        frozen: 'Penjualannya sdh berubah... daftarnya masih yang lama... tolong ambil dari kolom Distributor ya...',
        typed: 'Jangan diketik ya... nanti bulan depan sy di parkiran lagi... pakai rumus saja...'
      },
      traps: { unsorted: 'Namanya sdh benar... tapi belum <b>A sampai Z</b>... tambahkan <b>SORT</b> di luarnya ya...' },
      requires: 'Urutannya sdh benar... kata Mbak Sari pakai SORT... sy ikut saja...'
    },
    '5.3': {
      intro: [
        'kak {name}, 20 menit lagi saya ketemu orangnya. yang ini ingetannya kuat banget',
        'taun lalu saya telat 5 menit gara2 banjir, sampe sekarang masih dibahas',
        '@file',
        'namanya di <b>B1</b>. semua penjualan kita ke beliau tolong ditampilin: <b>Product, Cartons, sama Net (Rp)</b>. satu rumus aja di <b>G5</b>',
        'abis ini langsung ketemu satu lagi, B1 nya saya ganti di lift'
      ],
      replies: {
        pass: [
          'beliau baru nyebut dua order, sisanya saya yang nyebutin',
          'langsung disuguhin gorengan kak',
          'kopi buat kakak saya juga inget kok, masih satu hehe'
        ],
        frozen: 'B1 udah saya ganti jadi {other}, yang keluar masih orang yang tadi kak. namanya diketik di dalem rumus ya? pake <b>B5:B24=B1</b>',
        typed: 'ini ga ikut B1 kak, kayaknya diketik. yang berikutnya udah nunggu di lobi nih, pake rumus ya'
      },
      traps: {
        wide: 'ini ada tanggal sama nama beliau juga kak. nama sendiri mah ga usah dibacain. cukup <b>Product, Cartons, sama Net (Rp)</b>, kolom C sampe E'
      }
    },
    '5.4': {
      intro: [
        'gue curiga order kecil tuh cuma nyoba2, yang beneran laku keliatannya di order gede',
        '@file',
        'tolong tampilin produk yang dibeli distributor di <b>B1</b>, tapi cuma dari order yang <b>minimal B2 karton</b>. yang pas B2 juga masuk. satu rumus di <b>G5</b>',
        'kalo nggak ada yang cocok, isinya <b>None</b>. jangan sampe error, nanti yang liat mikirnya macem2'
      ],
      replies: {
        pass: [
          'B2 nya gue naikin terus, lama2 keluar None. aman',
          'sejauh ini dugaan gue masih bener',
          'baru dites ke satu distributor sih'
        ],
        frozen: 'B2 gue isi 60, nggak ada yang cocok, langsung error. bagian ketiganya diisi <b>"None"</b>, terus syaratnya ambil dari B1 sama B2',
        typed: 'B1 sama B2 nya mau gue ganti2 sampe sore, masa diketik ulang terus. pake rumus ya'
      },
      traps: { onecond: 'hmm ini semua yang dia beli, order kecilnya kebawa. cuma yang <b>minimal B2</b> karton ya' }
    },
    '5.5': {
      intro: [
        'Butuh ranking buat town hall. Orang tuh seneng kalo ada ranking, apalagi yang menang',
        '@file',
        '<b>Product</b> dari tiap penjualan, diurutin dari <b>Net (Rp)</b> yang paling besar. Satu rumus di <b>G5</b> ya',
        'Namanya aja, angkanya nggak usah ditampilin'
      ],
      replies: {
        pass: ['Nomor satunya sambal', 'Kopinya nomor 5', 'Oke judulnya Top 5'],
        frozen: 'Ada penjualan yang dikoreksi, rankingnya nggak gerak. Urutannya harus baca kolom Net (Rp)',
        typed: 'Ini diketik? Sampe hari H angkanya masih bisa berubah, pake rumus aja'
      },
      traps: { asc: 'Lah ini yang paling kecil malah di atas. Gue butuh <b>paling besar dulu</b>, jadi -1' },
      requires: 'Urutannya udah bener. Tapi pake SORTBY ya, nanti pasti ada yang minta versi Cartons, gue tinggal ganti kolomnya'
    },
    '5.6': {
      intro: [
        'SELAMAT SIANG {name}. SAYA HENDRA DARI GENERAL AFFAIRS',
        'MBAK TIKA MINTA SAYA PRINT DATA PENJUALAN UNTUK ARSIP. YANG KEMARIN KERTASNYA JATUH, TIDAK ADA YANG TAHU URUTANNYA',
        '@file',
        'MOHON TIAP BARIS DIBERI NOMOR <b>1, 2, 3</b> SAMPAI BARIS TERAKHIR. SATU RUMUS SAJA DI <b>G5</b>. TERIMA KASIH',
        'KARTU PARKIRNYA SUDAH JADI YA. SAMBIL MENUNGGU ADA TEBAKAN. PAGAR APA YANG KALAU DILEBARIN MALAH HILANG'
      ],
      replies: {
        pass: [
          'SUDAH URUT SEMUA. KALAU JATUH LAGI SAYA TIDAK TAKUT',
          { st: 'makasih' },
          { sys: '15 menit kemudian' },
          'JAWABANNYA PAGAR EXCEL #####'
        ],
        frozen: 'DATANYA SUDAH GANTI, NOMORNYA TIDAK IKUT. MOHON DIBANTU PAKAI RUMUS YA',
        typed: 'KALAU DIKETIK NANTI SALAH LAGI. TIAP MINGGU ADA SAJA YANG MENAMBAH BARIS. MOHON PAKAI RUMUS YA'
      },
      traps: { row: 'NOMORNYA MULAI DARI {value}. HARUSNYA DARI 1 YA. SEPERTINYA ITU NOMOR BARIS DARI <b>SHEETNYA</b>' },
      requires: 'NOMORNYA SUDAH BENAR. MBAK SARI TITIP PESAN, MOHON PAKAI SEQUENCE. SAYA TIDAK TAHU ITU APA TAPI KEDENGARANNYA RAPI'
    },
    '5.7': {
      intro: [
        'Kemarin saya membuka rumus buatan orang lain. Panjangnya empat baris, tidak ada satu bagian pun yang diberi nama. Saya tutup lagi.',
        '@file',
        'Untuk distributor di <b>B1</b>: <b>total Net (Rp) dibagi banyaknya transaksi</b>, hasilnya di <b>B2</b>. Di file ini satu baris berarti satu transaksi.',
        'Mohon ditulis dengan <b>LET</b>, supaya total dan banyaknya transaksi punya nama masing-masing. Namanya bebas, selama masih bisa saya sebut di rapat.'
      ],
      replies: {
        pass: [
          'Rp {value}. Rumusnya saya baca sekali dan langsung mengerti.',
          'Dimas menambahkan satu grafik di laporannya. Katanya sesuai arahan saya, waktu di lift.',
          'Di lift saya sedang menelepon.'
        ],
        frozen: 'B1 sudah saya ganti, rata-ratanya tetap. Mohon rumusnya mengambil nama dari <b>B1</b>.',
        typed: 'Ini diketik, jadi tidak ada rumus yang bisa saya baca. Mohon ditulis dengan LET.'
      },
      traps: {
        total: 'Rp {value} itu totalnya. Yang saya perlukan <b>rata-rata</b>, jadi masih harus dibagi banyaknya transaksi.'
      },
      requires: 'Angkanya benar, tetapi rumusnya belum bisa saya baca. Mohon ditulis dengan LET.'
    },
    '5.8': {
      intro: [
        'kak tadi aku pamer FILTER ke anak2 tim',
        'sekarang pada minta semua, di <b>Excel beneran</b>. sebelum jam 4 katanya',
        '@file',
        'download filenya, isi <b>FILTER</b> di <b>G5</b> buat distributor yang di <b>B1</b>. yang keluar <b>Product, Cartons, sama Net (Rp)</b>. save, terus kirim balik ya'
      ],
      replies: {
        pass: [
          'jalan kak! ke bawahnya keisi sendiri. udah aku kirim ke semua',
          { sys: '2 jam kemudian' },
          'yang buka baru aku'
        ],
        wrong: '',
        typed: 'G5 nya ga ada rumusnya kak, baris2nya diketik. taruh FILTER di G5 aja, sisanya dia yang ngisi'
      },
      rowReply: 'baris {row} di FILTERnya {got}, harusnya {want}',
      after: 'Di bab 6 semua orang minta laporan. Isinya PivotTable, chart, conditional formatting, sama data validation'
    },
    '6.1': {
      intro: [
        'pagi {name}! minggu ini laporan bulanan ya, siap2 aja',
        'semua orang bakal minta angka oktober. filenya sama, maunya beda2',
        '@file',
        'mulai dari aku dulu ya. tolong totalin <b>Net</b> per <b>Distributor</b>, ga usah pake rumus, pake <b>PivotTable</b> aja. nama distributornya ke bawah, di sebelahnya Sum of Net',
        'kolomnya tinggal digeser2, nanti dia ngitung sendiri'
      ],
      replies: {
        pass: [
          'hah udah? belom ada 10 detik',
          'aku tiap bulan ngerjain ini manual, dari abis makan siang sampe maghrib',
          'itu hari minggu'
        ],
        rows: 'yang ke bawah nama <b>Distributor</b>nya ya',
        cols: 'yang di Columns kosongin dulu ya',
        val: 'itu kayaknya bukan rupiah deh. aku butuhnya <b>Net</b>',
        agg: 'aku butuh <b>total</b>nya, jadi Sum ya',
        other: 'hmm belom. distributornya ke bawah, di sebelahnya Sum of Net'
      }
    },
    '6.2': {
      intro: [
        'sabtu rak gudang pindah semua bos',
        'yg kartonnya paling banyak ditaro deket pintu. anak2 bilang mi, sy bilang kopi',
        '@file',
        'tolong totalin <b>Cartons</b> per <b>Category</b> ya, pake PivotTable. ada 4: Noodles, Coffee, Sambal, Soap'
      ],
      replies: {
        pass: [
          'lah sambal ternyata, tebakannya salah semua',
          'siap, sambal deket pintu, kopi rak 4. sabtu kalo kosong dateng bos, ada nasi box',
          { fwd: {  }, t: 'LIST NASI BOX SABTU <br>1. Pak Joko <br>2. Asep <br>3. Nadia <br>4. Slamet <br>5. Asep' },
          'nama sy ilang',
          'padahal sy yg pesen'
        ],
        rows: 'per <b>Category</b> bos, itu yg ke bawah',
        cols: 'Columns nya kosongin aja bos',
        val: 'yg mau dipindahin kartonnya bos, jadi <b>Cartons</b>',
        agg: 'total kartonnya bos, jadi Sum',
        other: 'blm bos. Category ke bawah, sebelahnya Sum of Cartons'
      }
    },
    '6.3': {
      intro: [
        'Pagi... hari Kamis sy rapat lagi... semua orang tanya produknya masing2... berbarengan...',
        'Ada satu bapak yang kalau sdh dijawab, pasti tanya satu lagi...',
        '@file',
        'Tolong dibuatkan PivotTable, Distributor <b>ke bawah</b>, Category <b>ke samping</b>, isinya total Net dalam rupiah... jadi kalau ditanya sy tinggal tunjuk... Thx, Anton'
      ],
      replies: {
        pass: ['Bagus... semua produk sdh kelihatan...', 'Mudah2an bapak yang itu Kamis ini cuti...'],
        rows: 'Yang <b>ke bawah</b> nama Distributor ya...',
        cols: 'Category nya <b>ke samping</b> ya... satu kolom satu kategori...',
        val: 'Dalam rupiah... kolom Net...',
        agg: 'Sy perlu totalnya... jadi Sum...',
        other: 'Belum pas... Distributor ke bawah, Category ke samping, isinya total Net...'
      }
    },
    '6.4': {
      intro: [
        {
          vn: '0:11',
          t: 'Siang {name}, ini Pak Joko, yang ngurus sopir. Saya sudah minggir ini. Kata anak saya, saya jangan ngetik. Ya sudah, saya ngomong saja.'
        },
        {
          vn: '0:13',
          t: 'Sopir saya lagi kurang ini. Mas Reza nawarin sepupunya, katanya bisa nyetir. Saya tanya, SIM-nya apa? C, katanya. Lho, itu motor.'
        },
        '@file',
        {
          vn: '0:15',
          t: 'Nah, yang saya mau tahu, kita paling sering kirim ke mana. Satu baris di daftar itu satu kali kirim. Jadi per <b>distributor</b>, tolong <b>dihitung ada berapa baris</b>. Rupiahnya nggak usah, kartonnya juga nggak usah. Itu saja, terima kasih ya.'
        }
      ],
      replies: {
        pass: [
          {
            vn: '0:09',
            t: 'Nah, kan. Kepodang enam kali, Kutilang enam kali. Sudah saya bilang keseringan ke situ. Truknya dilepas juga sampai sendiri.'
          },
          {
            vn: '0:08',
            t: 'Satu lagi, ibu yang di Sukabumi. Memang nggak ada di daftar ini, pesannya cuma sedikit. Itu saya inget sendiri.'
          }
        ],
        rows: { vn: '0:03', t: 'Per <b>distributor</b> ya. Namanya ke bawah.' },
        cols: { vn: '0:04', t: 'Yang Columns itu dikosongkan saja. Di HP saya nggak muat.' },
        agg: { vn: '0:06', t: 'Itu totalnya. Yang saya tanya <b>berapa kali</b>. Coba diganti jadi Count.' },
        other: { vn: '0:05', t: 'Belum, belum. Distributornya ke bawah, terus barisnya dihitung ada berapa.' }
      }
    },
    '6.5': {
      intro: [
        { who: 'ratna', t: 'Siapa yang pegang file terakhir?' },
        { who: 'bayu', t: 'siap bu' },
        { who: 'ratna', t: 'Siapa.' },
        { who: 'bayu', t: 'siap bu' },
        'di saya Bu',
        { who: 'ratna', t: 'Per distributor berapa persen.' },
        '@file',
        '<b>@{name}</b> sama kayak PivotTable tadi pagi, total <b>Net</b> per <b>Distributor</b>, tapi ditampilinnya sebagai <b>% of grand total</b> ya'
      ],
      replies: {
        pass: [
          { who: 'maria', t: '100.0%. Sudah saya cek.' },
          { who: 'ratna', t: 'Bagus.' },
          { sys: '10 menit kemudian' },
          'ma tolong angkat jemuran, mendung',
          { who: 'maria', st: 'tika' },
          'maaf Bu, salah kamar',
          { who: 'ratna', t: 'Sudah diangkat?' }
        ],
        rows: 'per <b>Distributor</b> ya, kayak yang tadi pagi',
        cols: 'Columns nya ga usah diisi',
        val: 'yang dipersenin <b>Net</b> nya ya',
        agg: 'persen dari total, jadi tetep Sum',
        pct: 'ini masih rupiah, Bu Ratna mintanya persen. jadiin <b>% of grand total</b>',
        other: 'dikit lagi. distributor ke bawah, sebelahnya Net tapi dalam % of grand total'
      }
    },
    '6.6': {
      intro: [
        'Barusan denger, kopi di gudang dapetnya rak 4. Sambal yang dapet deket pintu',
        'Hipotesis gue, orang kalo beli sambal tuh nggak pernah dikit',
        'Tapi mau gue cek dulu sebelum masuk deck, takutnya perasaan gue doang',
        '@file',
        'Tolong <b>rata-rata Net</b> per penjualan, dipisah per <b>Product</b>. Rata-rata ya, bukan total',
        'Kalo total, yang menang pasti yang paling sering laku'
      ],
      replies: {
        pass: [
          'Tuh kan, kalo beli sambal nggak tanggung2',
          'Di speaker notes gue tulis "sesuai dugaan"',
          'Yang paling gede malah sabun sih, tapi itu nggak gue tulis'
        ],
        rows: 'Dipisahnya per <b>Product</b> ya',
        cols: 'Di Columns nggak usah ada apa2',
        val: 'Yang dirata-rata itu <b>Net</b> nya',
        agg: 'Ini belum rata-rata. Gue butuhnya <b>Average</b>, per penjualan',
        other: 'Belum nih. Product ke bawah, sebelahnya Average of Net'
      }
    },
    '6.7': {
      intro: [
        'Slide sy angkanya terlalu banyak... rapat kemarin sampai ada yang ketiduran...',
        'Sy sendiri...',
        '@file',
        'Tolong satu chart saja, <b>Net per Distributor</b>... yang <b>Column</b> ya, batangnya berdiri... supaya sekali lihat sdh kelihatan bedanya... Thx, Anton'
      ],
      replies: {
        pass: [
          'Sy coba lihat dari kursi paling belakang... jelas...',
          'Soalnya bapak yang suka tanya itu duduknya di sana...'
        ],
        type: 'Yang ini susah dibandingkan... tolong yang <b>Column</b> ya...',
        cat: 'Di bawah batangnya itu nama <b>Distributor</b> ya...',
        val: 'Tinggi batangnya dalam rupiah... <b>Net</b>...',
        other: 'Bukan yang ini... Column, satu batang satu distributor, tingginya Net...'
      }
    },
    '6.8': {
      intro: [
        'Deck gue masih kurang satu chart, yang nunjukin kalo semuanya tuh satu kesatuan',
        'Ngerti nggak maksudnya. Gue juga baru setengah wkwk',
        '@file',
        'Tolong chart <b>Pie</b>, total <b>Net</b> Oktober per <b>Category</b>',
        'Gue tau banyak yang anti pie chart, tapi ini cuma 4 potong, which is masih aman'
      ],
      replies: {
        pass: [
          'Oke masuk. Decknya gue lock ya',
          { st: 'final' },
          { sys: '3 menit kemudian' },
          'Gue unlock bentar. Kopi kan 22%, dibulatin dikit jadi 25 boleh kali ya',
          'Udah gue ketik 25, potongannya nggak ikut gede',
          'Gue balikin. Judulnya aja gue ganti, "Kopi, satu dari empat"'
        ],
        type: 'Yang ini keliatannya malah kepisah2. Tolong yang <b>Pie</b>',
        cat: 'Potongannya per <b>Category</b> ya',
        val: 'Gede kecilnya potongan ikut rupiah, jadi <b>Net</b>',
        other: 'Belum kayak yang gue bayangin. Pie, potongannya Category, isinya Net'
      }
    },
    '6.9': {
      intro: [
        'Selamat sore. Daftar ini panjang, dan mata saya sudah tidak seperti dulu.',
        '@file',
        'Mohon setiap angka di kolom <b>Net</b> yang <b>lebih dari 5 juta (5,000,000)</b> diberi warna <b>hijau</b>. Yang tepat 5 juta tidak perlu.',
        'Jadi yang besar langsung terlihat, tanpa saya cari satu per satu.'
      ],
      replies: {
        pass: ['Sudah terlihat semuanya. Terima kasih.'],
        col: 'Yang dilihat kolom <b>Net</b>, ya. Kolom yang lain tidak perlu.',
        op: 'Lebih dari 5 juta, jadi mohon dipilih <b>greater than</b>.',
        a: 'Batasnya <b>5,000,000</b>.',
        style: 'Hijau saja, ya. Kalau merah, saya kira ada yang belum bayar.',
        other: 'Belum sesuai. Kolom Net, greater than 5,000,000, warnanya hijau.'
      }
    },
    '6.10': {
      intro: [
        { who: 'joko', vn: '0:06', t: 'Bayu, ini siapa yang pesan seribu karton? Truk yang di sini cuma satu.' },
        { who: 'nadia', t: 'itu aku bukan ya' },
        'iya nad',
        { who: 'nadia', t: 'maaf pak, harusnya 10. nolnya kelebihan dua' },
        '@file',
        '<b>@{name}</b> tolong kolom <b>Cartons</b> dikasih aturan bos, cuma bisa diisi <b>angka bulat 1 sampai 100</b>. 1 dan 100 boleh, selain itu ditolak'
      ],
      replies: {
        pass: [
          { who: 'nadia', t: 'barusan aku sengaja ketik 1000 lagi, ditolak' },
          'sip',
          { who: 'joko', vn: '0:04', t: 'Terus yang sepuluh karton ini jadi berangkat nggak?' },
          'oh iya pak'
        ],
        col: 'kolom <b>Cartons</b> bos, yg suka salah ketik di situ',
        op: 'pilih between bos, dari 1 sampai 100',
        a: 'paling kecil <b>1</b> bos',
        b: 'paling besar <b>100</b> bos',
        other: 'blm bos. kolom Cartons, angka bulat, 1 sampai 100'
      }
    },
    '6.11': {
      intro: [
        'kak, pivot yang di sini udah oke, tapi Bu Ratna maunya file dari <b>Excel beneran</b>',
        'beliau suka buka sendiri, terus diklik satu2',
        '@file',
        'download datanya, di Excel bikin <b>PivotTable</b> total <b>Net</b> per <b>Distributor</b>, save, terus kirim balik ke sini ya'
      ],
      replies: {
        pass: [
          'totalnya cocok semua',
          'Bu Ratna buka filenya di depan aku. diklik2 ada kali semenit, ga nemu apa2',
          'terus nanya, ini siapa yang bikin',
          'aku jawab "kita Bu"',
          'beliau nengok ke sebelah aku. ga ada siapa2'
        ],
        typed: '',
        wrong: ''
      }
    },
    '6.12': {
      intro: [
        'Pivotnya tadi sy coba di layar besar... bapak yang suka tanya itu kebetulan lewat... langsung, "kalau sambal saja berapa?"...',
        'Sy tidak punya jawabannya... jadi sy minum dulu...',
        '@file',
        'Tolong di Excelnya dibuat supaya sy tinggal <b>klik</b> kategorinya, lalu Net tiap distributor ikut berubah... kata Tika itu namanya <b>slicer</b>... sebelum disimpan, pilih <b>Sambal</b> dulu ya... Thx, Anton'
      ],
      replies: {
        pass: [
          'Klik... tinggal Sambal... yang paling banyak Kepodang dan Kutilang...',
          'Mudah2an Kamis ini beliau tidak jadi cuti...'
        ],
        typed: '',
        wrong: ''
      }
    },
    '6.13': {
      intro: [
        'satu lagi sebelum pulang ya, masih ujan juga. ini aib sih sebenernya',
        'di slide ringkasan aku ada Net nya CV Kepodang Niaga, aku link pake =B6. terus ada yang ngurutin PivotTablenya, B6 nya jadi punya distributor lain',
        'DUA MINGGU kak',
        'ga ada yang sadar, termasuk aku',
        '@file',
        'tolong taruh <b>Net CV Kepodang Niaga</b> di satu cell, diambil dari PivotTablenya. mau diurutin kayak apa juga, angkanya harus tetep punya Kepodang'
      ],
      replies: {
        pass: [
          'udah aku urutin bolak balik 5x, tetep Kepodang',
          'yang 2 minggu itu kita berdua aja yang tau ya',
          'kata Bu Ratna "November juga." bulan depan aku langsung ke sini aja ya'
        ],
        typed: '',
        wrong: ''
      },
      gpd: {
        link: 'angkanya bener, tapi ini alamat cell biasa. persis yang bikin slide aku salah 2 minggu',
        calc: 'angkanya bener, tapi ini dihitung dari datanya, bukan diambil dari PivotTable. slide aku harus ngikut PivotTablenya',
        other: 'GETPIVOTDATA nya udah ada, tapi angkanya lain. harusnya Net nya <b>CV Kepodang Niaga</b>',
        none: 'aku cari rumus GETPIVOTDATA di filenya kok ga ada ya. udah ke save belom?'
      },
      after: 'Filenya disimpen ya. Aku punya folder namanya Jaga-jaga, isinya dua ribu email. Yang pernah kepake cuma satu, resep bolu kukus. Abis ini bab 7, beresin file orang lain pake Power Query: import, clean, merge, unpivot'
    },
    '7.1': {
      intro: [
        'ini {name} ya? gilang IT',
        'sistem lama masih ngirim csv tiap pagi. ga ada yang tau matiinnya dari mana',
        'udah di restart. besok paginya ngirim lagi',
        'server lain mati sendiri. giliran ini ga mau',
        '@file',
        'bersihin pake <b>Power Query</b>. <b>baris pertamanya jadiin header</b> dulu, abis itu <b>baris kosongnya buang</b>'
      ],
      replies: {
        pass: [
          'bersih. besok pagi tinggal refresh',
          'tiketnya gue tutup ya. dari 2019 itu',
          'gue email yang buka tiketnya, mental balik',
          { sys: '10 menit kemudian' },
          { fwd: {  }, t: 'mas gilang laptop saya ga bisa nyala' },
          { st: 'restart' }
        ],
        cols: 'headernya masih Column1, Column2',
        rows: 'masih ada baris kosongnya',
        values: 'isinya ada yang keganti. yang dibenerin header sama baris kosong doang',
        other: 'belom. header dulu, baru baris kosongnya'
      }
    },
    '7.2': {
      intro: [
        'barusan buka file dari cabang, aku refleks "buset" kenceng banget. satu lantai nengok',
        'spasinya ke mana2, terus <b>Net</b> nya kebaca teks, kayak "Rp 4.351.200" gitu. aku totalin hasilnya 0',
        'NOL KAK',
        '@file',
        'tolong dua-duanya dibenerin ya. spasi yang kebanyakan di <b>Distributor</b> dibuang, terus <b>Net</b> diubah jadi angka lagi'
      ],
      replies: {
        pass: [
          'udah bisa ditotalin!! ga nol lagi',
          'eh ada donat di meja tengah, padahal tanggal tua',
          'siapa yang resign?'
        ],
        cols: 'loh kolomnya ada yang ilang, apa namanya keganti ya. masih aku pake semua itu',
        rows: 'jumlah barisnya kok berubah ya, harusnya tetep sama',
        values: 'masih ada yang berantakan. cek lagi spasi di Distributor, sama Net yang masih teks',
        other: 'belom pas nih. Distributor nya di trim, Net nya jadiin angka'
      }
    },
    '7.3': {
      intro: [
        'Judul slide pie nya udah gue ganti. Maria nanya, "Satu dari empat apa?"',
        'Buat slide 4 gue butuh yang kopi doang',
        'Kemaren ada satu baris sabun kebawa, jadinya setengah jam bahas sabun',
        '@file',
        'Ambil baris yang <b>Category</b> nya <b>Coffee</b> aja, sisanya buang. Kolom <b>Date</b> hapus juga',
        'Kalo tanggalnya keliatan, nanti bahas tanggal'
      ],
      replies: {
        pass: [
          'Nah, kopi semua, langsung masuk slide 4',
          { sys: '15 menit kemudian' },
          'Slide 4 dipuji. Gue bilang ini kerjaan tim',
          'Terus ada yang nanya, baris pertama itu tanggal berapa',
          'Gue bilang nanti ditanyain dulu ke analisnya'
        ],
        cols: 'Kolom Date nya masih ada, atau ada kolom lain yang ikut kehapus',
        rows: 'Yaelah, masih ada yang bukan kopi nih, jangan2 sabun lagi',
        values: 'Ada isi yang kegeser, nggak sama kayak file awalnya',
        other: 'Belum nih. yang Category nya Coffee aja, terus kolom Date nya dibuang'
      }
    },
    '7.4': {
      intro: [
        'Jakarta dan Bandung sudah tutup buku. Filenya sendiri-sendiri. Untung kolomnya sama.',
        '@file',
        '<b>Tumpuk jadi satu tabel.</b> <b>bandung.xlsx</b> di bawah <b>jakarta.xlsx</b>.'
      ],
      replies: {
        pass: [
          'Satu tabel, dua cabang. Lengkap. Terima kasih.',
          'Bandung tanya kenapa mereka di bawah. Kalau urut abjad, harusnya di atas.',
          'Mereka benar. Tetap di bawah.'
        ],
        cols: 'Kolomnya berubah. Saya minta ditumpuk.',
        rows: 'Ini baru satu cabang.',
        values: 'Ada angka yang berubah. Cocokkan dengan dua file aslinya.',
        other: 'Bukan itu. Tabel Bandung ditaruh di bawah tabel Jakarta.'
      }
    },
    '7.5': {
      intro: [
        'rak udh beres bos. tiap lorong skrg ada papan kategorinya',
        'yg kopi paling gede. yoga bikin sendiri',
        'di papan tulisannya Coffee, di pesanan tulisannya KSJ-ARE. anak2 pada berdiri di tengah, nunggu dikasih tau belok mana',
        '@file',
        'tolong pesanannya di merge sama <b>daftar_harga</b>, cocokinnya pake <b>SKU</b>. yang sy butuh kolom <b>Category</b> nya'
      ],
      replies: {
        pass: ['siap, tiap pesanan udh ketauan ke lorong mana', 'skrg yg berdiri di tengah sy doang'],
        cols: 'kolom <b>Category</b> nya blm nempel di sebelah pesanan bos',
        rows: 'pesanannya jd ada yg ilang bos',
        values: 'kategorinya ada yg ga nyambung. itu cocokinnya udh pake SKU?',
        other: 'blm bos. merge sama daftar harga, pake SKU'
      }
    },
    '7.6': {
      intro: [
        'Selamat siang. Laporan hari tunggakan kami memakai satu kolom per bulan, berjejer ke samping. Kalau dicetak, Oktober jatuh di lembar kedua.',
        'Untuk chart dan PivotTable, saya perlu bentuk yang memanjang ke bawah. Tiga kolom: <b>Distributor, Month, Days late</b>. Satu baris untuk satu distributor di satu bulan.',
        '@file',
        'Kata Dimas, namanya unpivot.'
      ],
      replies: {
        pass: [
          'Terima kasih, sudah sesuai. Bisa langsung dibuatkan grafiknya.',
          'Tadi saya cetak juga. Oktober sudah satu lembar dengan yang lain.'
        ],
        cols: 'Saya perlu tiga kolom: <b>Distributor, Month, Days late</b>.',
        rows: 'Seharusnya satu baris untuk setiap distributor di setiap bulan.',
        values: 'Ada nilai yang tidak sama dengan laporan aslinya.',
        other: 'Belum sesuai. Yang di-unpivot kolom bulannya, Distributor tetap di tempatnya.'
      }
    },
    '7.7': {
      intro: [
        'eh gue baru tau, ada distributor yang fasilitasnya dua di sini',
        'selama ini gue kira itu orang lain, namanya doang yang sama',
        '@file',
        'jadiin <b>satu baris per distributor</b>, isinya <b>total Outstanding</b> nya. kolom lain nggak usah ikut'
      ],
      replies: {
        pass: ['nah kan, distributornya emang 14. barisnya doang yang 17', 'yang 3 lagi gue cariin dari selasa'],
        cols: 'cukup <b>Distributor</b> sama totalnya aja, yang lain nggak usah',
        rows: 'hmm belum satu baris per distributor nih',
        values: 'aneh deh, ada total yang nggak cocok',
        other: 'kayaknya bukan yang itu. group by nya Distributor, terus Outstanding nya di sum'
      }
    },
    '7.8': {
      intro: [
        'eh aku bikin grup closing satu lagi, yang ga ada Bu Ratna nya, biar bisa nanya2 dulu',
        { fwd: {  }, t: 'tik bu ratna blm masuk nih. udh sy add ya' },
        'beliau langsung nulis, "Ada yang mau ditanyakan."',
        'semua jawab "tidak ada Bu"',
        'mending laporannya jadi sendiri deh. aku pencet Refresh, terus turun beli cilok',
        '@file',
        'bikinin di <b>Excel beneran</b> ya. datanya masukin ke Power Query, <b>Group By Distributor</b>, <b>Net</b> nya di Sum, terus Close &amp; Load. abis itu save, kirim balik ke sini'
      ],
      replies: {
        pass: [
          'udah aku pencet, terus aku tinggal. kalo diliatin suka macet',
          'pas balik udah jadi. ciloknya masih panas',
          'yang november biar aku aja yang ngerjain kak',
          'cabang lain suruh kirim aja filenya, aku udah ga takut wkwk'
        ],
        typed: '',
        wrong: ''
      },
      after: 'Berikutnya bab 8, pinjaman dan what-if: Goal Seek, Data Table, PMT, IPMT, NPV sama IRR. Namanya serem, padahal cuma ngitung cicilan'
    },
    '8.1': {
      intro: [
        'pagi {name}! ada kabar bagus, nasabah saya mau pinjam',
        'beliau nanya "jadi sebulannya berapa ya Pak"',
        'saya liatin AC dulu, terus bilang "nanti saya kirim ya"',
        '@file',
        'pinjamannya di <b>B1</b>, bunga per tahun di <b>B2</b>, jumlah bulannya di <b>B3</b>. <b>cicilan per bulan</b>nya taruh di <b>B4</b> ya, angkanya positif',
        'orangnya udah grogi, jangan sampe liat minus'
      ],
      replies: {
        pass: [
          'Rp {value} sebulan. langsung saya kirim',
          'dibales "oke Pak, kalo segitu saya bisa tidur"',
          'orangnya baik kan'
        ],
        frozen: 'sekarang beliau mau pinjam lebih gede, 48 bulan. B4 nya kok nggak gerak ya. ambil dari B1, B2, sama B3',
        typed: 'tiap ketemu syaratnya ganti terus kak. kalo diketik, saya bakal bolak balik nanya ke sini. pake rumus ya'
      },
      traps: {
        annual: 'waduh Rp {value} sebulan? bisa pingsan beliau. bunga di B2 itu masih <b>per tahun</b>, dibagi 12 dulu',
        sign: 'angkanya bener tapi minus, jadi kayak kita yang nyicil ke beliau. kasih tanda minus di depan <b>B1</b> ya, nanti jadi positif'
      }
    },
    '8.2': {
      intro: [
        'orang tuh selalu kaget liat isi cicilan pertama, bunganya banyak banget',
        'mending angkanya gue tulis sekalian, biar kagetnya di awal',
        '@file',
        'dari <b>cicilan ke-1</b>, <b>bunga</b>nya aja berapa? taruh di <b>B4</b>, positif ya'
      ],
      replies: {
        pass: [
          'Rp {value}. hampir sepertiga cicilannya, nah kan',
          'gue taruh di jadwal angsuran, pake catatan kaki. nggak bakal ada yang baca sih'
        ],
        frozen: 'pinjaman, bunga, sama bulannya gue ganti semua, B4 nya diem aja. harusnya ngambil dari B1 sampe B3',
        typed: 'pinjamannya ganti dikit aja, bunganya udah beda. kalo diketik gini jadwalnya salah terus, pake rumus'
      },
      traps: { pmt: 'itu cicilan utuh, bunga plus pokok utangnya. gue butuh <b>bunga</b>nya doang' }
    },
    '8.3': {
      intro: [
        'beliau pulang, ngitung lagi sama istrinya',
        'sekarang istrinya yang telepon. pertanyaannya lebih susah',
        '@file',
        'dari awal sampe lunas, <b>total bunganya</b> berapa? semua yang mereka bayar, dikurangi uang yang mereka pinjam. taruh di <b>B4</b> ya',
        'teleponnya belum ditutup ini'
      ],
      replies: {
        pass: ['bunganya Rp {value}. saya bacain pelan2', 'istrinya diem sebentar, terus minta diskon'],
        frozen: 'syaratnya ganti lagi, total bunganya masih yang tadi. ambil dari B1, B2, B3 ya biar ikut',
        typed: 'istrinya udah mulai "kalo 4 tahun jadinya berapa". jangan diketik ya, harus rumus biar ikut'
      },
      traps: {
        total: 'itu semua yang mereka bayar, uang pinjamannya masih kebawa. dikurangi <b>pinjaman</b>nya dulu ya, nanti saya dikira rentenir'
      }
    },
    '8.4': {
      intro: [
        'nasabahnya Felix mau bangun gudang',
        'Felix udah milih warna cat',
        'keluar uang <b>Rp 400 juta sekarang</b> (tahun 0), abis itu ada yang masuk selama 5 tahun. semuanya di <b>B8:B13</b>. discount rate kita di <b>B5</b>',
        '@file',
        'kalo semuanya dihitung pake nilai uang hari ini, jadinya berapa? <b>NPV</b> nya taruh di <b>B4</b> ya'
      ],
      replies: {
        pass: [
          'Rp {value}, positif. berarti balik modal, masih ada lebihnya',
          'Felix belum gue kasih tau, nanti dia pesen tumpeng'
        ],
        frozen: 'discount rate sama tahun ke-5 nya udah gue ganti, B4 nya masih sama. aneh deh, ini rumus bukan?',
        typed: 'hmm ini nggak ada rumusnya ya. angka per tahunnya masih digeser2 terus, dirumusin aja'
      },
      traps: {
        year0: 'dikit lagi. yang Rp 400 juta itu keluarnya <b>sekarang</b>, jadi nggak usah didiskon. <b>B8</b> nya ditambahin di luar NPV'
      }
    },
    '8.5': {
      intro: [
        'Catatan Dimas soal gudangnya sudah saya baca. Empat halaman, ada gambarnya juga. Di gambar itu gudangnya sudah dicat.',
        'Di bawahnya tertulis "sesuai arahan Ibu". Saya tidak pernah mengarahkan warna.',
        '@file',
        'Dari arus kas yang sama, <b>imbal hasil per tahunnya</b> berapa? <b>IRR</b>, di <b>B4</b>.',
        'Kalau lebih dari 10%, saya bawa ke komite.'
      ],
      replies: {
        pass: ['{value}. Saya bawa ke komite.', 'Gambarnya saya simpan.'],
        frozen: 'Arus kas tahun ke-5 sudah berubah, tetapi imbal hasilnya masih sama. Mohon dihitung dengan rumus.',
        typed: 'Ini diketik. Nanti komite bertanya angkanya dari mana, dan saya tidak bisa menjawab. Mohon dengan rumus.'
      },
      traps: {
        noinvest: 'Hasilnya #NUM!. IRR juga perlu Rp 400 juta yang keluar di awal. Mohon <b>B8</b> ikut dimasukkan.'
      }
    },
    '8.6': {
      intro: [
        { fwd: {  }, t: 'Pak Felix, kalau bunganya 8% jadi berapa ya' },
        { fwd: {  }, t: 'Kalau 9%' },
        'ini mah pasti nyampe 14',
        '@file',
        'tolong hitungin cicilan per bulannya buat <b>tiap bunga dari 8% sampai 14%</b>. bunganya udah ada di <b>A8:A14</b>, cicilannya di sebelahnya, kolom <b>B</b>. pinjaman dan jumlah bulannya nggak ganti'
      ],
      replies: {
        pass: ['tabelnya saya taruh di depan beliau. langsung diem', 'dari pertama kenal baru kali ini haha'],
        frozen: 'pinjamannya diganti lagi sama beliau, tabelnya masih yang tadi. harus ngikut B1 ya, pake rumus',
        typed: 'abis ini pasti ada pertanyaan lagi, saya udah hafal orangnya. jangan diketik satu2 ya, tarik aja rumusnya ke bawah'
      },
      traps: {
        nodollar: 'yang bener cuma bunga pertama, ke bawahnya ngaco. pinjaman sama jumlah bulannya jangan ikut turun, kunci pake dolar: <b>$B$1</b> dan <b>$B$3</b>'
      }
    },
    '8.7': {
      intro: [
        'bentar, beliau telepon istrinya dulu',
        { sys: '12 menit kemudian' },
        'sanggupnya <b>Rp 15,000,000 sebulan</b>',
        '@file',
        'jadi ngitungnya dibalik. rumus PMT nya udah ada di B4. kalo cicilannya segitu, <b>pinjamannya paling besar berapa</b>? katanya ada alatnya, <b>Goal Seek</b>'
      ],
      replies: {
        pass: [
          'berarti paling besar segitu, udah keluar di B1. saya kasih tau orangnya ya',
          'bentar, beliau telepon istrinya lagi'
        ],
        set: 'yang di set itu cicilannya, di <b>B4</b>',
        to: 'sanggupnya <b>15,000,000</b> sebulan, itu targetnya',
        change: 'yang dicari <b>besar pinjamannya</b>, jadi yang berubah B1',
        other: 'belum pas. B4 dijadiin 15,000,000, yang diubah B1'
      }
    },
    '8.8': {
      intro: [
        'Sebelum dibawa ke komite, file ini mau saya buka langsung di <b>Excel</b>, dan cell-nya saya klik sendiri. Jangan tersinggung, file buatan saya juga saya klik.',
        'Mohon kalkulatornya di-download, lalu angsuran per bulannya diisi di <b>B4</b> dengan <b>PMT</b>, angkanya positif. Simpan, lalu kirim kembali.',
        '@file'
      ],
      replies: {
        pass: [
          'Sudah saya klik. Di dalamnya ada rumus, dan rumusnya benar.',
          'Di acara keluarga, jangan bilang bisa menghitung angsuran. Saya pernah, dan baru makan jam empat.'
        ],
        wrong: '',
        typed: 'B4 isinya angka yang diketik, bukan rumus. Tadi saya sudah bilang akan saya klik.'
      },
      rowReply: 'Di B4 tertulis {got}, padahal angsurannya seharusnya {want}.',
      after: 'Bab 9 kita nulis macro: variabel, loop, InputBox, nanganin error, sampai bikin tombol buat satu tim'
    },
    '9.1': {
      intro: [
        'Selamat pagi, {name}. Macro yang waktu itu sudah saya jalankan sendiri. Printer lantai 4 aman.',
        'Sekarang saya belajar menulisnya. Masih kurang satu baris. Dari jam tujuh saya lihat terus, belum ketemu juga.',
        '@file',
        'Macronya harus menjumlahkan semua <b>Outstanding</b>, lalu hasilnya ditulis di <b>F1</b>. Yang kurang itu baris yang menambahkan Outstanding tiap distributor ke <b>total</b>.'
      ],
      replies: {
        pass: ['Totalnya cocok. Ternyata saya bisa menulis macro.', 'Maksud saya, kita.'],
        wrong: 'F1 belum menunjukkan total semuanya. Saya hitung juga dengan kalkulator, hasilnya berbeda.'
      }
    },
    '9.2': {
      intro: [
        'Yang ini untuk menandai siapa saja yang telat. Semuanya sudah saya tulis, kecuali baris yang <b>memulai loop-nya</b>.',
        'Minggu lalu ada yang ditambahkan di baris paling bawah, dan terlewat oleh saya.',
        '@file',
        'Mohon mulai dari distributor pertama di baris 2 sampai <b>baris terakhir</b>, berapa pun jumlahnya nanti.'
      ],
      replies: {
        pass: ['Terisi semua dari atas sampai bawah.', 'Yang minggu lalu terlewat itu ternyata sudah telat 95 hari.'],
        wrong: 'Ada baris yang statusnya masih kosong, atau judul kolomnya ikut tertimpa. Boleh dicek lagi mulai dan selesainya di baris berapa?'
      }
    },
    '9.3': {
      intro: [
        'Bu Citra menelepon. Kalau tidak penting, beliau cukup kirim pesan.',
        'Pinjaman yang telatnya <b>lebih dari 90 hari</b> harus ditandai <b>KOL 3+</b>. Yang tepat 90 hari belum termasuk.',
        '@file',
        'Yang belum ada tinggal baris <b>If</b>-nya.'
      ],
      replies: {
        pass: ['Sama persis dengan yang dibacakan Bu Citra di telepon tadi.'],
        wrong: 'Yang ditandai bukan pinjaman yang dimaksud. Dasarnya <b>Days late</b>, lebih dari 90.',
        fixed: 'Untuk daftar hari ini sudah pas. Waktu saya coba di daftar bulan lalu, yang ditandai KOL 3+ salah. Aturannya telat <b>lebih dari 90</b> hari.'
      }
    },
    '9.4': {
      intro: [
        'Setiap saya bilang "mohon yang telat di-review", pasti ditanya "yang mana, Bu?".',
        'Untuk baris yang telat, kolom D mohon diisi <b>nama distributornya</b>, disambung " - REVIEW". Contohnya <b>CV Kepodang Niaga - REVIEW</b>. Nama di kolom A tetap seperti semula.',
        '@file'
      ],
      replies: {
        pass: [
          'Kolom D sudah lengkap, dan nama di kolom A tidak berubah. Terima kasih.',
          'Sudah saya kirim. Barusan ditanya, "kapan, Bu?"'
        ],
        wrong: 'Kolom D belum sesuai, atau nama di kolom A ikut berubah. Namanya mohon jangan sampai berubah, ya.'
      }
    },
    '9.5': {
      intro: [
        'Tadi Bu Ratna datang ke meja saya, bertanya di daftar ini ada berapa distributor. Saya jawab "beberapa".',
        'Beliau diam saja, tetapi tidak pergi juga.',
        '@file',
        'Boleh macronya yang menghitung? Ke bawah satu per satu, dan baru berhenti <b>kalau kolom A sudah kosong</b>. Daftarnya masih akan bertambah.'
      ],
      replies: {
        pass: ['Angkanya benar, muncul di kotak kecil.', 'Sudah saya sampaikan, baru beliau kembali ke ruangan.'],
        wrong: 'Angka di kotaknya belum benar. Daftarnya saya cetak dan saya centang satu per satu dengan pensil, hasilnya lain.'
      }
    },
    '9.6': {
      intro: [
        'Dulu saya menandainya di kertas, dengan spidol kuning. Lalu meja saya dirapikan orang. Kertasnya belum ketemu sampai sekarang.',
        '@file',
        'Distributor yang telatnya lebih dari 90 hari, <b>namanya</b> mohon diberi warna <b>kuning</b>. Namanya saja, kolom lain dibiarkan.'
      ],
      replies: {
        pass: ['Sudah kuning. Yang ini tidak bisa dirapikan orang.'],
        wrong: 'Ada bagian lain yang ikut berubah. Cukup <b>nama</b> di baris itu saja yang kuning.'
      }
    },
    '9.7': {
      intro: [
        'Di sini saya sudah lumayan lancar. Sekarang saya ingin melihatnya jalan di komputer saya sendiri, langsung di <b>Excel</b>.',
        '@file',
        'Mohon daftarnya di-download dan ditambahkan macro <b>MarkLate</b>. Di kolom D, yang telat lebih dari 30 hari ditulis <b>LATE</b>, selain itu <b>OK</b>. Setelah dijalankan, disimpan, lalu dikirim kembali ke saya.',
        'Kabel printer lantai 4 sudah saya cabut dulu, untuk berjaga-jaga.'
      ],
      replies: {
        pass: [
          'Sudah saya terima, statusnya benar semua. Saya sampai bilang "wah", padahal sedang sendirian.',
          'Kabel printernya sudah saya pasang lagi.'
        ],
        wrong: '',
        typed: ''
      },
      rowReply: 'Di baris {row} tertulis {got}, padahal {key} seharusnya {want}.'
    },
    '9.8': {
      intro: [
        'Akhir bulan. Hari ini macronya sudah sebelas kali saya pakai, dan sebelas kali juga angkanya saya ganti.',
        'Bagian penagihan memakai 30 hari, auditor minta 60, bank minta 90. Tiga-tiganya bilang sesuai aturan.',
        '@file',
        'Apa bisa macronya <b>bertanya ke saya</b> batasnya berapa hari, setiap kali dijalankan? Kali ini saya ketik <b>60</b>, untuk auditor.'
      ],
      replies: {
        pass: [
          'Yang lebih dari 60 hari sudah ditandai. Saya tinggal mengetik angkanya.',
          'Pak Anton menyarankan 120. Saya coba, tidak ada satu pun yang telat.',
          'Beliau bilang bagus.',
          'Sebentar lagi saya ulangi dengan 90, untuk bank.'
        ],
        wrong: 'Statusnya tidak cocok dengan 60 yang saya ketik.',
        noask: 'Saya tidak ditanya apa-apa. Padahal jari saya sudah di angka 6.',
        fixed: 'Untuk 60 sudah benar. Waktu saya ketik <b>90</b>, hasilnya tidak berubah. Batasnya harus diambil dari yang saya ketik.'
      }
    },
    '9.9': {
      intro: [
        'Baru saja saya bilang ke Sari, macronya lancar. Lalu berhenti di tengah jalan. Tidak saya apa-apakan.',
        'Ternyata ada yang mengetik <b>n/a</b> di kolom Days late. Di layar muncul tulisan "Type mismatch".',
        '@file',
        'Kalau isinya bukan angka, kolom D mohon ditulis <b>CHECK</b>, lalu macronya <b>tetap lanjut ke baris berikutnya</b>.'
      ],
      replies: {
        pass: ['Lanjut sampai bawah, dan baris itu tertulis CHECK.', 'Saya tahu siapa yang mengetiknya.'],
        wrong: 'Kolom D belum benar. CHECK hanya untuk yang bukan angka.',
        stopped: 'Berhenti lagi di tengah. Kata Excel: <b>{stop}</b>'
      }
    },
    '9.10': {
      intro: [
        'Bagian penagihan meminta <b>total Outstanding</b> dari semua yang telatnya lebih dari 30 hari, di <b>F1</b>.',
        'Isian n/a yang tadi masih ada. Saya tidak mau kotak abu-abu dari Excel itu muncul lagi, apalagi kalau totalnya sampai salah. Total yang salah kelihatannya wajar, jadi tidak ada yang curiga.',
        '@file',
        'Kalau ketemu yang bukan angka, macronya mohon memberi tahu <b>baris berapa</b>, lalu berhenti. Pesannya sudah saya tulis di bagian bawah, di <b>BadValue</b>.'
      ],
      replies: {
        pass: [
          '"Row 6 is not a number: n/a". Jelas sekali. Tidak ada total salah yang sampai ke penagihan.',
          'Tadi saya ke meja orangnya. Saya belum bicara, beliau sudah minta maaf.'
        ],
        wrong: 'F1 tetap menampilkan total, dan tidak ada yang memberi tahu saya soal baris 6. Kesalahannya jadi tersembunyi.',
        stopped: 'Kotak abu-abunya muncul lagi. Isinya: <b>{stop}</b>'
      }
    },
    '9.11': {
      intro: [
        'Minggu depan saya cuti tiga hari. Terakhir saya cuti dua tahun lalu.',
        'Tim saya tetap perlu macro yang bertanya batas harinya, MarkLateBy, tetapi tidak ada yang mau membuka editor VBA. Saya mengerti perasaan mereka.',
        '@file',
        'Mohon dibuatkan <b>tombol</b> di sheet-nya untuk menjalankan macro itu, langsung di <b>Excel</b>. Lalu dicoba sekali: klik tombolnya, ketik <b>90</b> untuk bank, simpan, dan kirim kembali ke saya.'
      ],
      replies: {
        pass: [
          'Yang lebih dari 90 hari hanya Kepodang, sama dengan catatan bank. Terima kasih.',
          'Saya ke Solo, ke rumah kakak saya. Laptopnya saya tinggal di kantor.',
          'HP saya tetap aktif. Mudah-mudahan tidak perlu.'
        ],
        wrong: '',
        typed: ''
      },
      rowReply: 'Di baris {row} tertulis {got}, padahal {key} seharusnya {want}. Apakah yang diketik di InputBox tadi 90?',
      after: 'Bab 10 itu laporan akhirnya. Penjualan yang turun dari Rasa Kenari sama hari telat dari Bank Kenari, dijadiin satu daftar peringatan'
    },
    '10.1': {
      intro: [
        { sys: 'Citra membuat grup Rasa Kenari x Bank Kenari' },
        { who: 'anton', t: 'Semangat pagi, tim sales...' },
        { who: 'lestari', t: 'Pak Anton, ini grup dengan bank.' },
        { who: 'anton', t: 'Oh... selamat pagi, bank...' },
        'Selamat pagi. Data penjualan Rasa Kenari sudah kami terima, dan data pinjamannya ada di kami. Kita lihat apakah keduanya sejalan.',
        '@file',
        '<b>@{name}</b> sisi penjualan dulu. Tiap distributor <b>naik atau turun berapa %</b>, dari <b>Net May (Rp)</b> ke <b>Net Oct (Rp)</b>? Ditulis di kolom <b>F</b>, semua baris. Kalau turun, hasilnya minus.'
      ],
      replies: {
        pass: ['Ada tiga yang turunnya tajam.', { who: 'anton', t: 'Musiman...' }, 'Kita lihat saja nanti.'],
        frozen: 'Penjualan Oktober satu distributor baru saja dikoreksi, tetapi persennya tidak bergerak. Mohon dihitung dari barisnya.',
        typed: 'Bulan depan angkanya sudah lain, dan persen yang diketik tidak ikut. Mohon pakai rumus.'
      },
      traps: {
        flipped: 'Penjualan Srigunting <b>naik</b> 400%? Pak Anton pasti sudah menelepon saya. Oktober yang dibagi Mei.',
        rupiah: 'Itu selisihnya dalam rupiah. Saya perlu <b>%</b>-nya terhadap Mei.'
      }
    },
    '10.2': {
      intro: [
        { who: 'anton', t: 'Kolom apa yang bisa dipakai berenang...' },
        { sys: '6 menit kemudian' },
        { who: 'anton', t: 'Kolom renang...' },
        { who: 'lestari', t: 'Baik, Pak.' },
        'sekarang data dari kami ya, hari telatnya. distributor dan bulannya masih yang tadi',
        '@file',
        '<b>@{name}</b> tiap distributor, di <b>Oktober</b> telatnya <b>nambah berapa hari</b> dibanding <b>Mei</b>? semua baris ya. kalau makin telat, angkanya positif',
        { who: 'lestari', t: 'Nama yang pertama sepertinya saya sudah tahu.' }
      ],
      replies: {
        pass: [
          'Kepodang, Pipit, Srigunting nambahnya jauh. Kedasi Prima juga nambah, tapi nggak sebanyak itu',
          { who: 'lestari', t: 'Kepodang. Itu yang saya maksud.' },
          { who: 'citra', t: 'Sejak kapan Ibu tahu?' },
          { who: 'lestari', t: 'Awal Agustus, Bu. Surat pengingatnya sudah kami buat.' },
          { sys: '4 menit kemudian' },
          { who: 'anton', t: 'Masih di mobil sy...' }
        ],
        frozen: 'dua distributor makin telat tadi pagi, tapi kolomnya nggak ikut berubah. ambil dari barisnya masing-masing ya',
        typed: 'hari telatnya jalan terus tiap malam, kalau diketik besok pagi sudah salah. pakai rumus ya'
      },
      traps: { flipped: 'telatnya <b>berkurang</b> 95 hari? kebalik itu, harusnya Oktober dikurang Mei' }
    },
    '10.3': {
      intro: [
        { who: 'dimas', t: 'Bu, di dua daftar tadi ada tiga nama yang sama' },
        { who: 'anton', t: 'Itu juga musiman...' },
        'Daripada saling menebak, kita pakai aturan saja.',
        '@file',
        '<b>@{name}</b> tulis <b>WARNING</b> kalau penjualannya turun <b>lebih dari 10%</b> DAN telatnya di Oktober <b>lebih dari 30 hari</b>. Dua-duanya harus kena. Selain itu <b>OK</b>.',
        'Yang tepat 10% atau tepat 30 hari belum termasuk.'
      ],
      replies: {
        pass: [
          'WARNING untuk Kepodang, Pipit, dan Srigunting. Sisanya OK.',
          { who: 'anton', t: '...' },
          { who: 'anton', t: 'Nanti saya telepon mereka...' }
        ],
        frozen: 'Tadi pagi CV Nuri Makmur menjadi telat 35 hari, dan penjualannya turun 19%. Seharusnya sekarang WARNING, tetapi tulisannya belum berubah. Mohon kedua syaratnya dibaca dari barisnya.',
        typed: 'Ini diketik. Begitu ada satu yang membayar, tulisannya sudah salah. Pakai rumus, ya.'
      },
      traps: {
        or: 'CV Tekukur Rejeki dan UD Kedasi Prima jadi WARNING? Yang satu penjualannya turun, tetapi bayarnya tepat waktu. Yang satu lagi telat, tetapi penjualannya naik. Harus <b>dua-duanya</b>, jadi AND.',
        onlylate: 'UD Kedasi Prima memang telat, tetapi penjualannya naik 26%. Itu belum WARNING. <b>Penjualannya juga harus turun</b>.'
      }
    },
    '10.4': {
      intro: [
        'slide pertama buat komite isinya cuma satu angka. di tengah, sisanya putih',
        'idenya Bu Citra. gue nawarin grafik, kata beliau nggak usah',
        'ya udah lah ya',
        '@file',
        '<b>ada berapa</b> distributor yang WARNING? penjualannya turun lebih dari 10%, dan telatnya lebih dari 30 hari, dua-duanya harus kena. satu rumus di <b>B2</b>, nggak pake kolom bantuan ya',
        'orang komite suka ngeklik soalnya'
      ],
      replies: {
        pass: ['{value}. sepi banget ya halamannya', 'grafiknya gue taruh di slide 2. kecil kok'],
        frozen: 'tadi pagi dua distributor datanya berubah, B2 nya masih sama. kok bisa ya, ada yang diketik di dalem rumusnya?',
        typed: 'isinya angka doang ini, bukan rumus. pas rapat pasti ada yang ngeklik loh, pake rumus ya'
      },
      traps: { onlylate: 'hah {value}? kayaknya itu semua yang telat deh. WARNING itu yang <b>penjualannya turun juga</b>' }
    },
    '10.5': {
      intro: [
        'Nama2 yang WARNING tadi sudah ketumpuk chat di grup... sy tanya Bu Citra, disuruh tanya analisnya...',
        'Sy tanya juga, boleh tidak tulisannya "perlu disapa" saja... dijawab, kolomnya cuma kenal dua kata...',
        'Ya sudah, sy sapa dulu orangnya... sebelum bank yang menyapa...',
        '@file',
        'Tolong daftar <b>nama</b> distributor yang WARNING... penjualannya turun lebih dari 10% dan telatnya lebih dari 30 hari, dua-duanya... satu rumus di <b>G5</b>, supaya daftarnya ikut kalau datanya berubah... kalau tidak ada yang kena, isinya <b>None</b>...',
        'Mudah2an bulan depan isinya None... Thx, Anton'
      ],
      replies: {
        pass: [
          'Tiga nama... Semarang, Malang, Palembang... sy pesan tiketnya sekarang...',
          'Sudah dua puluh tahun sy kenal mereka... yang di Semarang tadi sy telepon, malah tanya sy mau makan apa...'
        ],
        frozen: 'Datanya sdh berubah... namanya masih yang tadi2 juga... tolong rumusnya ambil dari kolomnya ya...',
        typed: 'Namanya diketik ya... kalau nanti berubah sy tidak tahu, sudah di pesawat... pakai rumus saja...'
      },
      traps: { onlylate: 'Ini semua yang telat ya... yang sy datangi hanya yang <b>penjualannya juga turun</b>...' }
    },
    '10.6': {
      intro: [
        'Rapat komitenya jam empat. Mereka tidak membaca chat, jadi yang dikirim file <b>Excel</b>-nya.',
        '@file',
        'Mohon di-download, lalu kolom <b>F</b> diisi <b>WARNING</b> atau <b>OK</b> dengan satu rumus yang disalin ke bawah. Aturannya masih sama: penjualan turun <b>lebih dari 10%</b> DAN telat <b>lebih dari 30 hari</b>. Simpan, lalu kirim kembali.'
      ],
      replies: {
        pass: [
          'Terima kasih, filenya sudah di komite. Tiga nasabah yang WARNING sudah saya telepon. Ketiganya mengangkat, dan masih bisa dibantu.',
          'Kali ini dibaca sampai halaman dua. Di bawah grafiknya tadi tertulis "sesuai arahan Ibu".',
          'Sudah saya ganti dengan nama Dimas.'
        ],
        wrong: '',
        typed: 'WARNING dan OK-nya diketik, tidak ada rumusnya. Bulan depan isinya salah, dan komite menyimpan semua file.'
      },
      rowReply: '{key} di baris {row} tertulis {got}. Seharusnya {want}.'
    },
    '11.1': {
      intro: [
        'pagi {name}, file akhir taun skrg dipisah2 semua',
        'kayaknya ada yg abis ikut seminar',
        '@file',
        'penjualan Q4 nya di <b>penjualan_q4.xlsx</b>, harga per kartonnya di <b>master_produk.xlsx</b>. udh kebuka dua-duanya',
        'kolom <b>E</b> isinya nilai tiap baris bos: <b>Cartons × harga per karton</b> dari master_produk. semua baris ya'
      ],
      replies: {
        pass: [
          'siap bos, nilainya udh keluar semau',
          '*semua',
          'skrg marketing ganti harga tinggal benerin 1 kotak doang. bener jg seminarnya',
          'separuh lebih sabun loh isinya. sy kabarin yoga, kirain ngambek. dibales "Udah di slide 1. Font gede"'
        ],
        frozen: 'barusan marketing ganti 3 harga di master, yg di sini masih harga lama. ambil harganya langsung dari master bos',
        typed: 'harganya udh ada di master bos, ambil dari situ aja. kalo diketik, besok master berubah yg di sini ga ikut'
      },
      traps: {
        price: 'Rp {value} sebaris? itu baru harga 1 karton bos. dikali <b>Cartons</b> dulu, kolom D',
        col: '#VALUE! semua bos. kolom 3 di master itu <b>Category</b>, isinya tulisan. harganya di kolom <b>4</b>',
        nodollar: 'makin ke bawah makin banyak #N/A bos. range di master ikut geser waktu ditarik, <b>$</b> nya jgn dihapus'
      }
    },
    '11.2': {
      intro: [
        'closing Q4 nih kak. taun lalu aku lapornya net, ternyata itu gross. sampe bikin email minta maaf',
        'yang tau cuma aku kok',
        'sama semua yang di cc',
        '@file',
        'taun ini harus beneran <b>net</b>, udah dipotong diskon kategori. datanya di master_produk.xlsx, ada 2 sheet',
        'sheet <b>Produk</b>: cari pake SKU, dapet kategori di kolom ke-3 sama harga per karton di kolom ke-4',
        'sheet <b>Diskon</b>: cari pake kategori, dapet diskonnya di kolom ke-2. angka 3 di situ artinya 3%',
        'hasilnya di kolom <b>E</b> ya, semua baris: <b>Cartons × harga per karton × (1 − diskon % ÷ 100)</b>'
      ],
      replies: {
        pass: [
          'baris pertama Rp {value}, udah kepotong diskon Coffee 3%. sama kayak di kalkulator aku',
          'berarti taun ini emailnya tinggal "terlampir" doang, ga pake maaf',
          'udah aku kirim. Bu Ratna bales, "Siapa yang buat."',
          'aku bilang kakak. sekalian ngaku, yang dulu2 aku ngitung manual tiap hari minggu',
          'dibales "Saya tahu. Tersimpannya hari Minggu."'
        ],
        frozen: 'tadi pagi diskonnya ganti lagi, Coffee jadi 4%, Sambal jadi 1%. netnya kok masih yang lama ya. diskonnya ambil dari sheet Diskon, jangan ditulis di rumusnya',
        typed: 'jangan diketik ya kak, diskonnya pasti ganti lagi. tiap closing juga gitu. jadiin rumus aja'
      },
      traps: {
        nodiv: 'Rp {value}? kok minus. di sheet Diskon ditulis <b>3</b> maksudnya 3%, jadi <b>dibagi 100</b> dulu baru dipotong',
        gross: 'waduh Rp {value} itu gross, persis kayak yang taun lalu. net itu yang <b>udah</b> dipotong diskon kategori dari sheet Diskon',
        sku: '#N/A. sheet Diskon taunya cuma <b>kategori</b>, kayak Coffee. SKU dia ga kenal. kategorinya udah diambil dulu dari Produk belom?',
        brackets: 'Rp {value} itu gross dipotong nol koma nol sekian rupiah doang. <b>(1 − diskon ÷ 100)</b> nya dikasih kurung ya, biar diskonnya kena ke semuanya'
      }
    },
    '11.3': {
      intro: [
        'Kata Felix nasabah yang ini orangnya baik. Semua nasabah menurut Felix orangnya baik, jadi saya cek sendiri.',
        'Sebelum fasilitasnya diperpanjang, saya perlu tahu barangnya memang laku. Rasa Kenari sudah mengirim penjualan Q4-nya, <b>penjualan_q4.xlsx</b>. Buku pinjaman kami, <b>buku_pinjaman.xlsx</b>, juga sudah terbuka.',
        '@file',
        'Nomor fasilitasnya saya tulis di <b>B1</b>. Di data penjualan adanya nama distributor, jadi pemilik fasilitasnya dicari dulu di buku pinjaman.',
        'Mohon <b>total Cartons</b> distributor itu ditulis di <b>B2</b>, dari semua baris penjualannya. Satu rumus saja, supaya saya tinggal mengganti nomor fasilitasnya.'
      ],
      replies: {
        pass: [
          'Sudah direstrukturisasi, telat 75 hari, dan masih {value} karton di Q4. Barangnya laku, uang masuknya yang seret.',
          'Kali ini Felix benar. Mohon tidak diteruskan ke yang bersangkutan.'
        ],
        frozen: 'B1 saya ganti menjadi F114 dan totalnya salah. Nama yang diketik hanya berlaku untuk satu nasabah. Mohon namanya diambil dengan VLOOKUP dari B1, dan SUMIF-nya mencakup semua baris penjualan, 5 sampai 22.',
        typed: 'Setelah yang ini masih ada 13 fasilitas. Kalau diketik, tiap fasilitas dihitung dari awal lagi. Mohon pakai rumus yang membaca B1.'
      },
      traps: {
        col: '{value} karton? Hampir saya telepon direkturnya. Mohon dicek dua hal. Kriterianya harus <b>nama</b> distributor, kolom <b>2</b> di buku pinjaman. Lalu kartonnya, <b>D5:D22</b>, ditulis paling akhir.',
        dates: '{value} karton? Belum ada gudang sebesar itu. Yang terjumlah <b>tanggal</b> di kolom A. Cartons ada di kolom <b>D</b>.',
        count: '{value} karton dalam satu kuartal? Itu banyaknya <b>baris</b> penjualan mereka. Yang saya perlukan <b>Cartons</b> di baris-baris itu, dijumlahkan.',
        name: 'Betul, F111 milik {value}. Itu baru setengahnya. Sekarang <b>Cartons</b> mereka dijumlahkan, dengan nama ini sebagai kriteria SUMIF.'
      }
    },
    '11.4': {
      intro: [
        'Siang {name}... email sy biasanya seminggu baru dibalas... giliran komisi Q4, belum dikirim sudah ditanya...',
        'Net Q4 ada di <b>ringkasan_q4.xlsx</b>, target Q4 di <b>target_2026.xlsx</b>... dua-duanya sudah dibuka...',
        '@file',
        'Pencapaian = <b>Net Q4 ÷ target Q4 distributor itu</b>...',
        'Persennya ikut pencapaian... minimal 120% dapat 5%... minimal 100% dapat 3%... minimal 80% dapat 1%... kurang dari 80% dapat 0...',
        'Komisi = <b>Net Q4 × persennya</b>, dalam rupiah... tolong di kolom <b>C</b>, semua distributor ya...',
        'Ada 3 yang jatuhnya pas di batas... pas di batas itu <b>masuk</b>... kalau tidak, sy yang ditelepon... Thx, Anton'
      ],
      replies: {
        pass: [
          '11 distributor dapat komisi kuartal ini...',
          'Yang waktu itu kena WARNING sudah sy sapa... Malang dan Palembang sudah tidak telat... yang di Semarang suratnya sudah sy kasih... dibaca sambil pesan makan...',
          'UD Jalak Sentosa, UD Murai Niaga, CV Rangkong Lestari pas di batas... hitungannya sudah betul semua... HP sy bisa tenang...',
          { sys: '30 menit kemudian' },
          'Bunyi juga... cuma mau bilang terima kasih... tapi 20 menit...'
        ],
        frozen: 'CV Kutilang Abadi ada faktur Q4 yang telat masuk... finance juga betulkan 1 target... kolom komisinya diam saja... rumusnya ambil dari kedua file itu ya...',
        typed: 'Ini diketik satu2 ya... rajin... tapi targetnya geser sedikit, sudah salah semua... pakai rumus ya...'
      },
      traps: {
        order: 'CV Nuri Makmur 132%, kok dapatnya 1%... itu distributor terbaik sy... cek dari yang paling tinggi dulu ya... <b>120%</b>, lalu 100%, lalu 80%...',
        edge: 'UD Jalak Sentosa pas 120%, kok dapat 3%... aturannya <b>minimal</b>... pakai <b>&gt;=</b> ya...',
        rate: 'Isinya 0.05 dan 0.03... itu baru persennya... sy bayarnya pakai rupiah... kalikan dengan <b>Net Q4</b> di kolom B ya...',
        flipped: 'CV Tekukur Rejeki cuma 60% dari target, kok dapat yang paling tinggi... beliau pasti senang... tapi ini terbalik... pencapaian itu <b>net ÷ target</b>...'
      }
    },
    '11.5': {
      intro: [
        'Selamat siang, {name}. Saya sudah masuk lagi. Selama cuti saya hanya ditelepon satu kali, dan saya kira macronya bermasalah.',
        'Ternyata yang ditanyakan stapler.',
        'Sekarang di meja saya ada sepuluh order, semuanya bertuliskan "urgent". Daftarnya di <b>persetujuan_order.xlsx</b>.',
        '@file',
        'Distributor kita membayar lewat fasilitas di Bank Kenari, jadi tiap order saya cocokkan dengan buku pinjaman bank, <b>buku_pinjaman.xlsx</b>. Keduanya sudah terbuka.',
        'Aturannya dibaca berurutan. <b>HOLD</b> kalau distributornya <b>telat lebih dari 60 hari</b>, ATAU outstanding-nya <b>ditambah order ini</b> menjadi <b>lebih dari limitnya</b>. Salah satu sudah cukup.',
        'Kalau tidak kena HOLD: <b>APPROVE</b> untuk yang telatnya 0 hari, dan <b>REVIEW</b> untuk sisanya.',
        'Distributornya dicari dengan nama, di kolom B buku pinjaman. Mohon keputusannya ditulis di kolom <b>C</b>, huruf besar semua persis seperti itu, ya. Nanti yang membaca sistem approval, beda satu huruf saja ditolak.'
      ],
      replies: {
        pass: [
          'Empat HOLD, tiga boleh langsung jalan, tiga lagi saya baca dulu. Terima kasih.',
          'CV Bangau Sejahtera limitnya masih ada sisa, tetapi telat 75 hari tetap HOLD. Kalau saya periksa satu per satu, yang itu pasti terlewat.',
          'Pak Anton sudah menelepon. Beliau bertanya apakah Bangau bisa REVIEW dulu, karena orangnya baik.',
          'Saya bilang, kolom C tidak menanyakan itu.'
        ],
        frozen: 'Pagi ini bank mengirim buku pinjaman yang baru. UD Seriti Jaya sekarang telat 65 hari, tetapi di kolom C masih REVIEW. Mohon rumusnya selalu membaca buku pinjaman, ya.',
        typed: 'Buku pinjaman dari bank diperbarui terus, dan keputusan yang diketik ini tidak akan ikut. Mohon dibuatkan rumusnya, ya.'
      },
      traps: {
        and: 'UD Cucak Berkah tertulis APPROVE, padahal dengan order ini limitnya lewat Rp 1,000,000. CV Bangau Sejahtera telat 75 hari dan juga tidak HOLD. Salah satu saja sudah cukup, jadi <b>OR</b>, bukan AND.',
        noorder: 'Sisa limit UD Srigunting Utama Rp 1,500,000, sedangkan order ini Rp 2,000,000. Di sini tertulis APPROVE. Mohon outstanding-nya ditambah <b>order ini</b> di B5 dulu, baru dibandingkan dengan limit.',
        swap: 'CV Nuri Makmur bayarnya tepat waktu, telat 0 hari, tetapi masuk REVIEW. Mereka bisa tersinggung. <b>Telat 0 hari</b> itu APPROVE. REVIEW untuk yang telat, tetapi belum lebih dari 60 hari.',
        atlimit: 'CV Kutilang Abadi jatuhnya tepat di Rp 50,000,000, sama dengan limitnya. Itu belum <b>lebih dari</b> limit, jadi belum HOLD. Mohon pakai <b>&gt;</b>, bukan &gt;=.'
      }
    },
    '11.6': {
      intro: [
        'Setahun sekali kami menilai ulang buku pinjaman sendiri, <b>buku_pinjaman.xlsx</b>. Setahun sekali juga ada yang bertanya, kenapa pinjaman yang bayarnya tepat waktu tidak masuk Kol 1.',
        'Kolektibilitasnya menurut hari telat, kolom E: 0 hari = <b>1</b> · sampai 90 = <b>2</b> · sampai 120 = <b>3</b> · sampai 180 = <b>4</b> · lebih dari 180 = <b>5</b>. Hari ke-90 masih 2.',
        '@file',
        'Jawabannya ada di aturan restrukturisasi. Kalau di kolom F tertulis <b>Y</b>, Kol-nya <b>paling baik 2</b>, tidak bisa 1.',
        'Direstrukturisasi dan tepat waktu, tetap 2. Direstrukturisasi dan sudah 4, tetap 4.',
        'Mohon diisi di kolom <b>H</b>, angkanya saja, semua fasilitas.'
      ],
      replies: {
        pass: ['F104 bayar tepat waktu dan tetap 2. Memang seharusnya begitu.', 'Sudah ada yang bertanya.'],
        frozen: 'Semalam CV Nuri Makmur menjadi telat 31 hari dan UD Pipit Karya direstrukturisasi. Seharusnya sekarang keduanya 2. Mohon rumusnya membaca kolom E dan F di setiap baris.',
        typed: 'Ini diketik. Besok hari telatnya bertambah, Kol-nya tidak. Mohon pakai rumus.'
      },
      traps: {
        noflag: 'F104 dapat 1? Bayarnya memang tepat waktu, tetapi sudah <b>direstrukturisasi</b>. Paling baik 2.',
        min: 'F107 telat 130 hari, dan di sini tertulis 2. Restrukturisasi tidak membuat Kol-nya jadi <b>lebih baik</b>. Pakai MAX, bukan MIN.',
        strict: 'F102 tepat 90 hari, dan sampai 90 itu masih 2. F114 tepat 180 hari, jadi 4, belum 5. Mohon pakai <b>&lt;=</b> di setiap batas.',
        flat: 'Empat yang direstrukturisasi dapat 2 semua? F114 telat 180 hari, itu 4. Angka 2 itu <b>paling baiknya</b>. Kalau menurut hari telatnya lebih buruk dari 2, ikuti hari telatnya.'
      }
    },
    '11.7': {
      intro: [
        'grafik kecil di slide 2 itu ditanyain komite. Bu Citra bilang itu punya gue',
        'jadi sekarang mereka minta memo risiko akhir taun, satu halaman per region. regionnya tujuh',
        'tadinya mau bikin tujuh tabel, terus liat ke bawah, parkiran udah sepi',
        '@file',
        'data pinjamannya di <b>buku_pinjaman.xlsx</b>, memo gue di <b>memo_risiko.xlsx</b>. dua-duanya udah kebuka',
        'di <b>B1</b> ada regionnya, di <b>B2</b> batas telatnya berapa hari. gue butuh <b>total Outstanding</b> di region itu yang telatnya <b>lebih dari B2 hari</b>, taruh di <b>B3</b> ya. yang pas B2 hari nggak ikut',
        'B1 dan B2 bakal gue ganti tiap pindah region, jadi dua-duanya ambil dari cellnya ya'
      ],
      replies: {
        pass: [
          'Rp {value}, itu Jawa Tengah yang telatnya lebih dari 30 hari. masuk memo',
          'ganti dua cell udah langsung region berikutnya. bisa makan malem di rumah nih kayaknya',
          'satu grafik lagi tapi'
        ],
        frozen: 'B1 gue ganti Sulawesi, B2 gue ganti 35, totalnya jadi aneh. CV Kasuari Sentral telatnya pas 35 hari, jadi nggak ikut. baca dari dua cell itu ya, terus pake <b>"&gt;"</b>, jangan "&gt;="',
        typed: 'abis ini B1 nya gue ganti Sumatera loh. kalo diketik gini angkanya bakal diem aja'
      },
      traps: {
        quoted: 'hah kok Rp {value}? CV Kepodang Niaga telat 95 hari, harusnya masuk. coba liat syarat telatnya deh, di dalem tanda petik B2 itu cuma huruf B sama angka 2',
        region: 'Rp {value} itu Jawa Tengah semuanya. UD Seriti Jaya yang baru telat 15 hari ikut kehitung. gue butuh yang telatnya <b>lebih dari B2 hari</b> aja',
        allregions: 'Rp {value} itu yang telat satu Indonesia. banyak juga ya. tapi gue butuh region yang di <b>B1</b> aja',
        limit: 'Rp {value} itu <b>Limit</b>, plafon yang dikasih di awal. yang gue cari yang belum dibayar: <b>Outstanding</b>, kolom D'
      }
    },
    '11.8': {
      intro: [
        { who: 'joko', vn: '0:08', t: 'Bayu, ini ada titipan dari ekspedisi, daftar tarif baru. Kertasnya kuning. Kalau kuning biasanya naik.' },
        'waduh, filenya udh masuk jg pak',
        { who: 'nadia', t: 'mas, di file penjualan kan ga ada region sama kategorinya' },
        'emang ga ada nad. region distributor liat kolom <b>Area</b> di <b>target_2026.xlsx</b>, kategori SKU nya di <b>master_produk.xlsx</b>',
        { who: 'nadia', t: 'berarti 3 file ya' },
        { who: 'nadia', t: 'eh 4 deng, sama yang penjualan' },
        '@file',
        '<b>@{name}</b> kolom <b>E</b> isinya ongkos kirim tiap baris: <b>Cartons × tarif per karton</b>. tarifnya di <b>tarif_kirim.xlsx</b>, rupiah per karton: baris <b>Area</b> distributornya (A5:A11), kolom <b>kategori</b> SKU nya (B4:E4). semua baris ya bos'
      ],
      replies: {
        pass: [
          'siap, ongkosnya udh ada semua. 4 file 1 rumus',
          { who: 'nadia', t: 'pak joko, kalo tarifnya turun kertasnya warna apa' },
          { who: 'joko', vn: '0:03', t: 'Belum pernah turun, Mbak.' },
          'eh stiker pak joko tuh siapa yg bikin ya, rapi bener',
          { who: 'nadia', st: 'maaf' },
          { who: 'joko', vn: '0:04', t: 'Jangan dihapus, Mbak. Masih saya pakai.' }
        ],
        frozen: 'tarif sumatera dan sulawesi naik lagi tadi pagi, kolom E masih yg lama. rumusnya hrs baca dari file tarif bos',
        typed: 'sekali dateng kertas kuning lagi, yg diketik ini salah semua bos. pake rumus ya'
      },
      traps: {
        approx: 'kolom E #N/A bos. MATCH nya udh diakhiri <b>,0</b> belum, dua-duanya? kalo ga, dia kira tarifnya urut A sampai Z, padahal ga. di excel beneran malah bisa keluar tarif yg salah, diem2 aja',
        swap: 'ada yg #REF! bos. tarifnya 7 region ke bawah, kategorinya cuma 4 ke samping. INDEX maunya <b>baris</b> dulu, itu region, baru <b>kolom</b>, itu kategori',
        shift: 'ada yg #VALUE! bos, INDEX nya meleset 1 kotak. tarifnya mulai dari <b>B5</b>, jadi region mulai baris 5, kategori mulai kolom B',
        rate: 'Rp {value} buat kirim 53 karton? ekspedisinya rugi bos. itu ongkos 1 karton, kalikan <b>Cartons</b> di kolom D'
      }
    },
    '11.9': {
      intro: [
        'Sebelum ada lagi yang saya tanda tangani, saya ingin tahu denda tiap distributor di bank sudah berapa.',
        '<b>buku_pinjaman.xlsx</b> sudah terbuka. Aturan denda dari bank ada di sheet keduanya, <b>Aturan</b>.',
        '@file',
        'Denda = <b>Outstanding × denda per hari telat (%) ÷ 100 × hari telat di luar masa tenggang</b>.',
        'Paling kecil 0, jadi yang masih dalam masa tenggang tidak kena denda. Paling besar sampai <b>fee cap</b>, tidak bisa lebih.',
        'Mohon ditulis di kolom <b>H</b>, semua baris. Masa tenggang (Grace days), persen dendanya, dan fee cap diambil dari sheet Aturan, ya, karena bank sering mengubahnya.'
      ],
      replies: {
        pass: [
          'Ada lima distributor yang dendanya sudah sampai batas, Rp 5,000,000. Terima kasih.',
          'Hari ini Kepodang dapat komisi dari Pak Anton, HOLD dari saya, dan denda dari bank. Tiga-tiganya benar.',
          'Barusan Pak Joko menelepon, bertanya order Kepodang boleh jalan atau belum.',
          'Baru kali ini saya ditanya dulu.'
        ],
        frozen: 'Tadi pagi bank mengubah ketiganya: masa tenggang 5 hari, denda 0.15% per hari, dan paling besar Rp 4,000,000. Yang di kolom H masih aturan lama. Mohon dibaca dari sheet Aturan, jangan ditulis angkanya di rumus.',
        typed: 'Begitu bank mengganti aturannya lagi, denda yang diketik ini salah semua. Mohon dibantu dengan rumus.'
      },
      traps: {
        nomax: 'F101, CV Nuri Makmur, dendanya <b>minus</b> Rp 231,000. Mereka memang bayar tepat waktu, tetapi kalau begini malah bank yang membayar mereka. Paling kecil 0, ya: <b>MAX(0, ...)</b>.',
        nocap: 'F109, CV Tekukur Rejeki, dendanya Rp 19,107,000? Bank berhenti di <b>Rp 5,000,000</b>. Mohon diambil yang lebih kecil dengan <b>MIN</b>.',
        nograce: 'F106, UD Seriti Jaya, telat 15 hari. Tujuh hari pertama belum kena denda, jadi yang dihitung hanya 8 hari. Mohon dikurangi <b>masa tenggang</b> dulu.',
        nodollar: 'Dendanya 0 semua, padahal CV Kepodang Niaga telat 95 hari. Waktu disalin ke bawah, alamat di sheet Aturan ikut turun. Tekan <b>F4</b> supaya ada <b>$</b>-nya.'
      }
    },
    '11.10': {
      intro: [
        'Hari kerja terakhir tahun ini. Di lantai saya tinggal satu lampu yang menyala.',
        'Komite kredit masih menunggu <b>watch list untuk 2027</b>, dibuat langsung di <b>Excel</b>, dari dua file: ringkasan Q4 Rasa Kenari, <b>ringkasan_q4.xlsx</b>, dan buku pinjaman kami, <b>buku_pinjaman.xlsx</b>.',
        '@file',
        'Aturannya: <b>WATCH</b> kalau distributornya <b>telat lebih dari 30 hari</b> DAN outstanding-nya <b>lebih dari setengah penjualan bersih Q4-nya</b> (kolom B di ringkasan). Dua-duanya harus kena. Selain itu <b>OK</b>.',
        'Hari telat dan outstanding ada di buku pinjaman. Di sana urutannya dari yang paling telat, tidak sama dengan ringkasan, jadi tiap distributor dicari <b>dengan namanya</b> di kolom B.',
        'Mohon kedua file di-download dan dibuka di Excel. Rumusnya ditulis di <b>C5</b> pada ringkasan_q4.xlsx. Untuk lookup-nya, klik langsung ke buku pinjaman supaya Excel menulis link-nya sendiri.',
        'Salin ke bawah sampai <b>C18</b>, WATCH dan OK dengan huruf besar. Simpan ringkasan_q4.xlsx, lalu upload di sini. Setelah itu kita berdua bisa pulang.'
      ],
      replies: {
        pass: [
          'Terima kasih, sudah saya terima. Enam WATCH, delapan OK. Langsung saya teruskan ke komite.',
          'CV Kutilang Abadi telat 45 hari, tetapi outstanding-nya hanya sekitar sepertiga penjualan Q4, jadi tetap OK.',
          'Lampunya saya matikan sekarang. Selamat tahun baru.'
        ],
        wrong: '',
        typed: 'C5 sampai C18 masih ketikan, belum rumus. Daftar ini untuk setahun ke depan, sedangkan buku pinjamannya berubah setiap hari. Mohon satu rumus di C5, lalu disalin ke bawah.'
      },
      rowReply: 'Di baris {row} tertulis {got}, padahal {key} seharusnya {want}. Mohon cari nama {key} di buku pinjaman, lalu cek hari telat dan outstanding-nya.'
    },
    '12.1': {
      intro: [
        { who: 'gilang', t: 'yang utang ayam geprek ke gue dari november, ditunggu ya' },
        { who: 'yoga', t: 'Udah gue tf' },
        { who: 'gilang', t: 'belom masuk' },
        { who: 'yoga', t: 'Udah niat maksudnya' },
        'antri gil, gue dulu. kemaren giliran makan 9 orang, giliran bayar gue doang',
        { who: 'nadia', t: 'kak, aku adanya receh 500an doang. bisa dipasin ga' },
        '@file',
        '<b>@{name}</b> kemaren bawa bekel kan, jadi netral. tolong itungin tiap orang utang ke aku berapa, di kolom <b>D</b> ya. harganya ditambah <b>service 5%</b> (B1), abis itu <b>tax 10%</b> (B2) dari harga <b>plus</b> service. terakhir dibulatkan <b>ke atas</b> ke kelipatan <b>Rp 500</b>'
      ],
      replies: {
        pass: [
          'nah udah ada semua. yog, ayam pop 490rb ya',
          { who: 'yoga', t: '490rb?' },
          { who: 'gilang', t: 'kan udah sama nasi' },
          '*49rb',
          { who: 'nadia', t: 'punya aku udah di meja kak tika ya. receh semua, agak berat' },
          { who: 'yoga', gone: {  } },
          'telat yog, udah kebaca semua',
          { who: 'gilang', st: 'angka' }
        ],
        frozen: 'eh aku salah baca struk. service sama taxnya beda, harga ayam pop sama sotonya juga. sheetnya udah aku benerin, kolom D nya kok ga ikut',
        typed: 'ngitungnya di hp ya? niat banget. tapi abis ini pasti ada yang "eh nasi gue dua", jadi rumus aja ya'
      },
      traps: {
        noround: 'siapa yang punya Rp {value} pas? dibulatkan <b>ke atas</b> ke kelipatan 500 ya, nadia adanya cuma receh 500an',
        flat: 'yoga jadi 48,500, padahal di struk 49,000. taxnya kena ke <b>service juga</b>. dia pasti nawar, jadi aku harus bener',
        nearest: 'mba wulan utangnya 30,030, di sini jadi 30,000. cuma 30 perak sih, tapi dulu gara2 begini aku nombok setengah ayam. <b>ke atas</b> ya',
        slid: 'baris aku bener, ke bawahnya ngaco. nadia malah error, anaknya udah minta maaf duluan. kayaknya B1 sama B2 belom dikunci pake <b>$</b>'
      },
      job: [
        'Makan siang sembilan orang',
        'Tika yang nalangin. Tambah service, tambah tax, dibulatkan ke atas ke kelipatan 500.'
      ]
    },
    '12.2': {
      intro: [
        'Halo semuanya!',
        'Eh ini japri ya, kebiasaan. Halo {name}, aku Wulan, HR',
        'Mesin absen cuma nyatet jam masuk. Alasannya orang-orang cerita sendiri ke aku, sejauh ini macet semua',
        'Jam mulainya di <b>B1</b>. Toleransinya di <b>B2</b>, 10 menit, soalnya lift kita suka ngambek',
        '@file',
        'Telatnya berapa menit, tolong diisi di kolom <b>D</b> buat semua nama ya. Yang masih dalam toleransi, atau pas di batasnya, isinya <b>0</b>. Kalau udah lewat, dihitungnya penuh, <b>semua menit dari jam mulai</b>',
        'Jadi yang telatnya pas 10 menit isinya 0 ya kak',
        'Aku 11 hehe'
      ],
      replies: {
        pass: [
          'Udah aku kirim ke semua manajer. Punyaku nggak aku hapus kok',
          'Bentar ya kak, grup rame. Mbak Sari ulang tahun, Pak Hendra ngucapinnya ke aku',
          'Udah aku bilang, "Yang ulang tahun Mbak Sari, Pak"',
          'Dibales "SEKALIAN BU"'
        ],
        frozen: 'Ada aturan baru dari atas, mulainya jadi 08:15 dan toleransinya 5 menit. B1 sama B2 udah aku ganti, tapi kolom D masih pake aturan yang lama',
        typed: 'Ini diketik satu-satu ya? Aku dulu setahun gitu, sampe pake koyo. Jamnya tiap pagi beda kak, pake rumus ya'
      },
      traps: {
        aftergrace: 'Yoga kok cuma 18 menit ya. Dia datengnya 28 menit setelah jam mulai. Kalau udah lewat toleransi, hitungnya <b>dari jam mulai</b>. Tadi dia udah nawar langsung ke aku',
        nograce: 'Tika 10 menit itu pas di batasnya, jadi <b>0</b>. Dia juga tau, makanya tadi lari dari lobi',
        days: 'Masa aku telatnya 0.01. Kayaknya itu masih dalam <b>hari</b>, yang aku butuh menit',
        early: 'Bu Ratna {value} menit. Aku nggak berani nyampeinnya kak. Yang datengnya lebih awal isinya <b>0</b> ya'
      },
      job: ['Telat berapa menit', 'Jam masuk, toleransi 10 menit, dan Wulan ada di daftarnya sendiri.']
    },
    '12.3': {
      intro: [
        'Tiap Januari gudang stok opname kak, semua karton dihitung, dua malem. Laporan Bayu ke aku cuma ini',
        { fwd: {  }, t: 'opname kelar mba. karton ketemu semua' },
        { fwd: {  }, t: 'asep jg ketemu, ketiduran di atas mi' },
        'Sekarang aku tinggal ngitung lemburnya. Asep masuk 18:00 pulang 02:00, di sheet aku jadinya <b>minus 16 jam</b>. Malah dia yang utang ke kantor',
        '@file',
        'Dari In sampe Out itu berapa jam, tiap baris, di kolom <b>E</b> ya. Bentuknya angka, contohnya 4.5. Kebanyakan pulangnya <b>lewat tengah malam</b>. Yang sampe 24 jam penuh nggak ada, udah aku tanyain',
        'Payroll tutup jam 11. Sekali-sekali aku pengen nggak mepet'
      ],
      replies: {
        pass: [
          'Udah masuk payroll, belum jam 10. Aku liat jamnya sampe dua kali',
          'Asep titip makasih kak. Katanya yang paling empuk kardus mi goreng'
        ],
        frozen: 'Ada dua yang jamnya dikoreksi. Asep ternyata pulangnya 03:00, Slamet masuknya 18:00. Di sheet udah aku ganti, tapi hasil di kolom E nggak gerak',
        typed: 'Abis opname tuh ada aja yang dateng ke mejaku kak, katanya jamnya salah. Kalau pake rumus, aku tinggal benerin jamnya'
      },
      traps: {
        negative: 'Asep {value} jam, sama persis kayak di sheet aku tadi. Pulangnya itu udah <b>ganti hari</b>. Katanya pake MOD bisa ngitung yang lewat tengah malam',
        abs: 'Ya ampun, Asep {value} jam dalam semalem? Sebagian emang <b>tidur di atas mi</b>, tapi nggak selama itu. Masuk 18:00 pulang 02:00 itu 8 jam',
        days: 'Ini tulisannya {value}. Kalau Asep aku bayar sepertiga jam, besok dia udah duduk di depan ruanganku. Itu masih dalam hari, aku butuhnya <b>jam</b>'
      },
      job: ['Lembur lewat tengah malam', 'Masuk 18:00, pulang 02:00. Kata sheetnya minus 16 jam.']
    },
    '12.4': {
      intro: [
        'kak, yang punya toko order lewat chat. chatnya sepuluh, keinget satu kirim satu',
        'padahal orangnya duduk di depan saya. saya manggut2 aja',
        '@file',
        'chatnya udah saya paste semua. <b>dus</b> itu karton. yang diambil angka yang <b>persis sebelum kata dus</b>, itu ordernya. angka lain jangan ya, kayak toko 2, jam 3, sama "bukan 20"',
        'tiap chat itu berapa karton, taruh di kolom <b>C</b> ya, harus <b>angka beneran</b> biar bisa saya totalin',
        'utang kopi saya ke kakak jadi dua ya, saya catet'
      ],
      replies: {
        pass: ['513 karton kak. saya bacain, beliau bilang "banyak amat, siapa yang order"', 'saya liatin aja'],
        frozen: 'kak chatnya di edit sama beliau, padahal udah saya paste semua. ada dua order yang berubah, sheetnya udah saya benerin, kolom C nya masih sama kayak tadi',
        typed: 'dibaca satu2 terus diketik ya kak? makasih banget, tapi beliau lagi ngetik lagi nih. pake rumus ya, biar saya tinggal nambah baris'
      },
      traps: {
        twodigits: 'waduh, mi goreng yang 100 karton jadi <b>0</b>, yang 250 jadi 50. ada yang angkanya tiga digit kak, beliau mah kalo udah semangat gitu',
        words: '"{value}"... dikit lagi kak. ambil <b>angka</b> yang di ujung aja, sistemnya ga perlu tau kopi apa',
        firstspace: 'dapetnya "{value}" kak, cuma kata pertamanya yang ilang. motongnya di spasi yang <b>terakhir</b>'
      },
      requires: 'keliatannya udah bener kak, tapi pas saya totalin jadi <b>0</b>. mana beliau ikut liat lagi. bisa dijadiin angka beneran ga?',
      job: ['Satu order, sepuluh chat', 'Ambil jumlah kartonnya dari tiap chat.']
    },
    '12.5': {
      intro: [
        {
          vn: '0:12',
          t: 'Nah, truk yang besar sudah pulang dari bengkel. Sekarang ada bunyinya, tapi kata montirnya memang begitu. Besok kita jalan.'
        },
        '@file',
        {
          vn: '0:15',
          t: 'Daftar kartonnya sudah dikasih Bayu, per daerah. Satu truk muatnya berapa, itu ada di <b>B1</b>. Jangan lebih, satu karton pun jangan. Pernah itu, pas hujan. Ya sudahlah.'
        },
        {
          vn: '0:18',
          t: 'Saya minta tiap daerah berapa <b>kali jalan</b>, di kolom <b>D</b>. Angkanya bulat, selalu dibulatkan <b>ke atas</b>. Sisa sepuluh karton ya tetap satu kali jalan lagi. Truk kan nggak bisa berangkat setengah, nanti sopirnya di mana.'
        }
      ],
      replies: {
        pass: [
          {
            vn: '0:09',
            t: 'Dua puluh tiga kali jalan. Nah, pas. Kata Mas Yoga yang Sukabumi itu dekat, dia lihat di maps. Mapsnya belum pernah bawa truk.'
          },
          {
            vn: '0:11',
            t: 'Yang ke sana saya bawa sendiri. Cuma dua belas karton, tapi ada ibu yang nungguin. Orangnya khawatiran. Nanti saya bawakan roti sekalian.'
          }
        ],
        frozen: {
          vn: '0:11',
          t: 'Bunyi yang katanya memang begitu, ternyata nggak begitu. Jadi pakai truk yang satunya, lebih kecil. B1 sudah saya ganti, tapi kali jalannya masih hitungan truk yang besar.'
        },
        typed: {
          vn: '0:09',
          t: 'Ini dihitung sendiri ya? Jangan, nanti kayak saya, dasbornya penuh kapur. Kartonnya masih berubah sampai jam lima. Pakai rumus ya.'
        }
      },
      traps: {
        round: {
          vn: '0:09',
          t: 'Sukabumi nol? Lho, ke sana ada dua belas karton. Ibunya berdiri di pintu sampai barangnya datang. Sedikit juga tetap satu kali jalan.'
        },
        plusone: {
          vn: '0:09',
          t: 'Bekasi itu pas tiga truk, penuh semua. Ini kok empat. Yang keempat isinya sopir sama radio.'
        },
        raw: { vn: '0:06', t: 'Cikarang kok dua koma sekian. Yang bulat ya, dibulatkan ke atas.' },
        slid: {
          vn: '0:08',
          t: 'Bekasi ada angkanya. Di bawahnya rusak semua. B1 nya itu ikut turun. Dikunci dulu, biar diam di tempat.'
        }
      },
      job: ['Berapa kali jalan', 'Pak Joko nanya lewat VN. Truk nggak bisa berangkat setengah.']
    },
    '12.6': {
      intro: [
        'SELAMAT SIANG {name}. RUANG RAPAT ADA TIGA, YANG BOOKING SEBELAS. SEMUA MINTANYA MERAK',
        'AC MERAK MENYALA. YANG DUA LAGI BELUM',
        'MINGGU LALU ADA DUA TIM MASUK MERAK BERSAMAAN. DUA-DUANYA SUNGKAN, JADI TIDAK ADA YANG BILANG. SNACKNYA DIMAKAN BERSAMA. RENCANA TIM YANG SATU DISETUJUI TIM YANG SATUNYA LAGI',
        '@file',
        'MOHON DIISI KOLOM <b>E</b> YA. KALAU DI <b>RUANG YANG SAMA</b> ADA BOOKING LAIN YANG <b>JAMNYA BENTROK</b>, WALAUPUN CUMA SEBAGIAN, DUA-DUANYA DITULIS <b>CLASH</b>. KALAU TIDAK ADA, DITULIS <b>OK</b>',
        'YANG SATU SELESAI 10:30 DAN YANG BERIKUTNYA MULAI 10:30, ITU <b>OK</b>. BISA SALAMAN DULU DI PINTU',
        'DI PANTRY ADA KUE DARI MBAK SARI. TERIMA KASIH'
      ],
      replies: {
        pass: [
          'YANG CLASH ADA ENAM, SUDAH SAYA TELEPON SEMUA. LIMA BILANG BOOKING DULUAN',
          'BU RATNA TETAP DI MERAK. TIDAK ADA YANG TANYA KENAPA'
        ],
        frozen: 'MAS GILANG DAN MAS BAYU SUDAH PINDAH JAM. BAIK SEKALI MEREKA. TAPI KOLOM E SEPERTINYA BELUM DIKABARI, TULISANNYA CLASH TERUS',
        typed: 'SUDAH DICEK SEMUA YA, TERIMA KASIH. TAPI JAM RAPATNYA DIGESER TERUS SEHARIAN. BARUSAN ADA LAGI. MOHON PAKAI RUMUS'
      },
      traps: {
        touch: 'MBAK TIKA KELUAR 10:30, MAS YOGA MASUK 10:30. ITU NAMANYA GANTIAN. JAM YANG PAS SAMA JANGAN DIHITUNG BENTROK YA',
        self: 'SEBELAS-SEBELASNYA CLASH. PADAHAL BU LESTARI SENDIRIAN DI NURI JAM SETENGAH LIMA. SEPERTINYA BELIAU BENTROK DENGAN BOOKINGNYA SENDIRI',
        room: 'MBAK TIKA DI MERAK, BU MARIA DI ELANG. DI TENGAHNYA ADA TEMBOK, SAYA SENDIRI YANG CAT. MOHON <b>RUANG YANG SAMA</b> SAJA',
        samestart: 'INI TULISANNYA OK SEMUA. PADAHAL JAM DUA MAS BAYU MASUK KE RAPAT ANGGARAN BU RATNA. SAYA TIDAK MAU ADA DI SITU'
      },
      job: ['TIGA RUANG RAPAT', 'Sebelas booking. Cari yang jamnya bentrok.']
    },
    '12.7': {
      intro: [
        'Kas kecil sudah saya hitung. Lalu saya hitung lagi, lebih pelan. Tetap selisih 20 ribu dengan buku.',
        'Uangnya kecil. Tapi saya harus tahu itu hari apa.',
        '@file',
        'Saldo awal di <b>B1</b>. Kolom C uang masuk, kolom D uang keluar. Saya minta <b>saldo setelah setiap baris</b>, di kolom <b>E</b>. Setiap baris, tidak hanya yang terakhir.'
      ],
      replies: {
        pass: [
          'Baris terakhir Rp 1,293,500. Isi kotaknya sekarang sama.',
          'Yang 20 ribu menempel di tutupnya.',
          'Tidak usah dibahas.'
        ],
        frozen: 'Saldo awalnya salah. Harga kuenya juga. Dua-duanya sudah saya betulkan. Kolom E diam saja.',
        typed: 'Diketik. Berarti kalau baris pertama saya koreksi, sebelas baris di bawahnya diketik ulang. Tidak.'
      },
      traps: {
        restart: 'Setelah parkir saldonya Rp 1,980,000? Sebelum parkir ada air minum, itu belum dikurangi. Setiap baris melanjutkan <b>saldo di baris atasnya</b>.',
        noopening: 'Rp {value} setelah baris pertama. Kotak kas tidak bisa minus. Mulai dari saldo awal, di <b>B1</b>.',
        whole: 'Rp {value} di semua baris. Itu saldo paling akhir. Saya minta <b>baris demi baris</b>.',
        swapped: 'Beli air, saldonya naik. Kalau begitu saya beli tiap hari. Kolom <b>Out</b> itu pengurang.'
      },
      job: ['Kotak kas kecil', 'Selisih 20 ribu. Cari saldo setelah setiap baris.']
    },
    '12.8': {
      intro: [
        'Satu struk taksi, difoto dua kali, dari dua sisi. Foto yang kedua lebih bagus.',
        'Saya cek marketing dulu. Ternyata sales.',
        '@file',
        '<b>Orangnya</b> sama, <b>tanggalnya</b> sama, <b>nominalnya</b> sama: itu satu pengeluaran. Keterangannya jangan dilihat.',
        'Kolom <b>E</b>. Yang muncul pertama itu asli, tulis <b>OK</b>. Yang kedua dan seterusnya, <b>DUPLICATE</b>.'
      ],
      replies: {
        pass: [
          'Empat klaim saya kembalikan, pakai catatan. Satu dari marketing.',
          'Catatannya "tidak".',
          { sys: '20 menit kemudian' },
          'Di meja saya ada kopi. Dari marketing.',
          'Struknya mana.'
        ],
        frozen: 'Siang ini dua nominal dikoreksi. Satu DUPLICATE seharusnya hilang, satu lagi seharusnya muncul. Di kolom E tidak ada yang berubah.',
        typed: 'Dicek pakai mata. Hari Jumat masuk empat puluh klaim lagi. Pakai rumus.'
      },
      traps: {
        both: 'Yang pertama ikut ditandai. Itu yang asli, dan orangnya menunggu uangnya diganti. <b>Yang pertama: OK.</b>',
        nodate: 'Reza naik taksi tanggal 5, lalu tanggal 6 naik lagi. Itu boleh. Cek <b>tanggalnya</b>.',
        noperson: 'Tika dan Reza sama-sama 85 ribu, tanggal 5. Dua orang, dua taksi. Cek <b>namanya</b>.'
      },
      job: ['Satu taksi, dua foto', 'Tandai salinannya. Yang asli dibiarkan.']
    },
    '12.9': {
      intro: [
        'Decknya udah 90%',
        'Yang 10% lagi slide 2. Yang mau diliat orang juga cuma slide 2',
        'Isinya rasa Kopi Sekejap yang baru. Pilihannya <b>Pandan</b>, <b>Klepon</b>, sama <b>Jahe</b>',
        'Kemaren gelasnya gue taro di pantry, semua yang lewat nyicip terus ngasih nilai 1 sampe 10. Pak Hendra minta tiga-tiganya ditambahin gula, biar adil',
        '@file',
        'Insightnya harus soal anak muda, jadi yang diitung cuma yang umurnya <b>kurang dari</b> angka di <b>B1</b>. Yang umurnya pas segitu nggak masuk',
        'Minggu lalu Reza masih 29. Sekarang pas 30',
        'Dari yang masuk itu, rasa mana yang <b>rata-rata</b> nilainya paling tinggi? Tulis <b>nama rasanya</b> di <b>B2</b>. Satu kata, font gede, udah itu slidenya'
      ],
      replies: {
        pass: [
          '{value}. Font 200, satu slide isinya itu doang, cakep',
          'Slide makasihnya 12 nama. Yang ngitung gue taro paling atas',
          'Pak Hendra gue tulis "bagian gula"',
          'Gilang minta dicopot. Katanya nanti pada nanya ke dia'
        ],
        frozen: 'Yaelah, kata direksi muda itu sekarang kurang dari 40. Reza jadi muda lagi. B1 udah gue ganti, tapi yang menang masih rasa yang tadi',
        typed: 'Nama rasanya diketik ya? Nilainya masih gerak, ada dua orang minta nyicip lagi. Katanya belum yakin. Pake rumus aja biar ikut'
      },
      traps: {
        everyone: '{value} itu kalo sekantor diitung semua, jadinya selera angkatan Pak Anton. Buat slide ini cuma yang umurnya <b>kurang dari B1</b>',
        edge: 'Gue dapet {value}, kayaknya Reza ikut keitung. Umurnya pas 30, terus dia ngasih nilai 10. Harus <b>kurang dari</b> B1, jadi dia nggak masuk',
        score: '{value} itu nilainya. Yang masuk slide 2 <b>nama rasanya</b>. Nggak ada yang pesen kopi rasa {value}'
      },
      job: ['Nyicip kopi di pantry', 'Rasa mana yang menang di umur kurang dari 30? Satu kata buat satu slide.']
    },
    '12.10': {
      intro: [
        'tadi pagi anak design ga bisa buka apa2. udah pada restart. terus restart lagi, takutnya kurang',
        'lisensinya mati dari hari minggu. ga ada yang bilang ke gue',
        '@file',
        'mau liat yang bakal nyusul. ambil semua lisensi yang abisnya mulai tanggal di <b>B1</b> sampai sekian hari setelahnya, jumlah harinya di <b>B2</b>. tanggal pertama dan terakhirnya ikut masuk',
        'yang udah abis sebelum B1 jangan diikutin, itu urusan lain',
        'namanya aja, satu baris di <b>B3</b>, dipisah koma dan spasi. mau gue taruh di grup gede, biar nanti bisa bilang "kan udah dikasih tau"'
      ],
      replies: {
        pass: [
          'udah di grup. sebelas orang baca, yang bales satu, nanya lisensi itu apa',
          'vpn gue perpanjang duluan',
          'bentar, server lt 2 basah'
        ],
        frozen: 'B1 gue ganti ke minggu depan, B2 jadi 40 hari. namanya itu2 aja. ada yang diketik ya di situ',
        typed: 'diketik manual. besok tanggalnya ganti, ngetik lagi. mending rumus'
      },
      traps: {
        expired: 'design tool kebawa. itu udah mati dari hari minggu. ambil yang dari <b>B1</b> ke depan aja',
        nolimit: 'payroll ga usah, abisnya masih juni. stop di <b>B2</b> hari',
        edges: 'vpn nya ga ada. itu abisnya <b>hari ini</b>, dan ini gue lagi pake. tanggal pertama dan terakhir ikut masuk',
        separator: 'namanya bener, spasinya ga ada. di grup kebacanya nyambung semua. koma <b>dan spasi</b>'
      },
      job: ['Lisensi yang mau abis', 'Semua yang abis dalam 30 hari ke depan, dalam satu baris.']
    },
    '12.11': {
      intro: [
        { who: 'nadia', t: 'mas, di belakang rak 4 ada kopi, expirednya valentine. yang di depannya malah aman sampe juli' },
        'waduh. siapa yg nyusun',
        { who: 'joko', vn: '0:03', t: 'Bukan saya, saya cuma nyetir.' },
        'aturannya gini ya buat semua. yang <b>expirednya paling deket, keluar duluan</b>. tp cuma batch yang <b>kartonnya masih ada</b>, jgn sampe anak2 jalan ke rak kosong lagi',
        '@file',
        '<b>@{name}</b> SKU nya di <b>B1</b>. dari SKU itu, batch mana yang tanggal expirednya paling awal dan kartonnya masih ada? <b>kode batchnya</b> taruh di <b>B2</b> ya bos. B1 nya sy ganti tiap ada order'
      ],
      replies: {
        pass: [
          '<b>{value}</b>, siap. 18 karton, udh di troli deket pintu',
          { who: 'nadia', t: 'kak yoga pasti seneng mas, kopinya dia deket pintu' },
          'iya nad. knp nya jgn dibilang',
          { who: 'nadia', t: 'mas, rak 4 udah aku tempelin kertas. YANG LAMA DI DEPAN. panahnya dua, yang pertama kekecilan' },
          'disuruh siapa nad',
          { who: 'nadia', t: 'ga disuruh' },
          { who: 'bayu', st: 'siap' }
        ],
        frozen: 'order berikutnya sambal ijo, B1 udh sy ganti. 1 batch jg udh abis. di B2 kok masih {value}, nanti anak2 nyampe raknya udh kosong',
        typed: 'diketik dari ingatan ya? sy jg gitu bos, makanya ada kopi di belakang rak 4. rumus aja'
      },
      traps: {
        empty: '{value}? anak2 udh ke raknya, kosong. adanya laba2 1 ekor. ambil yang <b>kartonnya masih ada</b> bos',
        othersku: '{value} itu sambal bos. tanggal expirednya sama, raknya beda. liat <b>SKU</b> nya jg',
        newest: '{value} aman sampe juli, itu yg di depan. gara2 itu yg belakang ga keliatan. ambil yang expirednya <b>paling awal</b> bos',
        firstrow: '{value} itu cuma yg paling atas di file. filenya ga urut, nadia ngetiknya sambil jalan. liat <b>tanggal expired</b> nya'
      },
      job: ['Kopi di belakang rak 4', 'Yang expirednya paling deket, asal kartonnya masih ada.']
    },
    '12.12': {
      intro: [
        'Faktur dan rekening koran tidak cocok.',
        '@file',
        'Semua faktur, kolom <b>C</b>: <b>PAID</b> kalau lunas, <b>SHORT</b> kalau kurang, <b>NOT PAID</b> kalau belum ada yang masuk.',
        'Transfernya di kanan. Ada yang dua kali transfer, dijumlahkan.'
      ],
      replies: {
        pass: ['Ok', { sys: '4 menit kemudian' }, 'Pulang.'],
        frozen: 'Dua transfer dikoreksi. Kolom C belum.',
        typed: 'Rekening korannya berubah tiap jam. Ini diketik.'
      },
      traps: {
        firstonly: 'INV-3102 transfer dua kali. Yang terbaca satu.',
        noamount: 'INV-3104 masih kurang 900 ribu.',
        order: 'INV-3103 belum bayar sama sekali. Di sini SHORT.',
        byamount: '6,900,000 itu punya INV-3098.'
      },
      job: ['Faktur dan rekening koran', 'Lunas, kurang, atau belum dibayar. Ada yang transfernya dua kali.']
    }
  };

  root.KicauTalk = { people, said, requests };
})(typeof globalThis !== 'undefined' ? globalThis : this);

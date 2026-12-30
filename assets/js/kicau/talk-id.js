/*
 * What the colleagues say in Bahasa, the way people in Jakarta really type it. One entry per request, with the same
 * parts as in missions.js: intro, replies, and the answers to known mistakes (traps, requires, rowReply, gpd).
 * A request without an entry here is told in English. Classic script: window.KicauTalk.
 */
(function (root) {
  'use strict';

  /* about is the line on their card, off is for a wrong number nobody expected. */
  const people = {
    tika: {
      about: 'Maaf ya kalau chatku mendadak',
      off: 'Hmm, hitunganku bukan {value}. Coba cek lagi, kolom sama baris yang kamu pakai udah benar belum?'
    },
    bayu: {
      about: 'Lagi di gudang. Kirim pesan suara aja',
      off: '{value}? Di catatan saya beda. Tolong cek lagi kolom sama barisnya ya'
    },
    anton: {
      about: 'Lagi di jalan, nanti saya balas...',
      off: '{value} ini berbeda dengan catatan saya. Tolong dicek lagi kolom dan barisnya ya...'
    },
    lestari: {
      about: 'Kalau sudah jatuh tempo, ya harus dibayar.',
      off: 'Hasil hitungan saya bukan {value}. Boleh dicek lagi kolom dan barisnya?'
    },
    sari: { about: 'Ngopi dulu, baru bikin rumus' },
    citra: {
      about: 'Saya jelaskan aturannya dulu, baru permintaannya.',
      off: '{value} tidak sama dengan angka saya. Mohon dicek lagi kolom dan barisnya.'
    },
    dimas: {
      about: 'Satu grafik lagi, habis itu pulang',
      off: 'Aku hitung dua kali, hasilnya bukan {value}. Coba cek lagi kolom sama baris yang kamu pakai ya'
    },
    reza: {
      about: 'Lagi di toko pelanggan, sebentar ya',
      off: 'Kak, kayaknya bukan {value} deh. Boleh cek lagi kolom sama barisnya?'
    },
    yoga: {
      about: 'Slide hari ini: final_v4_BENERAN_FINAL',
      off: '{value} beda sama angka di slide aku. Boleh cek lagi kolom sama barisnya?'
    },
    maria: {
      about: 'Tutup buku hari Jumat. Lewat dari itu, masuk bulan depan.',
      off: '{value} salah. Cek kolomnya dulu, lalu barisnya.'
    },
    wulan: {
      about: 'Pengumuman dari HR tolong dibaca ya',
      off: 'Hmm, {value} kayaknya belum benar kak. Boleh dicek lagi kolom sama barisnya?'
    },
    hendra: {
      about: 'PRINTER LANTAI 3 SUDAH HIDUP LAGI',
      off: '{value} TIDAK SAMA DENGAN CATATAN SAYA. MOHON DICEK LAGI KOLOM DAN BARISNYA YA. TERIMA KASIH'
    },
    nadia: {
      about: 'Maaf ya kalau balasnya lama',
      off: 'Maaf kak, hitunganku bukan {value}. Boleh cek lagi kolom sama barisnya? Bisa jadi aku yang salah'
    },
    gilang: { about: 'Udah coba restart laptopnya?', off: 'Jawabannya bukan {value}. Cek lagi kolom sama barisnya' },
    joko: {
      about: 'Kirim pesan suara saja ya',
      off: '{value}? Bukan, jawabannya bukan itu. Coba dilihat lagi kolom sama barisnya ya.'
    },
    ratna: { about: 'Sedang rapat.', off: '{value} salah. Periksa lagi kolom dan barisnya.' },
    felix: {
      about: 'Lagi ketemu nasabah',
      off: 'Hmm, kalau angkanya {value}, nasabah saya bisa kaget. Boleh cek lagi kolom sama barisnya?'
    }
  };

  /* Lines that belong to no request. */
  const said = {
    gone: 'Pesan ini telah dihapus',
    typing: 'mengetik…',
    fwd: 'Diteruskan',
    stopped: 'Macronya berhenti di tengah jalan. Pesan dari Excel: <b>{stop}</b>',
    unread: '{n} pesan belum dibaca',
    nextday: 'Besoknya',
    nofile: 'File ini belum bisa dibuka. Tolong dicek, apakah ini file .xlsx yang tadi di-download?',
    nototal: 'Total untuk <b>{miss}</b> belum ketemu. Tolong dicek PivotTable-nya: Distributor di Rows, Sum of Net di Values.',
    rowsays: 'Di baris {row} tertulis {got}. {key} telat {days} hari, jadi menurut aturan kita seharusnya {want}.',
    empty: 'kosong',
    getone: 'Download filenya',
    getmany: 'Download {n} filenya, lalu buka semuanya di Excel',
    dopivot: 'Bikin PivotTable lewat menu Insert. Taruh Distributor di Rows dan Sum of Net di Values, lalu simpan filenya',
    dospill: 'Di Excel, ketik satu rumus di {a}. Hasil lainnya muncul sendiri di bawahnya. Habis itu, simpan filenya',
    dofill: 'Di Excel, ketik rumusnya di {a}, lalu tarik ke bawah sampai {b}. Habis itu, simpan filenya',
    doone: 'Di Excel, ketik rumusnya di {a}, lalu simpan filenya',
    sendback: 'Kirim balik filenya di sini',
    torun: 'Baris yang mau dijalankan',
    did: 'Yang barusan dikerjakan',
    ran: 'Selesai',
    novars: 'Belum ada variabel',
    typed: 'mengetik',
    cancel: 'kosong (klik Cancel)',
    macstop: 'Macronya berhenti di sini:',
    days: 'Minggu,Senin,Selasa,Rabu,Kamis,Jumat,Sabtu',
    before: 'sebelum mulai',
    used: 'yang tadi dipakai',
    example: 'Contohnya, dibaca satu per satu',
    seen: 'Contoh dari kehidupan sehari-hari',
    life: 'Gampangnya:',
    result: 'Hasilnya:',
    working: 'Lagi dihitung…',
    presend: 'sebelum dikirim',
    cup: 'Ngopi sama Mbak Sari',
    cupno: 'cangkir ke-{n}',
    noline: 'Kicau nggak bisa menjalankan baris itu: ',
    spelling: 'Coba cek lagi ejaan sama tanda kurungnya.',
    howmany: 'Jadi, ada berapa distributor yang perlu di-review?',
    welcome: 'Hai! Kamu analis baru di sini ya? Aku mau tanya tiga hal dulu, habis itu kita keliling kantor',
    coffee: 'Ini kopiku yang ke-{n} hari ini, jadi maaf ya kalau aku nguap. ',
    finale: 'Selamat ya, {name}! Sebenarnya dari bab 8 udah nggak ada lagi yang bisa aku ajarin. Aku sengaja nggak bilang.',
    sari: [
      'Hai {name}! Aku Sari, analis senior di sini. Mejaku dua meja di sebelah kiri kamu, dan minggu ini aku yang nemenin kamu belajar',
      'Cara kerjanya begini. Teman kantor chat kamu buat minta tolong, dan selalu ada file Excelnya. Baca dulu permintaannya, klik cellnya buat menyusun rumus, terus kirim balik jawabannya',
      'Kalau bingung, klik gambar cangkir kopi di sebelah rumusnya, nanti aku bantu. Kata dokter, kopiku maksimal tiga cangkir sehari. Lebih dari itu tetap aku bantu, cuma agak pelan',
      'Yang pertama chat kamu nanti Tika, dari Sales Finance. Dia sering buru-buru, tapi orangnya baik kok'
    ],
    citra: [
      'Halo {name}, saya Citra dari Bank Kenari. Hampir semua distributor yang datanya Anda hitung minggu ini meminjam uang di bank kami.',
      'Kata Bu Lestari, Anda sabar menemani beliau menjalankan macro, langkah demi langkah. Terima kasih.',
      'Saya punya daftar penagihan, yaitu daftar pinjaman yang telat dibayar. Mohon bantuannya mulai besok pagi. Sekarang silakan pulang dulu.'
    ],
    dimas: [
      'Selamat ya, kamu udah naik jadi Analyst! Aku Dimas, analis di Bank Kenari. Aku yang ngurus data semua pinjaman',
      'Data penjualan kamu sama data pinjaman di bank isinya 14 distributor yang sama. Setahuku belum pernah ada yang bandingin dua data itu. Nanti kita coba bareng ya'
    ]
  };

  const requests = {
    '1.1': {
      intro: [
        'Pagi {name}! Aku Tika dari Sales Finance. Selamat datang ya',
        'Gudang lagi nanya, bulan Oktober kita kirim berapa karton. Boleh bantu aku hitung totalnya?',
        '@file',
        'Tolong jumlahin kolom <b>Cartons</b>, hasilnya taruh di <b>B2</b> ya',
        'Mereka udah nunggu 20 menit sih, jadi 5 menit lagi nggak apa-apa'
      ],
      replies: {
        pass: ['Makasih! Totalnya {value} karton, langsung aku kirim ke gudang', 'Mereka bales, "kok dikit?"'],
        frozen: 'Aku hapus 2 order yang batal, tapi totalnya nggak ikut turun. Tolong pakai rumus yang menjumlahkan isi kolomnya ya, jangan angka yang diketik',
        typed: 'Angkanya masih diketik, jadi nggak ikut berubah waktu aku benerin satu baris. Tolong ganti pakai rumus ya'
      },
      traps: {
        net: '{value} itu jumlah rupiahnya, dari kolom <b>Net (Rp)</b>. Yang aku butuh jumlah kartonnya, jadi jumlahin kolom <b>Cartons</b> ya'
      },
      requires: 'Angkanya udah benar! Tapi coba pakai SUM ya, jadi kamu nggak perlu nambahin barisnya satu-satu'
    },
    '1.2': {
      intro: [
        'Halo {name}, saya Bayu dari gudang',
        'Saya perlu tahu, selama Oktober kita ngirim barang berapa kali. Angkanya buat ngajuin lembur sopir',
        '@file',
        'Di file ini satu baris artinya satu kali kirim. Tolong hitung ada berapa baris, taruh di <b>B2</b> ya'
      ],
      replies: {
        pass: [
          'Oke, {value} kali kirim. Lemburnya saya ajuin hari ini',
          'Ternyata sopirnya udah tahu angkanya dari tadi. Katanya nggak ada yang nanya'
        ],
        frozen: '2 baris yang batal udah saya hapus, tapi jawabannya masih {value}. Tolong pakai rumus yang menghitung ada berapa baris yang terisi, biar angkanya ikut berkurang',
        typed: 'Angkanya masih diketik, padahal isi file ini ganti tiap hari. Tolong pakai rumus, biar hitungannya ikut berubah sendiri'
      },
      traps: {
        summed: '{value} itu total kartonnya, karena isi kolomnya dijumlahkan. Yang saya butuh ada berapa <b>baris</b>, jadi tolong dihitung barisnya aja'
      },
      requires: 'Angkanya udah benar. Tapi coba pakai COUNT ya, rumus itu menghitung sendiri ada berapa barisnya'
    },
    '1.3': {
      intro: [
        'Pak Anton, manajer sales area kita, barusan nelepon. Dia mau tahu, sekali jual itu rata-rata berapa rupiah',
        'Hari Kamis dia ketemu para distributor, yaitu perusahaan yang beli barang kita buat dijual lagi. Angka ini mau dia bawa ke sana',
        '@file',
        'Satu baris di file ini satu penjualan. Nilainya dalam rupiah ada di kolom <b>Net (Rp)</b>. Tolong hitung rata-ratanya per baris, taruh di <b>B2</b> ya'
      ],
      replies: {
        pass: [
          'Makasih! Rata-ratanya Rp {value} per baris, langsung aku kasih tahu Pak Anton',
          'Dia bales "Ok..."',
          'Tenang, dia nggak marah. Semua chat dari Pak Anton memang pakai titik tiga'
        ],
        frozen: 'Aku hapus 2 baris yang batal, jadi sekarang tinggal 18. Tapi rata-ratanya masih dibagi 20. Coba pakai AVERAGE ya, pembaginya ikut berubah sendiri',
        typed: 'Rata-ratanya masih diketik, jadi besok udah nggak cocok kalau isi filenya berubah. Tolong jadiin rumus ya'
      },
      traps: {
        total: 'Rp {value} itu total semua penjualan sebulan. Yang aku butuh <b>rata-rata</b>nya per baris, jadi coba pakai AVERAGE ya',
        cartons: '{value} itu rata-rata kartonnya. Pak Anton mintanya rupiah, jadi ambil dari kolom <b>Net (Rp)</b> ya'
      }
    },
    '1.4': {
      intro: [
        'Siang {name}, saya Anton dari Area Sales...',
        'Hari Kamis saya makan sate dengan para distributor. Yang pembeliannya paling besar mau saya ajak duduk di sebelah saya...',
        '@file',
        'Tolong carikan satu penjualan yang paling besar di bulan Oktober, dalam rupiah, dari kolom Net (Rp). Taruh di <b>B2</b> ya... Terima kasih, Anton',
        'Cukup angkanya saja. Nama distributornya nanti saya cari sendiri...'
      ],
      replies: {
        pass: [
          'Rp {value}, mantap. Terima kasih ya...',
          'Sekarang saya cari dulu itu distributor yang mana. Satenya saya yang bayar...'
        ],
        frozen: 'Tadi pagi Bu Lestari dari Credit Control membetulkan beberapa baris, tapi angka ini tidak ikut berubah. Tolong pakai rumus yang mengambil dari kolom Net (Rp) ya...',
        typed: 'Angka ini masih diketik, padahal isi filenya masih bisa berubah. Tolong pakai rumus ya...'
      },
      traps: {
        min: 'Rp {value} ini penjualan yang paling kecil. Tolong carikan yang <b>paling besar</b> ya...',
        cartons: '{value} ini jumlah karton. Tolong dalam <b>rupiah</b> ya, dari kolom Net (Rp)...'
      },
      after: 'Mau tahu itu distributor yang <i>mana</i>? Caranya pakai XLOOKUP, nanti kita pelajari di bab 3'
    },
    '1.5': {
      intro: [
        { who: 'joko', vn: '0:09', t: 'Bayu, saya sudah di gerbang gudang. Hari ini saya bawa truk yang kecil atau yang besar?' },
        'Tergantung distributornya, Pak. Yang sering pesan pakai truk besar. Sebentar, saya cek dulu',
        '<b>@{name}</b> boleh bantu? Pak Joko ini koordinator sopir kita. Yang mau saya cek, satu distributor dikirimi berapa kali selama Oktober',
        '@file',
        'Nama distributornya ada di <b>B1</b>. Satu baris di file ini satu kiriman. Tolong hitung ada berapa baris dengan nama itu, jawabannya di <b>B2</b> ya',
        'Di rumusnya klik B1 aja, jangan ketik namanya. Habis ini saya mau cek distributor lain, jadi nama di B1 saya ganti'
      ],
      replies: {
        pass: [
          '{target} cuma {value} kiriman selama Oktober. Bawa truk yang kecil aja, Pak Joko',
          { who: 'joko', vn: '0:05', t: 'Siap. Saya jalan sekarang, sebelum hujan.' },
          { sys: '40 menit kemudian' },
          'Pak Joko, sekarang udah sampai mana?',
          { who: 'joko', vn: '0:02', t: 'Sampai warung. Saya makan dulu.' }
        ],
        frozen: 'Nama di B1 udah saya ganti jadi {other}, tapi hasilnya masih {value}. Di rumusnya klik <b>B1</b> ya, jangan ketik namanya',
        typed: 'Angkanya masih diketik, jadi nggak ikut berubah waktu nama di B1 saya ganti. Tolong pakai rumus ya'
      },
      traps: {
        everyone: '{value} itu semua baris, dari semua distributor. Tolong hitung yang namanya <b>{target}</b> aja, sesuai isi B1'
      },
      requires: 'Angkanya udah benar. Tapi coba pakai COUNTIF ya, rumus itu cuma menghitung baris yang namanya cocok'
    },
    '1.6': {
      intro: [
        { who: 'ratna', t: 'Saya perlu angka penjualan Oktober per distributor. Hari ini.' },
        'Siap Bu, lagi aku kerjain',
        { who: 'maria', t: 'Sudah sampai mana, Tika?' },
        'Judulnya udah',
        '<b>@{name}</b> tolong bantu aku ya. Aku butuh total <b>Net (Rp)</b> untuk satu distributor, hasilnya di <b>B2</b>',
        '@file',
        'Nama distributornya ada di <b>B1</b>. Di rumusnya klik B1 aja, jangan ketik namanya, soalnya mau aku ganti-ganti'
      ],
      replies: {
        pass: [
          'Berhasil! B1 aku ganti jadi {other}, angkanya langsung ikut berubah',
          { who: 'ratna', t: 'Ok.' },
          'BU RATNA BILANG OK',
          { who: 'maria', t: 'Beliau masih di grup ini.' }
        ],
        frozen: 'B1 udah aku ganti jadi {other}, tapi totalnya nggak ikut berubah. Kayaknya namanya diketik di dalam rumus, jadi tolong ganti dengan klik <b>B1</b> ya',
        typed: 'Totalnya masih diketik, padahal nama di B1 mau aku ganti-ganti. Tolong jadiin rumus, biar totalnya ikut berubah'
      },
      traps: {
        cartons: '{value} itu jumlah kartonnya. Bu Ratna mintanya rupiah, jadi jumlahin kolom <b>Net (Rp)</b> ya',
        all: 'Rp {value} itu total semua distributor. Tolong jumlahin yang namanya <b>{target}</b> aja, sesuai isi B1'
      },
      requires: 'Totalnya udah benar! Tapi coba pakai SUMIFS ya, rumus itu cuma menjumlahkan baris yang namanya cocok'
    },
    '1.7': {
      intro: [
        'Selamat sore, {name}. Saya Lestari dari Credit Control, bagian yang menyetujui setiap order besar sebelum truknya jalan.',
        'Minggu lalu ada satu order besar yang berangkat tanpa saya setujui. Saya baru tahu dari sopirnya.',
        'Jadi saya perlu rumus yang menandai order besar. Kita coba dulu untuk satu order, yaitu baris 5.',
        '@file',
        'Jumlah kartonnya ada di D5. Kalau isinya <b>30 karton atau lebih</b>, hasilnya <b>Big</b>. Selain itu, hasilnya <b>Normal</b>. Tulis rumusnya di <b>B2</b>.',
        'Kalau ada yang kurang jelas, silakan mampir. Meja saya yang ada bunga anggreknya.'
      ],
      replies: {
        pass: [
          'Terima kasih. Baris 5 hasilnya {value}, sudah saya catat.',
          'Baris lainnya nanti saya isi sendiri dengan menyalin rumus ini.',
          'Semoga minggu ini saya tahu lebih dulu daripada sopirnya.'
        ],
        frozen: 'Isi D5 sudah dikoreksi menjadi {altD5} karton, tetapi hasilnya masih {value}. Mohon rumusnya mengambil angka dari <b>D5</b>, jangan diketik.',
        typed: 'Jawabannya diketik langsung, jadi tidak ikut berubah kalau isi D5 berubah. Mohon diganti dengan rumus, ya.'
      },
      traps: {
        flipped: 'Hasilnya {value}, jadi Big dan Normal tertukar. Di rumus IF, tulis syaratnya dulu. Lalu jawaban kalau syaratnya <b>terpenuhi</b>, baru jawaban kalau tidak.'
      },
      requires: 'Jawabannya sudah benar. Mohon dibuat dengan IF, supaya nanti bisa saya salin ke baris di bawahnya.',
      after: 'Satu rumus bisa disalin ke bawah sampai seribu baris. Itu yang kita pelajari di bab berikutnya'
    },
    '1.8': {
      intro: [
        'Sebelum pulang, boleh saya minta waktunya lima menit? Saya perlu ditemani menjalankan macro, yaitu daftar langkah yang dikerjakan Excel sendiri.',
        'Macro ini menandai distributor yang telat membayar. Selama ini saya menandainya sendiri di kertas, setiap hari Senin.',
        '@file',
        'Mohon klik tombol Run di bawah macronya. Satu klik menjalankan satu langkah, dan tombol End menjalankan sisanya sampai selesai.',
        'Distributor yang telat akan ditandai REVIEW. Setelah selesai, beri tahu saya di chat ini <b>ada berapa yang perlu di-review</b>.',
        'Saya takut menjalankannya sendiri. Terakhir kali saya menekan tombol yang tidak saya mengerti, printer lantai 4 mencetak dua jam tanpa berhenti.'
      ],
      replies: {
        pass: [
          'Ada {value} distributor. Sama dengan yang saya tandai di kertas.',
          'Terima kasih sudah sabar menemani. Hari Senin nanti saya jalankan sendiri.'
        ],
        wrong: 'Jumlahnya berbeda dengan hitungan saya di kertas. Mohon jalankan macronya sampai selesai, lalu lihat angka di F1, di sebelah tulisan To review.'
      }
    },
    '2.1': {
      intro: [
        'Pagi {name}! Aku Dimas dari Bank Kenari. Distributor yang beli barang dari kantor kamu juga pinjam uang ke bank kami',
        'Ada yang suka telat bayar. Aku curiga mereka udah pinjam hampir sebanyak yang dibolehin bank, jadi mau aku cek pakai angka',
        '@file',
        'Satu baris di file ini satu pinjaman. Batas pinjamannya ada di kolom Limit, sisa utangnya di kolom Outstanding',
        'Tolong isi kolom <b>I</b> untuk semua baris. Rumusnya: <br><b>Outstanding</b> dibagi <b>Limit</b>. <br>Tulis di <b>I5</b>, lalu tarik ke bawah ya',
        'Oh ya, kopi di bank kami nggak enak. Kalau mampir, bawa sendiri'
      ],
      replies: {
        pass: [
          'Ternyata benar. CV Kepodang dan UD Srigunting udah pakai lebih dari 90% limitnya, dan dua-duanya telat bayar',
          'Makasih ya, sekarang aku punya buktinya'
        ],
        frozen: 'Barusan satu angka Outstanding aku perbarui, tapi hasilnya nggak ikut berubah. Di rumusnya klik <b>E5</b> (Outstanding) dan <b>D5</b> (Limit) ya, jangan ketik angkanya',
        typed: 'Hasilnya masih diketik, padahal Outstanding berubah tiap malam. Tolong jadiin rumus, biar besok pagi angkanya masih benar'
      },
      traps: {
        flipped: 'Semua hasilnya di atas 100%, jadi kayaknya pembagiannya kebalik. Harusnya <b>Outstanding</b> dulu, baru dibagi Limit'
      }
    },
    '2.2': {
      intro: [
        'Selamat pagi, {name}. Saya Citra dari Bank Kenari. Setiap pinjaman bisa saja tidak dibayar, jadi bank menyisihkan uang untuk berjaga-jaga.',
        'Uang itu namanya cadangan. Aturan barunya keluar tadi pagi, jadi saya perlu hitungan cadangan untuk semua pinjaman.',
        '@file',
        'Rumusnya: <br><b>Outstanding dikali rate di B1</b>. <br>Outstanding itu sisa utangnya. <br>Rate itu persentase yang disisihkan, sekarang 1%.',
        'Mohon diisi di kolom <b>I</b>, semua baris. Waktu rumusnya disalin ke bawah, B1 harus tetap B1 di setiap baris.',
        'Aturan resminya dua halaman, tetapi isinya hanya itu.'
      ],
      replies: {
        pass: [
          'Terima kasih. Semua baris sudah memakai rate yang sama.',
          'Kalau nanti rate-nya berubah, saya cukup mengganti angka di B1.'
        ],
        frozen: 'Rate di B1 sudah diubah menjadi 1.5%, tetapi cadangannya masih dihitung dengan 1%. Mohon rumusnya mengambil rate dari B1, ditulis <b>$B$1</b> supaya tidak bergeser waktu disalin.',
        typed: 'Cadangannya diketik satu per satu, jadi tidak ikut berubah kalau rate di B1 berubah. Mohon pakai rumus.'
      },
      traps: {
        nodollar: 'Hanya baris pertama yang benar. Waktu disalin ke bawah, B1 berubah menjadi B2, lalu B3. Mohon dikunci dengan tanda dolar: <b>$B$1</b>.'
      }
    },
    '2.3': {
      intro: [
        'Hari Senin tim saya membahas pinjaman yang bermasalah. Mohon dibantu memilih pinjaman mana saja yang perlu dibahas.',
        'Minggu lalu tim saya memasukkan satu nama, dan alasannya "perasaan saja, Bu". Jadi sekarang kita pakai aturan.',
        '@file',
        'Tulis <b>Review</b> kalau salah satu ini terjadi: <br>Telatnya <b>lebih dari 30 hari</b>. Tepat 30 hari belum termasuk. <br>ATAU batas pinjamannya (limit) sudah terpakai <b>lebih dari 90%</b>. <br>Selain itu, tulis <b>OK</b>.',
        'Mohon diisi di kolom I, semua baris. <br>Hari telat: kolom Days late. <br>Limit yang terpakai: Outstanding dibagi Limit.'
      ],
      replies: {
        pass: [
          'Terima kasih. Ada tujuh pinjaman yang masuk Review. Kami bahas hari Senin.',
          'Nama yang minggu lalu masuk karena perasaan, ternyata masuk juga menurut aturan.'
        ],
        frozen: 'Semalam ada dua pinjaman yang datanya berubah, tetapi statusnya masih sama. Mohon rumusnya membaca Outstanding (kolom E) dan Days late (kolom F) di barisnya masing-masing.',
        typed: 'Statusnya diketik, jadi tetap Review walaupun besok utangnya sudah dibayar. Mohon pakai rumus, ya.'
      },
      traps: {
        and: 'UD Pipit Karya telat 95 hari, jadi seharusnya Review, bukan {value}. Satu alasan saja sudah cukup, jadi mohon pakai <b>OR</b>, bukan AND.'
      },
      requires: 'Hasilnya sudah benar. Mohon rumusnya memakai IF, supaya tim saya mudah membacanya.'
    },
    '2.4': {
      intro: [
        'Bu Citra dari bagian penagihan udah punya daftar pinjaman yang bermasalah. Aku mau bikin daftar pinjaman yang sehat',
        'Mau aku taruh di presentasi, biar ada kabar baiknya juga',
        '@file',
        'Tulis <b>Healthy</b> kalau dua-duanya terpenuhi: <br>Telatnya <b>0 hari</b>. <br>DAN limitnya terpakai <b>kurang dari 70%</b>. <br>Selain itu, tulis <b>Watch</b>, artinya perlu diawasi',
        'Isinya di kolom I, semua baris. <br>Hari telat: kolom Days late. <br>Limit yang terpakai: Outstanding dibagi Limit'
      ],
      replies: {
        pass: [
          'Makasih, daftarnya udah aku masukin ke presentasi',
          'Yang Healthy aku kasih slide sendiri, warnanya hijau. Slide lainnya merah semua'
        ],
        frozen: 'Satu pinjaman baru aja mulai telat, tapi di sini masih tertulis Healthy. Tolong rumusnya baca data di barisnya sendiri ya, jangan angka yang diketik',
        typed: 'Tulisannya masih diketik, jadi nggak ikut berubah kalau besok ada pinjaman yang telat. Tolong pakai rumus ya'
      },
      traps: {
        or: 'Ada pinjaman yang telat 210 hari, tapi hasilnya masih {value}. Syaratnya harus terpenuhi <b>dua-duanya</b>, jadi pakai AND ya'
      },
      requires: 'Hasilnya udah benar. Tolong pakai IF ya, biar rumusnya sama kayak daftar punya Bu Citra'
    },
    '2.5': {
      intro: [
        'Setiap pinjaman di file ini harus diberi nilai 1 sampai 5, menurut lama telatnya. Di bank, nilai itu disebut Kol, singkatan kolektibilitas.',
        'Kol 1 paling baik, Kol 5 paling buruk. Hampir semua laporan kredit di bank memakai nilai ini.',
        '@file',
        'Aturannya, menurut kolom Days late: <br>0 hari = <b>1</b>. <br>1 sampai 90 hari = <b>2</b>. <br>91 sampai 120 hari = <b>3</b>. <br>121 sampai 180 hari = <b>4</b>. <br>Lebih dari 180 hari = <b>5</b>.',
        'Mohon diisi di kolom I, semua baris. Telat tepat 90 hari masih Kol 2.'
      ],
      replies: {
        pass: [
          'Semuanya benar, termasuk yang telatnya tepat 90 hari. Terima kasih.',
          'Kami pernah rapat dua jam, hanya untuk memutuskan hari ke-90 itu masuk Kol 2 atau Kol 3.'
        ],
        frozen: 'Ada pinjaman yang hari ini mulai telat, tetapi Kol-nya masih 1. Mohon rumusnya membaca <b>Days late</b> di barisnya sendiri.',
        typed: 'Kol-nya diketik, padahal jumlah hari telatnya bertambah setiap hari. Mohon pakai rumus, supaya besok masih benar.'
      },
      traps: {
        strict: 'UD Cucak Berkah telat tepat 90 hari. Menurut aturan, <b>sampai 90</b> masih Kol 2. Mohon pakai <b>&lt;=</b>, artinya kurang dari atau sama dengan.'
      },
      requires: 'Hasilnya sudah benar. Mohon ditulis dengan IFS, supaya syaratnya bisa dibaca berurutan seperti aturan tadi.'
    },
    '2.6': {
      intro: [
        'Aku penasaran, berapa bulan lagi tiap pinjaman ini lunas. Belum ada yang minta sih, jadi ini buat aku sendiri',
        'Anggap aja tiap bulan distributornya bayar sebanyak bulan ini',
        '@file',
        'Tolong isi kolom I, semua baris. Rumusnya: <br><b>Outstanding</b> dibagi <b>Paid</b>. <br>Outstanding itu sisa utangnya, Paid itu yang dibayar bulan ini',
        'Ada yang bulan ini nggak bayar, jadi Paid-nya 0 dan hasilnya error. Di baris itu, tampilkan <b>No payment</b> aja'
      ],
      replies: {
        pass: [
          'Tabelnya jadi enak dibaca, nggak ada error lagi',
          'Yang No payment aku kirim ke Bu Citra, soalnya beliau yang ngurus penagihan. Ternyata beliau udah hafal semua namanya'
        ],
        frozen: 'Barusan ada Paid yang berubah jadi 0, tapi hasilnya belum jadi No payment. Di rumusnya klik cell Paid ya, jangan ketik angkanya',
        typed: 'Angkanya masih diketik, jadi nggak ikut berubah kalau ada pembayaran baru. Tolong pakai rumus ya'
      },
      traps: {
        flipped: 'Hasilnya cuma {value} bulan, jadi kayaknya pembagiannya kebalik. Harusnya <b>Outstanding</b> dulu, baru dibagi Paid'
      }
    },
    '2.7': {
      intro: [
        'Halo {name}, saya Felix dari Bank Kenari. Saya yang ketemu langsung sama nasabahnya',
        'Hari ini saya harus kirim surat tagihan bunga ke mereka. Tempat print di bawah tutup jam 3, jadi agak buru-buru',
        '@file',
        'Tolong hitung bunga sebulan untuk tiap pinjaman, di kolom I, semua baris',
        'Rumusnya: <br><b>Outstanding × Rate % ÷ 100 ÷ 12</b>. <br>Outstanding itu sisa utangnya. <br>Rate % itu bunga setahun dalam persen, jadi dibagi 100, lalu dibagi 12 bulan',
        'Hasilnya dibulatkan ke <b>ribuan terdekat</b> ya, jadi tiga angka terakhirnya nol. Dulu ada nasabah yang nelepon cuma buat nanya angka di belakang koma'
      ],
      replies: {
        pass: [
          'Makasih, suratnya saya print sekarang',
          'Nasabah saya orangnya baik-baik semua loh, kak',
          'Yang telat bayar juga baik'
        ],
        frozen: 'Semalam ada Outstanding yang dikoreksi, tapi bunganya nggak ikut berubah. Di rumusnya klik cell Outstanding dan Rate % ya, jangan ketik angkanya',
        typed: 'Bunganya masih diketik, jadi suratnya bisa salah kalau sisa utangnya berubah. Tolong pakai rumus ya'
      },
      traps: {
        unrounded: 'Rp {value} ini belum dibulatkan. Tolong bulatkan ke <b>ribuan</b> terdekat ya, biar nasabahnya gampang baca',
        digits: 'Ini baru dibulatkan ke rupiah, belum ke <b>ribuan</b>. Angka terakhir di ROUND diisi <b>-3</b> ya, biar tiga angka paling belakang jadi nol'
      },
      requires: 'Angkanya udah benar. Tapi tolong pembulatannya pakai ROUND ya, biar bulan depan rumusnya bisa saya pakai lagi'
    },
    '2.8': {
      intro: [
        'Laporan risiko yang aku tulis masih kurang satu bagian. Isinya jumlah pinjaman yang telat lebih dari 30 hari, dihitung per jenis',
        '@file',
        'Jenisnya ada di kolom Type. Pinjaman buat modal kerja ditulis WC, pinjaman yang dicicil ditulis TL',
        'Di <b>B1</b> udah aku tulis satu jenis, sekarang WC. Tolong hitung ada berapa pinjaman jenis itu yang telat <b>lebih dari 30 hari</b>, jawabannya di <b>B2</b>',
        'Di rumusnya klik B1 aja, jangan ketik jenisnya. Nanti aku ganti jadi TL',
        'Minggu pertama kerja di sini, aku kira WC itu toilet'
      ],
      replies: {
        pass: [
          'Ada {value} pinjaman. Langsung aku masukin ke laporan, makasih ya',
          'Begitu ada angkanya, laporanku malah jadi serem'
        ],
        frozen: 'B1 udah aku ganti jadi TL, tapi hasilnya nggak berubah. Kayaknya WC masih diketik di dalam rumus, jadi tolong ganti dengan klik <b>B1</b> ya',
        typed: 'Angkanya masih diketik, padahal B1 mau aku ganti jadi TL juga. Tolong pakai rumus, biar hasilnya ikut berubah'
      },
      traps: {
        onecond: '{value} itu semua pinjaman jenis ini, termasuk yang nggak telat. Tolong hitung yang telat <b>lebih dari 30 hari</b> aja ya'
      },
      requires: 'Angkanya udah benar. Tapi coba pakai COUNTIFS ya, rumus itu bisa menghitung dengan dua syarat sekaligus'
    },
    '2.9': {
      intro: [
        'Rapat komite risiko, pengawas pinjaman di bank, mulai 40 menit lagi. Saya perlu satu angka: sisa utang terbesar di antara pinjaman yang telat.',
        'Angkanya saya taruh di halaman pertama laporan rapat. Biasanya peserta rapat hanya membaca halaman itu, lalu membuka HP.',
        '@file',
        'Mohon carikan <b>Outstanding yang paling besar</b> di antara pinjaman yang telatnya <b>lebih dari 30 hari</b>, menurut kolom Days late. Hasilnya di <b>B2</b>.'
      ],
      replies: {
        pass: [
          'Terima kasih. Rp {value}, sudah saya taruh di halaman pertama.',
          { sys: '1 jam kemudian' },
          'Rapatnya sudah selesai. Kali ini tidak ada yang membuka HP.'
        ],
        frozen: 'Daftar pinjaman yang telat sudah berubah sejak semalam, tetapi angka ini masih sama. Mohon rumusnya mengambil langsung dari kolom Outstanding dan Days late.',
        typed: 'Angka ini diketik, jadi besok harus dicari ulang kalau daftarnya berubah. Mohon dihitung dengan rumus.'
      },
      traps: {
        all: 'Rp {value} itu pinjaman terbesar kami, tetapi pinjaman itu tidak telat. Mohon carikan yang terbesar di antara yang <b>telat</b> saja.',
        minifs: 'Rp {value} itu yang paling kecil di antara yang telat. Mohon carikan yang <b>paling besar</b>.'
      }
    },
    '2.10': {
      intro: [
        'Bagian treasury, yang ngatur uang bank, minta rata-rata bunga dari semua pinjaman kita',
        'Tadi aku kirim rata-rata biasa, dan mereka cuma bales "?". Soalnya di rata-rata biasa, pinjaman kecil dan pinjaman besar dianggap sama',
        '@file',
        'Mereka mau pinjaman yang besar lebih berpengaruh ke rata-ratanya. Namanya rata-rata <b>Rate %</b> (bunganya) yang <b>dibobot pakai Outstanding</b> (sisa utangnya)',
        'Ada tiga langkah: <br>Pertama, di tiap baris kalikan Rate % dengan Outstanding. <br>Kedua, jumlahkan semua hasilnya. <br>Ketiga, bagi dengan total Outstanding',
        'Tulis semuanya dalam satu rumus di <b>B2</b> ya'
      ],
      replies: {
        pass: [
          'Makasih! Hasilnya {value}%, udah aku kirim ke treasury',
          'Mereka cuma bales titik, tanpa kata apa-apa. Aku anggap itu artinya setuju'
        ],
        frozen: 'Barusan ada Outstanding yang dikoreksi, tapi rata-ratanya nggak ikut berubah. Tolong rumusnya ambil langsung dari kolom Outstanding dan Rate % ya, jangan angka yang diketik',
        typed: 'Rata-ratanya masih diketik, padahal besok sisa utangnya udah beda. Tolong pakai rumus ya'
      },
      traps: {
        simple: '{value}% itu rata-rata biasa, jadi pinjaman Rp 50 juta dianggap sama dengan yang besar. Tolong <b>dibobot</b> ya, kalikan dulu tiap Rate % dengan Outstanding di barisnya'
      },
      requires: 'Angkanya udah benar. Tapi coba pakai SUMPRODUCT ya, rumus itu mengalikan tiap baris dan langsung menjumlahkannya'
    },
    '2.11': {
      intro: [
        'Satu permintaan terakhir untuk hari ini. Mohon hitung Kol semua pinjaman sekali lagi, yaitu nilai 1 sampai 5 menurut lama telatnya.',
        'Tadi siang kita menghitungnya di sheet latihan. Sekarang mohon diisi di file <b>Excel</b>, karena tim saya bekerja dengan file itu.',
        '@file',
        'Download filenya, lalu buka di Excel. Isi kolom I dengan rumus untuk semua baris, simpan, lalu kirim balik filenya di chat ini.',
        'Aturannya masih sama, menurut kolom Days late: <br>0 hari = 1. <br>1 sampai 90 hari = 2. <br>91 sampai 120 hari = 3. <br>121 sampai 180 hari = 4. <br>Lebih dari 180 hari = 5.'
      ],
      replies: {
        pass: [
          'Filenya sudah saya terima. Lima baris saya hitung sendiri dan semuanya benar, jadi saya berhenti di situ.',
          'Mulai besok Anda tidak perlu lapor ke resepsionis lagi. Sekarang kita satu tim.'
        ],
        wrong: '',
        typed: 'Kol-nya diketik, jadi bulan depan belum tentu masih benar. Mohon pakai rumus IFS di I5, lalu disalin ke bawah.'
      },
      after: 'Bab 3 isinya cara nyari data di tabel: VLOOKUP, INDEX dan MATCH, lalu XLOOKUP. Aku isi kopi dulu ya'
    },
    '3.1': {
      intro: [
        'Pagi. Gudang perlu nama produk untuk semua order Oktober',
        'Hari ini ada beberapa sopir baru, dan mereka belum hafal kode barang (SKU)',
        '@file',
        'Di file ini tiap order cuma punya SKU. Tolong cari SKU-nya di price list (daftar harga), tabel di sebelah kanan, terus tulis nama produknya di kolom <b>E</b>',
        'Tadi satu sopir baru lihat kode KSJ-ARE, terus nanya itu nama jalan di mana'
      ],
      replies: {
        pass: [
          'Nama produknya udah lengkap, langsung saya print buat sopir',
          'Habis itu satu sopir nanya, barangnya diantar ke alamat mana',
          'Benar juga, saya lupa ngasih alamatnya'
        ],
        frozen: 'Tadi pagi SKU di 2 order diganti, tapi nama produknya masih yang lama. Di rumusnya klik SKU di kolom C, jangan ketik kodenya',
        typed: 'Nama produknya masih diketik satu per satu. Kalau SKU-nya ganti, namanya nggak ikut, jadi tolong pakai rumus ya'
      },
      traps: {
        col: '{value} itu kategorinya. Yang saya butuh <b>nama produk</b>. Di price list itu kolom 2, persis di sebelah SKU',
        nodollar: 'Baris atas udah benar, tapi baris bawah isinya #N/A, artinya nggak ketemu. Waktu rumusnya disalin ke bawah, tabel price list di rumusnya ikut turun. Tolong dikunci pakai <b>$</b> ya'
      }
    },
    '3.2': {
      intro: [
        'Pagi! Aku lagi bikin laporan penjualan, dan aku butuh nilai tiap order dalam rupiah',
        'Di file order baru ada kode barang (SKU) dan jumlah kartonnya. Harganya ada di price list (daftar harga)',
        '@file',
        'Tolong isi kolom <b>E</b> untuk semua order ya. Ada dua langkah: <br>Pertama, cari SKU-nya di price list sebelah kanan, terus ambil harganya dari kolom <b>Carton price (Rp)</b>. <br>Kedua, kalikan harga itu dengan <b>Cartons</b>',
        'Harganya ambil pakai rumus, jangan diketik. Marketing suka ganti harga tanpa bilang-bilang'
      ],
      replies: {
        pass: [
          'Makasih! Nilai semua order udah benar',
          'Ada satu order yang nilainya lebih gede dari bonus aku setahun. Aku nggak apa-apa kok',
          { sys: '10 menit kemudian' },
          'Aku masih kepikiran bonus itu. Setahun loh'
        ],
        frozen: 'Tadi pagi marketing ganti harga lagi, tapi nilai di kolom E masih pakai harga lama. Ambil harganya dari price list pakai rumus ya',
        typed: 'Nilainya masih diketik. Kalau harganya ganti lagi, semua angkanya salah, jadi tolong pakai rumus ya'
      },
      traps: {
        price: 'Rp {value} itu harga satu karton, bukan nilai satu order. Harganya dikali <b>Cartons</b> dulu ya',
        packs: '{value} itu bukan rupiah. Yang keambil kolom Packs, yaitu jumlah bungkus di satu karton. Harganya ada di kolom 5 price list, judulnya <b>Carton price (Rp)</b>'
      }
    },
    '3.3': {
      intro: [
        'Halo {name}, aku Yoga dari tim brand. Aku yang ngurus promosi produk Kopi Sekejap',
        'Aku lagi bikin presentasi soal penjualan kopi. Tapi file order cuma berisi kode barang (SKU), jadi aku nggak tahu order mana yang isinya kopi',
        '@file',
        'Tolong cari SKU tiap order di price list sebelah kanan, terus tulis <b>category</b>-nya di kolom <b>E</b>. Semua order ya, bukan cuma yang kopi',
        'Category-nya udah ada di price list: Noodles, Coffee, Sambal, atau Soap',
        'Rumusnya pakai <b>XLOOKUP</b> ya. Caranya nanti dijelasin Mbak Sari'
      ],
      replies: {
        pass: [
          'Makasih! Sekarang aku tinggal ambil yang Coffee buat presentasi aku',
          'Ternyata semua SKU yang depannya KSJ itu Kopi Sekejap. Itu produk aku sendiri, dan aku baru tahu',
          'Presentasinya aku simpan, namanya Category_Story_v3_FINAL. Yang v1 sama v2 namanya FINAL juga'
        ],
        frozen: 'Ada order yang SKU-nya diganti, tapi category-nya masih yang lama. Di rumusnya klik kolom SKU ya, jangan ketik kodenya',
        typed: 'Category-nya masih diketik. Kalau SKU-nya berubah, category-nya nggak ikut, jadi tolong pakai rumus ya'
      },
      traps: { col: '{value} itu nama produknya. Yang aku butuh <b>category</b>, di price list adanya di kolom I' },
      requires: 'Hasilnya udah benar! Tapi yang ini buat latihan XLOOKUP, jadi tolong pakai rumus itu ya'
    },
    '3.4': {
      intro: [
        { who: 'nadia', t: 'Mas Bayu, ini Nadia, anak magang. Ada kode barang (SKU) yang nggak ada di price list. Apa aku nggak sengaja hapus?' },
        'Bukan salah kamu, Nad. Itu produk kopi baru, jadi belum masuk price list',
        { who: 'joko', vn: '0:06', t: 'Bayu, sopir saya sebentar lagi berangkat. Mereka perlu daftar nama barangnya, jangan kodenya saja.' },
        '@file',
        '<b>@{name}</b> tolong isi nama produk semua order di kolom <b>E</b>, ambil dari price list. Kalau SKU-nya nggak ada di situ, isinya <b>Not in list</b>',
        'Jangan sampai muncul #N/A ya. Itu tanda error di Excel, dan daftar ini mau saya print buat sopir'
      ],
      replies: {
        pass: [
          { who: 'nadia', t: 'Order kopi baru itu sekarang isinya Not in list. Syukurlah, ternyata bukan aku yang hapus' },
          'Daftarnya udah saya print. Pak Joko posisi di mana? Saya antar ke situ',
          { sys: '1 jam kemudian' },
          { who: 'joko', st: 'makan' },
          'Oke, selamat makan Pak. Daftarnya saya taruh di truk'
        ],
        frozen: 'Barusan ada order yang SKU-nya diganti, tapi nama produknya masih yang lama. Di rumusnya klik kolom SKU ya, jangan ketik kodenya',
        typed: 'Nama produknya masih diketik. Kalau SKU-nya ganti, namanya nggak ikut, jadi tolong pakai rumus ya'
      },
      traps: {
        nofound: 'Baris 9 masih #N/A, soalnya SKU-nya nggak ada di price list. Di ujung rumus XLOOKUP, tambahin bagian ke-4, isinya tulisan <b>Not in list</b>'
      }
    },
    '3.5': {
      intro: [
        'Siang. Bisa bikinin rumus buat cari kode barang (SKU) dari nama produknya?',
        'Sopir sering telepon ke gudang dan cuma nyebut nama produk. Padahal sistem gudang mintanya SKU',
        '@file',
        'Nama produknya ada di <b>B1</b>. Tolong cari SKU-nya di price list sebelah kanan, hasilnya taruh di <b>B2</b> ya',
        'Rumusnya pakai INDEX sama MATCH ya. Laptop gudang masih pakai Excel versi lama, jadi XLOOKUP belum ada di situ'
      ],
      replies: {
        pass: [
          'SKU-nya {value}, udah saya masukin ke sistem. Makasih',
          'Oh ya, kemarin marketing jual kopi baru, dan gudang nggak dikabarin. Kata mereka, kabarnya udah dikirim ke email gudang',
          'Saya baru tahu gudang punya email'
        ],
        frozen: 'B1 udah saya ganti ke produk lain, tapi SKU-nya masih yang lama. Di rumusnya klik <b>B1</b> aja, jangan ketik nama produknya',
        typed: 'SKU-nya masih diketik. Nama produk di B1 ganti tiap ada sopir telepon, jadi tolong pakai rumus ya'
      },
      traps: {
        position: '{value} itu nomor urutnya di price list, bukan SKU. Rumus MATCH-nya ditaruh di dalam <b>INDEX</b> ya, biar yang keluar SKU di urutan itu'
      },
      requires: 'SKU-nya udah benar, tapi rumus ini nggak jalan di laptop gudang, soalnya Excel-nya versi lama. Tolong pakai INDEX sama MATCH ya'
    },
    '3.6': {
      intro: [
        'Halo kak {name}, saya Reza, sales di Bandung',
        'Saya lagi di toko, dan pemilik tokonya nanya dia dapat diskon berapa persen. Boleh bantu saya cek?',
        '@file',
        'Diskonnya tergantung kategori barang, yang ada di <b>B1</b>. Tolong cari diskon buat kategori itu, hasilnya taruh di <b>B2</b> ya',
        'Tabel diskonnya ada di kanan atas. Kategorinya berjejer di baris 1, dan diskonnya persis di bawahnya, di baris 2',
        'Tadi saya bilang ke beliau, "Sebentar Pak, saya cek di sistem." Padahal saya nanya ke kakak'
      ],
      replies: {
        pass: [
          'Diskonnya {value}%, udah saya sampaikan. Beliau langsung ngangguk',
          'Makasih kak, saya utang satu kopi ke kakak. Udah saya catat'
        ],
        frozen: 'B1 udah saya ganti jadi Sambal, tapi diskonnya masih sama kayak sebelumnya. Di rumusnya klik <b>B1</b> ya kak, jangan ketik kategorinya',
        typed: 'Diskonnya masih diketik, padahal angkanya ganti tiap tiga bulan. Tolong ambil dari tabelnya pakai rumus ya kak'
      },
      traps: {
        row: '{value} itu nama kategorinya, bukan diskonnya. Diskonnya ada di <b>baris 2</b>, persis di bawah nama kategorinya, kak'
      }
    },
    '3.7': {
      intro: [
        'Permisi kak {name}, izin nanya ya. Aku Nadia, yang lagi magang di sini',
        'Mas Bayu dari gudang minta aku ambil satu barang di rak, tapi aku nggak tahu letaknya di mana',
        'Susunan barang di rak sama persis dengan price list (daftar harga). Jadi aku cuma perlu tahu, barang itu nomor berapa di daftar',
        '@file',
        'Kode barangnya (SKU) ada di <b>B1</b>. Tolong cari, SKU itu ada di <b>urutan</b> ke berapa di price list. Hasilnya taruh di <b>B2</b> ya kak',
        'Barang yang paling atas dihitung urutan 1, judul tabelnya nggak ikut'
      ],
      replies: {
        pass: [
          'Urutan {value}, barangnya ketemu kak! Makasih banyak ya',
          'Mas Bayu kaget aku udah balik. Katanya, waktu dia baru kerja di sini, dia nyarinya setengah jam'
        ],
        frozen: 'Kak, B1 udah aku ganti ke SKU lain, tapi urutannya tetap sama. Tolong di rumusnya klik B1 aja, SKU-nya jangan diketik ya',
        typed: 'Kak, urutannya masih diketik. SKU di B1 ganti tiap Mas Bayu minta barang lain, jadi tolong pakai rumus ya'
      },
      traps: {
        namecol: 'Hasilnya #N/A kak, artinya nggak ketemu. Rumusnya nyari di kolom nama produk, padahal SKU adanya di kolom <b>G</b>'
      }
    },
    '3.8': {
      intro: [
        'Sore {name}, ini Anton dari Sales. Saya sering ditanya tiga angka penjualan, dan sekarang tiap angka ada di laporan yang berbeda...',
        'Tolong buatkan satu rumus, supaya saya tidak perlu membuka tiga laporan itu...',
        '@file',
        'Nanti saya ketik nomor pilihan 1, 2, atau 3 di <b>B1</b>, lalu angka penjualannya muncul di <b>B2</b>. Tolong buatkan rumusnya di B2 ya...',
        'Pilihannya: <br><b>1 untuk total karton</b>. <br><b>2 untuk banyaknya order</b>. <br><b>3 untuk rata-rata karton per order</b>. <br>Terima kasih, Anton...'
      ],
      replies: {
        pass: [
          'Sudah jalan. Saya ketik 1, 2, 3, angkanya langsung ganti...',
          'Idenya dari game anak saya. Saya kirim video rumusnya ke dia, dan dia balas, "Terus menangnya gimana, Pa?"...'
        ],
        frozen: 'Di B1 sudah saya ketik 3, tapi yang keluar masih angka untuk pilihan 1. Tolong rumusnya membaca <b>B1</b> ya...',
        typed: 'Angkanya masih diketik, jadi tidak berubah waktu B1 saya ganti. Tolong pakai rumus ya...'
      },
      traps: {
        order: 'Saya ketik 1, yang keluar {value}. Itu banyaknya order, jadi pilihan 1 dan 2 tertukar. <b>1 itu total karton</b> ya...'
      },
      requires: 'Hasilnya sudah benar. Kata Mbak Sari, coba pakai CHOOSE ya, supaya rumusnya lebih pendek...'
    },
    '3.9': {
      intro: [
        'Aku butuh nama produk untuk tiap order, tapi kali ini dibuat di <b>Excel beneran</b>, bukan di sheet latihan',
        'Dari bulan Maret aku ngisinya satu per satu, pakai copy paste. Aku mau lihat cara yang benar',
        '@file',
        'Download filenya, buka di Excel, terus isi kolom <b>E</b> pakai rumus. Cari SKU tiap order di price list, ambil nama produknya',
        'Rumusnya bebas: VLOOKUP, XLOOKUP, atau INDEX sama MATCH. Pilih yang paling gampang buat kamu',
        'Kalau udah, simpan filenya dan kirim balik ke sini ya'
      ],
      replies: {
        pass: [
          'Nama produknya benar semua, makasih ya',
          'Ternyata cukup satu rumus, terus disalin ke bawah',
          'PADAHAL AKU COPY PASTE DARI MARET'
        ],
        wrong: '',
        typed: 'Nama produknya masih diketik satu per satu. Tolong isi kolom E pakai rumus ya, biar namanya ikut kalau ordernya berubah'
      },
      rowReply: 'Di baris {row} tertulis {got}. SKU di baris itu {key}, dan di price list nama produknya {want}. Coba cek lagi rumusnya ya',
      after: 'Bab 3 selesai. Bab 4 isinya teks sama tanggal: LEFT, MID, TRIM, TEXT, EOMONTH, sama NETWORKDAYS. Nanti kamu juga ngitung tiap faktur (surat tagihan) udah telat dibayar berapa hari'
    },
    '4.1': {
      intro: [
        'Selamat pagi, {name}. Saya Maria dari Accounting.',
        'Saya perlu kode cabang setiap faktur (surat tagihan). Daftarnya mau saya urutkan per cabang sebelum makan siang.',
        '@file',
        'Kode cabang adalah <b>3 huruf terakhir</b> di kolom Reference. Contohnya INV-1023-BKS, kodenya BKS, artinya Bekasi.',
        'Tolong tulis kodenya di kolom <b>F</b>, semua baris.'
      ],
      replies: {
        pass: [
          'Daftarnya sudah saya urutkan per cabang.',
          'Cabang Bekasi hanya punya satu faktur selama sebulan. Mungkin ada yang lupa dikirim, jadi saya telepon mereka sekarang.'
        ],
        frozen: 'Satu Reference sudah saya koreksi, tetapi kode cabangnya masih yang lama. Tolong pakai rumus yang mengambil dari kolom Reference.',
        typed: 'Kodenya masih diketik. Kalau Reference dikoreksi, kodenya tidak ikut berubah, jadi tolong pakai rumus.'
      },
      traps: { left: '{value} itu 3 huruf pertama, jadi semua baris isinya sama. Kode cabangnya ada di <b>belakang</b>.' }
    },
    '4.2': {
      intro: [
        'Dari file yang sama, sekarang saya minta nomor setiap faktur.',
        'Nomor itu akan saya cocokkan dengan faktur kertasnya, satu per satu.',
        '@file',
        'Nomor faktur adalah <b>4 angka di tengah</b> kolom Reference. Contohnya INV-1023-BKS, nomornya 1023.',
        'Tolong tulis 4 angka itu saja di kolom <b>F</b>, semua baris. Huruf dan tanda stripnya tidak ikut.'
      ],
      replies: {
        pass: [
          'Rapi. Semua nomornya cocok dengan faktur kertas.',
          'Saya menulis di grup kantor, "Daftar fakturnya sudah selesai." Pak Anton dari Sales langsung membalas, "Bagus sekali..."',
          'Padahal filenya belum saya kirim ke grup.'
        ],
        frozen: 'Satu Reference sudah saya koreksi, tetapi nomor fakturnya masih yang lama. Tolong pakai rumus yang mengambil dari kolom Reference.',
        typed: 'Nomornya masih diketik. Kalau Reference berubah, nomornya harus ikut, jadi tolong pakai rumus.'
      },
      traps: {
        offbyone: '{value} masih membawa tanda strip di depan, dan angka terakhirnya hilang. Mulai <b>satu karakter</b> lebih ke kanan, tepat di angka pertama.'
      }
    },
    '4.3': {
      intro: [
        'Kak, aku mau minta tolong rapiin nama distributor di daftar faktur. Daftarnya nanti dipakai Kak Maria dari Accounting',
        'Semua namanya aku yang ketik, di dalam bus. Jadi ada yang spasinya kelebihan, ada juga yang hurufnya kecil semua',
        '@file',
        'Nama yang aku ketik ada di kolom B. Tolong tulis nama yang udah rapi di kolom <b>F</b>, semua baris',
        'Aturannya: <br><b>Spasi yang kelebihan dibuang</b>. <br>Di antara dua kata tetap ada satu spasi. <br><b>Hurufnya KAPITAL semua</b>',
        'Besok-besok aku ngetiknya di meja aja'
      ],
      replies: {
        pass: [
          'Makasih kak, sekarang semua namanya udah rapi',
          'Kak Maria nanya siapa yang ngerapiin daftarnya, jadi aku sebut nama kakak',
          'Untung aku nggak ditanya siapa yang bikin berantakan'
        ],
        frozen: 'Kak, barusan aku ketik ulang satu nama, tapi hasil di kolom F nggak ikut berubah. Tolong pakai rumus yang ngambil dari kolom B ya',
        typed: 'Kak, kolom F masih diketik. Besok ada nama yang mau aku betulin lagi, jadi tolong pakai rumus biar hasilnya ikut'
      },
      traps: {
        notrim: 'Hurufnya udah kapital semua kak, tapi masih ada spasi yang kelebihan, contohnya di baris 6. Tolong dibuang pakai rumus TRIM ya',
        noupper: 'Spasinya udah bersih kak, tapi masih ada nama yang hurufnya kecil. Tolong jadiin <b>KAPITAL</b> semua ya'
      }
    },
    '4.4': {
      intro: [
        'Aku lagi nyiapin surat tagihan buat distributor. Boleh bantu aku rapiin angkanya?',
        'Bulan lalu di suratnya cuma tertulis 4351200, tanpa Rp dan tanpa koma. Jadinya susah dibaca',
        '@file',
        'Di kolom <b>F</b>, tolong tulis ulang angka dari kolom Amount pakai Rp dan koma, semua baris. Contohnya <b>Rp 4,351,200</b>',
        'Di kantor kita pemisah ribuannya memang koma, bukan titik',
        'Satu distributor sampai nanya, angka di surat bulan lalu itu tagihan atau nomor telepon'
      ],
      replies: {
        pass: [
          'Makasih! Suratnya langsung aku print. Sekarang angkanya nggak mirip nomor telepon lagi',
          { sys: '20 menit kemudian' },
          'Ada yang bikin stiker dari muka aku, terus dikirim ke grup kantor',
          { st: 'tika' },
          'Siapa sih yang bikin?'
        ],
        frozen: 'Ada satu Amount yang dikoreksi, tapi tulisan di kolom F masih angka lama. Tolong ambil angkanya dari kolom Amount pakai rumus ya',
        typed: 'Angkanya masih diketik. Amount masih bisa berubah sampai suratnya di-print, jadi tolong pakai rumus ya'
      },
      traps: {
        notext: 'Tulisannya masih {value}, belum ada komanya. Angkanya dimasukin dulu ke rumus TEXT ya, dengan format "#,##0"'
      }
    },
    '4.5': {
      intro: [
        'Siang kak, ini Felix dari Bank Kenari. Boleh minta kode pembayaran buat tiap faktur?',
        'Distributor di daftar ini nasabah saya, dan mereka bayar fakturnya pakai kode itu. Kalau kodenya salah, uangnya tertahan di bank seminggu dan saya yang ditelepon',
        '@file',
        'Kodenya ada tiga bagian, dipisah tanda strip: <br>KNR, kode awal yang selalu sama. <br>Nomor faktur. <br>Kode cabang',
        'Nomor faktur dan kode cabangnya ambil dari kolom Reference. Contohnya, INV-1023-BKS jadi <b>KNR-1023-BKS</b>',
        'Hasilnya taruh di kolom <b>F</b>, yang judulnya Payment ref. Semua faktur ya'
      ],
      replies: {
        pass: [
          'Makasih kak, semua pembayarannya langsung masuk. Nggak ada yang tertahan',
          'Hari ini nggak ada nasabah yang nelepon. Saya sampai ngecek HP saya nyala atau nggak'
        ],
        frozen: 'Barusan ada Reference yang diganti, tapi kode pembayarannya masih yang lama. Tolong ambil dari kolom Reference pakai rumus ya',
        typed: 'Kode pembayarannya masih diketik. Kalau Reference berubah, kodenya nggak ikut, jadi tolong pakai rumus ya'
      },
      traps: {
        nodash: '{value} belum ada tanda stripnya. Tolong tambahin <b>strip</b> di antara KNR, nomor faktur, dan kode cabang. Di rumus nulisnya "-", pakai tanda kutip'
      }
    },
    '4.6': {
      intro: [
        'Selamat siang, {name}. Saya yang menagih pembayaran ke para distributor, jadi saya perlu tanggal jatuh tempo setiap faktur.',
        'Kemarin saya menelepon satu distributor terlalu cepat. Beliau menjawab dengan sopan, "Belum jatuh tempo, Bu."',
        '@file',
        'Mohon tulis tanggal jatuh temponya di kolom <b>F</b>, semua baris. Rumusnya: <br>Tanggal faktur ditambah jumlah hari di kolom <b>Terms</b>.',
        'Contohnya, faktur tanggal 5 Oktober dengan Terms 30 hari jatuh tempo tanggal 4 November.'
      ],
      replies: {
        pass: [
          'Terima kasih. Daftarnya sudah saya cetak dan saya taruh di sebelah telepon.',
          'Mulai sekarang saya lihat daftar itu dulu, baru menelepon.'
        ],
        frozen: 'Tadi pagi satu distributor diberi waktu 60 hari, tetapi tanggal jatuh temponya tidak berubah. Mohon jumlah harinya diambil dari kolom Terms dengan rumus.',
        typed: 'Tanggalnya masih diketik. Kalau Terms berubah, tanggalnya tidak ikut, jadi mohon dibuat dengan rumus.'
      },
      traps: {
        fixed: 'Semua faktur dihitung 30 hari, padahal ada yang 45 hari. Mohon jumlah harinya diambil dari kolom <b>Terms</b>.'
      }
    },
    '4.7': {
      intro: [
        'Untuk setiap faktur, saya perlu tanggal terakhir di bulan fakturnya. Contohnya, faktur tanggal 5 Oktober mendapat tanggal 31 Oktober.',
        'Hari Jumat kami tutup buku, artinya catatan keuangan bulan ini diselesaikan. Setiap faktur harus masuk ke bulan yang benar.',
        '@file',
        'Di kolom <b>F</b>, tolong tulis <b>tanggal terakhir di bulan faktur itu</b>, semua baris. Tanggal fakturnya ada di kolom Invoice date.',
        'Tahun lalu ada yang memasukkan faktur November ke bulan Oktober. Sekarang orangnya sudah dipindahkan ke marketing.'
      ],
      replies: {
        pass: [
          'Semua faktur sudah masuk ke bulannya masing-masing. Hari Jumat kami bisa tutup buku.',
          'Kemarin satu faktur sempat hilang dari file ini. Kata Tika, "Kehapus sendiri, Kak."',
          'Saya tanya, "Kehapus sendiri, atau ada yang menghapus?"',
          'Tika menjawab, "Ada yang menghapus, Kak. Aku."'
        ],
        frozen: 'Satu tanggal faktur saya koreksi menjadi September, tetapi kolom F masih akhir Oktober. Tolong pakai rumus yang mengambil dari tanggal faktur.',
        typed: 'Tanggalnya masih diketik. Kalau tanggal faktur dikoreksi, kolom F tidak ikut berubah, jadi tolong pakai rumus.'
      },
      traps: {
        nextmonth: '{value} itu akhir bulan berikutnya. Di rumus EOMONTH, angka setelah tanggalnya harus <b>0</b>, artinya bulan yang sama.'
      }
    },
    '4.8': {
      intro: [
        'Selamat siang. Tim penagihan saya di Bank Kenari perlu tahu, setiap faktur sudah telat dibayar berapa hari.',
        'Dari angka itu kami menentukan siapa yang ditagih lebih dulu.',
        '@file',
        'Jatuh tempo adalah tanggal faktur ditambah jumlah hari di kolom Terms.',
        'Sampai tanggal laporan di <b>B1</b>, setiap faktur sudah <b>lewat jatuh tempo berapa hari</b>? Mohon ditulis di kolom <b>F</b>, semua baris.',
        'Kalau belum lewat jatuh tempo, isinya <b>0</b>. Di laporan yang lama ada faktur yang telatnya minus empat hari.'
      ],
      replies: {
        pass: [
          'Terima kasih, hari telatnya sudah benar. Tidak ada lagi yang minus.',
          'Mulai besok file ini saya buka tiap pagi, sebelum membaca email.'
        ],
        frozen: 'B1 saya ganti ke tanggal besok, tetapi hari telatnya tidak bertambah. Di rumusnya, tanggal itu jangan diketik, mohon diambil dari <b>$B$1</b>.',
        typed: 'Hari telatnya masih diketik, jadi besok angkanya sudah tidak benar. Mohon pakai rumus.'
      },
      traps: {
        negative: 'Ada yang hasilnya {value}, padahal faktur itu belum jatuh tempo, jadi isinya harus <b>0</b>. Mohon pakai MAX. Di antara 0 dan angka minus, MAX mengambil 0.',
        nodollar: 'Hanya faktur pertama yang hasilnya benar. Waktu rumusnya disalin ke bawah, B1 ikut turun ke cell di bawahnya. Supaya tetap di B1, tulis <b>$B$1</b>.'
      }
    },
    '4.9': {
      intro: [
        'Mohon bantu saya menghitung, setiap faktur sudah lewat berapa hari kerja sejak tanggal fakturnya.',
        'Auditor, orang yang memeriksa laporan kami, hanya menghitung hari kerja. Kami menghitung semua hari, jadi hasilnya tidak pernah sama.',
        '@file',
        'Mohon hitung <b>hari kerja</b> dari tanggal faktur sampai tanggal di <b>B1</b>. Tulis di kolom F, semua baris.',
        'Aturannya: <br>Hari kerja itu Senin sampai Jumat. <br>Hari libur nasional tetap dihitung, tidak perlu dikurangi. <br>Tanggal faktur dan tanggal di B1 ikut dihitung.',
        'Saya dan auditor memperdebatkan ini sejak Selasa, dan belum ada yang mengalah.'
      ],
      replies: {
        pass: [
          'Auditornya sudah setuju dengan angka ini. Terima kasih.',
          'Beliau meminta nomor telepon orang yang menghitungnya, dan sudah saya berikan.',
          'Jadi mohon maaf kalau nanti ada telepon dari beliau.'
        ],
        frozen: 'B1 saya ganti, tetapi jumlah hari kerjanya tetap sama. Di rumusnya, mohon ambil tanggal akhirnya dari <b>$B$1</b>.',
        typed: 'Jumlah harinya masih diketik. Kalau tanggal di B1 diganti, angkanya tidak ikut, jadi mohon pakai rumus.'
      },
      traps: {
        calendar: '{value} itu semua hari, termasuk Sabtu dan Minggu. Yang saya perlukan hanya hari <b>kerja</b>. Mohon pakai rumus NETWORKDAYS, yang melewati Sabtu dan Minggu.'
      }
    },
    '4.10': {
      intro: [
        'Selamat sore. Setiap faktur perlu tanggal review, yaitu tanggal saya mengecek apakah distributornya masih lancar membayar.',
        'Kalau ada yang mulai sulit membayar, saya ingin tahu lebih awal, sebelum utangnya menumpuk.',
        '@file',
        'Tanggal review-nya <b>3 bulan setelah tanggal faktur</b>, di tanggal yang sama. Contohnya, faktur 5 Oktober di-review tanggal 5 Januari.',
        'Mohon ditulis di kolom F, semua baris.'
      ],
      replies: {
        pass: [
          'Semua tanggalnya sudah saya salin ke kalender dinding. Terima kasih.',
          'Saya menulisnya dengan pensil, supaya mudah dihapus kalau jadwalnya berubah.'
        ],
        frozen: 'Satu tanggal faktur berubah, tetapi tanggal review-nya masih yang lama. Mohon pakai rumus yang mengambil dari tanggal faktur.',
        typed: 'Tanggalnya masih diketik. Kalau tanggal faktur dikoreksi, tanggal review-nya tidak ikut, jadi mohon dibuat dengan rumus.'
      },
      traps: {
        days90: '{value} itu 90 hari setelah tanggal faktur. Tiga bulan tidak selalu 90 hari, jadi tanggalnya bergeser. Mohon ditambah 3 <b>bulan</b> dengan rumus EDATE.'
      }
    },
    '4.11': {
      intro: [
        'Selamat sore. Tim penagihan saya menunggu satu file, isinya setiap faktur sudah telat dibayar berapa hari.',
        'Mereka bekerja di <b>Excel</b>, jadi kali ini mohon dibuat di aplikasi Excel, bukan di sheet latihan.',
        '@file',
        'Download filenya dan buka di Excel. Di kolom F, tulis setiap faktur sudah lewat jatuh tempo berapa hari, semua baris.',
        'Aturannya: <br>Jatuh tempo: tanggal faktur ditambah jumlah hari di kolom Terms. <br>Hari telat: dari jatuh tempo sampai tanggal di <b>B1</b>. <br>Kalau belum lewat, isinya <b>0</b>.',
        'Setelah selesai, simpan filenya, lalu kirim kembali ke sini.'
      ],
      replies: {
        pass: [
          'Terima kasih, hari telatnya benar semua. Filenya sudah saya taruh di folder tim.',
          'Sekarang satu tim membukanya bersamaan, dan saya sendiri tidak kebagian.'
        ],
        wrong: '',
        typed: 'Hari telatnya masih diketik, jadi besok angkanya sudah tidak benar. Mohon pakai rumus di kolom F.'
      },
      rowReply: 'Di baris {row}, hari telat faktur {key} tertulis {got}. Seharusnya {want} hari, jadi mohon dicek lagi rumusnya.',
      after: 'Bab 4 selesai. Bab 5 isinya dynamic array: FILTER, SORT, UNIQUE, SEQUENCE, sama LET. Rumusnya cukup satu, hasilnya turun sendiri ke bawah'
    },
    '5.1': {
      intro: [
        'Pagi! Aku butuh daftar nama distributor yang beli barang selama bulan Oktober',
        'Kemarin di rapat aku tanya ke dua orang. Yang satu bilang distributornya ada empat, yang satu lagi bilang enam. Jadi aku mau lihat daftarnya sendiri',
        '@file',
        'Di kolom Distributor, satu nama bisa muncul di banyak baris. Tolong bikin daftarnya, tiap nama <b>sekali</b> aja, pakai satu rumus UNIQUE di <b>G5</b>',
        'Cukup isi G5 aja ya. Nama yang lain nanti diisi Excel sendiri di bawahnya'
      ],
      replies: {
        pass: [
          'Berhasil! Ternyata ada lima distributor. Daftarnya aku bawa ke rapat hari ini',
          { sys: '1 jam kemudian' },
          'Waktu aku bilang lima, dua orang yang kemarin salah itu langsung bilang, "Nah, itu maksud saya"'
        ],
        frozen: 'Barusan aku ganti satu nama distributor di datanya, tapi daftar ini masih menampilkan nama yang lama. Rumusnya harus ambil langsung dari kolom Distributor ya',
        typed: 'Nama-namanya kayaknya diketik, jadi daftarnya nggak ikut berubah kalau ada distributor baru. Tolong ganti pakai satu rumus UNIQUE di G5 ya'
      },
      traps: {
        dupes: 'Di daftar ini ada nama yang muncul berkali-kali. Aku butuh tiap nama <b>sekali</b> aja, jadi pakai UNIQUE ya. Rumus itu membuang nama yang dobel'
      },
      requires: 'Daftarnya udah benar. Tapi tolong pakai UNIQUE ya, soalnya rumusnya lebih pendek'
    },
    '5.2': {
      intro: [
        'Pagi. Boleh saya minta daftar nama distributor, yang urut dari A sampai Z...',
        'Daftar yang saya punya tidak urut. Tadi saya mencari nama UD Murai Niaga sampai lima menit...',
        '@file',
        'Tolong dibuatkan satu rumus di <b>G5</b>. Tiap nama muncul satu kali saja, diurutkan <b>A sampai Z</b>. Terima kasih, Anton',
        'Waktu mencari, saya menyebut "Murai, Murai" terus. Satpam kira burung saya lepas, lalu ikut mencari...'
      ],
      replies: {
        pass: [
          'Terima kasih, daftarnya sudah urut dan langsung saya simpan di HP...',
          'Sekarang UD Murai Niaga cepat ketemu, ada di paling bawah...'
        ],
        frozen: 'Barusan saya ganti satu nama distributor di datanya, tetapi daftar ini masih menampilkan nama yang lama. Tolong rumusnya mengambil langsung dari kolom Distributor ya...',
        typed: 'Nama-namanya sepertinya diketik, jadi daftarnya tidak ikut berubah kalau ada distributor baru. Tolong pakai satu rumus di G5 ya...'
      },
      traps: {
        unsorted: 'Namanya sudah benar, tetapi belum urut <b>A sampai Z</b>. Tolong tambahkan <b>SORT</b> di depan, lalu UNIQUE masuk ke dalam kurungnya ya...'
      },
      requires: 'Urutannya sudah benar. Tetapi tolong rumusnya memakai SORT ya, supaya lebih pendek...'
    },
    '5.3': {
      intro: [
        'Kak {name}, 20 menit lagi saya ketemu salah satu distributor kita. Saya butuh daftar semua penjualan kita ke beliau',
        'Beliau hafal semua pesanannya, jadi saya nggak boleh salah sebut',
        '@file',
        'Nama distributornya ada di <b>B1</b>. Tolong tampilkan semua penjualan ke distributor itu, pakai satu rumus FILTER di <b>G5</b>',
        'Saya cuma butuh tiga kolom: <b>Product, Cartons, sama Net (Rp)</b>. Net itu nilai penjualannya',
        'Di rumusnya klik B1 aja, jangan ketik namanya, soalnya nanti mau saya ganti ke distributor lain'
      ],
      replies: {
        pass: [
          'Makasih kak, daftarnya kepakai banget. Beliau baru sebut dua pesanan, sisanya saya yang sebutin',
          'Beliau kira saya hafal semuanya. Saya langsung disuguhi gorengan'
        ],
        frozen: 'Nama di B1 udah saya ganti jadi {other}, tapi yang keluar masih penjualan distributor sebelumnya. Syarat di FILTER tolong ditulis <b>B5:B24=B1</b> ya kak, artinya distributornya sama dengan isi B1',
        typed: 'Barisnya kayaknya diketik, jadi nggak ikut berubah waktu nama di B1 saya ganti. Tolong pakai satu rumus FILTER di G5 ya kak'
      },
      traps: {
        wide: 'Di sini tanggal sama nama distributornya ikut keluar. Saya cuma butuh <b>Product, Cartons, sama Net (Rp)</b>. Ketiganya ada di kolom C sampai E ya kak'
      }
    },
    '5.4': {
      intro: [
        'Aku mau tahu, produk apa aja yang dibeli satu distributor dalam jumlah besar',
        'Soalnya order kecil bisa jadi cuma coba-coba. Kalau belinya banyak, berarti produknya memang laku',
        '@file',
        'Nama distributornya ada di <b>B1</b>. Jumlah karton paling sedikit ada di B2, sekarang isinya 20',
        'Tolong tampilkan produknya pakai satu rumus FILTER di <b>G5</b> ya. Aturannya: <br>Pembelinya distributor di B1. <br>Ordernya <b>minimal B2 karton</b>, yang pas 20 tetap masuk. <br>Kalau nggak ada yang cocok, tampilkan tulisan <b>None</b>'
      ],
      replies: {
        pass: [
          'Berhasil! B2 aku naikin sampai nggak ada order yang cocok, dan yang keluar memang None',
          'Sejauh ini dugaanku benar, order kecil itu cuma coba-coba. Tapi aku baru cek satu distributor sih'
        ],
        frozen: 'B2 aku ganti jadi 60. Nggak ada order sebesar itu, tapi yang keluar bukan None. Coba cek dua hal ya. Syaratnya harus ambil dari B1 sama B2. Di ujung rumus FILTER harus ada <b>"None"</b>',
        typed: 'Produknya kayaknya diketik, jadi nggak ikut berubah waktu B1 atau B2 aku ganti. Tolong pakai satu rumus FILTER di G5 ya'
      },
      traps: {
        onecond: 'Di daftar ini order kecilnya masih ikut masuk. Tolong tambahkan satu syarat lagi di FILTER, yaitu ordernya <b>minimal B2</b> karton ya'
      }
    },
    '5.5': {
      intro: [
        'Siang! Aku mau bikin ranking penjualan bulan Oktober, mulai dari yang paling besar',
        'Mau aku tampilkan di rapat satu kantor. Orang suka lihat ranking, apalagi yang menang',
        '@file',
        'Tolong pakai satu rumus SORTBY di <b>G5</b>, ada dua langkah: <br>Pertama, urutkan semua baris dari <b>Net (Rp)</b> yang paling besar. <br>Kedua, tampilkan kolom <b>Product</b> aja',
        'Satu baris itu satu penjualan, jadi satu produk boleh muncul beberapa kali'
      ],
      replies: {
        pass: [
          'Daftarnya udah masuk ke slide aku. Nomor satunya sambal',
          'Produk yang aku urus, kopi, baru muncul di nomor 5. Jadi judul slidenya "Top 5"'
        ],
        frozen: 'Ada penjualan yang angkanya dikoreksi, tapi urutannya nggak ikut berubah. Rumusnya harus mengurutkan dari kolom Net (Rp) ya',
        typed: 'Daftarnya kayaknya diketik, jadi urutannya nggak ikut berubah kalau ada angka yang dikoreksi. Tolong pakai satu rumus SORTBY di G5 ya'
      },
      traps: {
        asc: 'Di daftar ini yang paling atas malah penjualan paling kecil. Aku butuh <b>paling besar dulu</b>, jadi tulis -1 di ujung rumus SORTBY ya. Artinya urut dari besar ke kecil'
      },
      requires: 'Urutannya udah benar. Tapi tolong pakai SORTBY ya, soalnya rumusnya lebih pendek'
    },
    '5.6': {
      intro: [
        'SELAMAT SIANG {name}. SAYA HENDRA DARI GENERAL AFFAIRS, YANG MENGURUS PRINTER DAN ARSIP KANTOR',
        'DATA PENJUALAN INI MAU SAYA PRINT, JADI SAYA PERLU NOMOR URUTNYA. BULAN LALU KERTASNYA JATUH, DAN TIDAK ADA YANG TAHU URUTANNYA',
        '@file',
        'MOHON TIAP BARIS DATA DIBERI NOMOR <b>1, 2, 3</b> DAN SETERUSNYA SAMPAI BARIS TERAKHIR',
        'CUKUP SATU RUMUS SEQUENCE DI <b>G5</b>. NOMOR YANG LAIN MUNCUL SENDIRI DI BAWAHNYA. TERIMA KASIH'
      ],
      replies: {
        pass: [
          'TERIMA KASIH, SEMUA BARIS SUDAH ADA NOMORNYA. KALAU KERTASNYA JATUH LAGI, SAYA TIDAK TAKUT',
          { st: 'makasih' },
          'SEKARANG SAYA ADA TEBAKAN. PAGAR APA YANG KALAU DILEBARKAN MALAH HILANG?',
          { sys: '15 menit kemudian' },
          'JAWABANNYA TANDA PAGAR DI EXCEL, #####. KALAU KOLOMNYA DILEBARKAN, PAGARNYA HILANG'
        ],
        frozen: 'SAYA MENAMBAH BARIS DATA, TETAPI NOMORNYA TIDAK IKUT BERTAMBAH. MOHON ISI SEQUENCE DENGAN ROWS, SUPAYA EXCEL MENGHITUNG SENDIRI ADA BERAPA BARIS',
        typed: 'NOMORNYA SEPERTINYA DIKETIK, JADI TIDAK IKUT BERTAMBAH KALAU ADA BARIS BARU. MOHON PAKAI SATU RUMUS SEQUENCE DI G5 YA'
      },
      traps: {
        row: 'NOMORNYA MULAI DARI {value}. ITU NOMOR BARIS DI PINGGIR KIRI <b>SHEETNYA</b>. MOHON DIMULAI DARI 1 YA'
      },
      requires: 'NOMORNYA SUDAH BENAR. TETAPI INI LATIHAN SEQUENCE, JADI MOHON PAKAI RUMUS ITU YA'
    },
    '5.7': {
      intro: [
        'Selamat siang. Untuk rapat nanti sore, saya perlu rata-rata nilai penjualan per transaksi dari satu distributor.',
        'Kemarin saya membuka rumus yang panjang sekali, dan saya tidak mengerti isinya. Jadi rumus yang ini harus mudah dibaca.',
        '@file',
        'Satu baris berarti satu transaksi. Untuk distributor di <b>B1</b>, mohon isi <b>B2</b> dengan: <br><b>Total Net (Rp) dibagi banyaknya transaksi</b>.',
        'Mohon pakai <b>LET</b>, rumus yang bisa memberi nama pada total dan banyaknya transaksi. Namanya bebas, asal sopan.'
      ],
      replies: {
        pass: [
          'Rata-ratanya Rp {value} per transaksi. Rumusnya saya baca sekali dan langsung mengerti.',
          'Filenya saya teruskan ke Dimas dari tim saya, dan dia menambahkan satu grafik. Katanya saya yang minta, waktu kami bertemu di lift.',
          'Padahal di lift itu saya sedang bicara di telepon, bukan dengan Dimas.'
        ],
        frozen: 'Nama distributor di B1 sudah saya ganti, tetapi rata-ratanya tidak berubah. Di rumusnya mohon klik <b>B1</b>, jangan ketik nama distributornya.',
        typed: 'Isi B2 hanya angka yang diketik, belum ada rumusnya. Mohon ditulis dengan rumus LET.'
      },
      traps: {
        total: 'Rp {value} itu total penjualannya. Yang saya perlukan <b>rata-rata</b>, jadi totalnya masih harus dibagi banyaknya transaksi.'
      },
      requires: 'Angkanya sudah benar, tetapi rumusnya belum memakai LET. Mohon ditulis dengan LET, supaya mudah saya baca.'
    },
    '5.8': {
      intro: [
        'Timku minta contoh rumus FILTER. Jadi kali ini dibuat di <b>Excel beneran</b> di laptop, bukan di sheet latihan',
        'Tadi aku tunjukin FILTER ke mereka, dan sekarang semuanya mau punya filenya sebelum jam 4',
        '@file',
        'Download file ini, terus ketik satu rumus <b>FILTER</b> di <b>G5</b>. Yang ditampilkan: <br>Semua penjualan ke distributor di <b>B1</b>. <br>Kolomnya <b>Product, Cartons, sama Net (Rp)</b>',
        'Kalau udah, simpan filenya dan kirim balik ke chat ini ya'
      ],
      replies: {
        pass: [
          'Berhasil! Rumusnya jalan, dan filenya udah aku kirim ke semua orang di timku',
          { sys: '2 jam kemudian' },
          'Satu tim minta filenya. Sampai sekarang yang udah buka cuma aku'
        ],
        wrong: '',
        typed: 'Di G5 belum ada rumusnya, baris-barisnya diketik. Tolong ketik satu rumus FILTER di G5 aja, nanti baris di bawahnya terisi sendiri'
      },
      rowReply: 'Di baris {row} yang keluar {got}, padahal harusnya {want}. Coba cek lagi rumusnya ya: kolomnya C sampai E, dan nama distributornya sama dengan B1',
      after: 'Berikutnya bab 6, tentang bikin laporan. Isinya PivotTable, chart, conditional formatting, sama data validation'
    },
    '6.1': {
      intro: [
        'Pagi {name}! Minggu ini kita bikin laporan bulanan. Aku butuh total penjualan Oktober untuk tiap distributor',
        'Kali ini nggak usah pakai rumus. Excel punya PivotTable, tabel yang menjumlahkan data sendiri',
        '@file',
        'Tolong bikin <b>PivotTable</b> dari file ini. Taruh <b>Distributor</b> di kotak Rows, supaya namanya berjejer ke bawah',
        'Terus taruh <b>Net</b>, yaitu nilai penjualannya, di kotak Values dan pilih Sum',
        'Habis ini teman-teman lain juga bakal minta angka dari file ini. Siap-siap aja ya'
      ],
      replies: {
        pass: [
          'Wah, cepat banget! Totalnya langsung aku masukin ke laporan',
          'Biasanya aku hitung ini manual tiap bulan, di hari Minggu, dari habis makan siang sampai maghrib'
        ],
        rows: 'Tabelnya belum dibagi per distributor. Tolong taruh <b>Distributor</b> di kotak Rows ya',
        cols: 'Kotak Columns masih ada isinya. Tolong dikosongkan dulu ya',
        val: 'Angkanya belum rupiah. Tolong taruh <b>Net</b> di kotak Values ya',
        agg: 'Angkanya belum dijumlahkan. Aku butuh <b>total</b>nya, jadi tolong klik tombol Sum ya',
        other: 'PivotTable-nya belum cocok. Tolong cek tiga hal ini ya: <br>Distributor di kotak Rows. <br>Net di kotak Values. <br>Yang dipilih Sum'
      }
    },
    '6.2': {
      intro: [
        'Pagi. Minta tolong hitung total karton untuk tiap kategori produk ya',
        'Hari Sabtu semua rak di gudang mau disusun ulang. Kategori yang kartonnya paling banyak nanti ditaruh dekat pintu',
        '@file',
        'Tolong bikin PivotTable, isinya total <b>Cartons</b> untuk tiap <b>Category</b>. Ada empat kategori: Noodles (mi), Coffee (kopi), Sambal, sama Soap (sabun)',
        'Anak-anak gudang menebak yang paling banyak itu mi. Saya menebak kopi'
      ],
      replies: {
        pass: [
          'Terima kasih. Ternyata yang paling banyak sambal, jadi sambal yang ditaruh dekat pintu. Tebakan kami salah semua',
          'Yang bantu hari Sabtu dapat nasi boks. Di daftarnya, satu anak gudang ditulis dua kali, dan nama saya nggak ada',
          'Padahal saya yang pesan nasinya'
        ],
        rows: 'Tabelnya belum dibagi per kategori. Tolong taruh <b>Category</b> di kotak Rows ya',
        cols: 'Kotak Columns masih ada isinya. Tolong dikosongkan ya',
        val: 'Angkanya belum jumlah karton. Tolong taruh <b>Cartons</b> di kotak Values ya',
        agg: 'Angkanya belum total karton. Tolong klik tombol Sum ya',
        other: 'PivotTable-nya belum cocok. Tolong cek tiga hal ini ya: <br>Category di kotak Rows. <br>Cartons di kotak Values. <br>Yang dipilih Sum'
      }
    },
    '6.3': {
      intro: [
        'Pagi. Untuk rapat hari Kamis, saya perlu satu tabel penjualan per distributor dan per kategori produk...',
        'Di rapat itu semua orang menanyakan produknya masing-masing. Kalau semuanya ada di satu tabel, saya tinggal tunjuk...',
        '@file',
        'Tolong dibuatkan PivotTable: <br>Distributor <b>ke bawah</b> (Rows). <br>Category <b>ke samping</b> (Columns). <br>Isinya total Net dalam rupiah (Values). <br>Terima kasih, Anton',
        'Di rapat itu ada satu bapak yang selalu bertanya. Kalau sudah dijawab, beliau bertanya lagi...'
      ],
      replies: {
        pass: [
          'Semua distributor dan kategori sudah kelihatan di satu tabel. Terima kasih...',
          'Mudah-mudahan hari Kamis bapak yang selalu bertanya itu sedang cuti...'
        ],
        rows: 'Nama distributornya belum berjejer <b>ke bawah</b>. Tolong taruh Distributor di kotak Rows ya...',
        cols: 'Kategorinya belum berjejer <b>ke samping</b>. Tolong taruh Category di kotak Columns ya...',
        val: 'Isinya belum dalam rupiah. Tolong taruh Net di kotak Values ya...',
        agg: 'Angkanya belum dijumlahkan. Saya perlu totalnya, jadi tolong klik tombol Sum ya...',
        other: 'Isi kotaknya belum sesuai. Tolong cek empat hal ini ya: <br>Distributor di Rows. <br>Category di Columns. <br>Net di Values. <br>Yang dipilih Sum...'
      }
    },
    '6.4': {
      intro: [
        {
          vn: '0:09',
          t: 'Siang {name}, ini Pak Joko, yang mengatur sopir. Saya mau tahu, selama Oktober kita kirim ke tiap distributor berapa kali.'
        },
        {
          vn: '0:07',
          t: 'Sopir saya lagi kurang. Jadi saya harus tahu kita paling sering kirim ke mana, baru saya atur jadwalnya.'
        },
        '@file',
        {
          vn: '0:08',
          t: 'Satu baris di daftar itu artinya satu kali kirim. Jadi per <b>distributor</b>, tolong <b>dihitung ada berapa baris</b>.'
        },
        {
          vn: '0:08',
          t: 'Kata Mbak Tika, pakai PivotTable, terus pilih Count. Count itu menghitung barisnya, jadi rupiah sama kartonnya nggak usah.'
        },
        {
          vn: '0:08',
          t: 'Mas Reza dari sales menawarkan sepupunya jadi sopir truk. Ternyata sepupunya cuma punya SIM motor.'
        }
      ],
      replies: {
        pass: [
          {
            vn: '0:08',
            t: 'Terima kasih. Paling sering ternyata ke CV Kepodang sama CV Kutilang, masing-masing enam kali.'
          },
          {
            vn: '0:07',
            t: 'Sudah saya duga. Saking seringnya ke sana, sopir saya sudah hafal semua lubang di jalannya.'
          }
        ],
        rows: {
          vn: '0:06',
          t: 'Tabelnya belum dibagi per <b>distributor</b>. Tolong Distributor ditaruh di kotak Rows ya.'
        },
        cols: { vn: '0:04', t: 'Kotak Columns masih ada isinya. Tolong dikosongkan saja ya.' },
        agg: {
          vn: '0:07',
          t: 'Angka ini bukan jumlah kirimnya. Yang saya tanya <b>berapa kali</b>, jadi tolong klik tombol Count ya.'
        },
        other: {
          vn: '0:06',
          t: 'Tabelnya belum sesuai. Tolong taruh Distributor di kotak Rows, terus klik tombol Count ya.'
        }
      }
    },
    '6.5': {
      intro: [
        { who: 'ratna', t: 'Untuk rapat direksi, saya perlu tahu penjualan tiap distributor itu berapa persen dari total Oktober.' },
        'Baik Bu, saya siapkan sekarang',
        { who: 'maria', t: 'Kalau semua persennya dijumlahkan, hasilnya harus 100%. Nanti saya cek dari Accounting.' },
        '@file',
        '<b>@{name}</b> tolong bikin PivotTable buat Bu Ratna, direktur keuangan kita. Isinya total <b>Net</b> untuk tiap <b>Distributor</b>',
        'Terus pilih <b>% of grand total</b>, supaya angkanya jadi persen dari total'
      ],
      replies: {
        pass: [
          { who: 'maria', t: 'Jumlah semua persennya 100.0%. Sudah saya cek.' },
          { who: 'ratna', t: 'Bagus.' },
          { sys: '10 menit kemudian' },
          'Mama, tolong angkat jemuran ya, udah mendung',
          'Maaf Bu, salah kirim. Itu buat mama saya di rumah',
          { who: 'ratna', t: 'Jemurannya sudah diangkat?' }
        ],
        rows: 'Tabelnya belum dibagi per distributor. Tolong taruh <b>Distributor</b> di kotak Rows ya',
        cols: 'Kotak Columns masih ada isinya. Tolong dikosongkan ya',
        val: 'Persennya belum dihitung dari rupiah. Tolong taruh <b>Net</b> di kotak Values ya',
        agg: 'Penjualannya harus dijumlahkan dulu, baru dijadikan persen. Tolong klik tombol Sum ya',
        pct: 'Angkanya masih rupiah, padahal Bu Ratna minta persen. Tolong klik tombol <b>% of grand total</b> ya',
        other: 'PivotTable-nya belum cocok. Tolong cek tiga hal ini ya: <br>Distributor di kotak Rows. <br>Net di kotak Values. <br>Yang dipilih Sum dan % of grand total'
      }
    },
    '6.6': {
      intro: [
        'Aku mau tahu, tiap produk itu sekali jual rata-rata berapa rupiah',
        'Dugaanku, nilai penjualan sambal selalu besar. Aku mau cek dulu sebelum aku tulis di presentasi',
        '@file',
        'Satu baris di file ini satu penjualan. Tolong bikin PivotTable, isinya <b>rata-rata Net</b> untuk tiap <b>Product</b>',
        'Rata-rata ya, bukan total. Jadi pilih Average, jangan Sum'
      ],
      replies: {
        pass: [
          'Rata-rata penjualan sambal memang besar, jadi di presentasi aku tulis "sesuai dugaan"',
          'Sebenarnya yang paling besar itu sabun, bukan sambal. Tapi itu nggak aku tulis'
        ],
        rows: 'Tabelnya belum dibagi per produk. Tolong taruh <b>Product</b> di kotak Rows ya',
        cols: 'Kotak Columns masih ada isinya. Tolong dikosongkan ya',
        val: 'Angkanya belum rupiah. Tolong taruh <b>Net</b> di kotak Values ya',
        agg: 'Angkanya belum rata-rata. Tolong klik tombol <b>Average</b> ya',
        other: 'PivotTable-nya belum cocok. Tolong cek tiga hal ini ya: <br>Product di kotak Rows. <br>Net di kotak Values. <br>Yang dipilih Average'
      }
    },
    '6.7': {
      intro: [
        'Siang. Saya perlu satu grafik penjualan per distributor untuk slide rapat...',
        'Slide saya isinya angka semua. Dengan grafik, orang sekali lihat langsung tahu bedanya...',
        '@file',
        'Tolong dibuatkan grafik batang yang berdiri, di Excel namanya <b>Column</b>. Isinya <b>Net per Distributor</b>, satu batang untuk satu distributor. Terima kasih, Anton',
        'Di rapat terakhir ada yang tertidur waktu melihat slide saya. Orangnya saya sendiri...'
      ],
      replies: {
        pass: [
          'Terima kasih, grafiknya sudah masuk slide...',
          'Dari kursi paling belakang pun masih jelas. Mudah-mudahan kali ini saya tidak tertidur...'
        ],
        type: 'Jenis grafiknya belum Column, jadi bedanya susah dilihat. Tolong pilih <b>Column</b> ya...',
        cat: 'Di bawah batangnya belum ada nama distributor. Di bagian Categories, tolong pilih <b>Distributor</b> ya...',
        val: 'Tinggi batangnya belum menunjukkan rupiah. Di bagian Values, tolong pilih <b>Net</b> ya...',
        other: 'Pilihannya belum sesuai. Tolong cek tiga hal ini ya: <br>Jenis grafiknya Column. <br>Distributor di Categories. <br>Net di Values...'
      }
    },
    '6.8': {
      intro: [
        'Presentasiku masih kurang satu grafik, yaitu pembagian penjualan Oktober per kategori',
        'Aku mau orang langsung lihat, tiap kategori itu seberapa besar bagiannya dari total',
        '@file',
        'Tolong bikin grafik <b>Pie</b>, bentuknya lingkaran yang dipotong-potong. Isinya total <b>Net</b> per <b>Category</b>',
        'Grafik Pie susah dibaca kalau potongannya banyak. Ini cuma 4 potong, jadi aman'
      ],
      replies: {
        pass: [
          'Makasih! Grafiknya udah masuk, jadi presentasinya selesai',
          { st: 'final' },
          { sys: '3 menit kemudian' },
          'Aku buka lagi sebentar. Produk yang aku urus, kopi, cuma dapat 22%. Jadi tulisannya aku ganti 25%',
          'Ternyata potongan kopi di grafiknya nggak ikut besar. Ya udah, aku balikin ke 22%'
        ],
        type: 'Bentuk grafiknya belum lingkaran. Tolong pilih <b>Pie</b> ya',
        cat: 'Lingkarannya belum dibagi per kategori. Di bagian Categories, tolong pilih <b>Category</b> ya',
        val: 'Pembagiannya belum dihitung dari rupiah. Di bagian Values, tolong pilih <b>Net</b> ya',
        other: 'Pilihannya belum cocok. Tolong cek tiga hal ini ya: <br>Jenis grafiknya Pie. <br>Category di Categories. <br>Net di Values'
      }
    },
    '6.9': {
      intro: [
        'Selamat sore. Saya ingin penjualan yang besar langsung terlihat di daftar ini.',
        'Daftarnya panjang, dan mata saya sudah tidak seperti dulu.',
        '@file',
        'Mohon dibuatkan aturan supaya Excel mewarnai sendiri. Setiap angka di kolom <b>Net</b> yang <b>lebih dari 5 juta (5,000,000)</b> diberi warna <b>hijau</b>.',
        'Yang tepat 5 juta tidak perlu diwarnai.'
      ],
      replies: {
        pass: [
          'Terima kasih. Penjualan yang besar sekarang langsung terlihat, jadi saya tidak perlu mencarinya satu per satu.'
        ],
        col: 'Aturannya belum memakai kolom Net. Mohon pilih <b>Net</b>, ya.',
        op: 'Syaratnya belum "lebih dari". Mohon pilih <b>greater than</b>, ya.',
        a: 'Batas angkanya belum 5 juta. Mohon isi <b>5,000,000</b>, ya.',
        style: 'Warnanya belum hijau. Mohon pilih warna hijau, ya.',
        other: 'Pilihannya belum sesuai. Mohon dicek empat hal ini: <br>Kolomnya Net. <br>Syaratnya greater than (lebih dari). <br>Angkanya 5,000,000. <br>Warnanya hijau.'
      }
    },
    '6.10': {
      intro: [
        { who: 'joko', vn: '0:07', t: 'Bayu, ini ada pesanan seribu karton. Siapa yang pesan? Truk saya cuma satu, nggak bakal muat.' },
        { who: 'nadia', t: 'Maaf Pak, itu aku yang salah ketik. Harusnya 10 karton, bukan 1000' },
        '@file',
        '<b>@{name}</b> tolong pasang aturan di kolom <b>Cartons</b>, supaya Excel langsung menolak angka yang salah ketik',
        'Yang boleh diisi cuma <b>angka bulat 1 sampai 100</b>. Angka 1 dan 100 juga boleh'
      ],
      replies: {
        pass: [
          { who: 'nadia', t: 'Barusan aku sengaja ketik 1000 lagi, dan langsung ditolak' },
          'Sip, berarti aturannya udah jalan. Terima kasih',
          { who: 'joko', vn: '0:05', t: 'Terus pesanan yang sepuluh karton itu jadi berangkat nggak?' },
          'Oh iya Pak, jadi. Saya siapkan sekarang'
        ],
        col: 'Aturannya belum di kolom karton. Tolong pilih <b>Cartons</b>, soalnya di situ yang sering salah ketik',
        op: 'Syaratnya belum pas. Tolong pilih between, terus isi dari 1 sampai 100',
        a: 'Batas paling kecilnya belum benar. Tolong isi <b>1</b>',
        b: 'Batas paling besarnya belum benar. Tolong isi <b>100</b>',
        other: 'Pilihannya belum sesuai. Tolong pilih kolom Cartons, terus isi dari 1 sampai 100'
      }
    },
    '6.11': {
      intro: [
        'Bu Ratna, direktur keuangan kita, minta total penjualan per distributor. Beliau mau buka filenya sendiri dan cek angkanya',
        'Jadi kali ini PivotTable-nya dibuat di <b>Excel beneran</b> di laptop, bukan di sheet latihan',
        '@file',
        'Download file ini, terus bikin <b>PivotTable</b> di Excel. Isinya total <b>Net</b> untuk tiap <b>Distributor</b>',
        'Kalau udah, simpan filenya dan kirim balik ke chat ini ya'
      ],
      replies: {
        pass: [
          'Totalnya cocok semua, dan filenya udah dibuka Bu Ratna di depan aku',
          'Beliau tanya, "Ini siapa yang bikin?" Aku jawab, "Kita, Bu"',
          'Soalnya yang bawa laptopnya kan aku'
        ],
        typed: '',
        wrong: ''
      }
    },
    '6.12': {
      intro: [
        'Sore. Bisa dibuatkan tabel penjualan per distributor yang kategorinya bisa saya pilih? Ini untuk rapat hari Kamis...',
        'Tadi waktu latihan presentasi, ada yang bertanya, "Kalau sambal saja berapa?" Saya tidak bisa menjawab...',
        '@file',
        'Ada dua langkah di Excel ya: <br>Pertama, buat PivotTable, isinya total Net tiap distributor. <br>Kedua, tambahkan tombol Category yang bisa saya <b>klik</b>, namanya <b>slicer</b>...',
        'Di slicer itu klik <b>Sambal</b> dulu, sesuai pertanyaan tadi. Lalu simpan dan kirim balik filenya ke sini. Terima kasih, Anton'
      ],
      replies: {
        pass: [
          'Terima kasih. Sambal sudah terpilih, dan angkanya langsung kelihatan. Yang paling banyak CV Kepodang dan CV Kutilang...',
          'Sekarang saya sudah siap. Semoga hari Kamis ada yang bertanya soal sambal lagi...'
        ],
        typed: '',
        wrong: ''
      }
    },
    '6.13': {
      intro: [
        'Satu lagi sebelum pulang ya. Aku butuh total penjualan CV Kepodang Niaga untuk slide aku',
        'Dulu aku ambil angkanya pakai =B6, alamat cell di PivotTable. Begitu tabelnya diurutkan, isi B6 jadi angka distributor lain. Dua minggu slide aku salah',
        '@file',
        'Ada dua langkah di Excel: <br>Pertama, bikin PivotTable, isinya total Net untuk tiap Distributor. <br>Kedua, di cell kosong mana aja, ambil <b>Net CV Kepodang Niaga</b> dari tabel itu pakai GETPIVOTDATA',
        'Rumus itu mencari pakai nama distributornya, jadi angkanya tetap benar walaupun tabelnya diurutkan',
        'Kalau udah, simpan filenya dan kirim balik ke chat ini ya'
      ],
      replies: {
        pass: [
          'Berhasil! Tabelnya udah aku urutkan lima kali, dan angka Kepodang tetap benar',
          'Soal slide yang salah dua minggu itu, cukup kita berdua yang tahu ya',
          'Bu Ratna minta laporan yang sama untuk November. Jadi bulan depan aku minta tolong kamu lagi ya'
        ],
        typed: '',
        wrong: ''
      },
      gpd: {
        link: 'Angkanya benar, tapi rumusnya cuma alamat cell biasa, jadi bisa salah lagi kalau tabelnya diurutkan. Tolong pakai GETPIVOTDATA ya',
        calc: 'Angkanya benar, tapi dihitung dari datanya, bukan diambil dari PivotTable. Tolong ambil dari PivotTable-nya pakai GETPIVOTDATA ya',
        other: 'Rumus GETPIVOTDATA-nya udah ada, tapi angkanya belum benar. Yang aku butuh Net dari <b>CV Kepodang Niaga</b>, jadi coba cek lagi nama di rumusnya ya',
        none: 'Aku belum nemu rumus GETPIVOTDATA di file ini. Coba tambahkan rumusnya, simpan, terus kirim lagi ya'
      },
      after: 'Filenya disimpan ya. Aku juga nyimpan semuanya, di folder yang namanya Jaga-jaga. Isinya dua ribu email, dan yang pernah kepakai cuma satu, resep bolu kukus. Berikutnya bab 7, beresin file orang lain pakai Power Query: import, clean, merge, unpivot'
    },
    '7.1': {
      intro: [
        'Halo {name}, aku Gilang dari IT. Boleh minta tolong rapiin satu file?',
        'Tiap pagi, sistem lama kita ngirim file penjualan. Isinya berantakan, jadi tim sales nggak bisa langsung pakai',
        '@file',
        'Judul kolomnya masih Column1, Column2, dan seterusnya. Judul yang benar malah ada di baris pertama',
        'Rapiinnya di <b>Power Query</b> ya, alat di Excel buat beresin data',
        'Di situ ada dua langkah: <br>Pertama, <b>baris pertamanya jadiin header</b>, yaitu judul kolom. <br>Kedua, <b>baris kosongnya buang</b> aja'
      ],
      replies: {
        pass: [
          'Udah rapi, makasih. Langkahnya kesimpan di Excel, jadi file besok pagi bisa dirapiin sekali klik',
          'Orang kantor ngeluh soal file ini dari tahun 2019. Akhirnya beres juga',
          'Eh, barusan ada keluhan baru',
          { fwd: {  }, t: 'Mas Gilang, laptop saya nggak bisa nyala' },
          { st: 'restart' }
        ],
        cols: 'Judul kolomnya belum benar. Kalau masih Column1, Column2, berarti baris pertamanya belum dijadiin header',
        rows: 'Jumlah barisnya belum pas, kayaknya masih ada baris kosong. Tambahin langkah buat buang baris kosongnya ya',
        values: 'Ada isi tabel yang ikut berubah. Cukup dua langkah aja: jadiin header, terus buang baris kosong',
        other: 'Filenya belum rapi. Baris pertamanya jadiin header dulu, baru baris kosongnya dibuang'
      }
    },
    '7.2': {
      intro: [
        'File penjualan dari cabang ini aneh deh. Pas aku jumlahin, totalnya malah 0. Tolong bantu benerin ya',
        'Ada dua masalah: <br>Nama distributornya kelebihan spasi. <br>Nilai penjualan di kolom <b>Net</b> kebaca sebagai teks, contohnya "Rp 4.351.200"',
        '@file',
        'Di Power Query ada dua langkah: <br>Pertama, buang spasi yang kelebihan di kolom <b>Distributor</b>. <br>Kedua, ubah kolom <b>Net</b> jadi angka ya',
        'Pas lihat totalnya 0, aku teriak "buset". Semua orang di kantor langsung nengok'
      ],
      replies: {
        pass: ['Udah bisa dijumlahin!! Totalnya nggak 0 lagi', 'Barusan aku teriak lagi, tapi kali ini karena senang'],
        cols: 'Ada kolom yang hilang atau namanya berubah, padahal semuanya masih aku pakai. Hapus langkah yang ngubah kolomnya ya',
        rows: 'Jumlah barisnya berubah, padahal harusnya tetap sama. Hapus langkah yang ngurangin barisnya ya',
        values: 'Masih ada spasi yang kelebihan, atau Net-nya masih teks. Cek lagi kolom Distributor dan Net ya',
        other: 'Filenya belum beres. Buang spasi di kolom Distributor, nama langkahnya Trim. Terus ubah Net jadi angka ya'
      }
    },
    '7.3': {
      intro: [
        'Aku lagi bikin presentasi, dan slide 4 isinya khusus penjualan kopi. Datanya belum ada, tolong siapin ya',
        'Kemarin ada satu baris penjualan sabun yang ikut masuk ke slide. Rapatnya jadi bahas sabun setengah jam',
        '@file',
        'Di Power Query ada dua langkah: <br>Pertama, ambil baris yang <b>Category</b>-nya <b>Coffee</b> aja. <br>Kedua, hapus kolom <b>Date</b> ya',
        'Kalau tanggalnya kelihatan, nanti semua orang nanya soal tanggal'
      ],
      replies: {
        pass: [
          'Pas, isinya kopi semua. Udah aku masukin ke slide 4',
          { sys: '15 menit kemudian' },
          'Slide 4 dipuji. Aku bilang ini hasil kerja tim',
          'Terus ada yang nanya tanggal penjualannya. Aku bilang, nanti kamu yang jawab'
        ],
        cols: 'Kolom Date masih ada, atau ada kolom lain yang ikut kehapus. Yang dihapus cuma Date ya',
        rows: 'Jumlah barisnya belum pas, kayaknya masih ada yang bukan kopi. Ambil yang Category-nya Coffee aja ya',
        values: 'Ada isi yang beda dari file awalnya. Cukup ambil baris Coffee dan hapus kolom Date, sisanya jangan diubah',
        other: 'Datanya belum sesuai. Ambil baris yang Category-nya Coffee aja, terus hapus kolom Date ya'
      }
    },
    '7.4': {
      intro: [
        'Saya perlu data penjualan cabang Jakarta dan Bandung dalam satu tabel.',
        'Sekarang datanya masih di dua file, jadi total keduanya belum bisa saya hitung.',
        '@file',
        'Ini file Jakarta. File Bandung sudah saya masukkan ke Power Query, dan kolomnya sama.',
        '<b>Tumpuk jadi satu tabel.</b> Isi <b>bandung.xlsx</b> ditaruh di bawah isi <b>jakarta.xlsx</b>. Nama langkahnya Append.'
      ],
      replies: {
        pass: [
          'Sudah jadi satu tabel, dan kedua cabang lengkap. Terima kasih.',
          'Cabang Bandung protes karena ditaruh di bawah. Kata mereka, menurut abjad seharusnya Bandung dulu, baru Jakarta.',
          'Soal abjad, mereka benar. Urutannya tetap tidak saya ubah.'
        ],
        cols: 'Kolomnya berubah, padahal seharusnya tetap sama. Cukup tumpuk kedua tabelnya, jangan ubah kolomnya.',
        rows: 'Jumlah barisnya belum sesuai. Tambahkan isi bandung.xlsx di bawah jakarta.xlsx, cukup satu kali.',
        values: 'Ada angka yang berbeda dari dua file aslinya. Cukup tumpuk kedua tabelnya, jangan ubah isinya.',
        other: 'Tabelnya belum sesuai. Taruh isi bandung.xlsx di bawah isi jakarta.xlsx dengan langkah Append.'
      }
    },
    '7.5': {
      intro: [
        'Minta tolong tambahin kategori barang di daftar pesanan ya',
        'Lorong gudang sekarang dibagi per kategori, tapi di daftar pesanan cuma ada kode barang. Orang gudang jadi nggak tahu harus ke mana',
        '@file',
        'Kategorinya ada di tabel <b>daftar_harga</b>, yang udah saya masukin ke Power Query. Kode barangnya di kolom <b>SKU</b>',
        'Tolong tambahin kolom <b>Category</b> dari daftar_harga ke tabel pesanan. Nama langkahnya Merge, cocokinnya lewat SKU',
        'Sekarang semua orang gudang berdiri di tengah, nunggu jawabannya'
      ],
      replies: {
        pass: [
          'Siap, sekarang tiap pesanan udah ketahuan harus ke lorong mana',
          'Orang gudang udah jalan semua. Yang masih berdiri di tengah tinggal saya'
        ],
        cols: 'Kolom tabelnya belum pas. Kolom pesanannya biarin semua, terus tambahin satu kolom <b>Category</b> dari daftar_harga ya',
        rows: 'Jumlah pesanannya berubah, padahal harus tetap sama. Cukup tambahin kategorinya, barisnya jangan dibuang',
        values: 'Isi kolom Category-nya belum benar. Hapus langkah Merge-nya, terus ulangi dan pilih SKU ya',
        other: 'Kategorinya belum masuk ke pesanan. Tambahin langkah Merge, terus pilih SKU ya'
      }
    },
    '7.6': {
      intro: [
        'Selamat siang, {name}. Mohon bantu saya mengubah susunan laporan distributor yang telat membayar.',
        'Sekarang setiap bulan punya kolom sendiri. Saya mau membuat grafik, jadi semua bulan harus ada dalam satu kolom.',
        '@file',
        'Di Power Query, mohon kolom-kolom bulannya diubah menjadi baris. Nama langkahnya Unpivot.',
        'Hasilnya tiga kolom: <b>Distributor, Month, Days late</b>. Days late adalah jumlah hari telatnya.',
        'Satu baris untuk satu distributor di satu bulan. Contoh isi satu baris: UD Kedasi Prima, Oct, 6.'
      ],
      replies: {
        pass: [
          'Terima kasih, sudah sesuai. Grafiknya bisa langsung saya buat.',
          'Laporan yang lama terlalu lebar untuk dicetak. Bulan Oktober selalu sendirian di halaman kedua.'
        ],
        cols: 'Kolomnya belum sesuai. Yang saya perlukan tiga kolom: <b>Distributor, Month, Days late</b>.',
        rows: 'Jumlah barisnya belum sesuai. Seharusnya setiap distributor punya satu baris untuk setiap bulan. Mohon semua kolom bulannya di-Unpivot.',
        values: 'Ada nilai yang berbeda dari laporan aslinya. Mohon hanya susunannya yang diubah, isinya tetap.',
        other: 'Susunan tabelnya belum sesuai. Mohon kolom bulannya di-Unpivot, dan kolom Distributor tetap di tempatnya.'
      }
    },
    '7.7': {
      intro: [
        'Atasanku di bank minta laporan, isinya total sisa utang tiap distributor ke Bank Kenari',
        'Di file ini, satu baris artinya satu pinjaman. Ada distributor yang punya dua pinjaman, jadi namanya muncul dua kali',
        '@file',
        'Tolong bikin <b>satu baris per distributor</b>, isinya <b>total Outstanding</b>, yaitu sisa utangnya. Kalau pinjamannya dua, jumlahin',
        'Di Power Query, nama langkahnya Group By. Kolom lain nggak usah ikut'
      ],
      replies: {
        pass: [
          'Loh, ternyata distributornya cuma 14. Aku kira 17, soalnya yang aku hitung jumlah pinjamannya',
          'Dari kemarin aku nyari 3 distributor lagi. Pantas nggak ketemu'
        ],
        cols: 'Kolomnya belum pas. Aku cuma butuh <b>Distributor</b> dan total Outstanding-nya, kolom lain nggak usah',
        rows: 'Jumlah barisnya belum pas. Harusnya ada satu baris buat tiap distributor, nggak ada yang dibuang',
        values: 'Ada total yang nggak cocok. Cek lagi, yang dijumlahin harus kolom Outstanding',
        other: 'Hasilnya belum pas. Tambahin langkah Group By, terus pilih Distributor ya'
      }
    },
    '7.8': {
      intro: [
        'Tiap bulan aku bikin laporan penjualan per distributor dari nol. Aku mau yang otomatis, jadi tiap ada data baru, aku tinggal klik tombol Refresh',
        '@file',
        'Kali ini ngerjainnya di <b>Excel beneran</b> di laptop, bukan di sheet latihan. Download dulu filenya',
        'Masukin datanya ke Power Query. Di situ ada dua langkah: <br>Pertama, pilih <b>Group By Distributor</b>, terus jumlahin kolom <b>Net</b> (Sum). <br>Kedua, klik Close &amp; Load, biar hasilnya muncul di sheet baru',
        'Habis itu simpan, terus kirim balik ke sini',
        'Bulan depan aku tinggal klik, terus turun beli cilok'
      ],
      replies: {
        pass: [
          'Berhasil! Aku klik Refresh, terus turun beli cilok. Pas balik, laporannya udah jadi',
          'Ciloknya aku beli dua bungkus. Yang satu buat kamu'
        ],
        typed: '',
        wrong: ''
      },
      after: 'Berikutnya bab 8, soal pinjaman dan what-if, yaitu kalau angkanya diganti, hasilnya jadi berapa. Kita pakai Goal Seek, Data Table, PMT, IPMT, NPV, dan IRR. Namanya memang serem, tapi isinya cuma cicilan dan untung rugi'
    },
    '8.1': {
      intro: [
        'Pagi {name}! Ada nasabah saya yang mau pinjam uang ke bank. Beliau nanya, cicilannya berapa sebulan',
        '@file',
        'Jumlah pinjamannya ada di <b>B1</b>, bunga per tahun di <b>B2</b>, dan jumlah bulannya di <b>B3</b>',
        'Tolong hitung <b>cicilan per bulan</b> pakai rumus PMT, hasilnya taruh di <b>B4</b>',
        'Excel biasanya nulis cicilan sebagai angka minus. Tolong bikin positif ya, soalnya beliau udah deg-degan'
      ],
      replies: {
        pass: [
          'Rp {value} sebulan, langsung saya kirim ke nasabahnya',
          'Beliau bales, "Oke Pak, kalau segitu saya bisa tidur"'
        ],
        frozen: 'Barusan pinjaman dan jumlah bulannya saya ganti, tapi hasil di B4 nggak ikut berubah. Di rumusnya, klik B1, B2, dan B3 ya, jangan ketik angkanya',
        typed: 'Angka di B4 ini diketik, jadi nggak ikut berubah kalau pinjamannya ganti. Tolong pakai rumus ya'
      },
      traps: {
        annual: 'Rp {value} sebulan itu kebesaran. Bunga di B2 masih <b>per tahun</b>, padahal bayarnya tiap bulan. Di rumusnya, bagi dulu B2 dengan 12 ya',
        sign: 'Angkanya udah benar, tapi masih minus. Tulis tanda minus di depan <b>B1</b> ya, nanti hasilnya berbalik jadi positif'
      }
    },
    '8.2': {
      intro: [
        'Aku lagi bikin jadwal cicilan buat nasabah. Boleh bantu hitung bunga di cicilan pertamanya?',
        'Tiap cicilan isinya dua: bayar bunga dan bayar utangnya. Di awal, bunganya paling besar, dan nasabah sering kaget',
        '@file',
        'Pinjaman, bunga per tahun, dan jumlah bulannya udah ada di file',
        'Tolong hitung berapa rupiah <b>bunga</b> di dalam <b>cicilan ke-1</b>, pakai rumus IPMT. Taruh di <b>B4</b>, angkanya positif ya'
      ],
      replies: {
        pass: [
          'Makasih! Bunganya Rp {value}, hampir sepertiga dari cicilannya',
          'Udah aku tulis di jadwalnya pakai huruf besar. Semoga dibaca'
        ],
        frozen: 'Pinjaman, bunga, dan jumlah bulannya aku ganti, tapi B4 nggak ikut berubah. Di rumusnya, ambil angkanya dari B1, B2, dan B3 ya',
        typed: 'Angka di B4 ini diketik, jadi langsung salah begitu pinjamannya ganti. Tolong pakai rumus ya'
      },
      traps: {
        pmt: 'Ini cicilan utuh, jadi bayar utangnya masih ikut kehitung. Aku butuh <b>bunga</b>nya aja, rumusnya IPMT'
      }
    },
    '8.3': {
      intro: [
        'Saya ditelepon istri nasabah saya. Sebelum suaminya pinjam uang, beliau mau tahu total bunganya sampai lunas',
        '@file',
        'Tolong hitung <b>total bunganya</b>, hasilnya taruh di <b>B4</b> ya',
        'Ada tiga langkah: <br>Pertama, hitung cicilan per bulan pakai PMT. <br>Kedua, kalikan dengan jumlah bulannya. <br>Ketiga, kurangi dengan uang yang dipinjam',
        'Teleponnya belum ditutup. Beliau mau nunggu sampai dapat angkanya'
      ],
      replies: {
        pass: ['Total bunganya Rp {value}. Saya bacain pelan-pelan di telepon', 'Beliau diam sebentar, terus minta diskon'],
        frozen: 'Pinjaman, bunga, dan jumlah bulannya saya ganti, tapi total bunganya nggak ikut berubah. Di rumusnya, ambil angkanya dari B1, B2, dan B3 ya',
        typed: 'Angka di B4 ini diketik, jadi nggak ikut berubah kalau jumlah bulannya ganti. Tolong pakai rumus ya'
      },
      traps: {
        total: 'Ini total semua cicilannya, jadi uang yang dipinjam masih ikut kehitung. Kurangi dengan <b>pinjaman</b>nya ya, sisanya itu bunga'
      }
    },
    '8.4': {
      intro: [
        'Ada nasabah yang mau pinjam uang ke bank kami buat bangun gudang. Aku harus tahu dulu, gudangnya bakal untung atau nggak',
        'Biayanya <b>Rp 400 juta sekarang</b>. Di file, "sekarang" ditulis tahun 0. Setelah itu, gudangnya ngasilin uang tiap tahun selama 5 tahun',
        '@file',
        'Biaya dan uang masuknya ada di <b>B8:B13</b>',
        'Uang yang baru masuk nanti nilainya lebih kecil dari uang hari ini, soalnya belum bisa dipakai. Turunnya berapa persen setahun ada di <b>B5</b>, namanya discount rate',
        'Tolong hitung untungnya kalau semua uang dihitung pakai nilai hari ini. Namanya <b>NPV</b>, hasilnya di <b>B4</b>. Biaya di tahun 0 ikut dihitung ya'
      ],
      replies: {
        pass: [
          'NPV-nya Rp {value}, positif. Artinya gudangnya balik modal dan masih ada lebihnya',
          'Felix, yang ngurus nasabah ini, udah pesan kue dari pagi. Untung hasilnya positif'
        ],
        frozen: 'Barusan aku ganti discount rate dan uang masuk tahun ke-5, tapi B4 nggak ikut berubah. Di rumusnya, ambil angkanya dari B5 dan B8:B13 ya',
        typed: 'Angka di B4 ini diketik, padahal uang masuk tiap tahunnya masih bisa berubah. Tolong pakai rumus ya'
      },
      traps: {
        year0: 'Hasilnya kurang sedikit. Rp 400 juta itu dibayar <b>sekarang</b>, jadi nilainya nggak perlu dipotong. Isi NPV-nya mulai dari B9 aja, terus di belakangnya tulis +<b>B8</b> ya'
      }
    },
    '8.5': {
      intro: [
        'Selamat siang. Ini soal nasabah yang ingin membangun gudang dengan pinjaman dari bank kami. Saya perlu tahu untungnya berapa persen per tahun.',
        'Kalau untungnya di atas 10%, baru rencana itu saya bawa ke komite, yaitu orang-orang yang memutuskan pinjaman.',
        '@file',
        'Biaya gudang dan uang masuk tiap tahunnya ada di B8:B13.',
        'Mohon hitung persentase untungnya, yaitu <b>imbal hasil per tahunnya</b>, dengan rumus <b>IRR</b>. Hasilnya di <b>B4</b>.'
      ],
      replies: {
        pass: [
          'Hasilnya {value}, di atas 10%, jadi saya bawa ke komite. Terima kasih.',
          'Dimas dari tim saya sudah menggambar gudangnya, lengkap dengan warna catnya. Di bawahnya tertulis "sesuai arahan Bu Citra".',
          'Saya tidak pernah membahas warna cat.'
        ],
        frozen: 'Uang masuk tahun ke-5 sudah saya ubah, tetapi hasil di B4 tetap sama. Mohon rumusnya mengambil angka dari B8:B13.',
        typed: 'Angka di B4 ini diketik, jadi saya tidak bisa menunjukkan asalnya ke komite. Mohon dihitung dengan rumus.'
      },
      traps: {
        noinvest: 'Hasilnya error #NUM!, karena biaya Rp 400 juta di awal belum ikut dihitung. Mohon rumus IRR-nya dimulai dari <b>B8</b>, bukan B9.'
      }
    },
    '8.6': {
      intro: [
        'Nasabah saya nanya terus. Kalau bunganya 8% cicilannya berapa, terus kalau 9% berapa',
        'Daripada saya jawab satu-satu, mending saya kasih tabelnya sekalian',
        '@file',
        'Tolong hitung cicilan per bulan buat <b>tiap bunga dari 8% sampai 14%</b>, angkanya positif ya. Jumlah pinjaman dan jumlah bulannya sama buat semua baris',
        'Bunganya ada di <b>A8:A14</b>, dan cicilannya di sebelahnya, di kolom <b>B</b>. Tulis rumusnya di B8, terus tarik ke bawah ya'
      ],
      replies: {
        pass: [
          'Tabelnya udah saya kasih ke beliau, makasih ya',
          'Dari pertama kenal, baru kali ini beliau nggak nanya lagi'
        ],
        frozen: 'Pinjaman dan jumlah bulannya saya ganti, tapi tabelnya nggak ikut berubah. Di rumusnya, ambil pinjaman dari B1 dan jumlah bulan dari B3 ya',
        typed: 'Angka di tabelnya diketik, jadi nggak ikut berubah kalau pinjamannya ganti. Bikin rumus di baris pertama, terus tarik ke bawah ya'
      },
      traps: {
        nodollar: 'Cuma baris pertama yang benar. Waktu rumusnya ditarik ke bawah, B1 geser jadi B2, dan B3 jadi B4. Kunci pakai tanda dolar ya: <b>$B$1</b> dan <b>$B$3</b>'
      }
    },
    '8.7': {
      intro: [
        'Nasabah saya udah ngobrol sama istrinya. Mereka sanggup bayar cicilan <b>Rp 15,000,000 sebulan</b>',
        'Sekarang mereka nanya, kalau cicilannya segitu, <b>pinjamannya paling besar berapa</b>?',
        '@file',
        'Rumus cicilannya udah ada di B4, dan jumlah pinjamannya ada di B1',
        'Tolong pakai <b>Goal Seek</b>, alat di Excel yang nyobain angka sampai hasilnya pas. B4 harus jadi 15,000,000, dan yang diubah B1 ya'
      ],
      replies: {
        pass: [
          'Ketemu, pinjaman paling besarnya udah keluar di B1. Saya kasih tahu beliau sekarang ya',
          'Beliau minta waktu sebentar, mau telepon istrinya dulu'
        ],
        set: 'Kotak Set cell belum pas. Isi dengan <b>B4</b> ya, soalnya rumus cicilannya ada di situ',
        to: 'Kotak To value belum pas. Isi dengan <b>15,000,000</b> ya, cicilan yang mereka sanggup bayar',
        change: 'Kotak By changing cell belum pas. Yang dicari <b>besar pinjamannya</b>, jadi isi dengan B1 ya',
        other: 'Hasilnya belum pas. B4 harus jadi 15,000,000, dan yang diubah B1 ya'
      }
    },
    '8.8': {
      intro: [
        'Saya perlu file <b>Excel</b> yang menghitung cicilan nasabah, untuk rapat komite yang memutuskan pinjamannya.',
        '@file',
        'Mohon download filenya. Pinjaman, bunga per tahun, dan jumlah bulannya sudah ada di dalamnya.',
        'Hitung cicilan per bulan di <b>B4</b> dengan rumus <b>PMT</b>. Angkanya harus positif.',
        'Setelah itu, simpan dan kirim kembali ke saya.',
        'Rumusnya nanti saya periksa. File buatan saya sendiri juga selalu saya periksa.'
      ],
      replies: {
        pass: [
          'Sudah saya periksa. B4 berisi rumus, dan hasilnya benar. Terima kasih.',
          'Satu saran: jangan cerita ke keluarga besar kalau sekarang bisa menghitung cicilan.',
          'Saya pernah cerita di acara keluarga. Semua orang minta dihitungkan, dan saya baru makan jam empat sore.'
        ],
        wrong: '',
        typed: 'B4 berisi angka yang diketik, bukan rumus. Mohon diisi dengan PMT, lalu kirim kembali.'
      },
      rowReply: 'Di B4 tertulis {got}, padahal cicilannya seharusnya {want}. Mohon periksa lagi rumus PMT-nya: bunganya dibagi 12, dan hasilnya positif.',
      after: 'Berikutnya bab 9, kita mulai nulis macro. Isinya variabel, loop, InputBox, cara nanganin error, sampai bikin tombol buat satu tim'
    },
    '9.1': {
      intro: [
        'Selamat pagi, {name}. Saya sedang membuat macro, yaitu daftar langkah yang dikerjakan Excel sendiri. Boleh dibantu?',
        'Macro ini menjumlahkan utang semua distributor, supaya saya tidak perlu memakai kalkulator lagi.',
        '@file',
        'Mohon isi satu baris kode yang masih kosong di macronya. Ada dua langkah: <br>Pertama, ambil sisa utang distributor dari kolom <b>Outstanding</b>. <br>Kedua, tambahkan ke <b>total</b>, jumlah yang disimpan macronya. <br>Hasil akhirnya muncul di <b>F1</b>.',
        'Saya sudah mencobanya sejak jam tujuh pagi, dan belum berhasil.'
      ],
      replies: {
        pass: [
          'Totalnya sama dengan hitungan kalkulator saya. Terima kasih.',
          'Ini macro pertama yang saya buat. Maksud saya, yang kita buat berdua.'
        ],
        wrong: 'Angka di F1 belum sama dengan jumlah semua Outstanding. Mohon ambil angkanya dari kolom Outstanding. Setiap angka harus ditambahkan ke total, bukan menggantikan total.'
      }
    },
    '9.2': {
      intro: [
        'Saya perlu bantuan untuk satu macro lagi. Macro ini memberi tanda LATE di kolom D untuk distributor yang telat membayar.',
        'Minggu lalu ada distributor baru di baris paling bawah, dan saya lupa memeriksanya. Jadi macronya harus memeriksa semua baris.',
        '@file',
        'Macronya mengulang langkah yang sama untuk setiap distributor. Ini disebut loop. Yang masih kosong adalah baris kode yang <b>memulai loop-nya</b>.',
        'Mohon loop-nya mulai dari baris 2, yaitu distributor pertama, sampai <b>baris terakhir</b>. Nomor baris terakhirnya sudah dicari oleh macronya, dengan nama lastRow.'
      ],
      replies: {
        pass: [
          'Semua distributor sekarang ada statusnya, dari atas sampai bawah. Terima kasih.',
          'Distributor yang minggu lalu terlewat ternyata sudah telat 95 hari. Hari ini mereka saya telepon.'
        ],
        wrong: 'Hasilnya belum benar. Mohon loop-nya mulai dari baris 2, supaya judul kolom tidak ikut berubah. Selesainya di baris terakhir, supaya tidak ada distributor yang terlewat.'
      }
    },
    '9.3': {
      intro: [
        'Bu Citra dari Bank Kenari baru saja menelepon. Bank Kenari yang memberi pinjaman ke para distributor kita.',
        'Beliau minta pinjaman yang telat <b>lebih dari 90 hari</b> ditandai <b>KOL 3+</b>. Artinya nilai pinjamannya (Kol) 3 atau lebih buruk. Yang telat tepat 90 hari belum termasuk.',
        '@file',
        'Macronya menulis tanda itu di kolom D. Yang masih kosong adalah baris kode <b>If</b>, artinya "kalau". Mohon tulis syaratnya di situ: <br>Days late (jumlah hari telat) lebih dari 90.',
        'Biasanya Bu Citra cukup mengirim pesan. Kalau sampai menelepon, berarti penting.'
      ],
      replies: {
        pass: ['Tiga pinjaman ditandai KOL 3+, sama persis dengan yang dibacakan Bu Citra di telepon. Terima kasih.'],
        wrong: 'Pinjaman yang ditandai KOL 3+ belum tepat. Mohon baris If-nya memeriksa kolom <b>Days late</b>, dan syaratnya lebih dari 90.',
        fixed: 'Untuk daftar hari ini hasilnya benar. Tetapi di daftar bulan lalu, ada pinjaman yang salah ditandai. Mohon syaratnya ditulis telat <b>lebih dari 90</b> hari.'
      }
    },
    '9.4': {
      intro: [
        'Saya mau nama distributor yang telat membayar tertulis jelas di kolom D.',
        'Setiap kali saya minta tim memeriksa distributor yang telat, mereka selalu bertanya, "yang mana, Bu?"',
        '@file',
        'Macronya sudah bisa menemukan distributor yang telat lebih dari 30 hari. Yang masih kosong adalah baris kode untuk mengisi kolom D.',
        'Mohon kolom D diisi <b>nama distributornya</b>, disambung tulisan " - REVIEW". Contohnya <b>CV Kepodang Niaga - REVIEW</b>. Nama di kolom A jangan sampai berubah, ya.'
      ],
      replies: {
        pass: [
          'Kolom D sudah lengkap, dan nama di kolom A tidak berubah. Terima kasih.',
          'Daftarnya sudah saya kirim ke tim. Sekarang mereka bertanya, "harus selesai kapan, Bu?"'
        ],
        wrong: 'Hasilnya belum sesuai. Mohon kolom D diisi nama distributor, disambung " - REVIEW". Nama di kolom A dibiarkan seperti semula.'
      }
    },
    '9.5': {
      intro: [
        'Bu Ratna, direktur keuangan kita, bertanya ada berapa distributor di daftar saya. Saya belum tahu jumlah pastinya.',
        'Daftarnya masih terus bertambah, jadi saya mau macro yang menghitungnya.',
        '@file',
        'Macronya menghitung nama di kolom A dari atas ke bawah, lalu menampilkan jumlahnya di jendela kecil (kotak pesan).',
        'Mohon tulis baris kode yang mengatur kapan macronya berhenti. Macronya baru berhenti <b>kalau kolom A sudah kosong</b>, yaitu di bawah nama terakhir.',
        'Waktu Bu Ratna bertanya, saya menjawab "beberapa". Sampai sekarang beliau masih berdiri di depan meja saya.'
      ],
      replies: {
        pass: [
          'Jumlahnya muncul di kotak pesan, dan angkanya benar. Terima kasih.',
          'Sudah saya sampaikan ke Bu Ratna. Beliau bilang "Ok", lalu kembali ke ruangannya.'
        ],
        wrong: 'Angka di kotak pesan tidak sama dengan jumlah distributor di kolom A. Mohon macronya terus menghitung, dan baru berhenti kalau kolom A sudah kosong.'
      }
    },
    '9.6': {
      intro: [
        'Boleh saya minta satu warna di daftar ini? Distributor yang sudah lama telat membayar harus langsung terlihat.',
        'Dulu saya menandainya di kertas dengan spidol kuning. Lalu meja saya dirapikan orang, dan kertasnya hilang.',
        '@file',
        'Macronya sudah bisa menemukan distributor yang telat lebih dari 90 hari. Yang masih kosong adalah baris kode untuk memberi warna.',
        'Mohon <b>namanya</b> di kolom A diberi warna <b>kuning</b>. Kolom lain dibiarkan seperti semula.'
      ],
      replies: {
        pass: [
          'Semua yang telat lebih dari 90 hari sekarang namanya kuning. Terima kasih.',
          'Sekarang daftarnya ada di Excel, jadi tidak bisa hilang waktu meja saya dirapikan.'
        ],
        wrong: 'Warnanya belum tepat. Mohon yang diberi warna kuning hanya <b>nama</b> distributor di kolom A, di baris yang telat lebih dari 90 hari.'
      }
    },
    '9.7': {
      intro: [
        'Selama ini macro kita baru dicoba di dalam chat ini. Sekarang saya mau melihatnya jalan di aplikasi <b>Excel</b>.',
        'Kalau berhasil, setiap Senin saya tidak perlu lagi menandai distributor yang telat satu per satu.',
        '@file',
        'Mohon download file ini, lalu tambahkan macro <b>MarkLate</b> di Excel. Kodenya ada di penjelasan Mbak Sari, jadi tinggal disalin.',
        'Setelah macronya dijalankan, kolom D berisi <b>LATE</b> kalau telatnya lebih dari 30 hari, selain itu <b>OK</b>. Mohon filenya disimpan dan dikirim kembali ke saya.',
        'Dulu saya pernah salah menekan tombol, dan printer lantai 4 mencetak dua jam tanpa henti. Kali ini kabel printernya sudah saya cabut.'
      ],
      replies: {
        pass: [
          'Filenya sudah saya terima, dan semua statusnya benar. Terima kasih.',
          'Waktu melihat hasilnya, saya sampai bilang "wah", padahal saya sedang sendirian.',
          'Kabel printer lantai 4 sudah saya pasang lagi.'
        ],
        wrong: '',
        typed: ''
      },
      rowReply: 'Status {key} di baris {row} sekarang {got}, seharusnya {want}. Mohon cek macronya, lalu jalankan sekali lagi.'
    },
    '9.8': {
      intro: [
        'Macro ini menandai distributor yang telat membayar. Saya mau macronya <b>bertanya ke saya</b> dulu, batas telatnya berapa hari.',
        'Batasnya tidak selalu sama: <br>Bagian penagihan: 30 hari. <br>Auditor, yang memeriksa laporan kita: 60 hari. <br>Bank: 90 hari.',
        'Hari ini saja saya sudah sebelas kali mengganti angkanya di dalam macro.',
        '@file',
        'Mohon tulis baris kode yang masih kosong. Setiap kali macronya dijalankan, harus muncul kotak pertanyaan. Yang telatnya lebih dari angka yang saya ketik di situ mendapat tanda LATE di kolom D.',
        'Kali ini saya akan mengetik <b>60</b>, untuk auditor.'
      ],
      replies: {
        pass: [
          'Kotaknya muncul, saya ketik 60, dan semua yang telat lebih dari 60 hari langsung ditandai. Terima kasih.',
          'Pak Anton dari tim penjualan menyarankan batas 120 hari. Saya coba, dan hasilnya tidak ada distributor yang telat.',
          'Beliau senang sekali. Untuk auditor, batasnya tetap 60.'
        ],
        wrong: 'Saya mengetik 60, tetapi status di kolom D tidak mengikuti batas 60 hari. Mohon angka yang saya ketik disimpan dengan nama limit, karena macronya membaca batasnya dari situ.',
        noask: 'Macronya jalan, tetapi tidak ada kotak untuk mengetik batas harinya. Mohon pakai InputBox, yaitu kotak pertanyaan yang bisa saya isi.',
        fixed: 'Untuk 60 hasilnya benar. Tetapi waktu saya ketik <b>90</b>, statusnya tidak ikut berubah. Mohon batasnya diambil dari angka yang saya ketik.'
      }
    },
    '9.9': {
      intro: [
        'Macro saya tiba-tiba berhenti di tengah jalan. Tugasnya menandai distributor yang telat membayar.',
        'Ternyata ada yang mengetik <b>n/a</b> (tidak ada data) di kolom Days late, padahal isinya harus angka. Excel menampilkan pesan "Type mismatch", artinya jenis isinya salah.',
        '@file',
        'Mohon tulis baris kode If yang masih kosong. Tugasnya memeriksa dulu, apakah isi Days late memang angka.',
        'Kalau bukan angka, kolom D ditulis <b>CHECK</b>, lalu macronya <b>tetap lanjut ke baris berikutnya</b>. Bagian ini sudah saya tulis.',
        'Bukan saya yang mengetik n/a itu.'
      ],
      replies: {
        pass: [
          'Macronya jalan sampai baris terakhir, dan baris yang berisi n/a ditandai CHECK. Terima kasih.',
          'Saya sudah tahu siapa yang mengetik n/a itu.'
        ],
        wrong: 'Isi kolom D belum benar. CHECK hanya untuk baris yang isi Days late-nya bukan angka. Baris lain tetap LATE atau OK.',
        stopped: 'Macronya berhenti lagi di tengah jalan. Pesan dari Excel: <b>{stop}</b>. Mohon isi Days late diperiksa dulu sebelum dipakai sebagai angka.'
      }
    },
    '9.10': {
      intro: [
        'Bagian penagihan minta <b>total Outstanding</b>, yaitu sisa utang, dari semua distributor yang telat lebih dari 30 hari. Macro ini menghitungnya di <b>F1</b>.',
        'Masalahnya, di kolom Days late masih ada isian n/a, bukan angka. Kalau isian itu dilewati, totalnya bisa salah tanpa ada yang tahu.',
        '@file',
        'Jadi kali ini macronya harus berhenti dan memberi tahu saya <b>baris berapa</b> yang salah. Pesannya sudah saya tulis di bagian bawah macro. Bagian itu namanya <b>BadValue</b>.',
        'Mohon tulis baris kode yang masih kosong. Isinya: <br>Kalau ada error, macronya lompat ke bagian BadValue.'
      ],
      replies: {
        pass: [
          'Macronya berhenti dan menampilkan pesan, "Row 6 is not a number: n/a". Artinya isi baris 6 bukan angka. Bagian penagihan tidak jadi menerima total yang salah. Terima kasih.',
          'Tadi saya ke meja orang yang mengetik n/a. Saya belum bicara, beliau sudah minta maaf.'
        ],
        wrong: 'F1 tetap menampilkan total, padahal baris 6 berisi n/a dan saya tidak diberi tahu. Kalau ada error, mohon macronya lompat ke BadValue, jangan dilewati.',
        stopped: 'Yang muncul masih kotak error dari Excel: <b>{stop}</b>. Saya perlu pesan yang saya tulis sendiri. Mohon macronya lompat ke BadValue kalau ada error.'
      }
    },
    '9.11': {
      intro: [
        'Minggu depan saya cuti tiga hari. Selama saya pergi, tim saya yang menandai distributor yang telat membayar.',
        'Mereka tidak berani membuka kode macro, jadi mereka perlu tombol yang tinggal diklik.',
        '@file',
        'Ada dua langkah di <b>Excel</b>: <br>Pertama, mohon tambahkan macro MarkLateBy. Kodenya ada di penjelasan Mbak Sari, jadi tinggal disalin. <br>Kedua, buatkan <b>tombol</b> di sheet-nya untuk menjalankan macro itu.',
        'Setelah itu mohon klik tombolnya sekali. Waktu macronya bertanya batas telatnya, ketik <b>90</b>, batas dari bank. Simpan, lalu kirim kembali ke saya.',
        'Terakhir kali saya cuti dua tahun lalu, jadi saya sedikit gugup.'
      ],
      replies: {
        pass: [
          'Filenya sudah saya terima. Yang telat lebih dari 90 hari hanya CV Kepodang Niaga, sama dengan catatan bank. Terima kasih.',
          'Saya cuti ke rumah kakak saya di Solo. Laptopnya saya tinggal di kantor.',
          'HP saya tetap aktif. Mudah-mudahan tidak ada yang perlu menelepon.'
        ],
        wrong: '',
        typed: ''
      },
      rowReply: 'Status {key} di baris {row} sekarang {got}, seharusnya {want}. Mohon klik tombolnya sekali lagi, lalu ketik 90 di kotak pertanyaannya.',
      after: 'Berikutnya bab 10, laporan akhir. Data penjualan Rasa Kenari sama data telat bayar Bank Kenari kita gabungin, jadi satu daftar peringatan'
    },
    '10.1': {
      intro: [
        { sys: 'Citra membuat grup Rasa Kenari x Bank Kenari' },
        'Selamat pagi. Di grup ini kita mencari distributor yang mulai kesulitan membayar pinjamannya, supaya bisa dibantu lebih awal.',
        'Tandanya ada dua: <br>Penjualannya turun. Datanya dari kantor Anda, Rasa Kenari. <br>Pembayarannya makin telat. Datanya dari kami, Bank Kenari.',
        '@file',
        '<b>@{name}</b>, kita mulai dari penjualan. Mohon hitung penjualan tiap distributor <b>naik atau turun berapa %</b>, dari kolom <b>Net May (Rp)</b> ke <b>Net Oct (Rp)</b>.',
        'Persennya dihitung dari penjualan Mei. Hasilnya di kolom <b>F</b>, semua baris. Kalau turun, angkanya minus.',
        { who: 'anton', t: 'Selamat pagi, tim sales...' },
        { who: 'lestari', t: 'Pak Anton, ini bukan grup sales. Ini grup dengan bank.' },
        { who: 'anton', t: 'Oh, selamat pagi, bank...' }
      ],
      replies: {
        pass: [
          'Terima kasih. Tiga distributor yang penjualannya turun paling tajam: Srigunting, Tekukur, dan Pipit.',
          { who: 'anton', t: 'Itu cuma musiman, Bu. Nanti juga naik lagi...' },
          'Baik, Pak. Kita cocokkan dengan data pinjamannya.'
        ],
        frozen: 'Penjualan Oktober satu distributor baru saja dikoreksi, tetapi persennya tidak ikut berubah. Mohon rumus di setiap baris mengambil penjualan Mei dan Oktober dari baris itu.',
        typed: 'Persennya diketik langsung, jadi tetap sama walaupun datanya berubah. Mohon pakai rumus.'
      },
      traps: {
        flipped: 'Penjualan UD Srigunting Utama terbaca <b>naik</b> sekitar 400%, padahal sebenarnya turun. Rumusnya terbalik. Mohon Oktober dibagi Mei, lalu dikurangi 1.',
        rupiah: 'Ini selisihnya dalam rupiah, yaitu Oktober dikurangi Mei. Mohon dibagi lagi dengan penjualan Mei, supaya menjadi <b>%</b>.'
      }
    },
    '10.2': {
      intro: [
        'Penjualannya udah dihitung. Sekarang giliran data dari bank: distributor mana yang bayar pinjamannya makin telat',
        'Kalau penjualannya turun dan bayarnya makin telat, kemungkinan distributor itu lagi kesulitan',
        '@file',
        '<b>@{name}</b>, tolong hitung Days late (jumlah hari telat) tiap distributor <b>nambah berapa hari</b>, dari <b>Mei</b> ke <b>Oktober</b>',
        'Hasilnya taruh di kolom F, semua baris ya. Kalau makin telat, angkanya positif',
        { who: 'lestari', t: 'Saya sudah bisa menebak satu distributor yang makin telat. Namanya nanti saja.' }
      ],
      replies: {
        pass: [
          'Nah, kelihatan. Ada tiga distributor yang telatnya nambah jauh: Kepodang, Pipit, dan Srigunting. Kedasi Prima juga nambah, tapi nggak sebanyak itu',
          { who: 'lestari', t: 'Kepodang. Itu yang saya tebak tadi.' },
          { who: 'lestari', t: 'Surat pengingat untuk Kepodang sudah kami buat sejak awal Agustus. Pak Anton yang bertugas mengantarkannya.' },
          { sys: '4 menit kemudian' },
          { who: 'anton', t: 'Suratnya masih di mobil saya...' }
        ],
        frozen: 'Tadi pagi ada distributor yang makin telat, tapi angkanya di kolom F nggak ikut berubah. Tolong rumus di tiap baris ambil hari telatnya dari baris itu ya',
        typed: 'Angkanya diketik manual, padahal hari telatnya berubah tiap malam. Tolong pakai rumus ya'
      },
      traps: {
        flipped: 'Pipit dan Srigunting kelihatan telatnya <b>berkurang</b> 95 hari, padahal makin telat. Rumusnya kebalik, tolong diganti jadi Oktober dikurangi Mei'
      }
    },
    '10.3': {
      intro: [
        { who: 'dimas', t: 'Bu Citra, ada tiga distributor yang penjualannya turun dan bayarnya juga makin telat' },
        { who: 'anton', t: 'Mungkin cuma kebetulan...' },
        'Supaya tidak menebak-nebak, kita pakai satu aturan. Distributor yang ditandai akan dihubungi lebih dulu.',
        '@file',
        '<b>@{name}</b>, kolom F di file ini masih kosong. Mohon diisi <b>WARNING</b> atau <b>OK</b>, semua baris.',
        'WARNING kalau dua-duanya terpenuhi: <br>Penjualannya turun <b>lebih dari 10%</b>. <br>DAN telatnya di Oktober <b>lebih dari 30 hari</b>. <br>Selain itu OK.',
        'Turun tepat 10% atau telat tepat 30 hari masih OK.'
      ],
      replies: {
        pass: [
          'Terima kasih. Yang mendapat WARNING ada tiga distributor: Kepodang, Pipit, dan Srigunting. Sisanya OK.',
          { who: 'anton', t: 'Baik, nanti saya telepon mereka satu per satu...' }
        ],
        frozen: 'CV Nuri Makmur sekarang telat 35 hari, dan penjualannya turun 19%. Seharusnya sudah WARNING. Mohon rumusnya memeriksa penjualan dan hari telat di setiap baris.',
        typed: 'WARNING dan OK-nya diketik langsung, jadi tidak akan berubah kalau ada distributor yang sudah membayar. Mohon pakai rumus.'
      },
      traps: {
        or: 'CV Tekukur Rejeki dan UD Kedasi Prima ikut menjadi WARNING, padahal masing-masing hanya memenuhi satu syarat. Syaratnya harus terpenuhi <b>dua-duanya</b>. Di rumus Excel, itu ditulis dengan AND.',
        onlylate: 'UD Kedasi Prima menjadi WARNING karena telat, padahal penjualannya naik 26%. <b>Penjualannya juga harus turun</b>, jadi mohon tambahkan syarat itu.'
      }
    },
    '10.4': {
      intro: [
        'Aku lagi bikin slide buat rapat komite. Komite itu yang mutusin soal pinjaman di bank',
        'Mereka mau lihat satu angka dulu: ada berapa distributor yang kena WARNING, artinya yang berisiko',
        '@file',
        'Tolong hitung <b>ada berapa</b> distributor yang memenuhi dua syarat ini: <br>Penjualannya turun lebih dari 10%. <br>Telatnya di Oktober lebih dari 30 hari',
        'Pakai satu rumus aja di <b>B2</b>, tanpa kolom tambahan. Soalnya filenya dibuka waktu rapat, jadi harus rapi',
        'Aku udah nawarin bikin grafik juga, tapi kata Bu Citra nggak usah'
      ],
      replies: {
        pass: [
          'Jawabannya {value}, udah aku taruh di slide pertama. Isinya cuma angka itu, jadi kelihatan sepi banget',
          'Makanya grafiknya tetap aku masukin di slide 2. Ukurannya kecil kok'
        ],
        frozen: 'Tadi pagi data dua distributor berubah, tapi angka di B2 masih sama. Tolong rumusnya baca langsung kolom penjualan dan kolom hari telat ya',
        typed: 'Isi B2 itu angka yang diketik, belum ada rumusnya. Tolong jadiin rumus ya, soalnya datanya masih bisa berubah'
      },
      traps: {
        onlylate: 'Angka {value} itu semua distributor yang telat lebih dari 30 hari. Yang aku butuh cuma yang <b>penjualannya turun juga</b>, lebih dari 10%'
      }
    },
    '10.5': {
      intro: [
        'Saya perlu daftar nama distributor yang kena WARNING, artinya yang berisiko...',
        'Mau saya datangi satu per satu, sebelum bank yang menghubungi mereka...',
        '@file',
        'Tolong tampilkan <b>nama</b> semua distributor yang memenuhi dua syarat ini: <br>Penjualannya turun lebih dari 10%. <br>Telatnya di Oktober lebih dari 30 hari...',
        'Rumusnya cukup satu, di <b>G5</b>. Nama-namanya nanti muncul sendiri ke bawah, dan ikut berubah kalau datanya berubah...',
        'Kalau tidak ada yang cocok, isinya <b>None</b>. Mudah-mudahan bulan depan tidak ada... Terima kasih, Anton'
      ],
      replies: {
        pass: [
          'Ketemu tiga nama, terima kasih. Mereka di Semarang, Malang, dan Palembang, jadi tiketnya saya pesan sekarang...',
          'Saya kenal mereka sudah dua puluh tahun. Yang di Semarang tadi saya telepon, malah bertanya saya mau makan apa...',
          'Saya sudah minta Bu Citra mengganti kata WARNING jadi "perlu disapa". Beliau bilang tidak bisa...'
        ],
        frozen: 'Datanya sudah berubah, tapi daftar namanya masih sama. Tolong rumusnya membaca langsung kolom penjualan dan kolom hari telat ya...',
        typed: 'Namanya diketik, jadi daftarnya tetap sama walaupun datanya berubah. Tolong pakai rumus ya...'
      },
      traps: {
        onlylate: 'Daftar ini berisi semua yang telat. Tolong pilih yang <b>penjualannya juga turun</b>, lebih dari 10%...'
      }
    },
    '10.6': {
      intro: [
        'Jam empat sore ini ada rapat komite kredit, yang memutuskan soal pinjaman. Mereka perlu file <b>Excel</b> yang menunjukkan distributor mana yang berisiko.',
        'Komite tidak ikut di chat ini, jadi hasilnya harus ada di dalam file.',
        '@file',
        'Mohon download filenya, lalu isi kolom <b>F</b> dengan <b>WARNING</b> atau <b>OK</b>. Tulis satu rumus untuk distributor pertama, lalu salin ke bawah.',
        'WARNING kalau dua-duanya terpenuhi: <br>Penjualannya turun <b>lebih dari 10%</b>. <br>DAN telatnya di Oktober <b>lebih dari 30 hari</b>. <br>Selain itu OK.',
        'Setelah selesai, mohon disimpan dan dikirim kembali ke saya.'
      ],
      replies: {
        pass: [
          'Terima kasih, filenya sudah diterima komite. Tiga distributor yang WARNING sudah saya telepon. Semuanya mengangkat, dan semuanya masih bisa dibantu.',
          'Di slide kedua rapat itu ternyata ada grafik kecil buatan Dimas. Di bawahnya tertulis "sesuai arahan Bu Citra", padahal saya tidak pernah meminta grafik.',
          'Tulisan itu sudah saya ganti dengan nama Dimas.'
        ],
        wrong: '',
        typed: 'WARNING dan OK-nya diketik, belum ada rumusnya. Kalau bulan depan datanya berubah, isinya jadi salah. Mohon pakai satu rumus yang disalin ke bawah.'
      },
      rowReply: '{key} di baris {row} tertulis {got}, seharusnya {want}. Mohon cek kedua syaratnya di baris itu.'
    },
    '11.1': {
      intro: [
        'Pagi {name}! Saya lagi nyusun laporan akhir tahun gudang. Saya perlu tahu nilai setiap penjualan dari Oktober sampai Desember (Q4), dalam rupiah',
        'Filenya ada dua: <br><b>penjualan_q4.xlsx</b>: daftar penjualannya. <br><b>master_produk.xlsx</b>: daftar harganya, yang sering diganti marketing',
        '@file',
        'Tolong isi kolom <b>E</b> untuk semua baris ya. Rumusnya: <br><b>Cartons × harga per karton</b>',
        'Cari harganya pakai kode barang (SKU). Di master_produk.xlsx, harga per karton ada di kolom ke-4'
      ],
      replies: {
        pass: [
          'Siap, nilainya udah keluar di semua baris. Nanti kalau ada harga yang berubah, saya cukup ganti satu angka di master_produk.xlsx',
          'Ternyata lebih dari separuh nilainya dari sabun. Kopi di urutan kedua',
          'Yoga, yang ngurus promosi kopi, udah saya kasih tahu. Dia langsung bikin slide, judulnya "Kopi juara dua"'
        ],
        frozen: 'Marketing barusan ganti 3 harga di master_produk.xlsx, tapi kolom E masih pakai harga lama. Rumusnya harus ngambil harga langsung dari file itu ya',
        typed: 'Angka ini diketik, jadi nggak ikut berubah kalau harganya diganti. Tolong pakai rumus yang ngambil harga dari master_produk.xlsx'
      },
      traps: {
        price: 'Rp {value} itu baru harga 1 karton. Tolong dikali <b>Cartons</b> di kolom D, supaya jadi nilai satu baris',
        col: 'Semua baris jadi #VALUE!, soalnya yang diambil kolom ke-3, <b>Category</b>, dan isinya tulisan. Harganya ada di kolom ke-<b>4</b>',
        nodollar: 'Di baris-baris bawah muncul #N/A. Waktu rumusnya disalin ke bawah, tabel harganya ikut geser. Kunci tabelnya pakai tanda <b>$</b> ya, jadi $A$5:$D$16'
      }
    },
    '11.2': {
      intro: [
        'Aku lagi nyelesaiin laporan penjualan tiga bulan terakhir (Q4). Aku butuh nilai penjualan yang udah dipotong diskon, namanya angka <b>net</b>',
        'Tahun lalu aku salah kirim angka yang belum dipotong diskon, sampai harus bikin email minta maaf',
        '@file',
        'Tolong isi kolom <b>E</b> untuk semua baris. Rumusnya: <br><b>Cartons × harga per karton × (1 − diskon % ÷ 100)</b>. <br>Jadi kalau diskonnya 3%, yang dihitung tinggal 97%',
        'Harga dan diskonnya ada di file lain, master_produk.xlsx. Diskonnya beda tiap kategori barang',
        'Ada dua langkah: <br>Pertama, cari kode barangnya (SKU) di sheet <b>Produk</b>. Kolom ke-3 kategori, kolom ke-4 harga per karton. <br>Kedua, cari kategori itu di sheet <b>Diskon</b>. Diskonnya di kolom ke-2, dan angka 3 artinya 3%'
      ],
      replies: {
        pass: [
          'Makasih! Baris pertama Rp {value}, udah dipotong diskon Coffee 3%. Sama persis dengan hitungan di kalkulatorku',
          'Laporannya langsung aku kirim. Bu Ratna, direktur keuangan kita, bales, "Siapa yang buat."',
          'Aku jawab kamu yang buat. Sekalian aku ngaku, laporan yang dulu aku hitung manual tiap hari Minggu',
          'Beliau bales, "Saya tahu. Filenya selalu tersimpan hari Minggu."'
        ],
        frozen: 'Tadi pagi diskonnya diganti, Coffee jadi 4% dan Sambal jadi 1%, tapi kolom E masih pakai yang lama. Tolong ambil diskonnya dari sheet Diskon, jangan diketik di rumus',
        typed: 'Angka ini diketik ya? Diskonnya masih sering diganti dan angka ini nggak akan ikut, jadi tolong pakai rumus'
      },
      traps: {
        nodiv: 'Hasilnya jadi Rp {value}, di bawah nol. Angka <b>3</b> di sheet Diskon artinya 3%, jadi harus <b>dibagi 100</b> dulu sebelum dipotong',
        gross: 'Rp {value} itu nilai sebelum dipotong diskon. Aku butuh nilai yang <b>udah</b> dipotong diskon kategori, diskonnya ada di sheet Diskon',
        sku: 'Hasilnya #N/A, artinya nggak ketemu. Sheet Diskon cuma punya nama <b>kategori</b>, misalnya Coffee, bukan SKU. Cari kategorinya di sheet Produk dulu, baru cari diskonnya',
        brackets: 'Rp {value} itu hampir sama dengan nilai sebelum diskon. Tolong kasih tanda kurung di <b>(1 − diskon ÷ 100)</b>, supaya bagian itu dihitung dulu, baru dikalikan'
      }
    },
    '11.3': {
      intro: [
        'Selamat pagi. Ada distributor yang ingin memperpanjang pinjamannya di bank kami. Sebelum itu, saya perlu tahu apakah barang yang mereka jual memang laku.',
        'Mereka menjual barang dari kantor Anda, Rasa Kenari. Filenya ada dua: <br><b>penjualan_q4.xlsx</b>: penjualannya di Q4. <br><b>buku_pinjaman.xlsx</b>: daftar pinjaman bank kami.',
        '@file',
        'Nomor pinjamannya saya tulis di <b>B1</b> file penjualan. Ada dua langkah: <br>Pertama, cari nomor itu di buku pinjaman, kolom Facility. Nama distributornya ada di kolom sebelahnya. <br>Kedua, tulis <b>total Cartons</b> yang dijual distributor itu di <b>B2</b>.',
        'Mohon satu rumus saja, karena nomor di B1 akan saya ganti-ganti.',
        'Rekan saya Felix bilang barang mereka laku. Menurut Felix semua barang laku, jadi saya cek sendiri.'
      ],
      replies: {
        pass: [
          'Terima kasih. Distributor ini telat membayar 75 hari, tetapi masih menjual {value} karton di Q4. Jadi barangnya laku, hanya pembayarannya yang terlambat.',
          'Berarti kali ini Felix benar. Mohon jangan disampaikan ke dia.'
        ],
        frozen: 'B1 saya ganti menjadi F114, tetapi totalnya salah. Mohon nama distributornya dicari dari nomor di B1 dengan VLOOKUP. Lalu SUMIF-nya mencakup semua baris penjualan, dari baris 5 sampai 22.',
        typed: 'Angka ini diketik, jadi hanya benar untuk satu pinjaman. Masih ada 13 pinjaman lain yang perlu saya cek, jadi mohon pakai rumus yang membaca B1.'
      },
      traps: {
        col: 'Hasilnya {value} karton, padahal distributor ini punya penjualan. Yang dicari harus <b>nama</b> distributor, yaitu kolom <b>2</b> di buku pinjaman. Di SUMIF, kolom kartonnya, <b>D5:D22</b>, ditulis paling akhir.',
        dates: 'Hasilnya {value} karton, karena yang dijumlahkan <b>tanggal</b> di kolom A. Mohon diganti dengan Cartons di kolom <b>D</b>.',
        count: 'Angka {value} itu banyaknya <b>baris</b> penjualan mereka. Yang saya perlukan jumlah <b>Cartons</b> di baris-baris itu.',
        name: 'Pinjaman F111 memang milik {value}, tetapi itu baru namanya. Masukkan nama itu ke SUMIF, lalu jumlahkan <b>Cartons</b>-nya.'
      }
    },
    '11.4': {
      intro: [
        'Siang {name}. Tim Area Sales harus membayar komisi distributor untuk Q4. Tolong bantu hitung ya, para distributor sudah banyak yang tanya...',
        'Filenya ada dua, cari pakai nama distributornya ya: <br><b>ringkasan_q4.xlsx</b>: penjualan bersihnya, kolom Net Q4. <br><b>target_2026.xlsx</b>: targetnya, kolom Q4 target',
        '@file',
        'Pertama, hitung penjualannya berapa persen dari target, namanya pencapaian: <br><b>Net Q4 ÷ target Q4 distributor itu</b>',
        'Kedua, ubah pencapaian itu jadi persen komisi: <br>Minimal 120% = 5%. <br>Minimal 100% = 3%. <br>Minimal 80% = 1%. <br>Kurang dari 80% = 0. <br>Yang tepat di batas sudah <b>masuk</b>, jadi tepat 120% dapat 5%',
        'Terakhir, hitung rupiahnya dari persen komisi itu: <br><b>Net Q4 × persennya</b>. <br>Tolong isi di kolom <b>C</b> untuk semua distributor ya...',
        'Ada 3 distributor yang pencapaiannya tepat di batas. Kalau komisi mereka salah, saya yang ditelepon... Terima kasih, Anton'
      ],
      replies: {
        pass: [
          'Terima kasih, sudah benar semua. Ada 11 distributor yang dapat komisi di Q4...',
          'Yang tepat di batas juga sudah pas: UD Jalak Sentosa, UD Murai Niaga, dan CV Rangkong Lestari. Berarti tidak ada yang telepon saya...',
          { sys: '30 menit kemudian' },
          'Ternyata ada juga yang telepon. Cuma mau bilang terima kasih, tapi lamanya 20 menit...'
        ],
        frozen: 'Penjualan CV Kutilang Abadi bertambah, dan ada 1 target yang dikoreksi. Kolom komisinya belum ikut berubah, jadi tolong rumusnya ambil dari kedua file itu ya...',
        typed: 'Ini diketik satu per satu ya. Kalau targetnya berubah, angkanya jadi salah semua, jadi tolong pakai rumus ya...'
      },
      traps: {
        order: 'CV Nuri Makmur pencapaiannya 132%, tapi cuma dapat 1%, karena batas 80% dicek duluan. Tolong dicek dari yang paling tinggi: <b>120%</b>, lalu 100%, lalu 80%...',
        edge: 'UD Jalak Sentosa pencapaiannya tepat 120%, tapi cuma dapat 3%. Aturannya <b>minimal</b> 120%, jadi tolong pakai <b>&gt;=</b>, artinya lebih dari atau sama dengan...',
        rate: 'Isinya 0.05 dan 0.03, artinya 5% dan 3%. Itu baru persen komisinya. Tolong dikalikan <b>Net Q4</b> di kolom B, supaya jadi rupiah...',
        flipped: 'CV Tekukur Rejeki cuma mencapai 60% dari target, tapi dapat persen yang paling tinggi. Pembagiannya terbalik, seharusnya <b>net ÷ target</b>...'
      }
    },
    '11.5': {
      intro: [
        'Selamat siang, {name}. Di bagian saya, Credit Control, ada sepuluh order baru, semuanya bertuliskan "urgent". Saya perlu memutuskan mana yang boleh dikirim.',
        'Distributor membeli barang kita dengan pinjaman dari Bank Kenari, jadi pinjamannya saya cek dulu. Filenya ada dua: <br><b>persetujuan_order.xlsx</b>: daftar order barunya. <br><b>buku_pinjaman.xlsx</b>: catatan pinjaman dari bank.',
        '@file',
        'Cari nama distributornya di kolom B buku pinjaman. Di sebelahnya ada: <br>Batas pinjaman (Limit). <br>Sisa utang (Outstanding). <br>Hari telat membayar (Days late).',
        'Tulis <b>HOLD</b> (ditahan) kalau salah satu ini terjadi: <br>Distributornya <b>telat lebih dari 60 hari</b>. <br>ATAU sisa utangnya <b>ditambah order ini</b> menjadi <b>lebih dari limitnya</b>.',
        'Kalau bukan HOLD, lihat telatnya: <br>Telat 0 hari = <b>APPROVE</b> (boleh dikirim). <br>Selain itu = <b>REVIEW</b> (diperiksa dulu).',
        'Mohon tulis keputusannya di kolom <b>C</b> daftar order, untuk semua baris, dengan huruf besar.'
      ],
      replies: {
        pass: [
          'Empat order saya tahan, tiga boleh langsung dikirim, dan tiga lagi saya periksa dulu. Terima kasih.',
          'Pak Anton dari Area Sales sudah menelepon. Beliau bertanya apakah CV Bangau Sejahtera bisa REVIEW saja, karena pemiliknya orang baik.',
          'Saya jawab, aturan kita hanya menanyakan telatnya berapa hari. Jawabannya 75.'
        ],
        frozen: 'Di buku pinjaman yang baru, UD Seriti Jaya sudah telat 65 hari, tetapi di kolom C masih REVIEW. Mohon rumusnya selalu membaca buku pinjaman.',
        typed: 'Keputusan ini diketik, jadi tidak ikut berubah kalau bank memperbarui buku pinjamannya. Mohon dibantu dengan rumus.'
      },
      traps: {
        and: 'UD Cucak Berkah tertulis APPROVE, padahal dengan order ini utangnya melewati limit sebesar Rp 1,000,000. Satu syarat saja sudah cukup untuk HOLD, jadi mohon pakai <b>OR</b>, bukan AND.',
        noorder: 'UD Srigunting Utama tertulis APPROVE. Padahal sebelum mencapai limit hanya tersisa Rp 1,500,000, dan order ini Rp 2,000,000. Mohon sisa utangnya ditambah <b>order ini</b> di kolom B dulu, baru dibandingkan dengan limit.',
        swap: 'CV Nuri Makmur telat 0 hari, tetapi tertulis REVIEW. APPROVE dan REVIEW-nya tertukar. <b>Telat 0 hari</b> itu APPROVE, dan sisanya REVIEW.',
        atlimit: 'CV Kutilang Abadi tertulis HOLD, padahal utangnya menjadi tepat Rp 50,000,000, sama dengan limitnya. HOLD hanya kalau <b>lebih dari</b> limit, jadi mohon pakai <b>&gt;</b>, bukan &gt;=.'
      }
    },
    '11.6': {
      intro: [
        'Setiap akhir tahun, bank kami memberi rapor untuk setiap pinjaman. Angkanya disebut Kol, dari 1 (paling baik) sampai 5 (paling buruk).',
        'Mohon dibantu menghitung Kol untuk semua pinjaman di <b>buku_pinjaman.xlsx</b>.',
        '@file',
        'Tulis Kol-nya di kolom <b>H</b>, untuk semua baris. Dasarnya hari telat di kolom E.',
        'Aturannya, menurut hari telatnya: <br>0 hari = <b>1</b>. <br>1 sampai 90 hari = <b>2</b>. <br>91 sampai 120 hari = <b>3</b>. <br>121 sampai 180 hari = <b>4</b>. <br>Lebih dari 180 hari = <b>5</b>.',
        'Pinjaman dengan huruf <b>Y</b> di kolom F aturannya sedikit beda. Cicilannya pernah diringankan (direstrukturisasi), jadi Kol-nya <b>paling baik 2</b>, tidak bisa 1.',
        'Contoh untuk pinjaman dengan huruf Y: <br>Telat 0 hari = 2, bukan 1. <br>Telat 130 hari = tetap 4.'
      ],
      replies: {
        pass: [
          'Terima kasih, sudah benar. Pinjaman F104 dibayar tepat waktu, tetapi pernah direstrukturisasi, jadi Kol-nya 2.',
          'Setiap tahun ada saja yang bertanya kenapa bukan 1. Tahun ini pertanyaannya datang dalam lima menit.'
        ],
        frozen: 'Semalam CV Nuri Makmur menjadi telat 31 hari dan UD Pipit Karya direstrukturisasi, jadi keduanya seharusnya 2. Mohon rumusnya membaca kolom E dan F di setiap baris.',
        typed: 'Angka ini diketik, padahal hari telatnya berubah setiap hari. Mohon pakai rumus, supaya Kol-nya ikut berubah.'
      },
      traps: {
        noflag: 'Pinjaman F104 tertulis 1, padahal di kolom F ada huruf Y, artinya pernah <b>direstrukturisasi</b>. Mohon tambahkan aturan itu, supaya Kol-nya paling baik 2.',
        min: 'Pinjaman F107 telat 130 hari, jadi seharusnya 4, tetapi di sini tertulis 2. Restrukturisasi tidak boleh membuat Kol-nya <b>lebih baik</b>. Ambil angka yang lebih besar, jadi mohon pakai MAX, bukan MIN.',
        strict: 'Pinjaman F102 telat tepat 90 hari dan seharusnya 2. F114 telat tepat 180 hari dan seharusnya 4. Mohon pakai <b>&lt;=</b> di setiap batas, artinya kurang dari atau sama dengan.',
        flat: 'Semua pinjaman yang direstrukturisasi tertulis 2, padahal F114 telat 180 hari dan seharusnya 4. Angka 2 itu <b>paling baiknya</b>. Kalau hari telatnya menghasilkan 3, 4, atau 5, pakai angka itu.'
      }
    },
    '11.7': {
      intro: [
        'Aku lagi bikin laporan akhir tahun soal utang yang telat (memo risiko). Yang baca komite kredit, orang-orang di bank yang mutusin soal pinjaman. Aku perlu totalnya di tiap region',
        'Regionnya ada tujuh, jadi aku butuh satu rumus yang bisa dipakai terus. Filenya ada dua: <br><b>buku_pinjaman.xlsx</b>: data pinjamannya. <br><b>memo_risiko.xlsx</b>: memonya',
        '@file',
        'Di memo, nama regionnya ada di <b>B1</b>, batas hari telatnya di <b>B2</b>, sekarang 30. Isinya aku ganti tiap pindah region, jadi rumusnya harus baca dua cell itu ya',
        'Tolong isi <b>B3</b> dengan <b>total Outstanding</b> (utang yang belum dibayar). Yang dijumlahin: <br>Pinjaman di region itu. <br>Telatnya <b>lebih dari B2 hari</b>. <br>Yang pas B2 hari nggak ikut',
        'Di buku pinjaman: <br>Kolom D: utangnya. <br>Kolom E: hari telatnya. <br>Kolom G: regionnya',
        'Kalau ini beres, malam ini aku bisa makan malam di rumah'
      ],
      replies: {
        pass: [
          'Makasih! Di Jawa Tengah, utang yang telatnya lebih dari 30 hari totalnya Rp {value}. Langsung aku masukin ke memo',
          'Buat region berikutnya aku tinggal ganti dua cell. Jadi bisa pulang cepat',
          'Tapi aku mau bikin satu grafik lagi dulu'
        ],
        frozen: 'B1 udah aku ganti jadi Sulawesi dan B2 jadi 35, tapi totalnya salah. Cek dua hal ya. Rumusnya harus baca B1 dan B2. Tandanya harus <b>"&gt;"</b>, bukan "&gt;=", soalnya yang telatnya pas 35 hari nggak ikut',
        typed: 'Angka ini diketik, jadi nggak berubah waktu B1 aku ganti ke region lain. Tolong pakai rumus yang baca B1 dan B2'
      },
      traps: {
        quoted: 'Hasilnya Rp {value}, padahal CV Kepodang Niaga telat 95 hari dan harusnya masuk. Di dalam tanda petik, B2 cuma dibaca sebagai tulisan. Taruh B2 di luar petik, jadi "&gt;"&amp;B2',
        region: 'Rp {value} itu semua pinjaman di Jawa Tengah, termasuk UD Seriti Jaya yang baru telat 15 hari. Tolong tambahin syarat telatnya <b>lebih dari B2 hari</b>',
        allregions: 'Rp {value} itu yang telat dari semua region. Tolong tambahin syarat region, supaya yang dihitung cuma region di <b>B1</b>',
        limit: 'Rp {value} itu total <b>Limit</b>, batas pinjaman dari bank. Aku butuh utang yang belum dibayar, yaitu <b>Outstanding</b> di kolom D'
      }
    },
    '11.8': {
      intro: [
        { who: 'joko', vn: '0:07', t: 'Bayu, perusahaan pengiriman menaikkan tarifnya. Daftar tarif yang baru dititipkan ke sopir saya.' },
        'Siap Pak. Berarti ongkos kirim tiap penjualan perlu kita hitung lagi pakai tarif yang baru',
        { who: 'nadia', t: 'Mas, tarifnya beda-beda tiap region dan kategori barang. Di file penjualan nggak ada region dan kategorinya' },
        'Adanya di dua file lain: <br><b>target_2026.xlsx</b>: region distributor, nama kolomnya <b>Area</b>. <br><b>master_produk.xlsx</b>: kategori barang, dicari pakai kode barangnya (SKU)',
        '@file',
        '<b>@{name}</b> tolong isi kolom <b>E</b> dengan ongkos kirim, untuk semua baris ya. Rumusnya: <br><b>Cartons × tarif per karton</b>',
        'Tarifnya ada di <b>tarif_kirim.xlsx</b>, dalam rupiah. Ada dua langkah: <br>Pertama, cari <b>Area</b> distributornya di A5:A11, berjajar ke bawah. <br>Kedua, cari <b>kategori</b> barangnya di B4:E4, berjajar ke samping. <br>Tarifnya ada di titik temu baris dan kolom itu'
      ],
      replies: {
        pass: [
          'Siap, ongkos kirimnya udah keluar di semua baris. Datanya dari empat file, rumusnya cukup satu',
          'Ngomong-ngomong, di grup ini ada stiker gambar Pak Joko. Siapa yang bikin? Rapi banget',
          { who: 'nadia', t: 'Aku yang bikin, Mas' },
          { who: 'nadia', st: 'maaf' },
          { who: 'joko', vn: '0:04', t: 'Jangan dihapus, Mbak. Stikernya masih saya pakai.' }
        ],
        frozen: 'Tarif ke Sumatera dan Sulawesi naik lagi tadi pagi, tapi kolom E masih pakai tarif lama. Rumusnya harus baca langsung dari tarif_kirim.xlsx ya',
        typed: 'Angka ini diketik, jadi langsung salah kalau tarifnya naik lagi. Tolong pakai rumus ya'
      },
      traps: {
        approx: 'Kolom E isinya #N/A, soalnya Excel ngira daftar tarifnya urut A sampai Z, padahal nggak. Di rumusnya ada dua MATCH. Tulis <b>,0</b> di akhir masing-masing, supaya yang dicari harus sama persis',
        swap: 'Sebagian baris jadi #REF!, soalnya urutan di INDEX kebalik. Tulis <b>baris</b> dulu, yaitu region, baru <b>kolom</b>, yaitu kategori',
        shift: 'Sebagian baris jadi #VALUE!, soalnya tabel di INDEX ikut ngambil nama region atau nama kategori. Angka tarifnya mulai dari <b>B5</b>, jadi tabelnya $B$5:$E$11',
        rate: 'Rp {value} itu baru ongkos untuk 1 karton, padahal baris pertama ngirim 53 karton. Tolong dikali <b>Cartons</b> di kolom D'
      }
    },
    '11.9': {
      intro: [
        'Selamat sore. Distributor yang telat membayar pinjaman kena denda dari bank. Sebelum menyetujui order lagi, saya perlu tahu denda setiap distributor.',
        'Datanya di <b>buku_pinjaman.xlsx</b>. Sisa utang (Outstanding) ada di kolom D, hari telat di kolom E.',
        '@file',
        'Hari-hari pertama telat belum kena denda, namanya masa tenggang (Grace days). Sekarang 7 hari, jadi telat 15 hari dihitung 8 hari.',
        'Mohon tulis dendanya di kolom <b>H</b>, untuk semua baris. Rumusnya: <br><b>Outstanding × denda per hari telat (%) ÷ 100 × hari telat di luar masa tenggang</b>.',
        'Ada dua aturan lagi: <br>Kalau telatnya masih di dalam masa tenggang, dendanya 0, bukan minus. <br>Kalau dendanya melewati batas tertinggi dari bank (<b>fee cap</b>), tulis sebesar batas itu.',
        'Masa tenggang, persen denda, dan fee cap ada di sheet kedua, <b>Aturan</b>. Mohon diambil dari sana, jangan diketik, karena bank sering mengubahnya.'
      ],
      replies: {
        pass: [
          'Terima kasih. Ada lima distributor yang dendanya sudah sampai batas tertinggi, Rp 5,000,000.',
          'Hari ini CV Kepodang Niaga mendapat tiga kabar: komisi dari Pak Anton, denda dari bank, dan order yang ditahan. Ketiganya benar.',
          'Barusan Pak Joko, koordinator sopir, bertanya apakah truk ke CV Kepodang Niaga boleh berangkat. Biasanya saya baru tahu setelah truknya jalan.'
        ],
        frozen: 'Tadi pagi bank mengubah aturannya: <br>Masa tenggang 5 hari. <br>Denda 0.15% per hari. <br>Denda paling besar Rp 4,000,000. <br>Kolom H masih memakai aturan lama, jadi mohon ketiganya dibaca dari sheet Aturan.',
        typed: 'Denda ini diketik, jadi akan salah begitu bank mengubah aturannya. Mohon dibantu dengan rumus.'
      },
      traps: {
        nomax: 'Denda F101, CV Nuri Makmur, menjadi <b>minus</b> Rp 231,000, padahal mereka tidak telat. Seharusnya 0. Mohon pakai <b>MAX(0, ...)</b>, dan titik-titiknya diisi rumus dendanya.',
        nocap: 'Denda F109, CV Tekukur Rejeki, menjadi Rp 19,107,000, padahal batas tertingginya <b>Rp 5,000,000</b>. Ambil yang lebih kecil dari dua angka itu, dengan <b>MIN</b>.',
        nograce: 'F106, UD Seriti Jaya, telat 15 hari dan semuanya ikut dihitung. Tujuh hari pertama belum kena denda, jadi mohon dikurangi <b>masa tenggang</b> dulu.',
        nodollar: 'Dendanya 0 semua, padahal CV Kepodang Niaga telat 95 hari. Waktu rumusnya disalin ke bawah, cell dari sheet Aturan ikut bergeser. Mohon klik cell itu di rumusnya, lalu tekan <b>F4</b>, supaya terkunci dengan tanda <b>$</b>.'
      }
    },
    '11.10': {
      intro: [
        'Ini permintaan terakhir saya tahun ini. Komite kredit di bank kami menunggu <b>watch list untuk 2027</b>, yaitu daftar distributor yang perlu diawasi tahun depan.',
        'Yang ini dikerjakan di aplikasi <b>Excel</b>. Mohon download dan buka dua file ini: <br><b>ringkasan_q4.xlsx</b>: penjualan bersih, kolom Net Q4. <br><b>buku_pinjaman.xlsx</b>: hari telat (Days late) dan sisa utang (Outstanding).',
        '@file',
        'Setiap distributor diberi tanda. Tulis <b>WATCH</b> kalau keduanya terjadi: <br><b>Telat lebih dari 30 hari</b>. <br>DAN sisa utangnya <b>lebih dari setengah penjualan bersih Q4-nya</b>. <br>Selain itu tulis <b>OK</b>.',
        'Urutan distributor di kedua file berbeda, jadi mohon dicari <b>dengan namanya</b>.',
        'Tulis rumusnya di <b>C5</b> pada ringkasan_q4.xlsx, lalu salin ke bawah sampai <b>C18</b>. WATCH dan OK mohon huruf besar.',
        'Kalau sudah, simpan ringkasan_q4.xlsx dan upload di sini. Setelah itu kita berdua bisa pulang.'
      ],
      replies: {
        pass: [
          'Terima kasih. Enam distributor WATCH dan delapan OK. Daftarnya langsung saya teruskan ke komite.',
          'CV Kutilang Abadi telat 45 hari, tetapi utangnya hanya sekitar sepertiga penjualannya. Jadi tetap OK.',
          'Di lantai saya tinggal satu lampu yang menyala. Sekarang saya matikan. Selamat tahun baru.'
        ],
        wrong: '',
        typed: 'C5 sampai C18 masih diketik, jadi akan salah begitu buku pinjamannya berubah. Mohon tulis satu rumus di C5, lalu salin ke bawah.'
      },
      rowReply: 'Baris {row}, {key}: di sini tertulis {got}, seharusnya {want}. Mohon cari namanya di buku pinjaman, lalu cek lagi hari telat dan sisa utangnya.'
    },
    '12.1': {
      intro: [
        'Kemarin aku yang bayarin dulu makan siang sembilan orang. Sekarang mau aku tagih, tapi aku belum tahu tiap orang utang berapa',
        { who: 'nadia', t: 'Kak, aku cuma punya uang receh 500-an. Boleh dibulatin nggak?' },
        'Boleh, semuanya aku bulatin biar gampang bayarnya',
        '@file',
        '<b>@{name}</b> tolong isi kolom <b>D</b> untuk semua orang ya. Ada tiga langkah: <br>Pertama, harga makanan ditambah <b>service 5%</b> (B1). <br>Kedua, hasilnya ditambah <b>tax 10%</b> (B2), jadi tax-nya dihitung dari harga <b>plus</b> service. <br>Ketiga, bulatkan <b>ke atas</b> ke kelipatan <b>Rp 500</b>. Misalnya 30,030 jadi 30,500',
        'Aku minta tolong kamu soalnya kemarin kamu nggak ikut makan, jadi paling netral'
      ],
      replies: {
        pass: [
          'Makasih! Hitungannya udah aku kirim ke semua orang. Yoga, ayam popnya jadi Rp 49,000 ya',
          { who: 'yoga', t: 'Udah gue transfer' },
          'Belum masuk, Yog',
          { who: 'yoga', t: 'Maksudnya, udah niat' }
        ],
        frozen: 'Aku salah baca struk, jadi service, tax, dan dua harga di sheet udah aku ganti. Kolom D belum ikut berubah, jadi di rumusnya klik cellnya ya, jangan ketik angkanya',
        typed: 'Angka ini diketik ya? Nanti pasti ada yang bilang pesanannya salah catat, jadi tolong pakai rumus biar hasilnya ikut berubah'
      },
      traps: {
        noround: 'Rp {value} itu belum dibulatkan, jadi susah dibayar pakai uang tunai. Tolong bulatkan <b>ke atas</b> ke kelipatan 500',
        flat: 'Utang Yoga jadi 48,500, padahal harusnya 49,000. Tax-nya kena ke <b>service juga</b>, jadi tambahin service dulu, baru tax',
        nearest: 'Utang Mbak Wulan 30,030, tapi di sini dibulatkan jadi 30,000. Pembulatannya harus selalu <b>ke atas</b>, jadi 30,500',
        slid: 'Baris pertama udah benar, tapi baris di bawahnya salah. B1 dan B2 ikut turun waktu rumusnya disalin. Kunci dua-duanya pakai <b>$</b> ya, jadi $B$1 dan $B$2'
      },
      job: [
        'Makan siang sembilan orang',
        'Tika yang bayar dulu. Hitung utang tiap orang, dibulatkan ke atas ke kelipatan 500.'
      ]
    },
    '12.2': {
      intro: [
        'Halo {name}, aku Wulan dari HR. Para manajer minta laporan, tiap orang telat berapa menit',
        'Mesin absen cuma nyatat jam datangnya, di kolom C. Menit telatnya harus kita hitung sendiri',
        '@file',
        'Jam mulai kerja ada di <b>B1</b>. Telat sampai 10 menit masih dimaafkan (toleransi), angkanya di <b>B2</b>',
        'Tolong isi menit telatnya di kolom <b>D</b> untuk semua nama ya. Aturannya: <br>Datang lebih awal = <b>0</b>. <br>Telat, tapi nggak lebih dari toleransi = 0. Telat pas 10 menit juga 0. <br>Telat lebih dari toleransi = <b>semua menit dari jam mulai</b>',
        'Contohnya aku sendiri, telat 11 menit. Isinya 11, bukan 1'
      ],
      replies: {
        pass: [
          'Makasih kak! Laporannya udah aku kirim ke semua manajer. Namaku juga ada di situ',
          'Aturannya, yang telat harus ngobrol dulu sama HR. Jadi nanti sore aku ngobrol sama diriku sendiri'
        ],
        frozen: 'B1 udah aku ganti jadi 08:15 dan B2 jadi 5 menit, tapi kolom D masih pakai aturan lama. Di rumusnya, klik B1 dan B2 ya kak, jangan ketik angkanya',
        typed: 'Ini diketik satu per satu ya kak? Jam datangnya beda tiap hari, jadi tolong pakai rumus biar menitnya langsung terhitung'
      },
      traps: {
        aftergrace: 'Yoga jadi 18 menit, padahal dia datang 28 menit setelah jam mulai. Kalau udah lewat dari toleransi, hitungnya <b>dari jam mulai</b> ya kak',
        nograce: 'Tika jadi 10 menit, padahal itu pas di batas toleransi, jadi harusnya <b>0</b>. Coba pakai IF ya kak. Kalau lewat toleransi, hitung menitnya. Kalau nggak, isinya 0',
        days: 'Telatku jadi 0.01, soalnya Excel nyimpan jam dalam satuan <b>hari</b>. Satu hari itu 1,440 menit, jadi tolong dikali 1,440 ya kak',
        early: 'Bu Ratna jadi {value} menit, soalnya beliau datang lebih awal. Yang datang lebih awal isinya <b>0</b> ya kak'
      },
      job: ['Telat berapa menit', 'Wulan dari HR perlu menit telat tiap orang. Toleransinya 10 menit.']
    },
    '12.3': {
      intro: [
        'Halo kak, aku lagi ngitung uang lembur orang gudang. Awal Januari mereka ngitung stok (stok opname) dua malam. Jam lemburnya harus masuk ke bagian gaji sebelum jam 11',
        'Masalahnya, Asep masuk jam 18:00 dan pulang jam 02:00. Harusnya 8 jam, tapi di sheet jadi <b>minus 16 jam</b>, soalnya pulangnya udah ganti hari',
        '@file',
        'Tolong hitung tiap orang kerja berapa jam, dari In (masuk) sampai Out (pulang). Isi di kolom <b>E</b>, semua baris. Bentuknya angka biasa, misalnya 4.5 untuk empat setengah jam',
        'Kebanyakan pulangnya <b>lewat tengah malam</b>, tapi ada juga yang nggak. Rumusnya harus benar buat dua-duanya',
        'Kata Bayu dari gudang, stoknya ketemu semua. Asep juga ketemu, lagi tidur di atas kardus mi'
      ],
      replies: {
        pass: [
          'Jam lemburnya udah masuk ke bagian gaji, dan ini belum jam 10. Makasih kak!',
          'Asep titip makasih. Katanya, kardus yang paling empuk itu mi goreng'
        ],
        frozen: 'Jam pulang Asep udah aku ganti jadi 03:00, dan jam masuk Slamet jadi 18:00. Tapi kolom E belum ikut berubah. Rumusnya harus baca kolom In dan Out di tiap baris ya kak',
        typed: 'Ini jamnya dihitung sendiri ya kak? Biasanya masih ada yang minta jamnya dikoreksi, jadi tolong pakai rumus biar hasilnya ikut berubah'
      },
      traps: {
        negative: 'Asep masih {value} jam, soalnya jam pulangnya udah <b>ganti hari</b>. Coba pakai MOD kak, itu bisa ngitung jam yang lewat tengah malam',
        abs: 'Asep jadi {value} jam, padahal masuk 18:00 dan pulang 02:00 itu cuma <b>8 jam</b>. Jangan cuma dihilangkan tanda minusnya, coba pakai MOD ya kak',
        days: 'Asep jadi {value}, soalnya Excel nyimpan jam dalam satuan hari. Satu hari itu 24 jam, jadi tolong dikali 24 ya kak, biar jadi <b>jam</b>'
      },
      job: ['Lembur lewat tengah malam', 'Masuk 18:00, pulang 02:00. Di sheet hasilnya minus 16 jam.']
    },
    '12.4': {
      intro: [
        'Halo kak, ini Reza dari sales Bandung. Ada pemilik toko yang pesan barang lewat chat. Minta tolong ambil jumlah kartonnya dari chat itu ya',
        'Tiap ingat satu barang, pemilik tokonya kirim satu chat. Totalnya jadi sepuluh chat, dan semuanya udah saya masukin ke file',
        '@file',
        'Tolong isi jumlah kartonnya di kolom <b>C</b>, satu untuk tiap chat. Di chatnya, karton disebut <b>dus</b>',
        'Ambil cuma angka <b>persis sebelum kata dus</b>. Contohnya "toko 2, kopi susu 24 dus", yang diambil 24. Angka lain nggak usah',
        'Hasilnya harus <b>angka beneran</b> ya kak. Kalau masih berupa teks, nggak bisa saya jumlahkan',
        'Pemilik tokonya lagi duduk di depan saya, nunggu totalnya. Dari tadi saya cuma manggut-manggut'
      ],
      replies: {
        pass: [
          'Makasih kak! Totalnya 513 karton, langsung saya bacain ke pemilik tokonya',
          'Beliau kaget. "Banyak amat, siapa yang pesan?"',
          'Saya lihatin aja'
        ],
        frozen: 'Pemilik tokonya ngedit dua chat dan udah saya ganti di sheet, tapi kolom C belum ikut berubah. Rumusnya harus baca chat di tiap baris ya kak',
        typed: 'Ini dibaca satu per satu terus diketik ya kak? Pemilik tokonya masih kirim chat lagi, jadi tolong pakai rumus biar saya tinggal nambah baris'
      },
      traps: {
        twodigits: 'Pesanan 100 karton jadi <b>0</b> dan yang 250 jadi 50, soalnya yang keambil cuma dua digit terakhir. Ambil seluruh angkanya kak, berapa pun panjangnya',
        words: 'Hasilnya "{value}", nama barangnya masih ikut. Saya cuma butuh <b>angka</b> yang persis sebelum kata dus kak',
        firstspace: 'Hasilnya "{value}", soalnya yang kebuang cuma kata pertama. Buang semuanya sampai spasi <b>terakhir</b> sebelum angkanya ya kak'
      },
      requires: 'Angkanya udah cocok kak, tapi di Excel masih berupa teks, jadi waktu saya jumlahkan hasilnya <b>0</b>. Tolong diubah jadi angka pakai VALUE ya',
      job: ['Satu order, sepuluh chat', 'Reza perlu jumlah karton dari tiap chat pembelinya.']
    },
    '12.5': {
      intro: [
        {
          vn: '0:12',
          t: 'Halo, ini Pak Joko, koordinator sopir. Besok kita kirim barang ke sembilan daerah. Saya belum tahu, truknya harus berapa kali jalan ke tiap daerah.'
        },
        '@file',
        {
          vn: '0:11',
          t: 'Jumlah karton tiap daerah ada di kolom C. Satu truk muat berapa karton, itu ada di <b>B1</b>. Nggak boleh lebih, satu karton pun jangan.'
        },
        {
          vn: '0:15',
          t: 'Tolong isi berapa <b>kali jalan</b> di kolom <b>D</b>, untuk semua daerah. Angkanya bulat, selalu dibulatkan <b>ke atas</b>. Kalau sisa sepuluh karton, itu tetap satu kali jalan lagi.'
        },
        { vn: '0:05', t: 'Truk kan nggak bisa berangkat setengah. Nanti sopirnya duduk di mana.' }
      ],
      replies: {
        pass: [
          { vn: '0:06', t: 'Totalnya dua puluh tiga kali jalan. Terima kasih, jadwal sopirnya saya susun sekarang.' },
          {
            vn: '0:08',
            t: 'Kata Mas Yoga di kantor, Sukabumi itu dekat, dia lihat di maps. Mapsnya belum pernah bawa truk.'
          },
          {
            vn: '0:10',
            t: 'Yang ke Sukabumi saya bawa sendiri. Cuma dua belas karton, tapi ada ibu yang selalu nunggu di depan toko. Nanti saya bawakan roti sekalian.'
          }
        ],
        frozen: {
          vn: '0:10',
          t: 'Besok kita pakai truk yang lebih kecil, jadi B1 sudah saya ganti. Kali jalannya masih hitungan truk yang besar. Tolong rumusnya ambil dari B1 ya.'
        },
        typed: {
          vn: '0:08',
          t: 'Ini dihitung sendiri ya? Kartonnya masih bisa berubah sampai jam lima, jadi tolong pakai rumus.'
        }
      },
      traps: {
        round: {
          vn: '0:09',
          t: 'Sukabumi jadi nol, padahal ada dua belas karton yang harus diantar. Sedikit juga tetap satu kali jalan, jadi dibulatkan ke atas ya.'
        },
        plusone: {
          vn: '0:08',
          t: 'Bekasi jadi empat, padahal muatannya pas tiga truk penuh. Kalau sudah pas, jangan ditambah satu lagi ya.'
        },
        raw: {
          vn: '0:07',
          t: 'Cikarang jadi dua koma sekian. Truk nggak bisa jalan setengah, jadi tolong dibulatkan ke atas.'
        },
        slid: {
          vn: '0:09',
          t: 'Bekasi sudah ada angkanya, tapi di bawahnya rusak semua. B1 ikut turun waktu rumusnya disalin, jadi tolong dikunci pakai tanda dolar.'
        }
      },
      job: ['Berapa kali jalan', 'Pak Joko perlu tahu truknya harus berapa kali jalan ke tiap daerah.']
    },
    '12.6': {
      intro: [
        'SELAMAT SIANG {name}. SAYA HENDRA DARI GENERAL AFFAIRS, YANG MENGURUS RUANG RAPAT. MOHON DICARIKAN BOOKING MANA YANG BENTROK',
        'MINGGU LALU ADA DUA TIM MASUK KE RUANG YANG SAMA. DUA-DUANYA SUNGKAN, JADI AKHIRNYA RAPAT BERSAMA',
        '@file',
        'RUANGNYA TIGA, BOOKINGNYA SEBELAS. JAM MULAI ADA DI KOLOM C, JAM SELESAI DI KOLOM D',
        'MOHON DIISI KOLOM <b>E</b>. TULIS <b>CLASH</b> KALAU ADA BOOKING LAIN YANG: <br>MEMAKAI <b>RUANG YANG SAMA</b>. <br>DAN <b>JAMNYA BENTROK</b>, WALAUPUN HANYA BEBERAPA MENIT. <br>KALAU TIDAK ADA, TULIS <b>OK</b>',
        'KALAU DUA BOOKING BENTROK, DUA-DUANYA DITULIS CLASH. <br>KALAU YANG SATU SELESAI 10:30 DAN YANG LAIN MULAI 10:30, ITU TIDAK BENTROK, JADI <b>OK</b>',
        'DI PANTRY ADA KUE, SILAKAN DIAMBIL. TERIMA KASIH'
      ],
      replies: {
        pass: [
          'TERIMA KASIH. YANG CLASH ADA ENAM BOOKING, SUDAH SAYA TELEPON SEMUA',
          'LIMA ORANG BILANG MEREKA YANG BOOKING DULUAN. YANG SATU LAGI BU RATNA, DIREKTUR KITA. BELIAU TIDAK PERLU BILANG APA-APA'
        ],
        frozen: 'MAS GILANG DAN MAS BAYU SUDAH PINDAH JAM, TETAPI DI KOLOM E MASIH TERTULIS CLASH. MOHON RUMUSNYA MEMBACA JAM DI SETIAP BARIS',
        typed: 'INI DIKETIK SATU PER SATU YA. JAM RAPATNYA MASIH SERING BERUBAH, JADI MOHON PAKAI RUMUS'
      },
      traps: {
        touch: 'MBAK TIKA SELESAI 10:30 DAN MAS YOGA MULAI 10:30, TETAPI DI SINI TERTULIS CLASH. JAM YANG PAS SAMA TIDAK BENTROK, JADI MOHON PAKAI &lt; DAN &gt;, TANPA TANDA SAMA DENGAN',
        self: 'SEMUANYA TERTULIS CLASH, PADAHAL BU LESTARI TIDAK BENTROK DENGAN SIAPA PUN. RUMUSNYA IKUT MENGHITUNG BOOKING BELIAU SENDIRI. JADI CLASH ITU KALAU HASIL HITUNGANNYA LEBIH DARI 1',
        room: 'MBAK TIKA DI RUANG MERAK DAN BU MARIA DI RUANG ELANG, TETAPI DI SINI TERTULIS CLASH. MOHON DIBANDINGKAN DENGAN <b>RUANG YANG SAMA</b> SAJA',
        samestart: 'INI TERTULIS OK SEMUA, PADAHAL MAS BAYU MULAI JAM 14:00, WAKTU BU RATNA MASIH RAPAT DI RUANG ITU. BENTROK ITU KALAU MULAINYA SEBELUM YANG LAIN SELESAI, DAN SELESAINYA SETELAH YANG LAIN MULAI'
      },
      job: ['TIGA RUANG RAPAT', 'Ada sebelas booking. Cari yang ruangnya sama dan jamnya bentrok.']
    },
    '12.7': {
      intro: [
        'Selamat siang, ini Maria dari Accounting. Kantor punya kotak uang tunai, namanya kas kecil. Mohon bantu saya menghitung sisa uangnya setelah setiap transaksi.',
        'Isi kotaknya sekarang kurang Rp 20,000 dari catatan. Dengan sisa uang (saldo) di setiap baris, saya bisa mencari sendiri sejak hari apa uangnya kurang.',
        '@file',
        'Saldo awal ada di <b>B1</b>. Kolom C uang masuk (In), kolom D uang keluar (Out).',
        'Mohon isi <b>saldo setelah setiap baris</b> di kolom <b>E</b>, tidak hanya yang terakhir. Rumusnya: <br>Saldo sebelumnya ditambah uang masuk, lalu dikurangi uang keluar.'
      ],
      replies: {
        pass: [
          'Terima kasih. Saldo terakhirnya Rp 1,293,500, sekarang sama dengan isi kotaknya.',
          'Uang Rp 20,000 yang kurang itu ternyata menempel di tutup kotaknya.',
          'Tidak usah dibahas.'
        ],
        frozen: 'Saldo awal dan satu angka di kolom D sudah saya betulkan, tetapi kolom E tidak berubah. Rumusnya harus membaca B1 dan semua transaksi dari baris pertama.',
        typed: 'Angka ini diketik. Kalau satu baris saya koreksi, saldo di bawahnya salah semua, jadi mohon pakai rumus.'
      },
      traps: {
        restart: 'Setelah bayar parkir, saldonya tertulis Rp 1,980,000. Padahal air minum di baris atasnya belum dikurangi. Setiap baris harus melanjutkan <b>saldo di baris atasnya</b>.',
        noopening: 'Saldo setelah baris pertama Rp {value}, di bawah nol, padahal uang kas tidak bisa minus. Mulai dari saldo awal di <b>B1</b>.',
        whole: 'Semua barisnya Rp {value}, itu saldo yang paling akhir. Saya perlu saldonya <b>baris demi baris</b>. Jadi di baris 5 jumlahkan sampai baris 5 saja, di baris 6 sampai baris 6, dan seterusnya.',
        swapped: 'Setelah membeli air minum, saldonya malah naik. Kolom <b>Out</b> itu uang keluar, jadi harus dikurangkan.'
      },
      job: ['Kotak kas kecil', 'Uangnya kurang Rp 20,000 dari catatan. Hitung saldo setelah setiap baris.']
    },
    '12.8': {
      intro: [
        'Saya sedang memeriksa klaim biaya, yaitu uang karyawan yang harus diganti kantor. Ada klaim yang dikirim lebih dari sekali, dan kiriman ulangnya harus ditandai.',
        'Kalau tidak ditandai, satu pengeluaran bisa kita bayar dua kali.',
        '@file',
        'Dua klaim dianggap sama kalau tiga hal ini sama: <br><b>Orangnya</b>. <br><b>Tanggalnya</b>. <br><b>Nominalnya</b> (jumlah uangnya). <br>Tulisan di kolom For tidak perlu dilihat.',
        'Mohon isi kolom <b>E</b>: <br>Klaim yang muncul pertama kali itu asli, tulis <b>OK</b>. <br>Klaim yang sama di bawahnya, tulis <b>DUPLICATE</b>.',
        'Ada satu struk taksi yang difoto dua kali, lalu diklaim dua kali. Foto yang kedua lebih bagus, tetapi tetap tidak kita bayar.'
      ],
      replies: {
        pass: [
          'Empat klaim yang dobel saya kembalikan, tidak dibayar. Satu di antaranya dari marketing.',
          { sys: '20 menit kemudian' },
          'Barusan ada kopi di meja saya, kiriman dari marketing.',
          'Saya tanya, struknya mana.'
        ],
        frozen: 'Dua nominal sudah dikoreksi, tetapi kolom E tidak berubah. Rumusnya harus membaca nama, tanggal, dan nominal di setiap baris.',
        typed: 'Ini diketik satu per satu. Hari Jumat masuk empat puluh klaim lagi, jadi mohon pakai rumus.'
      },
      traps: {
        both: 'Klaim yang paling atas ikut tertulis DUPLICATE, padahal itu yang asli. Hitung klaim yang sama dari baris pertama sampai baris itu saja, tidak seluruh kolom. <b>Yang pertama: OK.</b>',
        nodate: 'Reza naik taksi tanggal 5, lalu naik lagi tanggal 6, jadi itu dua pengeluaran yang berbeda. Cek juga <b>tanggalnya</b>.',
        noperson: 'Tika dan Reza sama-sama membayar taksi Rp 85,000 pada tanggal 5, tetapi orangnya berbeda. Cek juga <b>namanya</b>.'
      },
      job: ['Satu taksi, dua foto', 'Tandai klaim yang dikirim dua kali. Yang pertama tetap OK.']
    },
    '12.9': {
      intro: [
        'Halo, ini Yoga, yang ngurus promosi Kopi Sekejap. Kami mau bikin satu rasa baru, jadi aku lagi cari rasa yang paling disukai anak muda',
        'Pilihannya <b>Pandan</b>, <b>Klepon</b>, sama <b>Jahe</b>. Kemarin orang kantor nyobain ketiganya di pantry, terus kasih nilai 1 sampai 10',
        '@file',
        'Yang dihitung cuma orang yang umurnya <b>kurang dari</b> angka di <b>B1</b>, sekarang 30. Yang umurnya pas 30 nggak ikut',
        'Ada dua langkah: <br>Pertama, dari nilai mereka, hitung <b>rata-rata</b> tiap rasa. <br>Kedua, cari yang paling tinggi, terus tulis <b>nama rasanya</b> di <b>B2</b> ya',
        'Kasihan Reza dari sales. Minggu lalu umurnya masih 29, sekarang pas 30, jadi nilainya nggak dihitung'
      ],
      replies: {
        pass: [
          'Makasih! Yang menang {value}. Langsung aku taruh di slide, satu halaman isinya itu aja',
          'Di slide terakhir ada ucapan terima kasih buat 12 orang yang nyobain. Gilang dari IT minta namanya dihapus',
          'Katanya, tiap hari dia udah ditanyain soal printer. Jangan sampai ditanyain soal kopi juga'
        ],
        frozen: 'Kata direksi, anak muda itu sekarang yang umurnya kurang dari 40, jadi B1 udah aku ganti. Pemenangnya belum ikut berubah, jadi rumusnya harus baca B1 ya',
        typed: 'Nama rasanya diketik ya? Masih ada dua orang yang mau nyobain lagi dan nilainya bisa berubah, jadi tolong pakai rumus'
      },
      traps: {
        everyone: '{value} itu yang menang kalau semua orang dihitung. Tolong hitung yang umurnya <b>kurang dari B1</b> aja',
        edge: 'Hasilnya {value}, soalnya Reza yang umurnya pas 30 ikut dihitung. Umurnya harus <b>kurang dari</b> B1, jadi pakai &lt;, bukan &lt;=',
        score: '{value} itu nilai rata-ratanya. Yang aku butuh <b>nama rasanya</b>, jadi cari nilai itu milik rasa yang mana. Namanya ada di judul kolom, C4 sampai E4'
      },
      job: ['Nyobain kopi di pantry', 'Yoga perlu tahu rasa mana yang paling disukai orang berumur kurang dari 30.']
    },
    '12.10': {
      intro: [
        'Ini Gilang dari IT. Aku butuh daftar lisensi software yang sebentar lagi habis',
        'Tadi pagi tim desain nggak bisa buka aplikasinya. Ternyata lisensinya habis hari Minggu, dan nggak ada yang ngasih tahu aku',
        '@file',
        'Tanggal hari ini ada di <b>B1</b>. Aku mau lihat 30 hari ke depan, angka 30-nya ada di <b>B2</b>',
        'Aturannya: <br>Cari lisensi yang habis dari hari ini sampai hari ke-30. <br>Hari ini dan hari ke-30 ikut dihitung. <br>Yang udah habis sebelum hari ini nggak usah',
        'Tulis nama lisensinya aja, semuanya di <b>B3</b>, dipisah koma dan spasi',
        'Nanti aku kirim ke grup kantor, biar nggak ada yang bilang belum dikasih tahu'
      ],
      replies: {
        pass: [
          'Makasih. Daftarnya udah aku kirim ke grup kantor',
          'Sebelas orang baca, yang bales satu. Dia nanya lisensi itu apa'
        ],
        frozen: 'B1 udah aku ganti ke minggu depan dan B2 jadi 40 hari, tapi daftarnya masih sama. Rumusnya harus baca B1 dan B2',
        typed: 'Daftarnya diketik ya. Tanggalnya bakal ganti terus, jadi tolong pakai rumus'
      },
      traps: {
        expired: 'Design tool ikut masuk, padahal lisensinya udah habis hari Minggu. Ambil yang habisnya mulai dari <b>B1</b> aja',
        nolimit: 'Payroll ikut masuk, padahal habisnya masih bulan Juni. Batas akhirnya itu tanggal di B1 ditambah <b>B2</b> hari',
        edges: 'VPN nggak ada di daftar, padahal habisnya <b>hari ini</b>. Hari pertama dan terakhir ikut dihitung, jadi pakai &gt;= buat yang pertama dan &lt;= buat yang terakhir',
        separator: 'Namanya udah benar, tapi tulisannya nempel semua. Pisahkan pakai koma <b>dan spasi</b>'
      },
      job: ['Lisensi yang mau habis', 'Gilang butuh daftar lisensi yang habis dalam 30 hari ke depan, dalam satu baris.']
    },
    '12.11': {
      intro: [
        { who: 'nadia', t: 'Mas Bayu, aku nemu kopi lama di belakang rak 4. Kedaluwarsanya 14 Februari. Di depannya kopi baru, masih aman sampai Juli' },
        'Berarti orang gudang selalu ngambil kopi yang baru. Mulai sekarang aturannya, <b>yang paling cepat kedaluwarsa keluar duluan</b>',
        '@file',
        '<b>@{name}</b> tolong cari batch (barang yang datang bareng) mana yang harus keluar duluan. Kode barangnya (SKU) ada di <b>B1</b>',
        'Pilih yang <b>kartonnya masih ada</b> dan tanggal kedaluwarsanya paling awal. Tulis <b>kode batchnya</b> di <b>B2</b> ya',
        'B1 bakal saya ganti tiap ada order baru, jadi rumusnya harus baca B1',
        { who: 'joko', vn: '0:04', t: 'Yang nyusun raknya bukan saya ya. Saya cuma nyetir.' }
      ],
      replies: {
        pass: [
          'Siap, batch <b>{value}</b>. Isinya 18 karton, udah ditaruh di dekat pintu biar keluar duluan',
          { who: 'nadia', t: 'Mas, rak 4 udah aku tempelin kertas. Tulisannya YANG LAMA DI DEPAN' },
          'Bagus, Nad. Siapa yang nyuruh?',
          { who: 'nadia', t: 'Nggak ada, Mas. Aku kepikiran sendiri' },
          { who: 'bayu', st: 'siap' }
        ],
        frozen: 'Order berikutnya sambal ijo, jadi B1 udah saya ganti. Ada juga satu batch yang kartonnya baru habis. B2 masih {value}, jadi rumusnya harus baca B1 dan sisa kartonnya ya',
        typed: 'Kodenya diketik ya? Tiap order barangnya beda, jadi tolong pakai rumus yang baca B1'
      },
      traps: {
        empty: 'Batch {value} memang paling cepat kedaluwarsa, tapi kartonnya udah habis. Ambil yang <b>kartonnya masih ada</b> ya',
        othersku: 'Batch {value} itu sambal, bukan kopi. Kebetulan tanggal kedaluwarsanya sama dengan kopinya. Cocokkan juga <b>SKU</b>-nya dengan B1 ya',
        newest: 'Batch {value} masih aman sampai Juli, itu yang paling akhir kedaluwarsanya. Ambil yang tanggalnya <b>paling awal</b> ya',
        firstrow: 'Batch {value} itu cuma yang paling atas di file, padahal filenya nggak urut tanggal. Bandingkan <b>tanggal kedaluwarsanya</b> dulu ya'
      },
      job: ['Kopi di belakang rak 4', 'Cari batch yang paling cepat kedaluwarsa dan kartonnya masih ada.']
    },
    '12.12': {
      intro: [
        'Daftar faktur (surat tagihan) kita tidak cocok dengan uang yang masuk di bank. Bagian keuangan perlu tahu faktur mana yang belum lunas.',
        '@file',
        'Daftar transfer dari bank ada di kolom E (nomor faktur) dan F (uangnya).',
        'Ada dua langkah: <br>Pertama, jumlahkan transfer untuk setiap nomor faktur, karena ada yang dibayar dengan dua transfer. <br>Kedua, bandingkan dengan nilai faktur di kolom B, lalu isi status semua faktur di kolom <b>C</b>.',
        '<b>PAID</b> kalau lunas. <br><b>SHORT</b> kalau kurang bayar. <br><b>NOT PAID</b> kalau belum ada uang yang masuk.'
      ],
      replies: {
        pass: [
          'Ok. Sekarang jelas faktur mana yang belum lunas.',
          { sys: '4 menit kemudian' },
          'Sudah sore. Silakan pulang.'
        ],
        frozen: 'Dua transfer sudah dikoreksi, tetapi kolom C tidak berubah. Rumusnya harus membaca daftar transfer.',
        typed: 'Ini diketik. Daftar transfernya berubah tiap jam, jadi pakai rumus.'
      },
      traps: {
        firstonly: 'INV-3102 dibayar dengan dua transfer, tetapi yang terhitung baru satu. Jumlahkan keduanya.',
        noamount: 'INV-3104 tertulis PAID, padahal masih kurang Rp 900,000. Bandingkan jumlah transfernya dengan nilai fakturnya.',
        order: 'INV-3103 belum dibayar sama sekali, tetapi tertulis SHORT. Angka 0 juga kurang dari nilai fakturnya, jadi cek dulu yang 0, baru yang kurang.',
        byamount: 'Transfer 6,900,000 itu untuk INV-3098, bukan untuk INV-3104. Cocokkan nomor fakturnya, bukan nominalnya.'
      },
      job: ['Faktur dan catatan bank', 'Lunas, kurang, atau belum dibayar. Ada yang dibayar dengan dua transfer.']
    }
  };

  root.KicauTalk = { people, said, requests };
})(typeof globalThis !== 'undefined' ? globalThis : this);

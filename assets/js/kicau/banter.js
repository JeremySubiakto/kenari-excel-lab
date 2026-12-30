/*
 * Talk in the team chats that is nobody's request. after is the request it follows, from the chat, t the time of the first
 * message. The bubbles are written as in missions.js. Classic script: window.KicauBanter.
 */
(function (root) {
  'use strict';

  const id = [
    {
      id: 'b01',
      after: '2.4',
      from: 'g_lunch',
      t: '12:10',
      lines: [
        { sys: 'Tika menambahkan kamu' },
        { who: 'nadia', t: 'Halo kak, aku Nadia, anak magang. Aku mau ngaku, di CV aku nulis "mahir Excel"' },
        { who: 'nadia', t: 'Padahal waktu itu aku baru bisa nebelin huruf' },
        { who: 'tika', t: 'Aku malah nulis "sangat mahir". Padahal cuma bisa gabungin cell' },
        { who: 'yoga', t: 'Gue nulis "ahli Excel"' },
        { who: 'yoga', t: 'Maksudnya, ahli ngasih warna ke kolom' },
        { who: 'tika', t: 'Kalau kamu nulis apa, Gil? Kamu kan orang IT' },
        { who: 'gilang', t: 'Aku nggak nulis apa-apa soal Excel' },
        { who: 'tika', t: 'Loh, kenapa?' },
        { who: 'gilang', t: 'Kalau ditulis, nanti aku disuruh ngerjain Excel' }
      ]
    },
    {
      id: 'b02',
      after: '3.1',
      from: 'g_info',
      t: '09:05',
      lines: [
        { sys: 'Pak Hendra menambahkan kamu' },
        { who: 'hendra', t: 'KANTOR SEDANG BERHEMAT. MULAI HARI INI, GULA DI DAPUR KANTOR DIBATASI SATU ORANG SATU SACHET. SEBULAN BISA HEMAT 27 RIBU RUPIAH' },
        { who: 'tika', t: 'Siap, Pak' },
        { sys: 'Pak Hendra menambahkan 12 orang' },
        { who: 'hendra', t: 'SELAMAT DATANG, 12 ORANG TIM PENGAWAS GULA. ROMPI SERAGAMNYA DATANG BESOK' },
        { who: 'maria', t: 'Rompinya berapa, Pak? Biayanya mau saya catat.' },
        { who: 'hendra', t: 'SATU ORANG SATU, BU' }
      ]
    },
    {
      id: 'b03',
      after: '3.5',
      from: 'g_gudang',
      t: '13:25',
      lines: [
        { who: 'nadia', t: 'Mas Bayu, aku lagi isi laporan pengiriman. Truk ke Palembang tanggal 15 Oktober telat 9 jam. Alasannya aku isi apa?' },
        { who: 'nadia', t: 'Di formulirnya cuma ada empat pilihan: normal, macet, hujan, atau ban bocor' },
        { who: 'joko', vn: '0:06', t: 'Itu gara-gara kabut asap, Mbak. Jalannya ada, cuma nggak kelihatan.' },
        { who: 'nadia', t: 'Kabut asap nggak ada di pilihannya, Pak' },
        { who: 'bayu', t: 'Pilih macet aja, Nad' },
        { who: 'joko', vn: '0:04', t: 'Macet apanya? Sopirnya sendirian di jalan itu.' },
        { who: 'nadia', t: 'Kalau hujan, Pak?' },
        { who: 'joko', vn: '0:03', t: 'Hujan justru yang kami tunggu, biar asapnya hilang.' },
        { who: 'bayu', t: 'Ya udah, pilih normal aja' }
      ]
    },
    {
      id: 'b04',
      after: '4.2',
      from: 'g_lunch',
      t: '09:35',
      lines: [
        { who: 'tika', t: 'Aku ditunjuk jadi wakil ketua panitia acara akhir tahun kantor' },
        { who: 'yoga', t: 'Loh, gue juga wakil ketua' },
        { who: 'gilang', t: 'Aku wakil ketua nomor 5' },
        { who: 'yoga', t: 'Wakil ketuanya ada berapa sih?' },
        { who: 'gilang', t: '6 orang' },
        { who: 'nadia', t: 'Kalau aku anggota panitianya, kak' },
        { who: 'tika', t: 'Anggotanya siapa aja, Nad?' },
        { who: 'nadia', t: 'Aku' }
      ]
    },
    {
      id: 'b05',
      after: '4.6',
      from: 'g_info',
      t: '13:25',
      lines: [
        { who: 'ratna', t: 'Semua karyawan harus memperbarui data diri di link ini sebelum jam 3.' },
        { who: 'gilang', t: 'Jangan diklik ya, lagi banyak penipuan pakai link. Kayaknya nomor HP direktur kita dibajak' },
        { who: 'reza', t: 'Iya, pesannya nggak pakai salam sama sekali' },
        { who: 'bayu', t: 'Nomor Bu Ratna udah saya blokir' },
        { who: 'hendra', t: 'SAYA JUGA SUDAH BLOKIR' },
        { who: 'ratna', t: 'Gilang, ke ruangan saya ya.' },
        { who: 'gilang', t: 'Ternyata nomornya asli' },
        { sys: '10 menit kemudian' },
        { who: 'bayu', t: 'Cara buka blokir nomor gimana ya?' }
      ]
    },
    {
      id: 'b06',
      after: '4.10',
      from: 'g_closing',
      t: '16:20',
      lines: [
        { who: 'maria', t: 'Ada nota Rp 3,050,000 yang uangnya harus diganti kantor. Keterangannya hanya satu kata, "burung". Ini nota siapa?' },
        { who: 'bayu', t: 'Bukan nota gudang, Bu' },
        { who: 'anton', t: 'Nota saya, Bu. Itu burung merpati, untuk dilepas di acara ulang tahun distributor kita...' },
        { who: 'maria', t: 'Berapa ekor, Pak? Jumlahnya harus saya catat.' },
        { sys: '30 menit kemudian' },
        { who: 'anton', t: 'Tadinya mau saya hitung, Bu. Tapi burungnya keburu terbang...' }
      ]
    },
    {
      id: 'b07',
      after: '5.5',
      from: 'g_info',
      t: '13:15',
      lines: [
        { who: 'yoga', t: 'Di dapur kantor ada 9 nasi boks, sisa rapat para direktur. Silakan diambil' },
        { who: 'tika', t: 'Akhirnya makan bergizi gratis sampai juga di lantai 3' },
        { who: 'nadia', t: 'Anak magang boleh ambil juga nggak, kak?' },
        { who: 'hendra', t: 'ANAK SEKOLAH DIDAHULUKAN YA' },
        { who: 'yoga', t: 'Gue masih punya kartu mahasiswa' },
        { who: 'gilang', t: 'Kartu mahasiswa kamu cuma berlaku sampai 2019, Yog' },
        { sys: '15 menit kemudian' },
        { who: 'yoga', t: 'Nasi boksnya udah habis. Makasih ya, Bapak Ibu direktur' },
        { who: 'ratna', t: 'Rapatnya belum mulai.' }
      ]
    },
    {
      id: 'b08',
      after: '6.4',
      from: 'g_lunch',
      t: '11:45',
      lines: [
        { sys: 'Kemarin' },
        { who: 'tika', t: 'Harga ayam geprek naik 3 ribu lagi. Katanya gara-gara cabai mahal' },
        { who: 'yoga', t: 'Besok kita semua bawa bekal dari rumah aja. Sepakat?' },
        { who: 'gilang', t: 'Sepakat' },
        { who: 'nadia', t: 'Sepakat, kak' },
        { sys: 'Yoga mengubah nama grup menjadi "Bekal Lt. 3"' },
        { sys: 'Hari ini' },
        { who: 'nadia', t: 'Kak, aku cuma bawa nasi. Lauknya nanti beli ya' },
        { who: 'gilang', t: 'Aku cuma bawa sendok' },
        { sys: 'Yoga mengubah nama grup menjadi "Makan Siang Lt. 3"' }
      ]
    },
    {
      id: 'b09',
      after: '6.7',
      from: 'g_gudang',
      t: '14:50',
      lines: [
        { who: 'nadia', t: 'Mas Bayu, di gerbang gudang ada 4 motor. Semuanya bawa sangkar burung' },
        { who: 'bayu', t: 'Mereka mau ngapain?' },
        { who: 'nadia', t: 'Mau daftar lomba kicau burung. Mereka lihat tulisan "Rasa Kenari" di papan nama kita, jadi dikira lombanya di sini' },
        { who: 'bayu', t: 'Tolong bilang ke mereka, ini gudang mi' },
        { who: 'joko', vn: '0:02', t: 'Hadiah lombanya apa?' },
        { who: 'bayu', t: 'Nggak ada lomba, Pak Joko' },
        { who: 'joko', vn: '0:05', t: 'Kebetulan burung saya ada di truk ini. Sudah mandi.' },
        { sys: '1 jam kemudian' },
        { who: 'nadia', t: 'Mas Bayu, burungnya Pak Joko juara 2' }
      ]
    },
    {
      id: 'b10',
      after: '7.2',
      from: 'g_info',
      t: '09:35',
      lines: [
        { who: 'hendra', t: 'TOILET LANTAI 3 SUDAH SELESAI DIRENOVASI. MOHON JANGAN DIPAKAI DULU YA, KARENA BELUM DIRESMIKAN' },
        { who: 'sari', t: 'Yang mau meresmikan siapa, Pak?' },
        { who: 'gilang', t: 'Semua orang jadi pakai toilet lantai 2. Antreannya udah sampai tangga' },
        { who: 'hendra', t: 'DIREKTUR KITA, BU RATNA. MOHON WAKTUNYA LIMA MENIT UNTUK GUNTING PITA YA, BU. PITANYA SUDAH SAYA PASANG DI PINTU TOILET' },
        { sys: '2 jam kemudian' },
        { who: 'ratna', t: 'Toiletnya sudah saya pakai tadi pagi.' }
      ]
    },
    {
      id: 'b11',
      after: '7.5',
      from: 'g_lunch',
      t: '12:40',
      lines: [
        { who: 'gilang', t: 'Ayam geprek tadi 25 ribu seorang. Semuanya udah aku bayarin dulu, nanti ganti ya' },
        { who: 'tika', t: 'Uangnya udah aku taruh di meja kamu, Gil' },
        { who: 'nadia', t: 'Aku juga udah bayar, kak. Uangnya pas' },
        { who: 'yoga', t: 'Siap, nanti gue bayar' },
        { sys: 'Yoga mengaktifkan pesan sementara. Pesan baru akan hilang setelah 24 jam' },
        { who: 'gilang', t: 'Yog, kenapa pesannya dibikin hilang?' },
        { who: 'yoga', t: 'Biar memori HP nggak penuh' },
        { who: 'gilang', t: 'Utang kamu udah aku tulis di papan tulis kantor' }
      ]
    },
    {
      id: 'b12',
      after: '8.4',
      from: 'g_info',
      t: '11:35',
      lines: [
        { who: 'hendra', t: 'KURSI KANTOR YANG BARU SUDAH DATANG, 40 BUAH. SEMENTARA SAYA TARUH DI LORONG YA' },
        { who: 'tika', t: 'Wah, kursinya buat siapa, Pak?' },
        { who: 'hendra', t: 'UNTUK LANTAI 6, MBAK' },
        { who: 'gilang', t: 'Gedung kita cuma sampai lantai 5, Pak' },
        { who: 'hendra', t: 'IYA. KURSINYA DULU' }
      ]
    },
    {
      id: 'b13',
      after: '9.4',
      from: 'g_closing',
      t: '11:35',
      lines: [
        { who: 'ratna', t: 'Biaya perjalanan tim sales dipotong 30 persen, mulai Senin.' },
        { who: 'anton', t: 'Oke gas oke gas...' },
        { who: 'anton', st: 'mantap' },
        { who: 'maria', t: 'Pak Anton dari sales setuju biayanya dipotong. Saya catat.' },
        { sys: '40 menit kemudian' },
        { who: 'anton', t: 'Maaf Bu, tadi di HP saya yang kelihatan cuma "Biaya perjalanan tim sales". Saya kira mau ditambah...' },
        { who: 'ratna', t: 'Surat keputusannya sudah saya tanda tangani.' }
      ]
    },
    {
      id: 'b14',
      after: '10.1',
      from: 'g_info',
      t: '09:20',
      lines: [
        { who: 'wulan', t: 'Halo semuanya! Ada imbauan dari Kementerian Ketenagakerjaan: tanggal 23 Desember karyawan boleh kerja dari mana aja. Yang mau ikut, tulis tempatnya di sini ya' },
        { who: 'yoga', t: 'Dari Bandung' },
        { who: 'tika', t: 'Dari rumah' },
        { who: 'gilang', t: 'Dari tempat yang nggak ada sinyalnya' },
        { who: 'ratna', t: 'Tanggal 23 saya tetap kerja di kantor.' },
        { who: 'yoga', t: 'Eh, saya dari kantor aja' },
        { who: 'tika', t: 'Saya juga dari kantor, Bu Direktur' },
        { sys: '1 jam kemudian' },
        { who: 'hendra', t: 'TEMPAT PARKIR KANTOR UNTUK TANGGAL 23 SUDAH PENUH YA' }
      ]
    },
    {
      id: 'b15',
      after: '10.4',
      from: 'g_dua',
      t: '11:35',
      lines: [
        { who: 'citra', t: 'Surat dari bank untuk Direktur Penjualan Rasa Kenari sudah siap dikirim. Nama jabatannya belum berubah, Bu Lestari?' },
        { who: 'lestari', t: 'Sudah berubah, Bu. Sejak tadi pagi namanya Direktur Penjualan dan Kemitraan.' },
        { who: 'dimas', t: 'Baik Bu, suratnya saya cetak ulang' },
        { sys: '2 jam kemudian' },
        { who: 'lestari', t: 'Mohon maaf, Bu Citra. Jabatan itu baru saja dibagi. Sekarang direkturnya dua orang.' },
        { who: 'anton', t: 'Tiga...' }
      ]
    },
    {
      id: 'b16',
      after: '11.3',
      from: 'g_info',
      t: '10:35',
      lines: [
        { who: 'wulan', t: 'Halo semuanya! Tinggal tiga orang yang belum kirim sertifikat pelatihan tahun 2026 ke HR. Paling lambat hari ini ya' },
        { who: 'hendra', t: 'PUNYA SAYA SUDAH SAYA KIRIM, MBAK' },
        { who: 'wulan', t: 'Pak Hendra, yang Bapak kirim itu sertifikat penataran tahun 1988' },
        { who: 'hendra', t: 'KATANYA BULAN JANUARI ADA PENATARAN LAGI. SAYA SUDAH DULUAN' },
        { who: 'nadia', t: 'Penataran itu apa ya, Pak?' },
        { who: 'hendra', t: 'PELATIHAN DARI PEMERINTAH. SEMINGGU DUDUK DI AULA, LALU DAPAT SERTIFIKAT' },
        { who: 'nadia', t: 'Waktu itu diajarin apa aja, Pak?' },
        { sys: '10 menit kemudian' },
        { who: 'hendra', t: 'YANG SAYA INGAT, SNACKNYA LEMPER' }
      ]
    },
    {
      id: 'b17',
      after: '11.7',
      from: 'g_lunch',
      t: '14:50',
      lines: [
        { who: 'nadia', t: 'Kak, mulai tanggal 2 Januari ongkos busway naik jadi 5000 rupiah' },
        { who: 'tika', t: 'Hah, berarti sekali naik nambah 1500 dong' },
        { who: 'tika', t: 'Sehari 2 kali naik, sebulan 22 hari kerja. Jadi nambah 66 ribu sebulan!' },
        { who: 'yoga', t: 'Wah, lumayan banyak itu' },
        { who: 'gilang', t: 'Tadi kamu ngantre beli roti garam, Tik. Harganya berapa?' },
        { who: 'tika', t: 'Roti yang pagi atau yang siang?' }
      ]
    }
  ];

  const en = [
    {
      id: 'b01',
      after: '2.4',
      from: 'g_lunch',
      t: '12:10',
      lines: [
        { sys: 'Tika added you' },
        { who: 'nadia', t: 'Hi kak, I\'m Nadia, the intern. I have to confess something. My CV says "good at Excel"' },
        { who: 'nadia', t: 'But when I wrote that, I could only make letters bold' },
        { who: 'tika', t: 'Mine says "very good at Excel". I could only merge cells' },
        { who: 'yoga', t: 'Mine says "Excel expert"' },
        { who: 'yoga', t: 'I mean, an expert at giving the columns a color' },
        { who: 'tika', t: 'And what did you write, Gil? You work in IT' },
        { who: 'gilang', t: 'I didn\'t write anything about Excel' },
        { who: 'tika', t: 'Why not?' },
        { who: 'gilang', t: 'If I write it down, people will ask me to do their Excel' }
      ]
    },
    {
      id: 'b02',
      after: '3.1',
      from: 'g_info',
      t: '09:05',
      lines: [
        { sys: 'Pak Hendra added you' },
        { who: 'hendra', t: 'THE OFFICE IS SAVING MONEY. FROM TODAY, EVERYONE GETS ONE SACHET OF SUGAR IN THE PANTRY, NOT MORE. THIS SAVES RP 27,000 A MONTH, THE PRICE OF ONE LUNCH' },
        { who: 'tika', t: 'Yes Pak' },
        { sys: 'Pak Hendra added 12 people' },
        { who: 'hendra', t: 'WELCOME TO THE 12 PEOPLE OF THE SUGAR INSPECTION TEAM. YOUR UNIFORM VESTS ARRIVE TOMORROW' },
        { who: 'maria', t: 'How much are the vests, Pak? I have to write down the cost.' },
        { who: 'hendra', t: 'ONE FOR EACH PERSON, BU' }
      ]
    },
    {
      id: 'b03',
      after: '3.5',
      from: 'g_gudang',
      t: '13:25',
      lines: [
        { who: 'nadia', t: 'Mas Bayu, I\'m filling in the delivery report. The truck to Palembang on 15 October was 9 hours late. What do I write as the reason?' },
        { who: 'nadia', t: 'The form only has four choices: normal, traffic, rain or flat tire' },
        { who: 'joko', vn: '0:06', t: 'It was the smoke from the forest fires, Mbak. The road was there, but nobody could see it.' },
        { who: 'nadia', t: 'Smoke isn\'t one of the choices, Pak' },
        { who: 'bayu', t: 'Choose traffic, Nad' },
        { who: 'joko', vn: '0:04', t: 'What traffic? The driver was alone on that road.' },
        { who: 'nadia', t: 'What about rain, Pak?' },
        { who: 'joko', vn: '0:03', t: 'We were waiting for rain. Rain takes the smoke away.' },
        { who: 'bayu', t: 'Okay, then choose normal' }
      ]
    },
    {
      id: 'b04',
      after: '4.2',
      from: 'g_lunch',
      t: '09:35',
      lines: [
        { who: 'tika', t: 'I\'m now the vice chair of the team that plans our year-end party' },
        { who: 'yoga', t: 'Wait, I\'m the vice chair too' },
        { who: 'gilang', t: 'I\'m vice chair number 5' },
        { who: 'yoga', t: 'How many vice chairs are there?' },
        { who: 'gilang', t: '6 people' },
        { who: 'nadia', t: 'I\'m not a vice chair, kak. I\'m a normal member' },
        { who: 'tika', t: 'How many normal members are there, Nad?' },
        { who: 'nadia', t: 'Only me' }
      ]
    },
    {
      id: 'b05',
      after: '4.6',
      from: 'g_info',
      t: '13:25',
      lines: [
        { who: 'ratna', t: 'All employees must update their personal data at this link before 3 o\'clock.' },
        { who: 'gilang', t: 'Please don\'t click it. Many scams use a link like this. I think somebody stole our director\'s phone number' },
        { who: 'reza', t: 'Yes, the message doesn\'t even say hello' },
        { who: 'bayu', t: 'I have blocked Bu Ratna\'s number' },
        { who: 'hendra', t: 'I HAVE BLOCKED IT TOO' },
        { who: 'ratna', t: 'Gilang, please come to my office.' },
        { who: 'gilang', t: 'It really was Bu Ratna' },
        { sys: '10 minutes later' },
        { who: 'bayu', t: 'How do I unblock a number?' }
      ]
    },
    {
      id: 'b06',
      after: '4.10',
      from: 'g_closing',
      t: '16:20',
      lines: [
        { who: 'maria', t: 'There is a receipt for Rp 3,050,000 that the office has to pay back. It has only one word on it, "birds". Whose receipt is this?' },
        { who: 'bayu', t: 'It\'s not from the warehouse, Bu' },
        { who: 'anton', t: 'It is mine, Bu. We bought doves for our distributor\'s anniversary party, and we let them all fly...' },
        { who: 'maria', t: 'How many doves, Pak? I have to write down the number.' },
        { sys: '30 minutes later' },
        { who: 'anton', t: 'I wanted to count them, Bu. But they had already flown away...' }
      ]
    },
    {
      id: 'b07',
      after: '5.5',
      from: 'g_info',
      t: '13:15',
      lines: [
        { who: 'yoga', t: 'There are 9 lunch boxes in the pantry, left over from the directors\' meeting. Please take one' },
        { who: 'tika', t: 'Finally! The government\'s free school meals have reached the 3rd floor' },
        { who: 'nadia', t: 'Can interns take one too, kak?' },
        { who: 'hendra', t: 'SCHOOLCHILDREN FIRST, PLEASE' },
        { who: 'yoga', t: 'I still have my student card' },
        { who: 'gilang', t: 'Your student card expired in 2019, Yog' },
        { sys: '15 minutes later' },
        { who: 'yoga', t: 'All the lunch boxes are gone. Thank you, directors' },
        { who: 'ratna', t: 'The meeting has not started yet.' }
      ]
    },
    {
      id: 'b08',
      after: '6.4',
      from: 'g_lunch',
      t: '11:45',
      lines: [
        { sys: 'Yesterday' },
        { who: 'tika', t: 'My fried chicken with chili costs 3,000 rupiah more again. They say chili is expensive now' },
        { who: 'yoga', t: 'Tomorrow we all bring lunch from home. Deal?' },
        { who: 'gilang', t: 'Deal' },
        { who: 'nadia', t: 'Deal, kak' },
        { sys: 'Yoga changed the group name to "Lunch from Home Lt. 3"' },
        { sys: 'Today' },
        { who: 'nadia', t: 'Kak, I only brought rice. I\'ll buy the rest later' },
        { who: 'gilang', t: 'I only brought a spoon' },
        { sys: 'Yoga changed the group name back to "Makan Siang Lt. 3"' }
      ]
    },
    {
      id: 'b09',
      after: '6.7',
      from: 'g_gudang',
      t: '14:50',
      lines: [
        { who: 'nadia', t: 'Mas Bayu, there are 4 people on motorbikes at the warehouse gate. They all have a birdcage with them' },
        { who: 'bayu', t: 'What do they want?' },
        { who: 'nadia', t: 'They want to join a birdsong contest. Our sign says "Rasa Kenari", and a kenari is a canary. So they think the contest is here' },
        { who: 'bayu', t: 'Please tell them this is a noodle warehouse' },
        { who: 'joko', vn: '0:02', t: 'What is the prize?' },
        { who: 'bayu', t: 'There is no contest, Pak Joko' },
        { who: 'joko', vn: '0:05', t: 'My bird is here in the truck with me. He has already had his bath.' },
        { sys: '1 hour later' },
        { who: 'nadia', t: 'Mas Bayu, Pak Joko\'s bird came second' }
      ]
    },
    {
      id: 'b10',
      after: '7.2',
      from: 'g_info',
      t: '09:35',
      lines: [
        { who: 'hendra', t: 'THE REPAIRS TO THE TOILET ON THE 3RD FLOOR ARE FINISHED. PLEASE DO NOT USE IT YET. FIRST WE NEED AN OPENING CEREMONY' },
        { who: 'sari', t: 'Who is going to open it, Pak?' },
        { who: 'gilang', t: 'Now everyone uses the toilet on the 2nd floor. People are waiting all the way up the stairs' },
        { who: 'hendra', t: 'OUR DIRECTOR, BU RATNA. BU, PLEASE GIVE US FIVE MINUTES TO CUT THE RIBBON. I HAVE ALREADY PUT IT ON THE TOILET DOOR' },
        { sys: '2 hours later' },
        { who: 'ratna', t: 'I already used that toilet this morning.' }
      ]
    },
    {
      id: 'b11',
      after: '7.5',
      from: 'g_lunch',
      t: '12:40',
      lines: [
        { who: 'gilang', t: 'The fried chicken was 25,000 rupiah each. I paid for everyone, so please pay me back' },
        { who: 'tika', t: 'I put the money on your desk, Gil' },
        { who: 'nadia', t: 'I paid you too, kak, the exact amount' },
        { who: 'yoga', t: 'Sure, I\'ll pay you later' },
        { sys: 'Yoga turned on disappearing messages. New messages will disappear after 24 hours' },
        { who: 'gilang', t: 'Yog, why do you want the messages to disappear?' },
        { who: 'yoga', t: 'To save space on my phone' },
        { who: 'gilang', t: 'I wrote what you owe me on the office whiteboard' }
      ]
    },
    {
      id: 'b12',
      after: '8.4',
      from: 'g_info',
      t: '11:35',
      lines: [
        { who: 'hendra', t: 'THE NEW OFFICE CHAIRS ARE HERE, 40 OF THEM. FOR NOW I HAVE PUT THEM IN THE CORRIDOR' },
        { who: 'tika', t: 'Oh nice, who are the chairs for, Pak?' },
        { who: 'hendra', t: 'FOR THE 6TH FLOOR, MBAK' },
        { who: 'gilang', t: 'Our building only has 5 floors, Pak' },
        { who: 'hendra', t: 'YES. FIRST THE CHAIRS' }
      ]
    },
    {
      id: 'b13',
      after: '9.4',
      from: 'g_closing',
      t: '11:35',
      lines: [
        { who: 'ratna', t: 'The travel budget of the sales team will be cut by 30 percent, from Monday.' },
        { who: 'anton', t: 'Great news, let\'s go...' },
        { who: 'anton', st: 'mantap' },
        { who: 'maria', t: 'Pak Anton from sales agrees with the cut. I have written it down.' },
        { sys: '40 minutes later' },
        { who: 'anton', t: 'Sorry Bu, my phone only showed me "The travel budget of the sales team". I thought we were getting more...' },
        { who: 'ratna', t: 'I have already signed the decision.' }
      ]
    },
    {
      id: 'b14',
      after: '10.1',
      from: 'g_info',
      t: '09:20',
      lines: [
        { who: 'wulan', t: 'Hi everyone! The Ministry of Manpower asks offices to let people work from anywhere on 23 December. If you want to do that, write here where you will work' },
        { who: 'yoga', t: 'From Bandung' },
        { who: 'tika', t: 'From home' },
        { who: 'gilang', t: 'From a place with no signal' },
        { who: 'ratna', t: 'On the 23rd I will work in the office.' },
        { who: 'yoga', t: 'Sorry, I meant from the office' },
        { who: 'tika', t: 'I will be in the office too, Bu' },
        { sys: '1 hour later' },
        { who: 'hendra', t: 'THE OFFICE PARKING FOR THE 23RD IS ALREADY FULL' }
      ]
    },
    {
      id: 'b15',
      after: '10.4',
      from: 'g_dua',
      t: '11:35',
      lines: [
        { who: 'citra', t: 'Our bank has a letter for the Director of Sales at Rasa Kenari, and it is ready to send. Is that still the right job title, Bu Lestari?' },
        { who: 'lestari', t: 'It has changed, Bu. Since this morning it is Director of Sales and Partnerships.' },
        { who: 'dimas', t: 'Okay Bu, I\'ll print the letter again' },
        { sys: '2 hours later' },
        { who: 'lestari', t: 'I am sorry, Bu Citra. They have split that job. Now there are two directors.' },
        { who: 'anton', t: 'Three...' }
      ]
    },
    {
      id: 'b16',
      after: '11.3',
      from: 'g_info',
      t: '10:35',
      lines: [
        { who: 'wulan', t: 'Hi everyone! Three people still have to send HR their training certificate for 2026. Today is the last day' },
        { who: 'hendra', t: 'I HAVE ALREADY SENT MINE, MBAK' },
        { who: 'wulan', t: 'Pak Hendra, the certificate you sent is from a government course in 1988' },
        { who: 'hendra', t: 'PEOPLE SAY THAT THIS COURSE WILL COME BACK IN JANUARY. SO I AM EARLY' },
        { who: 'nadia', t: 'What kind of course is it, Pak?' },
        { who: 'hendra', t: 'YOU SIT IN A BIG HALL FOR A WEEK. THEN THE GOVERNMENT GIVES YOU A CERTIFICATE' },
        { who: 'nadia', t: 'What did they teach you there, Pak?' },
        { sys: '10 minutes later' },
        { who: 'hendra', t: 'I ONLY REMEMBER THE SNACK. IT WAS STICKY RICE WITH CHICKEN' }
      ]
    },
    {
      id: 'b17',
      after: '11.7',
      from: 'g_lunch',
      t: '14:50',
      lines: [
        { who: 'nadia', t: 'Kak, from 2 January a bus ticket costs 5,000 rupiah' },
        { who: 'tika', t: 'What? That\'s 1,500 more for every ride' },
        { who: 'tika', t: 'Two rides a day, 22 working days. That\'s 66,000 rupiah more every month!' },
        { who: 'yoga', t: 'Wow, that\'s a lot' },
        { who: 'gilang', t: 'You waited in line for salt bread today, Tik. How much was it?' },
        { who: 'tika', t: 'The one this morning or the one at lunch?' }
      ]
    }
  ];

  root.KicauBanter = { id, en };
})(typeof globalThis !== 'undefined' ? globalThis : this);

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
        { who: 'nadia', t: 'kak, mau ngaku. di cv aku nulis mahir excel' },
        { who: 'nadia', t: 'waktu itu bisanya baru nebelin huruf' },
        { who: 'tika', t: 'gue nulis advanced. taunya merge cell doang' },
        { who: 'yoga', t: 'Gue expert' },
        { who: 'yoga', t: 'Kolomnya gue warnain' },
        { who: 'tika', t: 'gil lo nulis apa' },
        { who: 'gilang', t: 'ga gue tulis' },
        { who: 'tika', t: 'loh kenapa' },
        { who: 'gilang', t: 'nanti disuruh' }
      ]
    },
    {
      id: 'b02',
      after: '3.1',
      from: 'g_info',
      t: '09:05',
      lines: [
        { sys: 'Pak Hendra menambahkan kamu' },
        { who: 'hendra', t: 'MULAI HARI INI GULA DI PANTRY SATU SACHET SEORANG YA. SEBULAN BISA HEMAT 27 RIBU' },
        { who: 'tika', t: 'siap pak' },
        { sys: 'Pak Hendra menambahkan 12 orang' },
        { who: 'hendra', t: 'SELAMAT DATANG TIM PENGAWAS GULA. ROMPINYA DATANG BESOK' },
        { who: 'maria', t: 'Rompinya berapa?' },
        { who: 'hendra', t: 'SATU SEORANG BU' }
      ]
    },
    {
      id: 'b03',
      after: '3.5',
      from: 'g_gudang',
      t: '13:25',
      lines: [
        { who: 'nadia', t: 'mas, yang ke palembang 15 oktober telat 9 jam. keterangannya aku isi apa' },
        { who: 'nadia', t: 'pilihannya cuma normal, macet, hujan, sama ban bocor' },
        { who: 'joko', vn: '0:06', t: 'Itu asap, Mbak. Jalannya ada, cuma nggak kelihatan.' },
        { who: 'nadia', t: 'asap ga ada di pilihannya pak' },
        { who: 'bayu', t: 'macet aja nad' },
        { who: 'joko', vn: '0:04', t: 'Macet apanya. Sopirnya sendirian di situ.' },
        { who: 'nadia', t: 'hujan?' },
        { who: 'joko', vn: '0:03', t: 'Hujan itu yang ditunggu.' },
        { who: 'bayu', t: 'yaudah normal' }
      ]
    },
    {
      id: 'b04',
      after: '4.2',
      from: 'g_lunch',
      t: '09:35',
      lines: [
        { who: 'tika', t: 'gue dapet wakil ketua panitia akhir taun' },
        { who: 'yoga', t: 'Lah gue juga wakil ketua' },
        { who: 'gilang', t: 'gue wakil 5' },
        { who: 'yoga', t: 'Wakilnya ada berapa sih' },
        { who: 'gilang', t: '6' },
        { who: 'nadia', t: 'aku anggota kak' },
        { who: 'tika', t: 'anggotanya siapa aja nad' },
        { who: 'nadia', t: 'aku' }
      ]
    },
    {
      id: 'b05',
      after: '4.6',
      from: 'g_info',
      t: '13:25',
      lines: [
        { who: 'ratna', t: 'Perbarui data di link ini. Sebelum jam 3.' },
        { who: 'gilang', t: 'jangan diklik. lagi rame penipuan pake link gini' },
        { who: 'reza', t: 'iya, salam aja ga ada' },
        { who: 'bayu', t: 'udh sy blokir' },
        { who: 'hendra', t: 'SAYA JUGA' },
        { who: 'ratna', t: 'Gilang, ke ruangan ya.' },
        { who: 'gilang', t: 'itu beneran' },
        { sys: '10 menit kemudian' },
        { who: 'bayu', t: 'cara buka blokirnya gmn' }
      ]
    },
    {
      id: 'b06',
      after: '4.10',
      from: 'g_closing',
      t: '16:20',
      lines: [
        { who: 'maria', t: 'Ada klaim Rp 3,050,000. Keterangannya satu kata, "burung". Punya siapa?' },
        { who: 'bayu', t: 'bukan gudang bu' },
        { who: 'anton', t: 'Punya sy, Bu... merpati, untuk ulang tahun distributor kita... dilepas sama2...' },
        { who: 'maria', t: 'Berapa ekor?' },
        { sys: '30 menit kemudian' },
        { who: 'anton', t: 'Tadinya mau sy hitung... keburu terbang...' }
      ]
    },
    {
      id: 'b07',
      after: '5.5',
      from: 'g_info',
      t: '13:15',
      lines: [
        { who: 'yoga', t: 'Di pantry ada nasi box 9, sisa rapat direksi' },
        { who: 'tika', t: 'akhirnya makan bergizi gratis nyampe lantai 3' },
        { who: 'nadia', t: 'anak magang boleh ga kak' },
        { who: 'hendra', t: 'ANAK SEKOLAH DIDAHULUKAN YA' },
        { who: 'yoga', t: 'Gue masih nyimpen kartu mahasiswa' },
        { who: 'gilang', t: 'itu berlakunya sampe 2019' },
        { sys: '15 menit kemudian' },
        { who: 'yoga', t: 'Udah abis. Makasih direksi' },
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
        { who: 'tika', t: 'geprek naik 3rb lagi. katanya cabe' },
        { who: 'yoga', t: 'Besok bawa bekel semua lah. Sepakat?' },
        { who: 'gilang', t: 'sepakat' },
        { who: 'nadia', t: 'sepakat kak' },
        { sys: 'Yoga mengubah nama grup menjadi "Bekel Lt. 3"' },
        { sys: 'Hari ini' },
        { who: 'nadia', t: 'kak aku bawa nasi. lauknya nanti beli ya' },
        { who: 'gilang', t: 'gue bawa sendok' },
        { sys: 'Yoga mengubah nama grup menjadi "Makan Siang Lt. 3"' }
      ]
    },
    {
      id: 'b09',
      after: '6.7',
      from: 'g_gudang',
      t: '14:50',
      lines: [
        { who: 'nadia', t: 'mas, di gerbang ada 4 motor bawa sangkar burung' },
        { who: 'bayu', t: 'mau ngapain' },
        { who: 'nadia', t: 'daftar lomba kicau. mereka liat plang kita, Rasa Kenari' },
        { who: 'bayu', t: 'bilang ini gudang mi' },
        { who: 'joko', vn: '0:02', t: 'Hadiahnya apa?' },
        { who: 'bayu', t: 'ga ada lomba pak' },
        { who: 'joko', vn: '0:05', t: 'Kebetulan punya saya ada di truk ini. Sudah mandi.' },
        { sys: '1 jam kemudian' },
        { who: 'nadia', t: 'mas, pak joko juara 2' }
      ]
    },
    {
      id: 'b10',
      after: '7.2',
      from: 'g_info',
      t: '09:35',
      lines: [
        { who: 'hendra', t: 'TOILET LANTAI 3 SUDAH SELESAI DIRENOVASI. MOHON JANGAN DIPAKAI DULU YA, BELUM DIRESMIKAN' },
        { who: 'sari', t: 'Yang ngeresmiin siapa Pak' },
        { who: 'gilang', t: 'lantai 2 udah antri sampe tangga' },
        { who: 'hendra', t: 'BU RATNA, MOHON WAKTUNYA LIMA MENIT UNTUK MERESMIKAN TOILET. PITANYA SUDAH SAYA PASANG' },
        { sys: '2 jam kemudian' },
        { who: 'ratna', t: 'Sudah tadi pagi.' }
      ]
    },
    {
      id: 'b11',
      after: '7.5',
      from: 'g_lunch',
      t: '12:40',
      lines: [
        { who: 'gilang', t: 'geprek tadi 25rb ya, gue talangin dulu' },
        { who: 'tika', t: 'udah gil, di meja lo' },
        { who: 'nadia', t: 'aku juga udah kak, pas' },
        { who: 'yoga', t: 'Siap' },
        { sys: 'Yoga mengaktifkan pesan sementara. Pesan baru akan hilang setelah 24 jam' },
        { who: 'gilang', t: 'yog' },
        { who: 'yoga', t: 'Biar memorinya nggak penuh' },
        { who: 'gilang', t: 'udah gue tulis di whiteboard' }
      ]
    },
    {
      id: 'b12',
      after: '8.4',
      from: 'g_info',
      t: '11:35',
      lines: [
        { who: 'hendra', t: 'KURSI BARU SUDAH DATANG, 40 BUAH. SEMENTARA DITARUH DI LORONG YA' },
        { who: 'tika', t: 'wih, buat siapa pak' },
        { who: 'hendra', t: 'UNTUK LANTAI 6 MBAK' },
        { who: 'gilang', t: 'gedung kita cuma 5 lantai pak' },
        { who: 'hendra', t: 'IYA. KURSINYA DULU' }
      ]
    },
    {
      id: 'b13',
      after: '9.4',
      from: 'g_closing',
      t: '11:35',
      lines: [
        { who: 'ratna', t: 'Biaya perjalanan sales dipotong 30 persen, mulai Senin.' },
        { who: 'anton', t: 'Oke gas oke gas...' },
        { who: 'anton', st: 'mantap' },
        { who: 'maria', t: 'Sales setuju. Saya catat.' },
        { sys: '40 menit kemudian' },
        { who: 'anton', t: 'Maaf Bu... tadi di HP sy yang kelihatan cuma "Biaya perjalanan sales"...' },
        { who: 'ratna', t: 'Sudah jalan.' }
      ]
    },
    {
      id: 'b14',
      after: '10.1',
      from: 'g_info',
      t: '09:20',
      lines: [
        { who: 'wulan', t: 'Halo semuanya! Ada edaran dari Kemnaker, kantor diimbau ngasih kerja dari mana aja tanggal 23. Yang mau, sebut tempatnya ya' },
        { who: 'yoga', t: 'Bandung' },
        { who: 'tika', t: 'rumah' },
        { who: 'gilang', t: 'yang ga ada sinyalnya' },
        { who: 'ratna', t: 'Tanggal 23 saya di kantor.' },
        { who: 'yoga', t: 'Kantor' },
        { who: 'tika', t: 'kantor Bu' },
        { sys: '1 jam kemudian' },
        { who: 'hendra', t: 'PARKIR TANGGAL 23 SUDAH PENUH YA' }
      ]
    },
    {
      id: 'b15',
      after: '10.4',
      from: 'g_dua',
      t: '11:35',
      lines: [
        { who: 'citra', t: 'Surat untuk Direktur Penjualan Rasa Kenari sudah siap kami kirim. Nama jabatannya masih sama, Bu Lestari?' },
        { who: 'lestari', t: 'Sejak tadi pagi namanya Direktur Penjualan dan Kemitraan, Bu.' },
        { who: 'dimas', t: 'baik Bu, saya cetak ulang' },
        { sys: '2 jam kemudian' },
        { who: 'lestari', t: 'Mohon maaf, Bu Citra. Sekarang jabatannya dibagi, jadi dua orang.' },
        { who: 'anton', t: 'Tiga...' }
      ]
    },
    {
      id: 'b16',
      after: '11.3',
      from: 'g_info',
      t: '10:35',
      lines: [
        { who: 'wulan', t: 'Yang belum upload sertifikat pelatihan 2026 tinggal tiga orang ya, paling lambat hari ini' },
        { who: 'hendra', t: 'PUNYA SAYA SUDAH BU' },
        { who: 'wulan', t: 'Pak, ini penataran tahun 1988' },
        { who: 'hendra', t: 'KATANYA JANUARI ADA LAGI. SAYA SUDAH DULUAN' },
        { who: 'nadia', t: 'penataran itu apa ya pak' },
        { who: 'hendra', t: 'SEMINGGU DUDUK DI AULA. DAPAT SERTIFIKAT' },
        { who: 'nadia', t: 'diajarin apa pak' },
        { sys: '10 menit kemudian' },
        { who: 'hendra', t: 'SNACKNYA LEMPER' }
      ]
    },
    {
      id: 'b17',
      after: '11.7',
      from: 'g_lunch',
      t: '14:50',
      lines: [
        { who: 'nadia', t: 'kak, busway jadi 5000 mulai tanggal 2' },
        { who: 'tika', t: 'hah nambah 1500 dong' },
        { who: 'tika', t: 'kali 2, kali 22 hari. 66rb sebulan loh' },
        { who: 'yoga', t: 'Lumayan banget itu' },
        { who: 'gilang', t: 'roti garem yang lo antriin tadi berapa' },
        { who: 'tika', t: 'yang pagi apa yang siang' }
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
        { who: 'nadia', t: 'kak, I have to be honest. my cv says "proficient in excel"' },
        { who: 'nadia', t: 'back then I could make things bold' },
        { who: 'tika', t: 'mine says advanced. I could merge cells' },
        { who: 'yoga', t: 'I said expert' },
        { who: 'yoga', t: 'I coloured in the columns' },
        { who: 'tika', t: 'gil what did you put' },
        { who: 'gilang', t: 'i left it out' },
        { who: 'tika', t: 'why' },
        { who: 'gilang', t: 'they\'d make me use it' }
      ]
    },
    {
      id: 'b02',
      after: '3.1',
      from: 'g_info',
      t: '09:05',
      lines: [
        { sys: 'Pak Hendra added you' },
        { who: 'hendra', t: 'FROM TODAY, ONE SACHET OF SUGAR PER PERSON IN THE PANTRY. THIS SAVES RP 27,000 A MONTH, ENOUGH FOR ONE LUNCH' },
        { who: 'tika', t: 'siap pak' },
        { sys: 'Pak Hendra added 12 people' },
        { who: 'hendra', t: 'WELCOME TO THE SUGAR INSPECTION TEAM. THE VESTS ARRIVE TOMORROW' },
        { who: 'maria', t: 'How many vests?' },
        { who: 'hendra', t: 'ONE PER PERSON BU' }
      ]
    },
    {
      id: 'b03',
      after: '3.5',
      from: 'g_gudang',
      t: '13:25',
      lines: [
        { who: 'nadia', t: 'mas, the truck to palembang on 15 october was 9 hours late. what do I put as the reason' },
        { who: 'nadia', t: 'it only lets me pick normal, traffic, rain or flat tyre' },
        { who: 'joko', vn: '0:06', t: 'That was smoke, Mbak. The road was there, you couldn\'t see it.' },
        { who: 'nadia', t: 'smoke isn\'t on the list pak' },
        { who: 'bayu', t: 'put traffic nad' },
        { who: 'joko', vn: '0:04', t: 'What traffic. The driver was alone out there.' },
        { who: 'nadia', t: 'rain?' },
        { who: 'joko', vn: '0:03', t: 'Rain is what we were waiting for.' },
        { who: 'bayu', t: 'ok put normal' }
      ]
    },
    {
      id: 'b04',
      after: '4.2',
      from: 'g_lunch',
      t: '09:35',
      lines: [
        { who: 'tika', t: 'they made me vice chair of the year-end party' },
        { who: 'yoga', t: 'Wait, I\'m vice chair too' },
        { who: 'gilang', t: 'i\'m vice chair 5' },
        { who: 'yoga', t: 'How many are there' },
        { who: 'gilang', t: '6' },
        { who: 'nadia', t: 'I\'m a member kak' },
        { who: 'tika', t: 'who are the members nad' },
        { who: 'nadia', t: 'me' }
      ]
    },
    {
      id: 'b05',
      after: '4.6',
      from: 'g_info',
      t: '13:25',
      lines: [
        { who: 'ratna', t: 'Update your details at this link. Before 3.' },
        { who: 'gilang', t: 'nobody click that. there\'s a scam going around with links like this' },
        { who: 'reza', t: 'right, it doesn\'t even say hello' },
        { who: 'bayu', t: 'blocked' },
        { who: 'hendra', t: 'ME TOO' },
        { who: 'ratna', t: 'Gilang, my office.' },
        { who: 'gilang', t: 'that one\'s real' },
        { sys: '10 minutes later' },
        { who: 'bayu', t: 'how do i unblock someone' }
      ]
    },
    {
      id: 'b06',
      after: '4.10',
      from: 'g_closing',
      t: '16:20',
      lines: [
        { who: 'maria', t: 'There is a claim for Rp 3,050,000. The description is one word, "birds". Whose is it?' },
        { who: 'bayu', t: 'not the warehouse bu' },
        { who: 'anton', t: 'Mine, Bu... doves, for our distributor\'s anniversary... we let them go, all together...' },
        { who: 'maria', t: 'How many?' },
        { sys: '30 minutes later' },
        { who: 'anton', t: 'I was going to count them... they had already left...' }
      ]
    },
    {
      id: 'b07',
      after: '5.5',
      from: 'g_info',
      t: '13:15',
      lines: [
        { who: 'yoga', t: 'There are 9 lunch boxes in the pantry, left over from the directors\' meeting' },
        { who: 'tika', t: 'free school meals have finally reached the 3rd floor' },
        { who: 'nadia', t: 'can interns have one kak' },
        { who: 'hendra', t: 'SCHOOLCHILDREN FIRST PLEASE' },
        { who: 'yoga', t: 'I still have my student card' },
        { who: 'gilang', t: 'that expired in 2019' },
        { sys: '15 minutes later' },
        { who: 'yoga', t: 'All gone. Thank you, directors' },
        { who: 'ratna', t: 'The meeting has not started.' }
      ]
    },
    {
      id: 'b08',
      after: '6.4',
      from: 'g_lunch',
      t: '11:45',
      lines: [
        { sys: 'Yesterday' },
        { who: 'tika', t: 'ayam geprek went up another 3,000. they say it\'s the chillies' },
        { who: 'yoga', t: 'Everyone brings lunch from home tomorrow. Deal?' },
        { who: 'gilang', t: 'deal' },
        { who: 'nadia', t: 'deal kak' },
        { sys: 'Yoga changed the group name to "Packed Lunch Lt. 3"' },
        { sys: 'Today' },
        { who: 'nadia', t: 'kak I brought rice. I\'ll buy the rest later' },
        { who: 'gilang', t: 'i brought a spoon' },
        { sys: 'Yoga changed the group name back to "Makan Siang Lt. 3"' }
      ]
    },
    {
      id: 'b09',
      after: '6.7',
      from: 'g_gudang',
      t: '14:50',
      lines: [
        { who: 'nadia', t: 'mas, there are 4 motorbikes at the gate, all carrying birdcages' },
        { who: 'bayu', t: 'what for' },
        { who: 'nadia', t: 'to sign up for the birdsong contest. they saw the canary on our sign' },
        { who: 'bayu', t: 'tell them this is a noodle warehouse' },
        { who: 'joko', vn: '0:02', t: 'What\'s the prize?' },
        { who: 'bayu', t: 'there\'s no contest pak' },
        { who: 'joko', vn: '0:05', t: 'Mine happens to be here in the truck. He\'s had his bath.' },
        { sys: '1 hour later' },
        { who: 'nadia', t: 'mas, pak joko came second' }
      ]
    },
    {
      id: 'b10',
      after: '7.2',
      from: 'g_info',
      t: '09:35',
      lines: [
        { who: 'hendra', t: 'THE TOILET ON THE 3RD FLOOR IS FINISHED. PLEASE DO NOT USE IT YET, THERE HAS BEEN NO OPENING CEREMONY' },
        { who: 'sari', t: 'Who is opening it, Pak?' },
        { who: 'gilang', t: 'the queue on floor 2 has reached the stairs' },
        { who: 'hendra', t: 'BU RATNA, MAY WE HAVE FIVE MINUTES OF YOUR TIME TO OPEN THE TOILET. I HAVE PUT UP THE RIBBON' },
        { sys: '2 hours later' },
        { who: 'ratna', t: 'I used it this morning.' }
      ]
    },
    {
      id: 'b11',
      after: '7.5',
      from: 'g_lunch',
      t: '12:40',
      lines: [
        { who: 'gilang', t: 'the ayam geprek was 25,000 each. i paid for everyone, pay me back' },
        { who: 'tika', t: 'done gil, it\'s on your desk' },
        { who: 'nadia', t: 'me too kak, exact change' },
        { who: 'yoga', t: 'On it' },
        { sys: 'Yoga turned on disappearing messages. New messages will disappear after 24 hours' },
        { who: 'gilang', t: 'yog' },
        { who: 'yoga', t: 'It saves storage' },
        { who: 'gilang', t: 'i wrote it on the whiteboard' }
      ]
    },
    {
      id: 'b12',
      after: '8.4',
      from: 'g_info',
      t: '11:35',
      lines: [
        { who: 'hendra', t: 'THE NEW CHAIRS HAVE ARRIVED, 40 OF THEM. FOR NOW THEY ARE IN THE CORRIDOR' },
        { who: 'tika', t: 'ooh, who are they for pak' },
        { who: 'hendra', t: 'FOR THE 6TH FLOOR MBAK' },
        { who: 'gilang', t: 'the building has 5 floors pak' },
        { who: 'hendra', t: 'YES. CHAIRS FIRST' }
      ]
    },
    {
      id: 'b13',
      after: '9.4',
      from: 'g_closing',
      t: '11:35',
      lines: [
        { who: 'ratna', t: 'Travel budget for sales is cut by 30 percent, from Monday.' },
        { who: 'anton', t: 'Oke gas oke gas... let\'s go...' },
        { who: 'anton', st: 'mantap' },
        { who: 'maria', t: 'Sales agrees. Noted.' },
        { sys: '40 minutes later' },
        { who: 'anton', t: 'Sorry Bu... my phone only showed "Travel budget for sales"...' },
        { who: 'ratna', t: 'Already signed.' }
      ]
    },
    {
      id: 'b14',
      after: '10.1',
      from: 'g_info',
      t: '09:20',
      lines: [
        { who: 'wulan', t: 'Halo semuanya! The Ministry of Manpower is asking offices to allow work from anywhere on the 23rd. If you want to, tell me where ya' },
        { who: 'yoga', t: 'Bandung' },
        { who: 'tika', t: 'home' },
        { who: 'gilang', t: 'somewhere with no signal' },
        { who: 'ratna', t: 'I will be in the office on the 23rd.' },
        { who: 'yoga', t: 'The office' },
        { who: 'tika', t: 'the office Bu' },
        { sys: '1 hour later' },
        { who: 'hendra', t: 'PARKING FOR THE 23RD IS FULL' }
      ]
    },
    {
      id: 'b15',
      after: '10.4',
      from: 'g_dua',
      t: '11:35',
      lines: [
        { who: 'citra', t: 'Our letter to the Director of Sales at Rasa Kenari is ready to send. Is that still the title, Bu Lestari?' },
        { who: 'lestari', t: 'Since this morning it is Director of Sales and Partnerships, Bu.' },
        { who: 'dimas', t: 'ok Bu, I\'ll print it again' },
        { sys: '2 hours later' },
        { who: 'lestari', t: 'I am so sorry, Bu Citra. The position has been split. It is two people now.' },
        { who: 'anton', t: 'Three...' }
      ]
    },
    {
      id: 'b16',
      after: '11.3',
      from: 'g_info',
      t: '10:35',
      lines: [
        { who: 'wulan', t: 'Three people still haven\'t uploaded their 2026 training certificate. Today is the last day ya' },
        { who: 'hendra', t: 'MINE IS IN BU' },
        { who: 'wulan', t: 'Pak, this is a government course from 1988' },
        { who: 'hendra', t: 'I HEAR IT IS COMING BACK IN JANUARY. I AM EARLY' },
        { who: 'nadia', t: 'what kind of course is it pak' },
        { who: 'hendra', t: 'YOU SIT IN A HALL FOR A WEEK. THEN YOU GET A CERTIFICATE' },
        { who: 'nadia', t: 'what did they teach you pak' },
        { sys: '10 minutes later' },
        { who: 'hendra', t: 'THE SNACK WAS STICKY RICE WITH CHICKEN' }
      ]
    },
    {
      id: 'b17',
      after: '11.7',
      from: 'g_lunch',
      t: '14:50',
      lines: [
        { who: 'nadia', t: 'kak, the bus goes up to 5,000 from the 2nd' },
        { who: 'tika', t: 'wait, that\'s 1,500 more' },
        { who: 'tika', t: 'times 2, times 22 days. that\'s 66,000 a month' },
        { who: 'yoga', t: 'That really adds up' },
        { who: 'gilang', t: 'how much was the salt bread you queued for today' },
        { who: 'tika', t: 'the morning one or the lunch one' }
      ]
    }
  ];

  root.KicauBanter = { id, en };
})(typeof globalThis !== 'undefined' ? globalThis : this);

export type StoryCategory = 'Legenda' | 'Dongeng' | 'Mitos' | 'Fabel';

export interface StoryPage {
  chapter: string;
  text: string;
  caption: string;
}

export interface FolkloreStory {
  slug: string;
  title: string;
  category: StoryCategory;
  district: string;
  village: string;
  readMinutes: number;
  hasAudio: boolean;
  hasIllustrated: boolean;
  cover: string;
  excerpt: string;
  moral: string;
  pages: StoryPage[];
  mapPos: { x: number; y: number };
  quizIds: string[];
}

export interface QuizQuestion {
  id: string;
  storySlug: string;
  category: 'Isi Cerita' | 'Tokoh' | 'Latar' | 'Nilai Moral' | 'Kearifan' | 'Mitos' | 'Fabel';
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface ExpeditionStop {
  id: string;
  order: number;
  title: string;
  district: string;
  artifact: string;
  storySlug: string;
  questionId: string;
  pos: { x: number; y: number };
  xpReward: number;
}

export const DISTRICTS = [
  'Kapuas',
  'Entikong',
  'Sekayam',
  'Parindu',
  'Tayan Hulu',
  'Mukok',
] as const;

export const CATEGORIES: StoryCategory[] = ['Legenda', 'Dongeng', 'Mitos', 'Fabel'];

export const STORIES: FolkloreStory[] = [
  {
    slug: 'penjaga-tajuk-enggang',
    title: 'Penjaga Tajuk Sang Enggang',
    category: 'Legenda',
    district: 'Kapuas',
    village: 'Desa Sungai Ringin',
    readMinutes: 6,
    hasAudio: true,
    hasIllustrated: true,
    cover: '/images/story-enggang.jpg',
    excerpt:
      'Kisah seekor enggang gading yang mengingatkan warga tepian Kapuas untuk menjaga pohon ara tua agar hutan terus bernapas.',
    moral:
      'Menjaga rumah satwa liar sama artinya dengan menjaga sumber kehidupan generasi mendatang.',
    mapPos: { x: 420, y: 315 },
    quizIds: ['q1', 'q2'],
    pages: [
      {
        chapter: 'Bab I — Sayap di Atas Kabut',
        text: 'Setiap fajar menyingsing di tepian Sungai Kapuas, bunyi kepak berat menggema dari puncak bukit. Orang-orang tua mengenal suara itu sebelum siluetnya menembus kabut: Sang Enggang sedang terbang menuju pohon ara tua.',
        caption: 'Burung enggang melintasi kanopi berkabut di pagi hari.',
      },
      {
        chapter: 'Bab II — Janji Pohon Tua',
        text: 'Di lubang batang kayu meranti berusia ratusan tahun, induk enggang menyembunyikan anaknya dari hujan dan angin. Saat musim buah tiba, ia menjatuhkan biji ara jauh ke tanah lapang sehingga tunas hutan baru tumbuh kembali.',
        caption: 'Pohon tua menjadi sarang sekaligus awal kehidupan rimba.',
      },
      {
        chapter: 'Bab III — Harmoni Rimba',
        text: 'Sejak hari itu, tetua kampung membuat kesepakatan bersama: pohon tempat enggang bersarang tidak boleh ditebang. Setiap kali kepak sayapnya melintas, warga tersenyum karena tahu hutan mereka masih lestari.',
        caption: 'Warisan kearifan menjaga keseimbangan alam dan manusia.',
      },
    ],
  },
  {
    slug: 'perahu-kabut-kapuas',
    title: 'Perahu Kabut di Muara Kapuas',
    category: 'Mitos',
    district: 'Mukok',
    village: 'Desa Semuntai',
    readMinutes: 7,
    hasAudio: true,
    hasIllustrated: true,
    cover: '/images/story-kapuas.jpg',
    excerpt:
      'Cerita tentang pendayung muda yang menemukan perahu berukir di antara kabut fajar dan belajar menghormati arus sungai.',
    moral:
      'Kerendahan hati dan kehati-hatian menuntun manusia melewati derasnya ujian kehidupan.',
    mapPos: { x: 585, y: 265 },
    quizIds: ['q3', 'q4'],
    pages: [
      {
        chapter: 'Bab I — Fajar di Dermaga',
        text: 'Air sungai pagi itu tenang bagaikan cermin perak. Ardi mendayung sampan ayahnya dengan tenang, menyimak riak kecil yang berbisik di antara rumpun nipah.',
        caption: 'Sungai berkelok di balik kabut keemasan Kalimantan.',
      },
      {
        chapter: 'Bab II — Bisikan Arus',
        text: 'Di tikungan sungai yang jarang dilalui, sebuah sampan kayu ulin berukir melintas pelan tanpa bunyi dayung. Ardi menunduk memberi hormat sebagaimana pesan neneknya.',
        caption: 'Adat sopan santun dijaga bahkan ketika sendirian di alam.',
      },
      {
        chapter: 'Bab III — Pulang dengan Selamat',
        text: 'Kabut segera terangkat dan jalur sungai terbuka lebar. Ketika tiba kembali di kampung, Ardi memahami bahwa alam selalu membalas mereka yang menghormatinya.',
        caption: 'Pulang membawa pelajaran tentang rasa hormat pada sungai.',
      },
    ],
  },
  {
    slug: 'cahaya-rumah-betang',
    title: 'Lentera Rumah Betang Tua',
    category: 'Dongeng',
    district: 'Parindu',
    village: 'Desa Pusat Damai',
    readMinutes: 5,
    hasAudio: true,
    hasIllustrated: true,
    cover: '/images/story-rumah-betang.jpg',
    excerpt:
      'Di balik hangatnya pelita rumah panjang, kisah kebersamaan warga mengajarkan arti gotong royong saat musim hujan panjang tiba.',
    moral:
      'Persatuan dan saling berbagi membuat keluarga besar mampu melewati malam paling gelap sekalipun.',
    mapPos: { x: 310, y: 205 },
    quizIds: ['q5', 'q6'],
    pages: [
      {
        chapter: 'Bab I — Hujan di Atap Sirap',
        text: 'Musim hujan turun hampir setiap senja. Dari serambi rumah betang yang tinggi, puluhan keluarga menyalakan lentera minyak bersama sehingga tepian sungai tampak berkilau hangat.',
        caption: 'Rumah Betang memancarkan kehangatan di kala senja berkabut.',
      },
      {
        chapter: 'Bab II — Tungku yang Sama',
        text: 'Ketika persediaan kayu bakar mulai menipis, pemuda dan tetua berkumpul tanpa diminta. Ada yang membelah kayu, ada pula yang memasak bubur hangat untuk semua penghuni.',
        caption: 'Gotong royong menjadi napas kehidupan rumah panjang.',
      },
      {
        chapter: 'Bab III — Cahaya yang Tidak Padam',
        text: 'Hujan akhirnya reda meninggalkan udara segar. Anak-anak belajar bahwa selama lentera kebersamaan tetap dinyalakan, tidak ada kesulitan yang terasa terlalu berat.',
        caption: 'Kebersamaan menerangi perjalanan lintas generasi.',
      },
    ],
  },
  {
    slug: 'air-terjun-batu-berbisik',
    title: 'Air Terjun Batu Berbisik',
    category: 'Legenda',
    district: 'Entikong',
    village: 'Desa Pala Pasang',
    readMinutes: 8,
    hasAudio: true,
    hasIllustrated: true,
    cover: '/images/story-batu-menangis.jpg',
    excerpt:
      'Legenda tebing berlumut yang meneteskan air jernih di pedalaman perbatasan, menjadi pengingat akan bakti seorang anak kepada orang tua.',
    moral:
      'Bakti kepada orang tua adalah permata yang tidak akan pudar oleh waktu maupun jarak.',
    mapPos: { x: 245, y: 92 },
    quizIds: ['q7'],
    pages: [
      {
        chapter: 'Bab I — Tebing di Balik Rimba',
        text: 'Jauh di lereng perbukitan utara, suara air jatuh terdengar lembut seperti bisikan. Penduduk setempat percaya batu besar itu menyimpan kenangan tentang kesetiaan dan penyesalan.',
        caption: 'Sinar matahari menembus kabut menuju telaga batu berlumut.',
      },
      {
        chapter: 'Bab II — Pesan Sang Ibu',
        text: 'Konon seorang pengembara lupa pada janji pulangnya hingga musim berganti. Ketika ia akhirnya kembali, hanya gemericik air jernih yang menyambut langkahnya di tepi tebing.',
        caption: 'Air terjun menjadi pengingat untuk selalu menepati bakti.',
      },
      {
        chapter: 'Bab III — Telaga Kebaikan',
        text: 'Hingga kini setiap pelancong yang singgah menjaga kejernihan telaga tersebut sembari merenungi pentingnya menghargai waktu bersama orang tersayang.',
        caption: 'Ketenangan hutan mengajak kita merawat kasih sayang.',
      },
    ],
  },
  {
    slug: 'pohon-ara-kunang-kunang',
    title: 'Pohon Ara dan Seribu Kunang-kunang',
    category: 'Mitos',
    district: 'Tayan Hulu',
    village: 'Desa Sosok',
    readMinutes: 6,
    hasAudio: true,
    hasIllustrated: true,
    cover: '/images/story-pohon-ara.jpg',
    excerpt:
      'Ketika malam turun di bawah tajuk raksasa, cahaya kunang-kunang memandu seorang anak menemukan jalan kembali ke kampungnya.',
    moral:
      'Kebaikan kecil yang dilakukan dengan tulus dapat menjadi cahaya penuntun di saat paling dibutuhkan.',
    mapPos: { x: 185, y: 270 },
    quizIds: ['q8'],
    pages: [
      {
        chapter: 'Bab I — Malam di Bawah Akar',
        text: 'Malam tanpa bulan terasa hening ketika Naya tersesat mencari obat daun untuk adiknya. Di hadapannya berdiri pohon ara raksasa dengan akar menjuntai bagai tirai tua.',
        caption: 'Pohon ara kuno yang diterangi kunang-kunang di tengah malam.',
      },
      {
        chapter: 'Bab II — Barisan Lentera Kecil',
        text: 'Tiba-tiba ratusan kunang-kunang terbang beriringan membentuk jalur berkilau menuju aliran sungai kecil. Naya mengikuti cahaya itu dengan hati tenang.',
        caption: 'Serangga kecil membawa harapan di tengah gelapnya rimba.',
      },
      {
        chapter: 'Bab III — Penjaga Malam',
        text: 'Sesampainya di rumah, Naya selalu bercerita kepada kawan-kawannya agar jangan takut pada malam dan tidak mengganggu kunang-kunang di tepi hutan.',
        caption: 'Hutan menyimpan keajaiban bagi mereka yang peduli.',
      },
    ],
  },
  {
    slug: 'pelanduk-dan-sungai-jernih',
    title: 'Pelanduk Cerdik dan Sungai Jernih',
    category: 'Fabel',
    district: 'Sekayam',
    village: 'Desa Balai Karangan',
    readMinutes: 4,
    hasAudio: true,
    hasIllustrated: true,
    cover: '/images/story-pelanduk.jpg',
    excerpt:
      'Fabel ceria tentang pelanduk kecil yang menyatukan penghuni hutan untuk membersihkan aliran sungai dari ranting yang menyumbat.',
    moral:
      'Kecerdikan bukan untuk mengelabui sesama, melainkan untuk mengajak semua pihak bekerja sama.',
    mapPos: { x: 425, y: 122 },
    quizIds: ['q9', 'q10'],
    pages: [
      {
        chapter: 'Bab I — Aliran yang Terhenti',
        text: 'Selepas badai semalam, tumpukan ranting menghambat aliran anak sungai. Para penghuni hutan mulai gelisah karena kolam minum mereka menjadi keruh.',
        caption: 'Pelanduk berdiri waspada di tepi anak sungai berbatu.',
      },
      {
        chapter: 'Bab II — Siasat Bijak',
        text: 'Pelanduk kecil tidak mengeluh. Ia mengajak monyet mengurai ranting di atas, burung enggang memberi tanda dari udara, dan berang-berang membuka jalan air.',
        caption: 'Setiap satwa memiliki peran penting dalam ekosistem.',
      },
      {
        chapter: 'Bab III — Air Mengalir Kembali',
        text: 'Dalam sekejap, air jernih kembali mengalir riang di antara batu berlumut. Semua penghuni hutan bersorak memuji kecerdikan sekaligus kerendahan hati pelanduk.',
        caption: 'Kerja sama membuat masalah besar selesai lebih cepat.',
      },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    storySlug: 'penjaga-tajuk-enggang',
    category: 'Kearifan',
    prompt: 'Mengapa burung enggang dijuluki "si petani hutan"?',
    options: [
      'Karena ia menanam padi di ladang warga',
      'Karena ia memakan buah lalu menyebarkan bijinya jauh ke hutan',
      'Karena ia suka bertengger di pagar kebun',
      'Karena ia hanya tinggal di padang rumput terbuka',
    ],
    correctIndex: 1,
    explanation:
      'Enggang memakan buah seperti ara, lalu menjatuhkan bijinya jauh dari pohon induk sehingga hutan dapat tumbuh kembali secara alami.',
  },
  {
    id: 'q2',
    storySlug: 'penjaga-tajuk-enggang',
    category: 'Latar',
    prompt: 'Di manakah induk enggang biasanya membuat sarang dalam kisah Penjaga Tajuk?',
    options: [
      'Di antara alang-alang tepi sungai',
      'Di atas bebatuan air terjun',
      'Di lubang batang pohon tua yang besar',
      'Di bawah lantai rumah panggung',
    ],
    correctIndex: 2,
    explanation:
      'Burung enggang sangat bergantung pada lubang batang pohon tua berdiameter besar sebagai tempat bersarang yang aman.',
  },
  {
    id: 'q3',
    storySlug: 'perahu-kabut-kapuas',
    category: 'Nilai Moral',
    prompt: 'Sikap apa yang ditunjukkan Ardi ketika melihat sampan berukir di balik kabut?',
    options: [
      'Menunduk memberi hormat dengan tenang',
      'Berteriak sekuat tenaga memanggil teman',
      'Melempar dayung ke arah sungai',
      'Melompat keluar dari sampannya',
    ],
    correctIndex: 0,
    explanation:
      'Ardi menjaga adab dan rasa hormat terhadap alam sebagaimana pesan neneknya.',
  },
  {
    id: 'q4',
    storySlug: 'perahu-kabut-kapuas',
    category: 'Mitos',
    prompt: 'Sungai besar manakah yang menjadi latar utama dalam cerita Perahu Kabut?',
    options: ['Sungai Musi', 'Sungai Kapuas', 'Sungai Brantas', 'Sungai Citarum'],
    correctIndex: 1,
    explanation:
      'Sungai Kapuas mengalir melintasi Kabupaten Sanggau dan menjadi urat nadi budaya masyarakat setempat.',
  },
  {
    id: 'q5',
    storySlug: 'cahaya-rumah-betang',
    category: 'Isi Cerita',
    prompt: 'Apa yang dilakukan penghuni Rumah Betang ketika kayu bakar mulai menipis?',
    options: [
      'Membiarkan lentera padam seluruhnya',
      'Saling berkumpul dan bergotong royong',
      'Pergi meninggalkan rumah betang selamanya',
      'Menutup seluruh jendela rapat-rapat',
    ],
    correctIndex: 1,
    explanation:
      'Kebersamaan dan gotong royong memungkinkan penghuni rumah panjang mengatasi kesulitan bersama.',
  },
  {
    id: 'q6',
    storySlug: 'cahaya-rumah-betang',
    category: 'Tokoh',
    prompt: 'Siapakah yang bersama-sama menjaga kehangatan Rumah Betang saat hujan panjang?',
    options: [
      'Hanya kepala kampung seorang diri',
      'Pemuda dan tetua bersama puluhan keluarga',
      'Hanya anak-anak kecil di serambi',
      'Pedagang dari seberang laut saja',
    ],
    correctIndex: 1,
    explanation:
      'Rumah betang hidup karena kolaborasi lintas usia antara tetua, pemuda, dan seluruh keluarga.',
  },
  {
    id: 'q7',
    storySlug: 'air-terjun-batu-berbisik',
    category: 'Nilai Moral',
    prompt: 'Pesan moral utama dari kisah Air Terjun Batu Berbisik adalah...',
    options: [
      'Selalu berlari cepat di dalam hutan',
      'Menjaga bakti dan menepati janji kepada orang tua',
      'Menghindari semua sungai di pegunungan',
      'Mencari batu paling besar di lereng bukit',
    ],
    correctIndex: 1,
    explanation:
      'Cerita tersebut mengingatkan pembaca untuk menghargai waktu dan berbakti kepada orang tua.',
  },
  {
    id: 'q8',
    storySlug: 'pohon-ara-kunang-kunang',
    category: 'Mitos',
    prompt: 'Apa yang memandu Naya menemukan jalan pulang di bawah pohon ara raksasa?',
    options: [
      'Obor besar dari bambu',
      'Barisan cahaya kunang-kunang',
      'Cermin dari dalam gua',
      'Lampu mercusuar di tepi pantai',
    ],
    correctIndex: 1,
    explanation:
      'Kunang-kunang berbaris membentuk jalur berkilau menuju aliran sungai kecil di dekat kampung.',
  },
  {
    id: 'q9',
    storySlug: 'pelanduk-dan-sungai-jernih',
    category: 'Fabel',
    prompt: 'Bagaimana cara pelanduk kecil menyelesaikan masalah aliran sungai yang tersumbat?',
    options: [
      'Meminta bantuan satu hewan saja',
      'Mengajak berbagai satwa hutan bekerja sama sesuai perannya',
      'Menunggu musim kemarau tiba',
      'Menyuruh ikan-ikan pindah ke bukit',
    ],
    correctIndex: 1,
    explanation:
      'Pelanduk membagi tugas dengan bijak agar monyet, enggang, dan berang-berang bisa bekerja bersama.',
  },
  {
    id: 'q10',
    storySlug: 'pelanduk-dan-sungai-jernih',
    category: 'Fabel',
    prompt: 'Peran apa yang dilakukan burung enggang dalam kisah Pelanduk Cerdik?',
    options: [
      'Menyelam ke dasar sungai',
      'Memberi tanda dan memantau dari udara',
      'Menggali terowongan di tanah',
      'Mengikat ranting dengan daun pakis',
    ],
    correctIndex: 1,
    explanation:
      'Dari ketinggian tajuk, burung enggang membantu memantau aliran sungai dan memberi tanda kepada satwa lain.',
  },
];

export const EXPEDITION_STOPS: ExpeditionStop[] = [
  {
    id: 'stop-1',
    order: 1,
    title: 'Gerbang Rimba Kapuas',
    district: 'Kapuas',
    artifact: 'Bulu Enggang Emas',
    storySlug: 'penjaga-tajuk-enggang',
    questionId: 'q1',
    pos: { x: 14, y: 74 },
    xpReward: 150,
  },
  {
    id: 'stop-2',
    order: 2,
    title: 'Dermaga Kabut Mukok',
    district: 'Mukok',
    artifact: 'Dayung Ulin Kuno',
    storySlug: 'perahu-kabut-kapuas',
    questionId: 'q4',
    pos: { x: 34, y: 58 },
    xpReward: 180,
  },
  {
    id: 'stop-3',
    order: 3,
    title: 'Serambi Betang Parindu',
    district: 'Parindu',
    artifact: 'Lentera Damar Hangat',
    storySlug: 'cahaya-rumah-betang',
    questionId: 'q5',
    pos: { x: 52, y: 68 },
    xpReward: 200,
  },
  {
    id: 'stop-4',
    order: 4,
    title: 'Pohon Ara Tayan Hulu',
    district: 'Tayan Hulu',
    artifact: 'Botol Kunang-kunang',
    storySlug: 'pohon-ara-kunang-kunang',
    questionId: 'q8',
    pos: { x: 65, y: 40 },
    xpReward: 220,
  },
  {
    id: 'stop-5',
    order: 5,
    title: 'Sungai Jernih Sekayam',
    district: 'Sekayam',
    artifact: 'Daun Pakis Bijak',
    storySlug: 'pelanduk-dan-sungai-jernih',
    questionId: 'q9',
    pos: { x: 45, y: 24 },
    xpReward: 250,
  },
  {
    id: 'stop-6',
    order: 6,
    title: 'Tebing Batu Entikong',
    district: 'Entikong',
    artifact: 'Mahkota Rimba Sanggau',
    storySlug: 'air-terjun-batu-berbisik',
    questionId: 'q7',
    pos: { x: 82, y: 22 },
    xpReward: 300,
  },
];

export const LEADERBOARD_SAMPLE = [
  { name: 'Raka Pratama', xp: 1420, badge: 'Penjaga Rimba' },
  { name: 'Nadia Lestari', xp: 1280, badge: 'Pemburu Kisah' },
  { name: 'Bima Saputra', xp: 1150, badge: 'Sahabat Enggang' },
  { name: 'Sinta Maharani', xp: 980, badge: 'Penjelajah Sungai' },
  { name: 'Damar Wijaya', xp: 860, badge: 'Pendengar Fabel' },
];

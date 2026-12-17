export type ActivityCategory =
  | 'Perkuliahan'
  | 'Pelatihan Khusus'
  | 'Bootcamp'
  | 'Lokakarya'
  | 'Mentoring';

export interface TeachingMetric {
  value: string;
  label: string;
  context: string;
}

export interface TeachingActivity {
  id: string;
  title: string;
  category: ActivityCategory;
  partner: string;
  date: string;
  location: string;
  participants: string;
  summary: string;
  outcomes: string[];
  syllabusHighlights: string[];
  imageUrl: string;
  imageAlt: string;
  featured?: boolean;
  linkedCourseId?: string;
}

export interface CurriculumPillar {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  topics: string[];
  linkedCourseId: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  authorName: string;
  authorRole: string;
  organization: string;
  outcomeMetric: string;
}

export interface LessonQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LMSLesson {
  id: string;
  order: string;
  title: string;
  duration: string;
  summary: string;
  paragraphs: string[];
  keyPoints: string[];
  codeBlock?: {
    language: string;
    filename: string;
    code: string;
  };
  caseStudy: {
    title: string;
    description: string;
  };
  quiz: LessonQuiz;
}

export type CampusScope = 'pip' | 'usm' | 'semua';

export interface LMSCourse {
  id: string;
  code: string;
  campusScope: CampusScope;
  title: string;
  level: string;
  totalDuration: string;
  instructorNote: string;
  description: string;
  coverImage: string;
  coverAlt: string;
  lessons: LMSLesson[];
}

export interface EducationItem {
  number: string;
  degree: string;
  major: string;
  institution: string;
}

export interface TeachingHistoryItem {
  number: string;
  role: string;
  institution: string;
  period: string;
}

export interface SiteProfile {
  name: string;
  shortName: string;
  role: string;
  city: string;
  heroKicker: string;
  heroTitle: string;
  heroDescription: string;
  portraitUrl: string;
  portraitAlt: string;
  aboutParagraphs: string[];
  teachingHistory: TeachingHistoryItem[];
  educationHistory: EducationItem[];
}

export const EDUCATOR_PROFILE: SiteProfile = {
  name: 'Siswanto, S.Pd, S.Kom, M.Kom',
  shortName: 'Siswanto',
  role: 'Pendidik Teknologi Informasi, AI Engineer & Special Trainer Vibe Coding',
  city: 'Semarang, Jawa Tengah',
  heroKicker: 'Dosen sejak 2005 · Kampus PIP Semarang · Special Trainer SIPKOL USM',
  heroTitle: 'Membangun sistem cerdas dari AI Agent hingga arsitektur produksi.',
  heroDescription:
    'Berkiprah sebagai dosen sejak 2005 (STEKOM/UNISTEKOM 2005–2022 dan PIP Semarang 2022–sekarang) serta Special Trainer SIPKOL (Vibe Coding) di Universitas Semarang. Seluruh materi terapan AI, AI Agent, Vibe Coding, DevOps, Laravel, Next.js, PostgreSQL, dan Business Intelligence tersedia langsung melalui Portal LMS.',
  portraitUrl: '/assets/aistudio/image_18a9a869.png',
  portraitAlt:
    'Potret Siswanto, S.Pd, S.Kom, M.Kom berkacamata mengenakan kemeja putih resmi',
  aboutParagraphs: [
    'Mengajar di perguruan tinggi sejak tahun 2005—dimulai sebagai dosen di STEKOM (sekarang UNISTEKOM) hingga 2022, lalu melanjutkan pengabdian sebagai dosen di Kampus PIP Semarang sejak 2022 hingga sekarang—fokus pengajaran saya memadukan fondasi rekayasa perangkat lunak yang kokoh dengan perkembangan kecerdasan buatan modern.',
    'Di samping perkuliahan reguler, saya juga berperan sebagai Special Trainer program SIPKOL (Vibe Coding) di Universitas Semarang (USM). Peserta dibimbing menguasai AI, AI Agent, Vibe Coding, DevOps, Laravel, Next.js, PostgreSQL, hingga mengolah data menjadi dashboard Business Intelligence yang siap pakai.',
  ],
  teachingHistory: [
    {
      number: '01',
      role: 'Dosen',
      institution: 'STEKOM (sekarang UNISTEKOM)',
      period: '2005 – 2022',
    },
    {
      number: '02',
      role: 'Dosen',
      institution: 'Kampus PIP Semarang',
      period: '2022 – Sekarang',
    },
    {
      number: '03',
      role: 'Special Trainer SIPKOL (Vibe Coding)',
      institution: 'Universitas Semarang (USM)',
      period: 'Program Khusus',
    },
  ] as TeachingHistoryItem[],
  educationHistory: [
    {
      number: '01',
      degree: 'S.Pd',
      major: 'Sarjana Pendidikan Bahasa Inggris',
      institution: 'IKIP PGRI Semarang (sekarang UPGRIS)',
    },
    {
      number: '02',
      degree: 'S.Kom',
      major: 'Sistem Komputer',
      institution: 'UNIVSTEKOM Semarang',
    },
    {
      number: '03',
      degree: 'M.Kom',
      major: 'Teknik Informatika',
      institution: 'UDINUS Semarang',
    },
  ] as EducationItem[],
};

export const TEACHING_METRICS: TeachingMetric[] = [
  {
    value: '20+ Tahun',
    label: 'Pengalaman Mengajar',
    context: 'Dosen sejak 2005 di UNISTEKOM, PIP Semarang & Trainer USM',
  },
  {
    value: '8 Bidang',
    label: 'Kepakaran Teknologi Inti',
    context: 'AI, AI Agent, Vibe Coding, DevOps, Laravel, Next.js, PostgreSQL, BI',
  },
  {
    value: '3.800+',
    label: 'Mahasiswa & Peserta Latih',
    context: 'Perkuliahan reguler, pelatihan SIPKOL, bootcamp, dan lokakarya',
  },
  {
    value: '95%',
    label: 'Tingkat Implementasi Proyek',
    context: 'Peserta mampu merilis aplikasi full-stack dan dashboard analitik',
  },
];

export const TEACHING_ACTIVITIES: TeachingActivity[] = [
  {
    id: 'act-1',
    title: 'Special Trainer SIPKOL (Vibe Coding): Akselerasi Pengembangan Aplikasi Berbasis AI',
    category: 'Pelatihan Khusus',
    partner: 'Universitas Semarang (USM)',
    date: 'November 2026',
    location: 'Semarang',
    participants: 'Program SIPKOL USM',
    summary:
      'Pelatihan intensif sebagai Special Trainer SIPKOL (Vibe Coding) di Universitas Semarang yang membekali peserta teknik merumuskan spesifikasi arsitektur, prompting iteratif, validasi logika bisnis, hingga integrasi Next.js dan PostgreSQL secara cepat dan terstruktur.',
    outcomes: [
      'Peserta berhasil mengubah rancangan kebutuhan bisnis menjadi prototipe aplikasi web fungsional dalam satu sesi praktik.',
      'Menerapkan standar audit keamanan dan verifikasi kode hasil AI sebelum dirilis ke server produksi.',
    ],
    syllabusHighlights: [
      'Metodologi Spec-Driven Vibe Coding & Prompt Architecture',
      'Generasi Antarmuka Next.js & Skema Relasional PostgreSQL',
      'Debugging Terstruktur & Pengujian Kualitas Kode AI',
    ],
    imageUrl: '/src/assets/images/teaching_bootcamp_session_1796364925224.jpg',
    imageAlt: 'Pelatihan khusus SIPKOL Vibe Coding di Universitas Semarang',
    featured: true,
    linkedCourseId: 'course-ai-vibe',
  },
  {
    id: 'act-2',
    title: 'Perkuliahan & Praktikum Sistem Informasi, Laravel, dan Basis Data PostgreSQL',
    category: 'Perkuliahan',
    partner: 'Kampus PIP Semarang',
    date: 'Semester Berjalan 2026',
    location: 'Kampus PIP Semarang',
    participants: 'Taruna & Mahasiswa PIP Semarang',
    summary:
      'Mengajar mata kuliah dan praktikum teknologi informasi di Kampus PIP Semarang dengan penekanan pada perancangan basis data relasional PostgreSQL, pengembangan layanan web Laravel, serta otomatisasi pelaporan operasional.',
    outcomes: [
      'Mahasiswa mampu menyusun skema normalisasi PostgreSQL, relasi tabel, dan REST API menggunakan Laravel.',
      'Proyek akhir terintegrasi dengan laporan analitik terukur untuk kebutuhan tata kelola data.',
    ],
    syllabusHighlights: [
      'Arsitektur MVC, Eloquent ORM, dan Middleware Laravel',
      'Pemodelan Data & Optimasi Query SQL di PostgreSQL',
      'Integrasi Layanan Web dengan Standar Keamanan Akses',
    ],
    imageUrl: '/src/assets/images/teaching_guest_lecture_1796364926301.jpg',
    imageAlt: 'Kegiatan perkuliahan teknologi informasi di Kampus PIP Semarang',
    linkedCourseId: 'course-pip-kalk3',
  },
  {
    id: 'act-3',
    title: 'Bootcamp Membangun AI Agent Otonom dengan Function Calling & RAG PostgreSQL',
    category: 'Bootcamp',
    partner: 'Kelas Praktisi AI & Rekayasa Sistem',
    date: 'Oktober 2026',
    location: 'Semarang & Daring',
    participants: '85 Pengembang',
    summary:
      'Kelas terapan merancang AI Agent yang terhubung ke perkakas eksternal (tool calling), memori percakapan, serta pencarian dokumen semantik menggunakan ekstensi pgvector pada PostgreSQL.',
    outcomes: [
      'Peserta merakit AI Agent asisten layanan akademik dan operasional bisnis yang terhubung ke API internal.',
      'Menekan halusinasi jawaban AI dengan mekanisme grounding data langsung dari PostgreSQL.',
    ],
    syllabusHighlights: [
      'Pola Orkestrasi AI Agent & Guardrails Eksekusi Tool',
      'Retrieval-Augmented Generation (RAG) berbasis pgvector',
      'Evaluasi Akurasi & Latensi Respons Agen AI',
    ],
    imageUrl: '/src/assets/images/lms_workspace_banner_1796364926192.jpg',
    imageAlt: 'Sesi pengembangan AI Agent dan integrasi basis data PostgreSQL',
    linkedCourseId: 'course-ai-vibe',
  },
  {
    id: 'act-4',
    title: 'Lokakarya DevOps Praktis: Docker, CI/CD Pipeline & Deployment Laravel–Next.js',
    category: 'Lokakarya',
    partner: 'Tim Infrastruktur & Developer Semarang',
    date: 'September 2026',
    location: 'Semarang',
    participants: '45 Engineer',
    summary:
      'Pelatihan teknis menyusun kontainer Docker multi-stage, otomasi pengujian dan deployment melalui CI/CD pipeline, serta konfigurasi reverse proxy dan pemantauan server produksi.',
    outcomes: [
      'Tim peserta menstandarkan proses rilis dari repositori Git ke server VPS tanpa downtime.',
      'Mengurangi kesalahan konfigurasi lingkungan antara tahap pengembangan dan produksi.',
    ],
    syllabusHighlights: [
      'Containerisasi Aplikasi Laravel, Next.js, dan PostgreSQL',
      'Otomasi Build & Deploy lewat GitHub Actions CI/CD',
      'Manajemen Environment Secrets, SSL, & Log Monitoring',
    ],
    imageUrl: '/src/assets/images/teaching_design_workshop_1796364926290.jpg',
    imageAlt: 'Lokakarya DevOps dan perancangan pipeline deployment produksi',
    linkedCourseId: 'course-devops-bi',
  },
  {
    id: 'act-5',
    title: 'Workshop Business Intelligence: Data Warehouse PostgreSQL hingga Dashboard KPI',
    category: 'Lokakarya',
    partner: 'Unit Pengolahan Data & Analitik',
    date: 'Agustus 2026',
    location: 'Semarang',
    participants: '52 Analis & Staf IT',
    summary:
      'Membahas alur lengkap Business Intelligence mulai dari pembersihan data transaksional (ETL), penyusunan Star Schema di PostgreSQL, hingga visualisasi dashboard KPI eksekutif.',
    outcomes: [
      'Peserta membangun model data mart siap pakai yang memangkas waktu pembuatan laporan bulanan hingga 70%.',
      'Menghasilkan metrik operasional yang akurat dan konsisten antar unit kerja.',
    ],
    syllabusHighlights: [
      'Pemodelan Dimensi & Tabel Fakta (Star Schema)',
      'Query Analitik SQL Lanjutan (CTE & Window Functions)',
      'Desain Dashboard Business Intelligence Berbasis Keputusan',
    ],
    imageUrl: '/src/assets/images/teaching_bootcamp_session_1796364925224.jpg',
    imageAlt: 'Pelatihan Business Intelligence dan analitik data PostgreSQL',
    linkedCourseId: 'course-devops-bi',
  },
  {
    id: 'act-6',
    title: 'Mentoring Arsitektur Full-Stack: Laravel API, Next.js App Router & Otomasi AI',
    category: 'Mentoring',
    partner: 'Program Pendampingan Proyek & Riset',
    date: 'Juli – Oktober 2026',
    location: 'Semarang & Daring',
    participants: '24 Mentee',
    summary:
      'Pendampingan terstruktur untuk mahasiswa, dosen, dan pengembang industri dalam menyelesaikan proyek sistem informasi berarsitektur Laravel + Next.js + PostgreSQL yang diperkaya modul AI.',
    outcomes: [
      'Seluruh mentee menyelesaikan arsitektur aplikasi bersih lengkap dengan skrip deployment DevOps.',
      'Penerapan praktik code review ketat terhadap kode yang dihasilkan melalui alur Vibe Coding.',
    ],
    syllabusHighlights: [
      'Pemisahan Layanan Backend Laravel & Frontend Next.js',
      'Keamanan Autentikasi Token & Otorisasi Peran',
      'Audit Kinerja Query PostgreSQL Sebelum Go-Live',
    ],
    imageUrl: '/src/assets/images/lms_workspace_banner_1796364926192.jpg',
    imageAlt: 'Sesi mentoring arsitektur sistem informasi dan kode full-stack',
    linkedCourseId: 'course-laravel-next-pg',
  },
];

export const CURRICULUM_PILLARS: CurriculumPillar[] = [
  {
    id: 'pillar-01',
    number: '01',
    title: 'AI, AI Agent & Vibe Coding (SIPKOL)',
    subtitle: 'Merancang agen cerdas dan mengakselerasi pembuatan aplikasi berbasis prompt terstruktur.',
    description:
      'Mempelajari fondasi integrasi LLM ke dalam perangkat lunak nyata: perancangan AI Agent dengan pemanggilan fungsi (tool calling), arsitektur RAG, serta teknik Vibe Coding disiplin yang diajarkan pada program SIPKOL Universitas Semarang.',
    topics: [
      'AI & Prompt Engineering',
      'Orkestrasi AI Agent',
      'Vibe Coding Terstruktur',
      'RAG & pgvector',
    ],
    linkedCourseId: 'course-ai-vibe',
  },
  {
    id: 'pillar-02',
    number: '02',
    title: 'Full-Stack Laravel, Next.js & PostgreSQL',
    subtitle: 'Fondasi rekayasa web tangguh dari antarmuka reaktif hingga ketahanan basis data.',
    description:
      'Menguasai kombinasi teknologi produksi paling relevan untuk sistem informasi modern: Next.js untuk antarmuka cepat berbasis SSR/App Router, Laravel untuk logika bisnis dan REST API yang rapi, serta PostgreSQL sebagai tulang punggung penyimpanan data relasional.',
    topics: [
      'Laravel API & Eloquent',
      'Next.js App Router',
      'PostgreSQL Relasional',
      'Optimasi Query & Index',
    ],
    linkedCourseId: 'course-pip-kalk3',
  },
  {
    id: 'pillar-03',
    number: '03',
    title: 'DevOps & Business Intelligence',
    subtitle: 'Menjaga keandalan rilis server produksi dan mengubah data mentah menjadi wawasan eksekutif.',
    description:
      'Menghubungkan siklus akhir rekayasa perangkat lunak melalui containerisasi Docker dan pipeline CI/CD DevOps, lalu mengolah data operasional PostgreSQL menjadi laporan dan dashboard Business Intelligence yang siap digunakan pengambil kebijakan.',
    topics: [
      'Docker & CI/CD Pipeline',
      'Automasi Server DevOps',
      'ETL & Data Warehouse',
      'Dashboard Business Intelligence',
    ],
    linkedCourseId: 'course-devops-bi',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'testi-1',
    quote:
      'Sesi SIPKOL Vibe Coding bersama Pak Siswanto mengubah cara kami membangun aplikasi. Kami tidak lagi sekadar menyalin kode dari AI, tetapi memahami arsitektur prompt, validasi logika, hingga langsung menjalankannya dengan Next.js dan PostgreSQL.',
    authorName: 'Bagas Prasetyo',
    authorRole: 'Peserta Pelatihan SIPKOL (Vibe Coding)',
    organization: 'Universitas Semarang',
    outcomeMetric: 'Aplikasi prototipe selesai dalam 1 hari lokakarya',
  },
  {
    id: 'testi-2',
    quote:
      'Materi kuliah Laravel dan PostgreSQL yang beliau ajarkan di Kampus PIP Semarang sangat terstruktur dan dekat dengan kebutuhan industri. Penjelasannya membuat konsep relasi data dan API mudah dipraktikkan oleh mahasiswa.',
    authorName: 'Siti Nurhaliza',
    authorRole: 'Mahasiswa & Asisten Praktikum',
    organization: 'Kampus PIP Semarang',
    outcomeMetric: 'Sistem informasi tugas akhir rampung tepat waktu',
  },
  {
    id: 'testi-3',
    quote:
      'Pendampingan DevOps dan Business Intelligence dari Pak Siswanto membantu tim kami menata ulang pipeline deployment Docker serta merangkum jutaan baris transaksi PostgreSQL menjadi dashboard KPI harian yang stabil.',
    authorName: 'Hendra Gunawan',
    authorRole: 'IT Engineering Lead',
    organization: 'Mitra Solusi Data Jawa Tengah',
    outcomeMetric: 'Waktu rilis & pelaporan KPI terpangkas 65%',
  },
];

export const LMS_COURSES: LMSCourse[] = [
  {
    id: 'course-ai-vibe',
    code: 'MOD-AI01',
    campusScope: 'usm',
    title: 'AI, AI Agent & Vibe Coding Terstruktur',
    level: 'Menengah · Materi SIPKOL',
    totalDuration: '56 Menit',
    instructorNote:
      'Vibe Coding yang profesional menuntut kejelasan spesifikasi sistem, kontrak data, dan verifikasi manusia di setiap iterasi.',
    description:
      'Modul inti dari materi pelatihan SIPKOL dan AI Engineering: cara merumuskan spesifikasi Vibe Coding, membangun AI Agent berbasis tool calling, serta menghubungkannya ke basis data PostgreSQL.',
    coverImage: '/src/assets/images/teaching_bootcamp_session_1796364925224.jpg',
    coverAlt: 'Kelas AI Agent dan Vibe Coding SIPKOL bersama Siswanto',
    lessons: [
      {
        id: 'ai-1',
        order: '01',
        title: 'Metodologi Vibe Coding: Dari Spesifikasi ke Kode Produksi',
        duration: '18 Menit',
        summary:
          'Memahami alur Vibe Coding yang terkendali menggunakan dokumen spesifikasi ringkas, batasan arsitektur, dan review bertahap.',
        paragraphs: [
          'Vibe Coding bukan berarti meminta model AI menulis seluruh aplikasi tanpa arah. Ketika prompt diberikan secara samar, hasil kode sering kali mencampur logika tampilan dengan akses basis data, mengabaikan validasi input, dan sulit dipelihara saat fitur bertambah.',
          'Dalam pendekatan SIPKOL (Vibe Coding) di Universitas Semarang, kita menerapkan pola Spec-First: pengembang menetapkan terlebih dahulu entitas data PostgreSQL, kontrak endpoint API, dan batasan komponen Next.js sebelum meminta AI menghasilkan implementasi modul demi modul.',
        ],
        keyPoints: [
          'Tulis kontrak skema dan batasan fitur sebelum memulai sesi prompting kode.',
          'Pecah generasi kode menjadi unit kecil (skema DB -> API -> UI) agar mudah diverifikasi.',
          'Selalu lakukan audit keamanan, penanganan error, dan uji tepi terhadap keluaran AI.',
        ],
        codeBlock: {
          language: 'markdown',
          filename: 'docs/vibe-coding-spec.md',
          code: `# Spesifikasi Fitur: Pencatatan Kehadiran Pelatihan SIPKOL
- Stack Target: Next.js App Router + PostgreSQL + Drizzle/SQL
- Entitas Utama:
  1. participants (id, name, nim, institution, created_at)
  2. attendance_logs (id, participant_id, session_code, checked_in_at)
- Aturan Validasi Server:
  - Tolak duplikasi check-in untuk participant_id dan session_code yang sama (HTTP 409).
  - Kembalikan JSON terstruktur { success, message, data }.
- UI State Wajib: loading, error validasi per kolom, dan konfirmasi sukses.`,
        },
        caseStudy: {
          title: 'Studi Kasus: Pelatihan SIPKOL (Vibe Coding) di Universitas Semarang',
          description:
            'Peserta pelatihan yang menerapkan template Spec-First berhasil membangun modul presensi dan rekap sertifikat digital dengan error tipe TypeScript nol dan validasi server yang utuh.',
        },
        quiz: {
          question:
            'Apa langkah paling krusial sebelum menyuruh AI menghasilkan kode pada praktik Vibe Coding profesional?',
          options: [
            'Meminta AI langsung membuat seluruh aplikasi dalam satu prompt panjang tanpa struktur',
            'Menetapkan spesifikasi entitas data, kontrak API, serta batasan validasi terlebih dahulu',
            'Menonaktifkan pemeriksaan tipe TypeScript agar kode cepat selesai',
          ],
          correctIndex: 1,
          explanation:
            'Tepat! Spesifikasi arsitektur yang jelas menjaga hasil kode Vibe Coding tetap modular, aman, dan sesuai dengan skema database serta antarmuka yang diinginkan.',
        },
      },
      {
        id: 'ai-2',
        order: '02',
        title: 'Arsitektur AI Agent & Orkestrasi Tool Calling',
        duration: '20 Menit',
        summary:
          'Mengubah model bahasa dari sekadar penjawab teks menjadi AI Agent yang mampu memanggil fungsi dan basis data nyata.',
        paragraphs: [
          'Chatbot biasa hanya menghasilkan teks berdasarkan memori pelatihan modelnya. Sebaliknya, sebuah AI Agent memiliki loop penalaran: menerima tujuan pengguna, memilih perkakas (tool) yang tepat, mengeksekusi fungsi secara deterministik di server, lalu menyusun jawaban akhir berdasarkan data faktual.',
          'Kunci keandalan AI Agent terletak pada definisi skema parameter tool yang ketat dan pembatasan hak akses (least privilege) sehingga agen tidak pernah mengeksekusi aksi destruktif tanpa konfirmasi eksplisit.',
        ],
        keyPoints: [
          'Definisikan deskripsi fungsi dan tipe parameter tool sejelas mungkin untuk model AI.',
          'Jalankan eksekusi tool di sisi server dengan validasi hak akses sebelum menyentuh PostgreSQL.',
          'Batasi jumlah iterasi loop agen agar biaya token dan latensi tetap terkendali.',
        ],
        codeBlock: {
          language: 'typescript',
          filename: 'src/agent/tools.ts',
          code: `export interface AgentToolDefinition {
  name: string;
  description: string;
  execute: (args: { nim: string }) => Promise<Record<string, unknown>>;
}

export const lookupScheduleTool: AgentToolDefinition = {
  name: 'cek_jadwal_praktikum',
  description: 'Mengambil jadwal praktikum mahasiswa berdasarkan NIM dari PostgreSQL.',
  async execute({ nim }) {
    if (!/^[A-Z0-9]{6,15}$/i.test(nim)) {
      return { error: 'Format NIM tidak valid.' };
    }
    // Kueri terparameterisasi ke PostgreSQL
    return {
      nim,
      campus: 'Kampus PIP Semarang',
      lab: 'Lab Rekayasa Perangkat Lunak',
      schedule: 'Kamis, 09:30 WIB',
    };
  },
};`,
        },
        caseStudy: {
          title: 'Studi Kasus: AI Agent Asisten Akademik Kampus',
          description:
            'Dengan memisahkan logika tool lookupScheduleTool pada server, AI Agent mampu menjawab pertanyaan jadwal praktikum dan silabus secara akurat tanpa mengarang data.',
        },
        quiz: {
          question: 'Apa yang membedakan AI Agent dari sistem tanya-jawab LLM statis?',
          options: [
            'AI Agent hanya bisa menjawab pertanyaan dalam satu bahasa',
            'AI Agent mampu memutuskan dan memanggil perkakas/API eksternal secara berulang hingga tugas selesai',
            'AI Agent tidak memerlukan prompt atau skema fungsi sama sekali',
          ],
          correctIndex: 1,
          explanation:
            'Benar sekali. Kemampuan memilih dan mengeksekusi tool secara terstruktur menjadikan AI Agent dapat berinteraksi dengan database, API bisnis, dan layanan eksternal.',
        },
      },
      {
        id: 'ai-3',
        order: '03',
          title: 'Grounding RAG Berbasis PostgreSQL pgvector',
        duration: '18 Menit',
        summary:
          'Menghubungkan AI Agent ke dokumen silabus dan SOP organisasi menggunakan indeks vektor langsung di PostgreSQL.',
        paragraphs: [
          'Daripada mengelola database vektor terpisah yang menambah beban operasional DevOps, PostgreSQL menyediakan ekstensi pgvector yang memungkinkan data relasional dan embedding vektor disimpan dalam satu mesin yang sama.',
          'Dengan menggabungkan filter SQL standar (misalnya kategori dokumen atau hak akses peran) bersama pencarian kemiripan kosinus, sistem RAG menjadi jauh lebih akurat dan aman.',
        ],
        keyPoints: [
          'Gunakan pgvector agar metadata relasional dan embedding vektor tetap konsisten dalam satu transaksi.',
          'Selalu terapkan filter otorisasi SQL sebelum mengambil potongan teks untuk konteks AI.',
          'Sertakan sumber dokumen asli pada jawaban AI agar pengguna dapat melakukan verifikasi.',
        ],
        codeBlock: {
          language: 'sql',
          filename: 'sql/rag_pgvector_query.sql',
          code: `SELECT id, title, content,
       1 - (embedding <=> $1::vector) AS similarity_score
FROM knowledge_documents
WHERE module_category = $2
ORDER BY embedding <=> $1::vector
LIMIT 5;`,
        },
        caseStudy: {
          title: 'Studi Kasus: Basis Pengetahuan Silabus & Panduan Praktikum',
          description:
            'Dokumen panduan praktikum dan peraturan akademik diindeks ke PostgreSQL pgvector sehingga peserta dapat menanyakan sintaks maupun aturan tugas dengan rujukan halaman yang tepat.',
        },
        quiz: {
          question: 'Keunggulan utama memakai PostgreSQL + pgvector untuk sistem RAG adalah...',
          options: [
            'Menghilangkan kebutuhan melakukan backup database',
            'Dapat menggabungkan pencarian kemiripan vektor dengan filter relasional SQL dalam satu transaksi',
            'Membuat ukuran model LLM menjadi lebih kecil secara otomatis',
          ],
          correctIndex: 1,
          explanation:
            'Tepat! Menyimpan vektor di PostgreSQL memungkinkan query hybrid antara filter relasional (izin akses, tanggal, kategori) dan kemiripan semantik sekaligus.',
        },
      },
    ],
  },
  {
    id: 'course-pip-kalk3',
    code: 'KALK-03',
    campusScope: 'pip',
    title: 'PIP KALK 3: Factory & Meta Prompting Aplikasi Maritim (Google AI Studio)',
    level: 'Taruna KALK 3 · Kampus PIP Semarang',
    totalDuration: '120 Menit',
    instructorNote:
      '<p>Perkuliahan <strong>PIP KALK 3</strong> membekali taruna keterampilan merancang <strong>Factory / Meta Prompting</strong> agar AI Agent di <strong>Google AI Studio</strong> mampu membangun empat aplikasi operasional maritim dan kepelabuhanan secara terstruktur, aman, dan siap produksi.</p>',
    description:
      '<p>Kuliah inti KALK 3 Politeknik Ilmu Pelayaran Semarang yang terbagi menjadi <strong>4 modul proyek aplikasi utama</strong>: (1) Aplikasi Bisnis Angkutan Laut, (2) Aplikasi Manajemen Perusahaan Pelayaran, (3) Operasional Terminal Peti Kemas, serta (4) Manajemen Muatan Kapal dan Penumpang menggunakan AI Agent di Google AI Studio.</p>',
    coverImage: '/src/assets/images/teaching_guest_lecture_1796364926301.jpg',
    coverAlt: 'Perkuliahan PIP KALK 3 Factory dan Meta Prompting aplikasi maritim dengan Google AI Studio',
    lessons: [
      {
        id: 'kalk3-01',
        order: '01',
        title: 'Aplikasi Bisnis Angkutan Laut (Factory & Meta Prompting)',
        duration: '30 Menit',
        summary:
          '<p>Menyusun <strong>Factory / Meta Prompt</strong> di Google AI Studio untuk membangun aplikasi bisnis angkutan laut: manajemen rute pelayaran, kontrak freight/charter, kalkulasi biaya voyage, hingga pemantauan margin keuntungan.</p>',
        paragraphs: [
          '<h3>Konsep Factory &amp; Meta Prompting di Google AI Studio</h3><p>Dalam membangun perangkat lunak maritim berbasis AI Agent di <strong>Google AI Studio</strong>, pengembang tidak cukup memberi perintah satu kalimat seperti <em>"buatkan aplikasi angkutan laut"</em>. Pendekatan <strong>Factory / Meta Prompting</strong> memposisikan taruna sebagai arsitek sistem yang menulis cetak biru terstruktur—mencakup peran AI Agent, entitas basis data, rumus bisnis pelayaran, aturan validasi, hingga antarmuka kerja—sehingga AI Agent menghasilkan aplikasi yang konsisten dan siap pakai.</p><h3>Lingkup Proyek: Aplikasi Bisnis Angkutan Laut</h3><p>Modul pertama berfokus pada sisi komersial pelayaran (<em>Shipping Commercial &amp; Freight Business</em>): mengelola katalog rute pelayaran domestik maupun internasional, penawaran tarif pengangkutan (<em>Freight Quotation &amp; Charter Party</em>), estimasi biaya pelayaran (<em>Voyage Costing</em>: bahan bakar bunker, biaya labuh/tambat pelabuhan, agen, asuransi), serta kalkulasi otomatis <strong>Net Voyage Profit &amp; Margin</strong>.</p><ul><li><strong>Input Arsitektur AI Studio</strong>: Definisikan struktur data komoditas, satuan muatan (MT, CBM, TEU, Lumpsum), dan status kontrak (<code>Draft</code>, <code>Quoted</code>, <code>Active Voyage</code>, <code>Settled</code>).</li><li><strong>Verifikasi Output Agent</strong>: Pastikan rumus <code>Gross Revenue - Total Voyage Cost = Net Margin</code> terhitung secara real-time di setiap simulasi kontrak angkut.</li></ul>',
        ],
        keyPoints: [
          'Pisahkan lapisan komersial (Freight Contract & Quotation) dari pencatatan biaya operasional pelayaran (Voyage Disbursement).',
          'Sertakan rumus baku unit bisnis pelayaran (Freight/Ton, Bunker Consumption, Port Cost, dan Net Margin %) di dalam Meta Prompt.',
          'Gunakan Google AI Studio AI Agent dengan batasan validasi status kontrak agar data penagihan tidak ganda.',
          'Selalu uji skenario perubahan harga bunker atau keterlambatan sandar terhadap kelayakan margin rute.',
        ],
        codeBlock: {
          language: 'markdown',
          filename: 'prompts/01-bisnis-angkutan-laut.meta-prompt.md',
          code: `# META PROMPT — APLIKASI BISNIS ANGKUTAN LAUT (GOOGLE AI STUDIO AI AGENT)

## 1. Peran & Tujuan Sistem
Bertindaklah sebagai Senior Maritime Software Architect. Bangun aplikasi web lengkap untuk **Manajemen Bisnis Angkutan Laut (Sea Freight & Voyage Commercial System)** yang digunakan oleh bagian Komersial, Operasional Pelayaran, dan Keuangan perusahaan pelayaran.

## 2. Entitas Data & Relasi Inti
1. **ShippingRoutes**: id, origin_port, destination_port, distance_nm, estimated_days, base_freight_per_ton.
2. **FreightContracts**: id, contract_no, shipper_name, cargo_type, volume_mt, pricing_mode ('PER_TON' | 'LUMPSUM' | 'PER_TEU'), agreed_rate, status ('Draft' | 'Aktif' | 'Selesai' | 'Batal').
3. **VoyageCosting**: id, contract_id, vessel_name, bunker_cost, port_charges, agency_fee, cargo_handling_cost, other_cost.
4. **Invoices**: id, contract_id, invoice_no, gross_amount, tax_ppn, total_due, payment_status ('Unpaid' | 'Partial' | 'Paid').

## 3. Logika Bisnis & Rumus Otomatis
- Hitung **Gross Freight Revenue** otomatis berdasarkan \`volume_mt * agreed_rate\` (atau nilai tetap jika \`LUMPSUM\`).
- Hitung **Total Voyage Cost** = jumlah seluruh komponen biaya pada \`VoyageCosting\`.
- Hitung **Net Voyage Margin (Rp & %)** = \`(Gross Revenue - Total Cost) / Gross Revenue * 100\`.
- Tandai kontrak berisiko rugi (peringatan visual) apabila margin di bawah 12%.

## 4. Fitur & Antarmuka Wajib
- **Dashboard Komersial**: KPI Total Pendapatan Freight, Rata-rata Margin Pelayaran, Kontrak Aktif, dan Grafik Profitabilitas per Rute.
- **Kalkulator Simulasi Freight & Voyage**: Form interaktif simulasi tarif vs estimasi biaya sebelum penawaran dikirim ke shipper.
- **Tabel Kontrak & Penagihan**: Filter berdasarkan pelabuhan asal/tujuan dan status pembayaran, lengkap dengan tombol buat/cetak ringkasan tagihan.

## 5. Instruksi Verifikasi AI Agent
- Gunakan angka tabular pada semua tabel tarif dan margin.
- Validasi agar biaya negatif tidak dapat disimpan dan setiap kontrak aktif memiliki minimal satu estimasi biaya pelayaran.`,
        },
        caseStudy: {
          title: 'Studi Kasus PIP KALK 3: Simulasi Kontrak Angkutan Curah Koridor Surabaya – Makassar',
          description:
            '<p>Taruna KALK 3 menggunakan Meta Prompt di Google AI Studio untuk membangun modul penawaran angkutan kargo 5.000 MT. Saat komponen harga bunker naik 15%, kalkulator langsung menandai penurunan margin di bawah ambang batas 12% sehingga tim komersial dapat menyesuaikan skema tarif <em>freight</em> sebelum kontrak disepakati.</p>',
        },
        quiz: {
          question:
            'Mengapa rumus perhitungan bisnis seperti Gross Freight Revenue dan Net Voyage Margin harus ditulis eksplisit di dalam Factory / Meta Prompt Google AI Studio?',
          options: [
            'Agar AI Agent menerapkan logika perhitungan yang seragam dan deterministik sesuai aturan bisnis pelayaran',
            'Supaya aplikasi tidak membutuhkan antarmuka pengguna sama sekali',
            'Karena Google AI Studio hanya menerima prompt berupa angka tanpa kalimat',
          ],
          correctIndex: 0,
          explanation:
            '<p>Tepat! Menuliskan rumus dan ambang batas bisnis secara eksplisit di dalam Meta Prompt mencegah AI Agent menebak-nebak logika komersial pelayaran sehingga hasil perhitungan sistem akurat sejak iterasi pertama.</p>',
        },
      },
      {
        id: 'kalk3-02',
        order: '02',
        title: 'Aplikasi Manajemen Perusahaan Pelayaran (Factory & Meta Prompting)',
        duration: '30 Menit',
        summary:
          '<p>Merancang <strong>Factory / Meta Prompt</strong> di Google AI Studio untuk sistem tata kelola perusahaan pelayaran: registri armada kapal, penjadwalan awak kapal (crewing &amp; sertifikat STCW), serta perawatan kapal terencana (PMS).</p>',
        paragraphs: [
          '<h3>Arsitektur Tata Kelola Perusahaan Pelayaran</h3><p>Operasional perusahaan pelayaran (<em>Shipping Company Management</em>) bertumpu pada tiga pilar yang saling terhubung: kesiapan fisik kapal (<strong>Fleet &amp; Planned Maintenance System</strong>), kualifikasi dan rotasi awak kapal (<strong>Crewing &amp; STCW Compliance</strong>), serta pengendalian anggaran operasional armada.</p><h3>Mengorkestrasi AI Agent Google AI Studio</h3><p>Dengan teknik <strong>Factory Prompting</strong>, kita mengarahkan AI Agent di Google AI Studio untuk membangun relasi data terpadu antara tabel armada kapal, dokumen sertifikat kapal/pelaut yang memiliki tanggal kedaluwarsa, dan tiket pekerjaan pemeliharaan rutin (<em>Dry Docking &amp; Running Hours Maintenance</em>).</p><ul><li><strong>Pencegahan Risiko Kepatuhan</strong>: Meta Prompt mewajibkan sistem menandai otomatis sertifikat pelaut atau dokumen kelaiklautan kapal yang akan habis masa berlakunya dalam 30 hari.</li><li><strong>Kontrol Kesiapan Armada</strong>: Manajemen langsung melihat status setiap kapal (<code>In Operation</code>, <code>In Port</code>, <code>Maintenance / Dock</code>) beserta kelengkapan kru aktif di atas kapal.</li></ul>',
        ],
        keyPoints: [
          'Hubungkan master data kapal (IMO, GT, DWT, Tipe Kapal) dengan daftar kru aktif dan jadwal perawatan (PMS).',
          'Terapkan aturan peringatan otomatis untuk sertifikat awak kapal (COC, COP, BST, Medical Check-up) menjelang kedaluwarsa.',
          'Instruksikan AI Agent membuat alur persetujuan Work Order perawatan kapal sebelum status kapal kembali laik operasi.',
          'Sajikan ringkasan kesiapan armada dan biaya operasional per kapal dalam satu tampilan eksekutif.',
        ],
        codeBlock: {
          language: 'markdown',
          filename: 'prompts/02-manajemen-perusahaan-pelayaran.meta-prompt.md',
          code: `# META PROMPT — APLIKASI MANAJEMEN PERUSAHAAN PELAYARAN (GOOGLE AI STUDIO AI AGENT)

## 1. Peran & Tujuan Sistem
Bertindaklah sebagai Lead Maritime ERP Engineer. Bangun aplikasi **Manajemen Perusahaan Pelayaran (Shipping Company & Fleet Management System)** untuk mengelola armada kapal, awak kapal (crewing), sertifikasi keselamatan, dan pemeliharaan terencana (PMS).

## 2. Entitas Data & Relasi Inti
1. **Vessels**: id, vessel_code, imo_number, vessel_name, vessel_type ('Container' | 'Bulk' | 'Tanker' | 'General Cargo' | 'Passenger'), gt, dwt, operational_status ('Beroperasi' | 'Sandar' | 'Docking').
2. **CrewMembers**: id, seafarer_code, full_name, rank ('Nahkoda' | 'Mualim I' | 'KKM' | 'Masinis' | 'ABK'), assigned_vessel_id, sign_on_date, contract_end_date, duty_status ('On Board' | 'Standby' | 'Cuti').
3. **Certificates**: id, owner_type ('Vessel' | 'Crew'), owner_id, cert_name, cert_number, expiry_date.
4. **MaintenanceTasks (PMS)**: id, vessel_id, component_name, task_type ('Rutin' | 'Docking' | 'Perbaikan Darurat'), scheduled_date, estimated_cost, status ('Terjadwal' | 'Dikerjakan' | 'Selesai').

## 3. Aturan Bisnis & Peringatan Kepatuhan
- Hitung status sertifikat otomatis: **Kedaluwarsa** (< 0 hari), **Perlu Perpanjangan** (<= 30 hari), dan **Valid** (> 30 hari).
- Tampilkan peringatan pada profil kapal apabila kapal berstatus \`Beroperasi\` tetapi memiliki awak atau dokumen kapal yang kedaluwarsa.
- Catat riwayat total biaya perawatan per kapal per bulan.

## 4. Modul Antarmuka Wajib
- **Dashboard Kesiapan Armada**: Status jumlah kapal aktif/docking, daftar sertifikat kritis (< 30 hari), dan antrean perawatan PMS minggu ini.
- **Direktori Armada & Detail Kapal**: Tab ringkasan teknis kapal, kru On-Board aktif, dokumen kapal, dan riwayat perawatan.
- **Manajemen Crewing & Rotasi**: Form penugasan sign-on/sign-off pelaut beserta validasi sertifikat STCW.
- **Papan Kerja PMS (Maintenance)**: Filter per kapal dan prioritas tugas perbaikan.

## 5. Instruksi Kualitas Kode
- Pastikan seluruh label memakai istilah resmi pelayaran Indonesia yang rapi dan mudah dipahami taruna KALK.`,
        },
        caseStudy: {
          title: 'Studi Kasus PIP KALK 3: Pengendalian Sertifikasi Kru & Jadwal Docking Armada',
          description:
            '<p>Pada simulasi perusahaan pelayaran dengan 8 armada kapal niaga, aplikasi hasil Google AI Studio memetakan 14 sertifikat awak kapal yang mendekati masa habis berlaku dalam 30 hari ke depan serta mengoordinasikan jadwal <em>sign-off</em> pengganti sebelum kapal memasuki pelabuhan muat berikutnya.</p>',
        },
        quiz: {
          question:
            'Fitur validasi otomatis apa yang paling krusial disematkan dalam Meta Prompt modul Crewing & Sertifikasi Perusahaan Pelayaran?',
          options: [
            'Mengubah warna tema aplikasi setiap jam secara acak',
            'Memantau masa berlaku sertifikat kapal dan awak (<= 30 hari / kedaluwarsa) sebelum kapal dijadwalkan beroperasi',
            'Menghapus data kapal yang sudah selesai melakukan perawatan rutin',
          ],
          correctIndex: 1,
          explanation:
            '<p>Benar! Kepatuhan dokumen kapal dan sertifikat pelaut STCW menentukan kelaiklautan serta kelancaran <em>port clearance</em>; peringatan dini dan validasi status membantu mencegah penahanan kapal di pelabuhan.</p>',
        },
      },
      {
        id: 'kalk3-03',
        order: '03',
        title: 'Operasional Terminal Peti Kemas (Factory & Meta Prompting)',
        duration: '30 Menit',
        summary:
          '<p>Menyusun <strong>Factory / Meta Prompt</strong> di Google AI Studio untuk sistem operasional terminal peti kemas (TOS): penjadwalan sandar kapal (berth), bongkar-muat crane, tata letak Container Yard, serta pelacakan Gate-In/Gate-Out.</p>',
        paragraphs: [
          '<h3>Memodelkan Alur Fisik Terminal Peti Kemas ke AI Agent</h3><p>Operasional terminal peti kemas menuntut ketepatan alur dan koordinasi waktu nyata antara sisi laut (<em>Quayside / Berth</em>), lapangan penumpukan (<em>Container Yard / CY</em>), dan sisi darat (<em>Gate &amp; Trucking</em>). Ketika kita merumuskan Meta Prompt untuk AI Agent di <strong>Google AI Studio</strong>, kunci keberhasilannya adalah mendefinisikan <strong>mesin status kontainer (Container Lifecycle State)</strong> secara ketat.</p><h3>Komponen Inti yang Dihasilkan Factory Prompt</h3><ul><li><strong>Berth &amp; Crane Planning</strong>: Penjadwalan tambatan kapal (<code>ETA</code>, <code>ETB</code>, <code>ETD</code>), jumlah alokasi <em>Quay Container Crane (QCC)</em>, dan target produktivitas bongkar-muat (<em>BCH / Box per Crane Hour</em>).</li><li><strong>Container Yard (CY) &amp; Koordinat Slot</strong>: Pelacakan posisi peti kemas berbasis koordinat <code>Block - Bay - Row - Tier</code>, pemisahan kontainer ekspor/impor, <em>Reefer</em> (suhu terkontrol), serta pemantauan <strong>Yard Occupancy Ratio (YOR)</strong>.</li><li><strong>Gate Operations &amp; Dwelling Time</strong>: Pencatatan masuk-keluar truk melalui <em>Equipment Interchange Receipt (EIR)</em>, validasi izin bea cukai/DO, dan perhitungan otomatis lama inap kontainer (<em>Dwelling Time</em>).</li></ul>',
        ],
        keyPoints: [
          'Definisikan siklus hidup status kontainer secara berurutan (On Vessel -> Discharged -> Stacked CY -> Customs Released -> Gate-Out).',
          'Gunakan koordinat fisik blok lapangan (Block-Bay-Row-Tier) agar setiap peti kemas memiliki lokasi unik tanpa bentrok slot.',
          'Hitung KPI operasional terminal secara langsung: Yard Occupancy Ratio (YOR %), Box per Crane Hour (BCH), dan rata-rata Dwelling Time.',
          'Sertakan monitor khusus kontainer Reefer dan status segel/kepabeanan di dalam Meta Prompt.',
        ],
        codeBlock: {
          language: 'markdown',
          filename: 'prompts/03-operasional-terminal-peti-kemas.meta-prompt.md',
          code: `# META PROMPT — OPERASIONAL TERMINAL PETI KEMAS / TOS (GOOGLE AI STUDIO AI AGENT)

## 1. Peran & Tujuan Sistem
Bertindaklah sebagai Senior Port & Terminal Operating System (TOS) Architect. Bangun aplikasi web **Operasional Terminal Peti Kemas** untuk memantau jadwal sandar kapal, aktivitas bongkar-muat crane, penataan lapangan penumpukan (Container Yard), dan lalu lintas Gate-In/Gate-Out.

## 2. Entitas Data & Siklus Status
1. **BerthCalls**: id, vessel_name, voyage_no, berth_no ('Dermaga 01' | 'Dermaga 02'), eta, etb, etd, crane_count, planned_moves, completed_moves, status ('Terjadwal' | 'Sandar' | 'Bongkar/Muat' | 'Selesai').
2. **Containers**: id, container_no (format ISO 4 huruf + 7 angka), size_type ('20GP' | '40GP' | '40HC' | '40RF'), category ('Impor' | 'Ekspor' | 'Transhipment'), full_empty ('Full' | 'Empty'), yard_slot ('Block-Bay-Row-Tier'), lifecycle_status ('Di Kapal' | 'Di Lapangan' | 'Ditahan Bea Cukai' | 'Siap Keluar' | 'Gate-Out'), gate_in_at, gate_out_at, temperature_c.
3. **GateTransactions**: id, eir_no, container_no, truck_plate, direction ('Gate-In' | 'Gate-Out'), driver_name, seal_no, processed_at.

## 3. Aturan Bisnis & KPI Terminal
- Hitung **Yard Occupancy Ratio (YOR %)** = \`(Total Slot Terisi / Kapasitas Total CY) * 100\`, beri indikator peringatan jika YOR >= 80%.
- Hitung **Dwelling Time (hari)** per kontainer sejak tanggal \`gate_in_at\` hingga \`gate_out_at\` (atau waktu saat ini).
- Tolak penempatan dua kontainer aktif pada \`yard_slot\` yang sama dan cegah \`Gate-Out\` apabila status masih \`Ditahan Bea Cukai\`.

## 4. Antarmuka Operasional Wajib
- **Papan Kendali Terminal**: KPI YOR %, rata-rata Dwelling Time, kapal sedang sandar, dan jumlah kontainer Reefer aktif.
- **Peta Grid Container Yard (CY)**: Visualisasi blok penumpukan interaktif untuk melihat slot kosong, terisi impor/ekspor, serta klik kontainer untuk pindah slot.
- **Manajemen Tambatan & Crane**: Progres real-time \`completed_moves / planned_moves\` per kapal.
- **Loket Gate-In / Gate-Out (EIR)**: Form transaksi truk cepat dengan validasi nomor kontainer dan pelepasan status dokumen.`,
        },
        caseStudy: {
          title: 'Studi Kasus PIP KALK 3: Pengendalian Kepadatan Container Yard & Pelepasan Gate-Out',
          description:
            '<p>Dengan menggunakan aplikasi Terminal Operating System hasil Google AI Studio, petugas perencanaan lapangan dapat mendeteksi Blok A yang mencapai YOR 84%, memindahkan antrean kontainer ekspor ke Blok C sebelum kapal berikutnya sandar, serta mencegah pengeluaran kontainer yang belum memiliki status pelepasan kepabeanan.</p>',
        },
        quiz: {
          question:
            'Validasi alur (state guardrail) manakah yang wajib diterapkan pada proses transaksi Gate-Out Terminal Peti Kemas?',
          options: [
            'Mengizinkan seluruh truk keluar gerbang tanpa memeriksa nomor peti kemas maupun status dokumen',
            'Memastikan kontainer sudah berstatus siap keluar (tidak ditahan bea cukai) dan mencatat nomor truk serta waktu keluar secara otomatis',
            'Menghapus data kapal dari daftar tambatan segera setelah truk masuk gerbang',
          ],
          correctIndex: 1,
          explanation:
            '<p>Tepat! Dalam sistem TOS, kendali gerbang (Gate Control) harus memastikan kepatuhan pelepasan dokumen kepabeanan/DO serta akurasi pencatatan EIR sebelum peti kemas meninggalkan area terminal.</p>',
        },
      },
      {
        id: 'kalk3-04',
        order: '04',
        title: 'Manajemen Muatan Kapal dan Penumpang (Factory & Meta Prompting)',
        duration: '30 Menit',
        summary:
          '<p>Merumuskan <strong>Factory / Meta Prompt</strong> di Google AI Studio untuk sistem manajemen muatan kapal dan penumpang: manifes kargo &amp; B/L, alokasi palka &amp; batas DWT, segregasi muatan berbahaya (IMDG), hingga boarding penumpang.</p>',
        paragraphs: [
          '<h3>Menggabungkan Manajemen Kargo &amp; Penumpang dengan Guardrail Keselamatan</h3><p>Pada kapal penumpang, kapal perintis, maupun kapal Ro-Ro/ferry, manajemen wajib mengendalikan dua aliran manifest secara presisi sekaligus: <strong>manajemen muatan kargo/kendaraan</strong> dan <strong>manajemen tiket serta manifes penumpang</strong>. Kesalahan penghitungan berat muatan (<em>Over-DWT</em>) atau kelebihan kapasitas penumpang merupakan pelanggaran serius keselamatan pelayaran.</p><h3>Bagaimana Meta Prompt Menjamin Kepatuhan Keselamatan</h3><p>Dalam sesi Factory Prompting di <strong>Google AI Studio</strong>, kita menanamkan aturan pembatas keselamatan (<em>Safety Guardrails</em>) ke dalam instruksi AI Agent:</p><ul><li><strong>Kontrol Kapasitas Bobot &amp; Palka (Stowage &amp; Load Meter)</strong>: Setiap penambahan item muatan otomatis memperbarui total tonase terpakai terhadap batas maksimal daya angkut kapal, serta menandai muatan berbahaya (<em>Dangerous Goods / IMDG Class</em>).</li><li><strong>Verifikasi Manifes Penumpang</strong>: Setiap penjualan tiket terikat pada kuota kursi/kabin dan batas maksimal <em>Passenger Capacity</em>, dilanjutkan dengan proses <em>Check-In</em> dan <em>Boarding</em> untuk menghasilkan daftar final manifes keberangkatan kapal (<em>Sail Clearance Manifest</em>).</li></ul>',
        ],
        keyPoints: [
          'Terapkan batas kapasitas otomatis baik untuk tonase kargo (MT / DWT limit) maupun kuota maksimal penumpang kapal.',
          'Kelompokkan dan beri penanda khusus untuk muatan berbahaya (IMDG Code) agar tidak tercampur sembarangan di palka atau geladak.',
          'Sediakan alur terintegrasi dari pemesanan/manifestasi awal hingga status Check-In dan Boarding sebelum kapal bertolak.',
          'Hasilkan ringkasan Manifes Final Muatan & Penumpang yang siap diperiksa Syahbandar/Nahkoda.',
        ],
        codeBlock: {
          language: 'markdown',
          filename: 'prompts/04-manajemen-muatan-kapal-dan-penumpang.meta-prompt.md',
          code: `# META PROMPT — MANAJEMEN MUATAN KAPAL DAN PENUMPANG (GOOGLE AI STUDIO AI AGENT)

## 1. Peran & Tujuan Sistem
Bertindaklah sebagai Maritime Operations & Safety Software Architect. Bangun aplikasi **Manajemen Muatan Kapal dan Penumpang (Vessel Cargo & Passenger Manifest System)** untuk mengelola pelayaran aktif, penempatan muatan (stowage), penanganan barang berbahaya (IMDG), serta tiketing dan boarding penumpang.

## 2. Entitas Data & Relasi Inti
1. **VoyageSchedules**: id, voyage_code, vessel_name, origin_port, destination_port, departure_time, max_cargo_ton, max_passengers, departure_status ('Persiapan Muat' | 'Boarding' | 'Siap Berlayar' | 'Berlayar').
2. **CargoManifests**: id, voyage_id, bl_number, shipper_name, cargo_description, stowage_zone ('Palka 1' | 'Palka 2' | 'Dek Kendaraan' | 'Dek Atas'), weight_ton, volume_cbm, is_dangerous_goods (boolean), imdg_class, load_status ('Terdaftar' | 'Dimuat' | 'Bongkar').
3. **PassengerTickets**: id, voyage_id, ticket_no, passenger_name, id_number, cabin_class ('VIP' | 'Ekonomi' | 'Dek'), seat_no, baggage_kg, check_in_status ('Terpesan' | 'Check-In' | 'Boarded' | 'Batal').

## 3. Aturan Keselamatan & Validasi Wajib
- Hitung **Total Muatan Terpakai (ton & % kapasitas)** secara real-time; **blokir penyimpanan muatan baru** apabila melebihi \`max_cargo_ton\` pelayaran tersebut.
- Hitung **Total Penumpang Aktif**; **blokir penerbitan tiket baru** jika mencapai \`max_passengers\`.
- Muatan dengan \`is_dangerous_goods = true\` wajib mengisi \`imdg_class\` dan mendapat penanda visual peringatan keselamatan di daftar palka.

## 4. Antarmuka Operasional Wajib
- **Ringkasan Keseimbangan Pelayaran**: Progress bar kapasitas tonase kargo per zona palka dan keterisian kursi penumpang.
- **Manifes Kargo & Stowage**: Form input Bill of Lading, filter per zona palka, dan penanda barang berbahaya IMDG.
- **Loket Penumpang & Boarding**: Daftar penumpang, pencarian kode tiket cepat, tombol ubah status Check-In -> Boarded, dan indikator jumlah penumpang yang belum naik kapal.
- **Ringkasan Siap Berlayar (Sail Clearance)**: Rekapitulasi total tonase, jumlah DG, dan total penumpang \`Boarded\` siap cetak/ekspor.`,
        },
        caseStudy: {
          title: 'Studi Kasus PIP KALK 3: Pengawasan Muatan Ro-Ro & Manifes Boarding Penumpang',
          description:
            '<p>Dalam skenario pelayaran antar-pulau berkapasitas 850 ton muatan dan 400 penumpang, aplikasi yang dibangun dengan Google AI Studio menolak kelebihan muatan dek kendaraan pada ton ke-855, menandai 2 unit tangki bahan kimia kelas IMDG-3 di zona dek terbuka, dan memastikan seluruh 382 penumpang berstatus <em>Boarded</em> tercatat akurat pada manifes akhir sebelum bertolak.</p>',
        },
        quiz: {
          question:
            'Apa fungsi utama aturan blokir otomatis pada Meta Prompt Manajemen Muatan Kapal dan Penumpang?',
          options: [
            'Mencegah kelebihan muatan (over-DWT) dan kelebihan kuota penumpang demi keselamatan pelayaran serta keakuratan manifes',
            'Membatalkan seluruh jadwal pelayaran meskipun kapasitas kapal masih kosong',
            'Menggabungkan semua muatan berbahaya IMDG ke dalam satu ruang kabin penumpang',
          ],
          correctIndex: 0,
          explanation:
            '<p>Benar sekali! Validasi batas maksimal muatan kargo, pemisahan muatan berbahaya IMDG, dan kuota penumpang merupakan pilar keselamatan pelayaran wajib yang harus dikunci di tingkat logika aplikasi.</p>',
        },
      },
    ],
  },
  {
    id: 'course-devops-bi',
    code: 'MOD-DB03',
    campusScope: 'semua',
    title: 'DevOps Produksi & Business Intelligence (BI)',
    level: 'Menengah · Infrastruktur & Analitik',
    totalDuration: '48 Menit',
    instructorNote:
      'Perangkat lunak yang baik harus mudah dirilis berulang kali secara aman (DevOps) dan mampu menjawab pertanyaan strategis melalui data (Business Intelligence).',
    description:
      'Menguasai alur CI/CD, containerisasi Docker untuk aplikasi web modern, hingga merancang data mart PostgreSQL dan dashboard Business Intelligence yang akurat.',
    coverImage: '/src/assets/images/lms_workspace_banner_1796364926192.jpg',
    coverAlt: 'Setup workstation DevOps dan perancangan dashboard Business Intelligence',
    lessons: [
      {
        id: 'db-1',
        order: '01',
        title: 'Containerisasi Docker & Alur CI/CD Otomatis',
        duration: '24 Menit',
        summary:
          'Membangun image Docker yang ramping (multi-stage build) dan mengotomatiskan pengujian serta deployment lewat CI/CD.',
        paragraphs: [
          'Ungkapan klasik "berjalan di laptop saya, tapi gagal di server" diselesaikan oleh DevOps melalui containerisasi Docker. Dengan mengemas runtime aplikasi, dependensi, dan konfigurasi ke dalam Dockerfile deterministik, perilaku aplikasi di tahap pengembangan dan produksi menjadi identik.',
          'Selanjutnya, pipeline CI/CD (seperti GitHub Actions) menjalankan linting, pemeriksaan tipe TypeScript/PHP, build produksi, hingga deployment otomatis ke server setiap kali kode lolos peninjauan ke branch utama.',
        ],
        keyPoints: [
          'Gunakan multi-stage Docker build untuk memangkas ukuran image produksi.',
          'Jangan pernah menyematkan file .env atau kredensial rahasia ke dalam image Docker.',
          'Jalankan test dan build check di pipeline CI sebelum melakukan deploy ke server.',
        ],
        codeBlock: {
          language: 'dockerfile',
          filename: 'Dockerfile',
          code: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
EXPOSE 3000
CMD ["npm", "run", "start"]`,
        },
        caseStudy: {
          title: 'Studi Kasus: Standarisasi Rilis Aplikasi Web Kampus & Mitra',
          description:
            'Penerapan multi-stage Docker build dan GitHub Actions menurunkan ukuran image produksi hingga 60% dan mempercepat rollback darurat menjadi kurang dari satu menit.',
        },
        quiz: {
          question: 'Apa tujuan utama penggunaan multi-stage build pada Dockerfile produksi?',
          options: [
            'Menyimpan seluruh kode sumber dan compiler di dalam container akhir',
            'Memisahkan tahap kompilasi dari runtime akhir agar image produksi lebih kecil dan aman',
            'Menghapus kebutuhan akan reverse proxy Nginx',
          ],
          correctIndex: 1,
          explanation:
            'Tepat! Multi-stage build hanya menyalin hasil build yang diperlukan ke image akhir, sehingga ukuran kontainer kecil dan permukaan serangan berkurang.',
        },
      },
      {
        id: 'db-2',
        order: '02',
        title: 'Business Intelligence: Star Schema & Query Analitik PostgreSQL',
        duration: '24 Menit',
        summary:
          'Mengubah data transaksional menjadi model analitik Star Schema dan KPI eksekutif menggunakan SQL CTE dan Window Functions.',
        paragraphs: [
          'Basis data transaksional (OLTP) seperti tabel operasional Laravel dioptimalkan untuk penulisan cepat per baris. Namun, ketika manajemen membutuhkan grafik tren tahunan, tingkat kelulusan per program studi, atau retensi peserta untuk Business Intelligence, menjalankan kueri agregasi berat langsung di tabel transaksional dapat membebani pengguna aktif.',
          'Solusinya adalah membangun lapisan data mart berpola Star Schema (tabel fakta metrik + tabel dimensi waktu/program) menggunakan materialized view atau proses ETL terjadwal di PostgreSQL, lalu menyajikannya ke alat BI seperti Metabase atau Power BI.',
        ],
        keyPoints: [
          'Pisahkan tabel fakta terukur (fact_enrollments) dari tabel dimensi deskriptif (dim_courses, dim_time).',
          'Manfaatkan CTE (WITH) dan Window Functions untuk menghitung pertumbuhan periode secara bersih.',
          'Gunakan Materialized View di PostgreSQL untuk mempercepat pemuatan dashboard BI.',
        ],
        codeBlock: {
          language: 'sql',
          filename: 'bi/kpi_monthly_growth.sql',
          code: `WITH monthly_completions AS (
  SELECT
    DATE_TRUNC('month', completed_at) AS period_month,
    course_category,
    COUNT(*) AS total_graduates
  FROM fact_course_completions
  GROUP BY 1, 2
)
SELECT
  period_month,
  course_category,
  total_graduates,
  LAG(total_graduates) OVER (
    PARTITION BY course_category ORDER BY period_month
  ) AS prev_month_graduates
FROM monthly_completions
ORDER BY period_month DESC;`,
        },
        caseStudy: {
          title: 'Studi Kasus: Dashboard Business Intelligence Capaian Pelatihan',
          description:
            'Dengan menggabungkan Materialized View PostgreSQL dan fungsi LAG(), pimpinan program dapat memantau pertumbuhan kelulusan peserta per bulan secara langsung dalam hitungan milidetik.',
        },
        quiz: {
          question: 'Mengapa pendekatan Star Schema lebih disukai untuk kebutuhan Business Intelligence dibanding langsung melakukan JOIN puluhan tabel transaksional?',
          options: [
            'Karena menyederhanakan kueri agregasi dan mempercepat pembacaan metrik pada alat dashboard BI',
            'Karena Star Schema hanya dapat digunakan untuk menyimpan file gambar',
            'Karena Star Schema menonaktifkan seluruh indeks database',
          ],
          correctIndex: 0,
          explanation:
            'Benar sekali! Struktur tabel fakta dan dimensi pada Star Schema mengurangi kompleksitas JOIN sehingga dashboard Business Intelligence tampil cepat dan konsisten.',
        },
      },
    ],
  },
];

export type ProjectSector =
  | 'ERP, HRM & Pendidikan'
  | 'Konstruksi & Properti'
  | 'Publikasi & Hospitality'
  | 'Retail & PoS';

export type ProjectVisualVariant =
  | 'hrm'
  | 'erp'
  | 'construction'
  | 'property'
  | 'hotel'
  | 'journal'
  | 'pos';

export interface PortfolioProject {
  id: string;
  title: string;
  client: string;
  sector: ProjectSector;
  year: string;
  role: string;
  summary: string;
  techStack: string[];
  keyFeatures: string[];
  impactMetrics: string[];
  visualVariant: ProjectVisualVariant;
  featured?: boolean;
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'proj-erp-tasbih',
    title: 'ERP Yayasan PPTQ CAHAYA TASBIH',
    client: 'Yayasan PPTQ Cahaya Tasbih',
    sector: 'ERP, HRM & Pendidikan',
    year: '2026',
    role: 'System Architect & Lead Full-Stack Engineer',
    summary:
      'Sistem Enterprise Resource Planning (ERP) terpadu yang menyatukan tata kelola akademik santri, keuangan SPP & donasi, kepegawaian pengajar, inventaris aset asrama, serta pelaporan eksekutif yayasan dalam satu platform terpusat.',
    techStack: ['Laravel', 'PostgreSQL', 'Next.js', 'Docker DevOps', 'Business Intelligence'],
    keyFeatures: [
      'Modul keuangan terintegrasi untuk tagihan SPP, kas masuk/keluar, dan rekonsiliasi buku besar yayasan',
      'Manajemen data induk santri, tahfidz, presensi harian, serta evaluasi capaian belajar per halaqoh',
      'Otorisasi akses berbasis peran (RBAC) antara pengurus yayasan, bendahara, tata usaha, dan wali santri',
      'Dashboard Business Intelligence untuk memantau arus kas dan okupansi asrama secara real-time',
    ],
    impactMetrics: [
      'Menyatukan 5 unit administrasi yayasan dari pencatatan terpisah ke satu basis data PostgreSQL',
      'Waktu penyusunan laporan keuangan bulanan berkurang dari 5 hari kerja menjadi hitungan menit',
      'Transparansi tagihan dan progres hafalan dapat dipantau langsung oleh wali santri',
    ],
    visualVariant: 'erp',
    featured: true,
  },
  {
    id: 'proj-konstruksi-wsm',
    title: 'Aplikasi Proyek Konstruksi CV. Wahana Sinergi Mitra',
    client: 'CV. Wahana Sinergi Mitra',
    sector: 'Konstruksi & Properti',
    year: '2025',
    role: 'Lead Engineer & Database Architect',
    summary:
      'Platform pengendalian proyek konstruksi yang dirancang untuk memonitor Rencana Anggaran Biaya (RAB), kurva-S progres fisik lapangan, pengadaan material vendor, dan pencairan termin proyek.',
    techStack: ['Laravel', 'PostgreSQL', 'REST API', 'Business Intelligence', 'CI/CD'],
    keyFeatures: [
      'Penyusunan RAB multi-tahap dengan kontrol deviasi biaya aktual versus anggaran rencana',
      'Pelaporan progres lapangan harian lengkap dengan dokumentasi foto dan perhitungan bobot pekerjaan',
      'Pelacakan stok material gudang proyek, surat jalan, serta penagihan termin subkontraktor',
    ],
    impactMetrics: [
      'Mendeteksi pembengkakan biaya material sejak dini sebelum melewati batas pagu proyek',
      'Rekapitulasi progres mingguan lintas lokasi proyek tersedia seragam bagi direksi',
    ],
    visualVariant: 'construction',
  },
  {
    id: 'proj-properti-mkn',
    title: 'Website dan Aplikasi Manajemen Pengembang PT. Mahesa Kemala Nawasena',
    client: 'PT. Mahesa Kemala Nawasena',
    sector: 'Konstruksi & Properti',
    year: '2025',
    role: 'Full-Stack & DevOps Engineer',
    summary:
      'Kombinasi situs pemasaran digital dan sistem manajemen pengembang properti (developer) untuk mengelola ketersediaan kavling, alur pemesanan unit, cicilan konsumen, hingga berkas legalitas KPR.',
    techStack: ['Next.js', 'Laravel API', 'PostgreSQL', 'Docker', 'Nginx'],
    keyFeatures: [
      'Website profil perumahan interaktif dengan pemetaan status kavling tersedia, dipesan, dan terjual',
      'Portal manajemen pemasaran untuk mencatat prospek (CRM), surat pemesanan rumah, dan jadwal angsuran',
      'Pelacakan kelengkapan dokumen legalitas akad KPR, IMB/PBG, dan serah-terima kunci unit',
    ],
    impactMetrics: [
      'Menghilangkan risiko pemesanan ganda (double booking) pada unit kavling unggulan',
      'Mempercepat sinkronisasi data antara tim pemasaran lapangan dan admin keuangan kantor',
    ],
    visualVariant: 'property',
  },
  {
    id: 'proj-hotel-gm',
    title: 'Website Grand Master Hotel Purwodadi',
    client: 'Grand Master Hotel Purwodadi',
    sector: 'Publikasi & Hospitality',
    year: '2025',
    role: 'Web Architect & UI Engineer',
    summary:
      'Website resmi dan sistem informasi layanan perhotelan yang menampilkan katalog tipe kamar, fasilitas ruang pertemuan (ballroom & meeting room), paket acara, serta alur reservasi langsung yang responsif.',
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'REST API', 'SEO Optimization'],
    keyFeatures: [
      'Katalog kamar dan fasilitas hotel dengan informasi tarif transparan serta galeri berkecepatan muat tinggi',
      'Formulir permintaan reservasi kamar dan pemesanan ruang pertemuan/pernikahan secara daring',
      'Panel pengelolaan promo musiman, berita acara hotel, dan optimasi SEO lokal Purwodadi',
    ],
    impactMetrics: [
      'Meningkatkan visibilitas pencarian organik hotel dan permintaan reservasi langsung tanpa perantara',
      'Skor performa pemuatan mobile dioptimalkan sehingga nyaman diakses calon tamu di perjalanan',
    ],
    visualVariant: 'hotel',
  },
  {
    id: 'proj-jurnal-iamjos',
    title: 'Platform Manajemen Publikasi Jurnal IamJOS dari Lembaga APJI',
    client: 'Lembaga APJI (IamJOS)',
    sector: 'Publikasi & Hospitality',
    year: '2026',
    role: 'Platform Architect & AI Workflow Engineer',
    summary:
      'Platform terpadu pengelolaan naskah ilmiah dan publikasi jurnal untuk Lembaga APJI guna memfasilitasi pengajuan artikel penulis, penugasan reviewer sejawat (peer-review), pelacakan revisi, hingga penerbitan edisi jurnal.',
    techStack: ['Laravel', 'Next.js', 'PostgreSQL', 'AI Text Screening', 'DevOps'],
    keyFeatures: [
      'Alur kerja editorial lengkap: submit naskah, desk evaluation, blind peer-review, revisi, dan layout final',
      'Asistensi AI untuk pemeriksaan kelengkapan struktur abstrak, kata kunci, dan konsistensi sitasi awal',
      'Direktori terbitan arsip edisi jurnal dengan metadata terstruktur siap indeksasi ilmiah',
    ],
    impactMetrics: [
      'Memangkas waktu koordinasi korespondensi antara editor, reviewer, dan penulis naskah',
      'Seluruh riwayat catatan telaah sejawat terdokumentasi rapi untuk kebutuhan akreditasi jurnal',
    ],
    visualVariant: 'journal',
  },
  {
    id: 'proj-pos-kusuma',
    title: 'Aplikasi Grosir dan PoS dari Kusuma Grosir',
    client: 'Kusuma Grosir',
    sector: 'Retail & PoS',
    year: '2026',
    role: 'Full-Stack & BI System Engineer',
    summary:
      'Aplikasi Point of Sale (PoS) dan manajemen distribusi grosir berkecepatan tinggi yang menangani harga bertingkat (satuan, renteng, dus/karton), stok multi-gudang, piutang pelanggan toko, serta analitik margin penjualan.',
    techStack: ['Laravel', 'PostgreSQL', 'Next.js', 'Business Intelligence', 'Docker'],
    keyFeatures: [
      'Kasir PoS cepat dengan pemindaian barcode dan penetapan harga otomatis berdasarkan jumlah pembelian grosir',
      'Manajemen konversi satuan bertingkat, kartu stok real-time, serta peringatan batas minimum barang',
      'Laporan Business Intelligence harian mengenai produk terlaris, perputaran stok lambat, dan laba bersih',
    ],
    impactMetrics: [
      'Proses transaksi kasir grosir bervolume besar berjalan stabil tanpa antrean panjang',
      'Selisih pencatatan stok gudang dan kasir turun signifikan berkat sinkronisasi transaksi otomatis',
    ],
    visualVariant: 'pos',
  },
  {
    id: 'proj-hrm-panji',
    title: 'Aplikasi HRM PT. Panji Putra Perkasa',
    client: 'PT. Panji Putra Perkasa',
    sector: 'ERP, HRM & Pendidikan',
    year: '2026',
    role: 'Lead HRIS Architect & Full-Stack Engineer',
    summary:
      'Platform Human Resource Management (HRM) lintas perangkat (web & mobile) untuk mengelola kehadiran karyawan berbasis lokasi, perhitungan payroll dan BPJS otomatis, alur pengajuan cuti berjenjang, serta evaluasi KPI karyawan secara terukur.',
    techStack: ['Laravel', 'Next.js', 'PostgreSQL', 'Business Intelligence', 'Docker DevOps'],
    keyFeatures: [
      'Absensi & presensi real-time dengan validasi jadwal shift, keterlambatan, dan lembur karyawan',
      'Mesin payroll otomatis menghitung gaji pokok, tunjangan, potongan PPh 21/BPJS, hingga penerbitan slip gaji digital',
      'Alur pengajuan dan persetujuan cuti berjenjang beserta pembaruan sisa kuota cuti tahunan otomatis',
      'Modul evaluasi KPI karyawan berbasis target departemen dan ringkasan performa periodik untuk manajemen',
    ],
    impactMetrics: [
      'Proses rekap absensi hingga finalisasi payroll bulanan terpangkas dari 4 hari menjadi kurang dari 2 jam',
      'Karyawan mengakses slip gaji, saldo cuti, dan skor KPI secara transparan melalui aplikasi mobile pendamping',
      'Manajemen memperoleh dashboard Business Intelligence sebaran kinerja dan tingkat kehadiran lintas divisi',
    ],
    visualVariant: 'hrm',
  },
];


// Informasi profil sekolah yang ditampilkan pada landing page.
// Sumber: Data Referensi Kemendikdasmen (NPSN 10807035) dan situs resmi sekolah.
// Perbarui isi file ini bila ada perubahan data resmi dari pihak sekolah.

export const LANDING_SECTIONS = [
  { id: 'profil', label: 'Profil' },
  { id: 'visi-misi', label: 'Visi & Misi' },
  { id: 'peminatan', label: 'Peminatan' },
  { id: 'kontak', label: 'Kontak' },
];

export const schoolProfile = {
  name: 'SMA Muhammadiyah 2 Bandar Lampung',
  shortName: 'SMAMDA',
  motto: 'Unggul dalam prestasi, anggun dalam moral.',
  description:
    'SMA Muhammadiyah 2 Bandar Lampung adalah sekolah menengah atas swasta di bawah naungan Persyarikatan Muhammadiyah Provinsi Lampung. Sekolah ini memadukan pembelajaran akademik dengan pembinaan karakter Islami, sehingga siswa tumbuh menjadi pribadi yang berilmu, berakhlak, dan siap melanjutkan pendidikan ke jenjang berikutnya.',
  facts: [
    { label: 'Akreditasi', value: 'A' },
    { label: 'NPSN', value: '10807035' },
    { label: 'Status', value: 'Swasta' },
    { label: 'Pembelajaran', value: '5 hari sekolah' },
  ],
  vision:
    'Membentuk pribadi muslim yang berakhlak mulia, unggul dalam ilmu pengetahuan, teknologi, seni, dan budaya.',
  missions: [
    'Melaksanakan ibadah kepada Allah SWT.',
    'Menumbuhkan suasana kebersamaan dan kekeluargaan.',
    'Meningkatkan ukhuwah islamiyah dalam kehidupan bermasyarakat.',
    'Melaksanakan pembelajaran dan bimbingan secara optimal sesuai potensi diri.',
    'Menumbuhkan semangat keunggulan secara intensif kepada seluruh warga sekolah.',
    'Menerapkan manajemen partisipatif yang melibatkan seluruh warga sekolah.',
    'Melengkapi sarana dan prasarana demi pembelajaran yang berkualitas.',
    'Membentuk peserta didik yang mampu mewujudkan masyarakat Islam yang sebenar-benarnya.',
  ],
  tracks: [
    {
      code: 'IPA',
      name: 'Ilmu Pengetahuan Alam',
      description: 'Untuk siswa yang senang bereksperimen, berpikir logis, dan memecahkan masalah sains.',
      subjects: ['Matematika', 'Fisika', 'Kimia', 'Biologi'],
    },
    {
      code: 'IPS',
      name: 'Ilmu Pengetahuan Sosial',
      description: 'Untuk siswa yang tertarik memahami manusia, masyarakat, ekonomi, dan peristiwa sejarah.',
      subjects: ['Matematika', 'Ekonomi', 'Geografi', 'Sosiologi', 'Sejarah'],
    },
    {
      code: 'Bahasa',
      name: 'Bahasa dan Budaya',
      description: 'Untuk siswa yang gemar berkomunikasi, menulis, serta mempelajari bahasa dan budaya.',
      subjects: ['Matematika', 'Bahasa Indonesia', 'Bahasa Inggris', 'Bahasa Asing'],
    },
  ],
  contact: {
    address: 'Jl. Z.A. Pagar Alam No. 14, Labuhan Ratu, Kec. Labuhan Ratu, Kota Bandar Lampung, Lampung',
    email: 'smam2bdl@gmail.com',
    mapsQuery: 'SMA Muhammadiyah 2 Bandar Lampung, Jl. Z.A. Pagar Alam No. 14, Labuhan Ratu',
  },
};

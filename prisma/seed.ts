import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.notification.deleteMany();
  await prisma.order.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.gallery.deleteMany();
  await prisma.article.deleteMany();
  await prisma.member.deleteMany();
  await prisma.instructor.deleteMany();
  await prisma.program.deleteMany();
  await prisma.membershipPlan.deleteMany();
  await prisma.admin.deleteMany();

  // Admin Account
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.admin.create({
    data: {
      name: 'Admin Rumah Yoga',
      email: 'admin@rumahyoga.com',
      password: hashedPassword,
      role: 'superadmin',
    },
  });
  console.log('✅ Admin account created (email: admin@rumahyoga.com, password: admin123)');

  // Membership Plans
  const basicPlan = await prisma.membershipPlan.create({
    data: {
      name: 'Basic',
      price: 350000,
      duration: '1 Bulan',
      features: 'Akses 8 kelas per bulan,Jadwal kelas pagi,Sertifikat kehadiran,Konsultasi instruktur',
      popular: false,
    },
  });

  const premiumPlan = await prisma.membershipPlan.create({
    data: {
      name: 'Premium',
      price: 650000,
      duration: '1 Bulan',
      features: 'Akses 16 kelas per bulan,Semua jadwal kelas,Sertifikat kehadiran,Konsultasi instruktur pribadi,Akses workshop bulanan,Diskon 10% merchandise',
      popular: true,
    },
  });

  const unlimitedPlan = await prisma.membershipPlan.create({
    data: {
      name: 'Unlimited',
      price: 950000,
      duration: '1 Bulan',
      features: 'Akses tak terbatas semua kelas,Semua jadwal kelas,Sertifikat kehadiran,Konsultasi instruktur pribadi,Akses semua workshop & event,Diskon 20% merchandise,Sesi meditasi eksklusif,Private class 1x/bulan',
      popular: false,
    },
  });

  // Programs
  const hathaYoga = await prisma.program.create({
    data: {
      name: 'Hatha Yoga',
      slug: 'hatha-yoga',
      description: 'Hatha Yoga adalah fondasi dari semua gaya yoga yang menggabungkan postur fisik (asana), teknik pernapasan (pranayama), dan meditasi. Cocok untuk pemula yang ingin membangun fondasi yoga yang kuat dengan gerakan yang lembut namun efektif.',
      benefits: 'Meningkatkan fleksibilitas,Menguatkan otot dan tulang,Meningkatkan keseimbangan,Mengurangi stres dan kecemasan,Meningkatkan kualitas tidur',
      duration: '60 menit',
      level: 'Beginner',
      image: '/images/hatha-yoga.jpg',
      icon: '🧘',
    },
  });

  const vinyasaYoga = await prisma.program.create({
    data: {
      name: 'Vinyasa Yoga',
      slug: 'vinyasa-yoga',
      description: 'Vinyasa Yoga adalah gaya yoga dinamis yang mengalir dari satu pose ke pose lainnya secara harmonis dengan pernapasan. Setiap gerakan terhubung dengan tarikan dan hembusan napas, menciptakan meditasi dalam gerakan.',
      benefits: 'Membakar kalori lebih banyak,Meningkatkan kekuatan kardiovaskular,Meningkatkan fokus dan konsentrasi,Membangun kekuatan otot,Meningkatkan koordinasi tubuh',
      duration: '75 menit',
      level: 'Intermediate',
      image: '/images/vinyasa-yoga.jpg',
      icon: '🌊',
    },
  });

  const yinYoga = await prisma.program.create({
    data: {
      name: 'Yin Yoga',
      slug: 'yin-yoga',
      description: 'Yin Yoga adalah praktik yang lembut dan meditatif di mana pose dipertahankan selama 3-5 menit. Fokus pada jaringan ikat, ligamen, dan sendi untuk meningkatkan fleksibilitas dalam dan ketenangan batin.',
      benefits: 'Melepaskan ketegangan dalam,Meningkatkan fleksibilitas sendi,Menyeimbangkan energi tubuh,Meningkatkan kesadaran diri,Mengurangi peradangan',
      duration: '90 menit',
      level: 'All Levels',
      image: '/images/yin-yoga.jpg',
      icon: '🌙',
    },
  });

  const powerYoga = await prisma.program.create({
    data: {
      name: 'Power Yoga',
      slug: 'power-yoga',
      description: 'Power Yoga adalah gaya yoga intens yang menggabungkan kekuatan, fleksibilitas, dan ketahanan fisik. Dirancang untuk mereka yang menginginkan latihan yang menantang dan pembakaran kalori tinggi.',
      benefits: 'Membakar kalori intens,Membangun otot dan ketahanan,Meningkatkan metabolisme,Membentuk tubuh ideal,Meningkatkan kepercayaan diri',
      duration: '60 menit',
      level: 'Advanced',
      image: '/images/power-yoga.jpg',
      icon: '🔥',
    },
  });

  const meditationClass = await prisma.program.create({
    data: {
      name: 'Meditation Class',
      slug: 'meditation-class',
      description: 'Kelas meditasi yang membimbing Anda menuju ketenangan batin dan kejernihan pikiran. Teknik meditasi yang diajarkan mencakup mindfulness, visualisasi, dan pernapasan sadar untuk kesejahteraan holistik.',
      benefits: 'Mengurangi stres dan kecemasan,Meningkatkan fokus dan konsentrasi,Meningkatkan kualitas tidur,Menyeimbangkan emosi,Meningkatkan kesadaran diri',
      duration: '45 menit',
      level: 'All Levels',
      image: '/images/meditation.jpg',
      icon: '✨',
    },
  });

  // Instructors
  const instructor1 = await prisma.instructor.create({
    data: {
      name: 'Ananda Sri Wahyuni',
      specialty: 'Hatha Yoga, Yin Yoga',
      bio: 'Ananda adalah instruktur yoga bersertifikat internasional dengan pengalaman lebih dari 10 tahun. Ia belajar langsung dari guru-guru yoga di Rishikesh, India dan memiliki sertifikasi RYT-500 dari Yoga Alliance.',
      image: '/images/instructor-1.jpg',
      experience: 10,
      certifications: 'RYT-500 Yoga Alliance, Certified Yin Yoga Teacher, Certified Meditation Instructor',
      rating: 4.9,
    },
  });

  const instructor2 = await prisma.instructor.create({
    data: {
      name: 'Budi Santoso',
      specialty: 'Vinyasa Yoga, Power Yoga',
      bio: 'Budi adalah atlet fitness yang beralih ke yoga dan menemukan keseimbangan sempurna antara kekuatan dan fleksibilitas. Dengan latar belakang olahraga, ia menghadirkan pendekatan yang energik dan memotivasi.',
      image: '/images/instructor-2.jpg',
      experience: 7,
      certifications: 'RYT-200 Yoga Alliance, Certified Power Yoga Instructor, Personal Trainer Certification',
      rating: 4.8,
    },
  });

  const instructor3 = await prisma.instructor.create({
    data: {
      name: 'Dewi Lestari',
      specialty: 'Meditation, Yin Yoga',
      bio: 'Dewi adalah praktisi meditasi dan yoga yang telah berlatih selama lebih dari 15 tahun. Ia menggabungkan filosofi Timur dengan pendekatan modern untuk menciptakan pengalaman yang mendalam dan transformatif.',
      image: '/images/instructor-3.jpg',
      experience: 15,
      certifications: 'Certified Mindfulness Meditation Teacher, RYT-500 Yoga Alliance, Certified Yoga Therapist',
      rating: 5.0,
    },
  });

  const instructor4 = await prisma.instructor.create({
    data: {
      name: 'Raka Pratama',
      specialty: 'Power Yoga, Vinyasa Yoga',
      bio: 'Raka menggabungkan latihan fisik yang intens dengan filosofi yoga yang dalam. Pengalaman belajar di Bali dan Thailand memberinya perspektif unik dalam mengajar yang menginspirasi banyak murid.',
      image: '/images/instructor-4.jpg',
      experience: 5,
      certifications: 'RYT-200 Yoga Alliance, Certified Ashtanga Yoga Teacher, Fitness Nutrition Specialist',
      rating: 4.7,
    },
  });

  // Schedules (maxCapacity: 30 for all classes)
  const scheduleData = [
    { dayOfWeek: 'Senin', startTime: '06:00', endTime: '07:00', programId: hathaYoga.id, instructorId: instructor1.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Senin', startTime: '09:00', endTime: '10:15', programId: vinyasaYoga.id, instructorId: instructor2.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Senin', startTime: '17:00', endTime: '18:00', programId: powerYoga.id, instructorId: instructor4.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Senin', startTime: '19:00', endTime: '20:00', programId: meditationClass.id, instructorId: instructor3.id, maxCapacity: 30, room: 'Studio Zen' },
    { dayOfWeek: 'Selasa', startTime: '07:00', endTime: '08:00', programId: vinyasaYoga.id, instructorId: instructor2.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Selasa', startTime: '09:00', endTime: '10:30', programId: yinYoga.id, instructorId: instructor1.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Selasa', startTime: '17:30', endTime: '18:30', programId: hathaYoga.id, instructorId: instructor1.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Selasa', startTime: '19:00', endTime: '20:00', programId: meditationClass.id, instructorId: instructor3.id, maxCapacity: 30, room: 'Studio Zen' },
    { dayOfWeek: 'Rabu', startTime: '06:00', endTime: '07:00', programId: powerYoga.id, instructorId: instructor4.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Rabu', startTime: '09:00', endTime: '10:00', programId: hathaYoga.id, instructorId: instructor1.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Rabu', startTime: '17:00', endTime: '18:15', programId: vinyasaYoga.id, instructorId: instructor2.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Rabu', startTime: '19:00', endTime: '20:00', programId: yinYoga.id, instructorId: instructor3.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Kamis', startTime: '06:00', endTime: '07:00', programId: hathaYoga.id, instructorId: instructor1.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Kamis', startTime: '09:00', endTime: '10:15', programId: vinyasaYoga.id, instructorId: instructor2.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Kamis', startTime: '17:00', endTime: '18:00', programId: powerYoga.id, instructorId: instructor4.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Kamis', startTime: '19:00', endTime: '19:45', programId: meditationClass.id, instructorId: instructor3.id, maxCapacity: 30, room: 'Studio Zen' },
    { dayOfWeek: 'Jumat', startTime: '07:00', endTime: '08:00', programId: yinYoga.id, instructorId: instructor3.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Jumat', startTime: '09:00', endTime: '10:00', programId: hathaYoga.id, instructorId: instructor1.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Jumat', startTime: '16:00', endTime: '17:00', programId: vinyasaYoga.id, instructorId: instructor2.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Sabtu', startTime: '08:00', endTime: '09:15', programId: vinyasaYoga.id, instructorId: instructor2.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Sabtu', startTime: '09:30', endTime: '11:00', programId: yinYoga.id, instructorId: instructor3.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Sabtu', startTime: '14:00', endTime: '15:00', programId: powerYoga.id, instructorId: instructor4.id, maxCapacity: 30, room: 'Studio Bamboo' },
    { dayOfWeek: 'Minggu', startTime: '08:00', endTime: '09:00', programId: hathaYoga.id, instructorId: instructor1.id, maxCapacity: 30, room: 'Studio Lotus' },
    { dayOfWeek: 'Minggu', startTime: '09:30', endTime: '10:30', programId: meditationClass.id, instructorId: instructor3.id, maxCapacity: 30, room: 'Studio Zen' },
  ];

  for (const schedule of scheduleData) {
    await prisma.schedule.create({ data: schedule });
  }

  // Testimonials
  const testimonialData = [
    {
      name: 'Sari Indrawati',
      role: 'Peserta Hatha Yoga',
      content: 'Rumah Yoga benar-benar mengubah hidup saya. Setelah 3 bulan berlatih Hatha Yoga, sakit punggung saya berkurang drastis dan saya merasa lebih tenang dalam menghadapi tekanan kerja. Instruktur sangat sabar dan membimbing dengan penuh perhatian.',
      rating: 5,
      image: '/images/testimonial-1.jpg',
      program: 'Hatha Yoga',
    },
    {
      name: 'Ahmad Fauzi',
      role: 'Peserta Power Yoga',
      content: 'Sebagai pria yang awalnya ragu dengan yoga, Power Yoga di Rumah Yoga membuktikan bahwa yoga bisa sangat menantang! Saya lebih bugar, lebih kuat, dan lebih fleksibel. Komunitas di sini juga sangat mendukung.',
      rating: 5,
      image: '/images/testimonial-2.jpg',
      program: 'Power Yoga',
    },
    {
      name: 'Ratna Dewi',
      role: 'Peserta Meditation Class',
      content: 'Kelas meditasi di Rumah Yoga adalah investasi terbaik untuk kesehatan mental saya. Setiap sesi membawa kedamaian yang saya bawa sepanjang hari. Dewi sebagai instruktur sangat inspiratif dan membimbing dengan lembut.',
      rating: 5,
      image: '/images/testimonial-3.jpg',
      program: 'Meditation Class',
    },
    {
      name: 'Maya Putri',
      role: 'Member Premium',
      content: 'Sudah 1 tahun menjadi member Premium dan tidak pernah menyesal! Banyak pilihan kelas, instruktur profesional, dan fasilitas yang bersih dan nyaman. Suasana Rumah Yoga benar-benar mendukung untuk berlatih dan menemukan keseimbangan.',
      rating: 5,
      image: '/images/testimonial-4.jpg',
      program: 'Vinyasa Yoga',
    },
    {
      name: 'Dimas Prasetyo',
      role: 'Peserta Vinyasa Yoga',
      content: 'Vinyasa Yoga di Rumah Yoga memberikan pengalaman yang luar biasa. Aliran gerakannya membuat saya merasa seperti bermeditasi sambil berolahraga. Budi sebagai instruktur selalu memastikan setiap murid mendapat perhatian.',
      rating: 4,
      image: '/images/testimonial-5.jpg',
      program: 'Vinyasa Yoga',
    },
    {
      name: 'Lina Marlina',
      role: 'Peserta Yin Yoga',
      content: 'Yin Yoga membantu saya melepaskan semua ketegangan yang terpendam. Setiap kelas terasa seperti terapi untuk tubuh dan jiwa. Suasana studio yang tenang dan musik yang menenangkan membuat pengalaman semakin sempurna.',
      rating: 5,
      image: '/images/testimonial-6.jpg',
      program: 'Yin Yoga',
    },
  ];

  for (const testimonial of testimonialData) {
    await prisma.testimonial.create({ data: testimonial });
  }

  // Gallery
  const galleryData = [
    { title: 'Sesi Hatha Yoga Pagi', description: 'Suasana kelas Hatha Yoga di pagi hari dengan pencahayaan alami', image: '/images/gallery-1.jpg', category: 'Kelas' },
    { title: 'Workshop Meditasi', description: 'Workshop meditasi khusus bersama instruktur Dewi Lestari', image: '/images/gallery-2.jpg', category: 'Event' },
    { title: 'Komunitas Rumah Yoga', description: 'Kegiatan bersama komunitas Rumah Yoga di taman kota', image: '/images/gallery-3.jpg', category: 'Komunitas' },
    { title: 'Studio Lotus', description: 'Studio utama dengan fasilitas lengkap dan suasana yang menenangkan', image: '/images/gallery-4.jpg', category: 'Fasilitas' },
    { title: 'Retreat Yoga Tahunan', description: 'Kegiatan retreat yoga tahunan di Bali', image: '/images/gallery-5.jpg', category: 'Event' },
    { title: 'Kelas Vinyasa Power', description: 'Kelas Vinyasa yang energik dan penuh semangat', image: '/images/gallery-6.jpg', category: 'Kelas' },
    { title: 'Studio Bamboo', description: 'Studio kedua dengan desain bambu yang alami dan asri', image: '/images/gallery-7.jpg', category: 'Fasilitas' },
    { title: 'Yoga di Alam Terbuka', description: 'Sesi yoga pagi di taman kota bersama komunitas', image: '/images/gallery-8.jpg', category: 'Komunitas' },
  ];

  for (const gallery of galleryData) {
    await prisma.gallery.create({ data: gallery });
  }

  // Articles
  const articleData = [
    {
      title: '5 Manfaat Yoga untuk Kesehatan Mental yang Terbukti Ilmiah',
      slug: 'manfaat-yoga-kesehatan-mental',
      excerpt: 'Penelitian ilmiah membuktikan bahwa yoga memiliki dampak positif yang signifikan terhadap kesehatan mental, mulai dari mengurangi stres hingga meningkatkan kualitas tidur.',
      content: 'Yoga bukan hanya aktivitas fisik, tetapi juga praktik holistik yang menyatukan tubuh, pikiran, dan jiwa. Berbagai penelitian ilmiah telah membuktikan manfaat yoga untuk kesehatan mental.\n\n## 1. Mengurangi Stres dan Kecemasan\n\nPraktik yoga secara konsisten terbukti menurunkan kadar kortisol, hormon stres, dalam tubuh. Kombinasi gerakan fisik, pernapasan, dan meditasi menciptakan respons relaksasi yang membantu menenangkan sistem saraf.\n\n## 2. Meningkatkan Kualitas Tidur\n\nYoga, terutama Yin Yoga dan meditasi, membantu menenangkan pikiran dan tubuh sebelum tidur. Penelitian menunjukkan bahwa orang yang berlatih yoga secara teratur mengalami peningkatan kualitas tidur yang signifikan.\n\n## 3. Mengurangi Gejala Depresi\n\nBeberapa studi menemukan bahwa yoga dapat menjadi terapi pelengkap yang efektif untuk depresi. Praktik yoga meningkatkan produksi serotonin dan GABA, neurotransmitter yang berperan dalam regulasi mood.\n\n## 4. Meningkatkan Fokus dan Konsentrasi\n\nMeditasi dan pranayama dalam yoga melatih otak untuk fokus pada saat ini. Ini membantu meningkatkan konsentrasi dan produktivitas dalam kehidupan sehari-hari.\n\n## 5. Membangun Ketahanan Emosional\n\nYoga mengajarkan kita untuk mengamati emosi tanpa bereaksi berlebihan. Ini membangun ketahanan emosional yang membantu kita menghadapi tantangan hidup dengan lebih tenang dan bijaksana.',
      category: 'Kesehatan',
      image: '/images/article-1.jpg',
      author: 'Dr. Ananda Sri Wahyuni',
      published: true,
    },
    {
      title: 'Panduan Lengkap Memulai Yoga untuk Pemula',
      slug: 'panduan-yoga-pemula',
      excerpt: 'Baru mulai yoga? Panduan ini akan membantu Anda memahami dasar-dasar yoga, memilih kelas yang tepat, dan memulai perjalanan yoga dengan percaya diri.',
      content: 'Memulai yoga bisa terasa menakutkan bagi pemula, tetapi jangan khawatir! Setiap yogi master pun pernah menjadi pemula. Berikut panduan lengkap untuk memulai perjalanan yoga Anda.\n\n## Apa Itu Yoga?\n\nYoga adalah praktik kuno yang berasal dari India yang menyatukan tubuh, pikiran, dan jiwa. Kata "yoga" berasal dari bahasa Sanskerta "yuj" yang berarti menyatukan.\n\n## Memilih Gaya Yoga yang Tepat\n\n- **Hatha Yoga**: Cocok untuk pemula, gerakan lambat dan lembut\n- **Vinyasa Yoga**: Lebih dinamis, gerakan mengalir dengan napas\n- **Yin Yoga**: Pose dipertahankan lama, fokus pada peregangan dalam\n- **Power Yoga**: Intens dan menantang, cocok untuk yang sudah berpengalaman\n\n## Peralatan yang Dibutuhkan\n\n1. Matras yoga berkualitas\n2. Pakaian yang nyaman dan elastis\n3. Botol air\n4. Handuk kecil\n\n## Tips untuk Pemula\n\n- Dengarkan tubuh Anda, jangan memaksakan gerakan\n- Konsistensi lebih penting daripada intensitas\n- Berlatih secara teratur, bahkan jika hanya 15 menit sehari\n- Jangan membandingkan diri dengan orang lain',
      category: 'Yoga',
      image: '/images/article-2.jpg',
      author: 'Budi Santoso',
      published: true,
    },
    {
      title: 'Teknik Meditasi Sederhana untuk Kehidupan Sehari-hari',
      slug: 'teknik-meditasi-sehari-hari',
      excerpt: 'Meditasi tidak harus rumit. Pelajari teknik meditasi sederhana yang bisa Anda praktikkan kapan saja dan di mana saja untuk menemukan ketenangan batin.',
      content: 'Meditasi adalah alat yang ampuh untuk menemukan ketenangan di tengah kesibukan kehidupan modern. Anda tidak perlu menghabiskan berjam-jam atau pergi ke tempat khusus untuk bermeditasi.\n\n## Teknik 1: Pernapasan Sadar\n\nDuduk nyaman, tutup mata, dan fokus pada napas Anda. Rasakan udara masuk dan keluar dari hidung. Ketika pikiran mengembara, kembalikan fokus ke napas. Mulai dengan 5 menit dan tingkatkan secara bertahap.\n\n## Teknik 2: Pemindaian Tubuh\n\nBerbaring atau duduk nyaman, lalu alihkan perhatian ke setiap bagian tubuh dari ujung kaki hingga puncak kepala. Rasakan setiap sensasi tanpa menghakimi. Teknik ini membantu melepaskan ketegangan fisik.\n\n## Teknik 3: Meditasi Berjalan\n\nBerjalan perlahan sambil memperhatikan setiap langkah. Rasakan kontak kaki dengan tanah, gerakan tubuh, dan udara di sekitar Anda. Ini adalah meditasi yang sangat cocok untuk Anda yang sulit duduk diam.\n\n## Teknik 4: Meditasi Gratitude\n\nSetiap malam sebelum tidur, pikirkan 3 hal yang Anda syukuri hari ini. Ini membantu mengubah pola pikir dari negatif ke positif dan meningkatkan kualitas tidur.',
      category: 'Meditasi',
      image: '/images/article-3.jpg',
      author: 'Dewi Lestari',
      published: true,
    },
    {
      title: 'Gaya Hidup Sehat: Nutrisi untuk Mendukung Praktik Yoga',
      slug: 'nutrisi-untuk-yoga',
      excerpt: 'Makanan yang tepat dapat meningkatkan performa dan manfaat yoga Anda. Pelajari panduan nutrisi yang mendukung praktik yoga dan kebugaran optimal.',
      content: 'Nutrisi yang tepat adalah fondasi dari praktik yoga yang optimal. Apa yang Anda makan memengaruhi energi, fleksibilitas, dan kejernihan pikiran Anda saat berlatih.\n\n## Prinsip Dasar Nutrisi Yoga\n\n### Makan Segar dan Alami\nPilih makanan yang segar, utuh, dan minim proses. Buah, sayur, biji-bijian, dan kacang-kacangan adalah sumber energi terbaik untuk praktik yoga.\n\n### Hydrasi yang Cukup\nMinum air putih yang cukup sepanjang hari. Hindari minum terlalu banyak tepat sebelum kelas untuk menghindari ketidaknyamanan.\n\n### Waktu Makan yang Tepat\nMakan 2-3 jam sebelum kelas yoga. Jika perlu camilan, pilih yang ringan seperti pisang atau kurma 30 menit sebelum kelas.\n\n## Makanan Terbaik untuk Yogi\n\n1. **Alpukat** - Lemak sehat untuk sendi yang fleksibel\n2. **Pisang** - Potassium untuk mencegah kram otot\n3. **Blueberry** - Antioksidan untuk pemulihan otot\n4. **Quinoa** - Protein nabati untuk kekuatan\n5. **Jahe** - Anti-inflamasi alami\n6. **Kunyit** - Mengurangi peradangan sendi',
      category: 'Gaya Hidup',
      image: '/images/article-4.jpg',
      author: 'Raka Pratama',
      published: true,
    },
  ];

  for (const article of articleData) {
    await prisma.article.create({ data: article });
  }

  // Sample Members
  const memberData = [
    {
      fullName: 'Siti Nurhaliza',
      email: 'siti.nurhaliza@email.com',
      phone: '081234567890',
      address: 'Jl. Merdeka No. 10, Jakarta Selatan',
      gender: 'Perempuan',
      dateOfBirth: '1990-05-15',
      membershipPlan: 'Premium',
      notes: 'Alumni kelas Hatha Yoga',
      status: 'active',
      paymentStatus: 'paid',
      paymentMethod: 'BCA',
      confirmedAt: new Date().toISOString(),
    },
    {
      fullName: 'Andi Wijaya',
      email: 'andi.wijaya@email.com',
      phone: '081345678901',
      address: 'Jl. Sudirman No. 25, Jakarta Pusat',
      gender: 'Laki-laki',
      dateOfBirth: '1985-08-22',
      membershipPlan: 'Unlimited',
      notes: 'Tertarik dengan Power Yoga',
      status: 'active',
      paymentStatus: 'paid',
      paymentMethod: 'GoPay',
      confirmedAt: new Date().toISOString(),
    },
    {
      fullName: 'Rina Wati',
      email: 'rina.wati@email.com',
      phone: '082456789012',
      address: 'Jl. Gatot Subroto No. 5, Jakarta Selatan',
      gender: 'Perempuan',
      dateOfBirth: '1995-03-10',
      membershipPlan: 'Basic',
      status: 'pending',
      paymentStatus: 'unpaid',
      paymentMethod: 'BNI',
    },
    {
      fullName: 'Bayu Pratama',
      email: 'bayu.pratama@email.com',
      phone: '083567890123',
      address: 'Jl. HR Rasuna Said No. 15, Jakarta Selatan',
      gender: 'Laki-laki',
      dateOfBirth: '1988-11-30',
      membershipPlan: 'Premium',
      notes: 'Ingin fokus pada meditasi',
      status: 'active',
      paymentStatus: 'paid',
      paymentMethod: 'Mandiri',
      confirmedAt: new Date().toISOString(),
    },
    {
      fullName: 'Yuni Astuti',
      email: 'yuni.astuti@email.com',
      phone: '084678901234',
      address: 'Jl. Thamrin No. 8, Jakarta Pusat',
      gender: 'Perempuan',
      dateOfBirth: '1992-07-18',
      membershipPlan: 'Basic',
      status: 'expired',
      paymentStatus: 'paid',
      paymentMethod: 'OVO',
    },
    {
      fullName: 'Dewi Sartika',
      email: 'dewi.sartika@email.com',
      phone: '085678901234',
      address: 'Jl. Kebon Sirih No. 20, Jakarta Pusat',
      gender: 'Perempuan',
      dateOfBirth: '1993-04-25',
      membershipPlan: 'Unlimited',
      notes: 'Sudah pernah berlatih yoga sebelumnya',
      status: 'pending',
      paymentStatus: 'unpaid',
      paymentMethod: 'DANA',
    },
  ];

  for (const member of memberData) {
    await prisma.member.create({ data: member });
  }

  // Sample Bookings - create a few using existing member emails, then update currentBooked directly
  // to demonstrate different capacity levels without creating hundreds of records

  // Get schedule IDs for demo
  const seninHatha = (await prisma.schedule.findFirst({ where: { dayOfWeek: 'Senin', program: { name: 'Hatha Yoga' } } }))!;
  const seninVinyasa = (await prisma.schedule.findFirst({ where: { dayOfWeek: 'Senin', program: { name: 'Vinyasa Yoga' } } }))!;
  const seninPower = (await prisma.schedule.findFirst({ where: { dayOfWeek: 'Senin', program: { name: 'Power Yoga' } } }))!;
  const seninMeditation = (await prisma.schedule.findFirst({ where: { dayOfWeek: 'Senin', program: { name: 'Meditation Class' } } }))!;
  const selasaVinyasa = (await prisma.schedule.findFirst({ where: { dayOfWeek: 'Selasa', program: { name: 'Vinyasa Yoga' } } }))!;
  const selasaMeditation = (await prisma.schedule.findFirst({ where: { dayOfWeek: 'Selasa', program: { name: 'Meditation Class' } } }))!;

  // Create a few real bookings with existing member emails
  await prisma.booking.create({
    data: {
      memberName: 'Siti Nurhaliza',
      memberEmail: 'siti.nurhaliza@email.com',
      memberPhone: '081234567890',
      scheduleId: seninHatha.id,
      classDate: '2025-03-03',
      status: 'confirmed',
    },
  });
  await prisma.booking.create({
    data: {
      memberName: 'Andi Wijaya',
      memberEmail: 'andi.wijaya@email.com',
      memberPhone: '081345678901',
      scheduleId: seninPower.id,
      classDate: '2025-03-03',
      status: 'confirmed',
    },
  });
  await prisma.booking.create({
    data: {
      memberName: 'Rina Wati',
      memberEmail: 'rina.wati@email.com',
      memberPhone: '082456789012',
      scheduleId: selasaVinyasa.id,
      classDate: '2025-03-04',
      status: 'completed',
    },
  });

  // Update currentBooked on schedules to demonstrate capacity levels:
  // 🟢 Green (Tersedia): < 67% (0-19 of 30)
  // 🟡 Yellow (Hampir Penuh): 67-86% (20-25 of 30)
  // 🔴 Red (Segera Penuh): 87%+ (26-29 of 30)
  // ⛔ Full (Kelas Penuh): 30/30

  // Senin Hatha: 22/30 → Yellow (Hampir Penuh)
  await prisma.schedule.update({ where: { id: seninHatha.id }, data: { currentBooked: 22 } });

  // Senin Vinyasa: 27/30 → Red (Segera Penuh)
  await prisma.schedule.update({ where: { id: seninVinyasa.id }, data: { currentBooked: 27 } });

  // Senin Power: 30/30 → Full (Kelas Penuh)
  await prisma.schedule.update({ where: { id: seninPower.id }, data: { currentBooked: 30 } });

  // Senin Meditation: 12/30 → Green (Tersedia)
  await prisma.schedule.update({ where: { id: seninMeditation.id }, data: { currentBooked: 12 } });

  // Selasa Vinyasa: 25/30 → Yellow (Hampir Penuh)
  await prisma.schedule.update({ where: { id: selasaVinyasa.id }, data: { currentBooked: 25 } });

  // Selasa Meditation: 8/30 → Green (Tersedia)
  await prisma.schedule.update({ where: { id: selasaMeditation.id }, data: { currentBooked: 8 } });

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

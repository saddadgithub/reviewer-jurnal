export interface SampleManuscript {
  id: string;
  title: string;
  targetIndex: string;
  fieldOfStudy: string;
  description: string;
  content: string;
}

export const SAMPLE_MANUSCRIPTS: SampleManuscript[] = [
  {
    id: "ai-slop-sample",
    title: "AI-Generated & Weak Methodology (Logistics Study)",
    targetIndex: "Scopus Q1",
    fieldOfStudy: "Computer Science & Logistics",
    description: "Naskah bahasa Inggris yang penuh kata klise buatan AI (AI-slop), metodologi tidak valid, dan SOTA berupa kliping murni tanpa sintesis kritis.",
    content: `Title: Optimized Warehouse Management System Using Artificial Intelligence

Introduction:
In the modern era of industrialization, optimizing logistics is more important than ever before. It is crucial to note that warehouse operations play a highly vital role in supply chain efficiency. Furthermore, it is a testament to human ingenuity that we can now apply Artificial Intelligence (AI) to solve these complex bottlenecks. 

Delve into the previous literature, many researchers have discussed this issue. For instance, Smith (2021) argued that automated sorting is beneficial. Meanwhile, Johnson (2022) stated that routing algorithms improve delivery speed. In addition, Roberts (2023) explained that machine learning is a valuable tool for prediction. Nevertheless, there are still some challenges to solve.

Therefore, this study aims to implement a deep learning-based automated system to completely eliminate all warehouse delays. In conclusion, this paper presents a revolutionary solution.

Methods:
We collected some data from a local warehouse in Jakarta. The data was analyzed using a computer. We ran our custom AI algorithm on this data for several days to achieve optimal results.

Results and Discussion:
The application of our artificial intelligence system was a grand success. We can confidently say that warehouse delays are fully solved. Figure 1 (not shown) would show that efficiency is increased by 400%. This is highly important because modern warehouses must survive in competitive environments. Indeed, AI is the future of our generation.`
  },
  {
    id: "too-short-sample",
    title: "Draft Terlalu Pendek (Memicu Warning)",
    targetIndex: "SINTA 2",
    fieldOfStudy: "Ilmu Sosial",
    description: "Draf draf kasar yang terlalu singkat untuk dianalisis oleh reviewer akademis SINTA/Scopus.",
    content: `Abstrak: Penelitian ini membahas tentang partisipasi pemilih pemula di Pemilu 2024. Kami mewawancarai 5 orang siswa SMA di Surabaya untuk mengetahui motivasi mereka memilih. Hasil menunjukkan mereka semua antusias mengikuti pemilu karena ingin berkontribusi bagi negara.`
  },
  {
    id: "sinta-major-sample",
    title: "Kepatuhan SINTA & IMRaD (Studi Pendidikan)",
    targetIndex: "SINTA 2",
    fieldOfStudy: "Pendidikan & Sosial",
    description: "Naskah campuran Indonesia-Inggris yang memiliki masalah serius pada State-of-the-Art (SOTA) berupa deretan kliping, tidak adanya kontradiksi untuk Research Gap, serta typo di beberapa bagian abstrak Inggris.",
    content: `Judul: Pengaruh Penggunaan Google Classroom terhadap Kemandirian Belajar Mahasiswa di Perguruan Tinggi Swasta

Pendahuluan:
Sejak masa pasca-pandemi COVID-19, sistem perkuliahan di Indonesia banyak menerapkan metode blended learning. Google Classroom menjadi salah satu platform Learning Management System (LMS) yang paling populer digunakan. Banyak kampus di kota-kota besar memanfaatkan platform ini untuk mendistribusikan materi dan mengumpulkan tugas.

Penelitian terdahulu yang dilakukan oleh Widodo (2022) menyimpulkan bahwa Google Classroom sangat efektif untuk pembelajaran daring. Di sisi lain, Lestari (2023) menyebutkan bahwa mahasiswa merasa bosan jika kuliah hanya menggunakan LMS saja tanpa tatap muka langsung. Setyawan (2024) juga menceritakan bahwa akses internet yang lambat menjadi hambatan utama dalam implementasi platform digital ini di daerah pedesaan.

Namun demikian, penelitian-penelitian di atas belum banyak membahas bagaimana Google Classroom memicu kemandirian belajar (self-regulated learning) khusus bagi mahasiswa tingkat pertama yang baru bertransisi dari lingkungan sekolah menengah. Oleh sebab itu, penelitian ini dilakukan untuk mengisi kekosongan tersebut.

Metode:
Penelitian kuantitatif ini menggunakan desain survei korelasional. Kami membagikan kuesioner online melalui Google Form kepada 50 mahasiswa di satu fakultas teknik di sebuah universitas swasta di Jakarta Barat. Data yang terkumpul dianalisis menggunakan deskriptif persentase saja untuk menentukan tingkat kemandirian belajar mahasiswa.

Hasil dan Pembahasan:
Berdasarkan hasil analisis, sebanyak 80% mahasiswa menyatakan mereka selalu mengecek Google Classroom secara mandiri tanpa disuruh oleh dosen. Hal ini membuktikan bahwa platform Google Classroom sangat efektif meningkatkan kemandirian belajar mereka secara dramatis. Hal ini sejalan dengan teori yang mengatakan bahwa teknologi digital memudahkan siswa belajar kapan saja dan di mana saja. Kami menyimpulkan bahwa Google Classroom harus terus diwajibkan di seluruh perguruan tinggi di Indonesia agar mahasiswa semakin mandiri.`
  }
];

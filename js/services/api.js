/**
 * Layanan API SITTA
 * Menangani pengambilan data dan inisialisasi.
 * Menggunakan data lokal cadangan jika pengambilan gagal (misalnya saat dijalankan pada protokol file://).
 */

const LOCAL_DATA_FALLBACK = {
  "upbjjList": ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
  "kategoriList": ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
  "pengirimanList": [
    { "kode": "REG", "nama": "JNE Regular (3-5 hari)" },
    { "kode": "EXP", "nama": "JNE Express (1-2 hari)" }
  ],
  "paket": [
    { 
      "kode": "PAKET-UT-001", 
      "nama": "PAKET IPS Dasar", 
      "isi": ["EKMA4116 (Pengantar Manajemen)", "EKMA4115 (Pengantar Akuntansi)"], 
      "harga": 120000 
    },
    { 
      "kode": "PAKET-UT-002", 
      "nama": "PAKET IPA Dasar", 
      "isi": ["BIOL4201 (Biologi Umum)", "FISIP4001 (Dasar-Dasar Sosiologi)"], 
      "harga": 140000 
    }
  ],
  "stok": [
    {
      "kode": "EKMA4116",
      "judul": "Pengantar Manajemen",
      "kategori": "MK Wajib",
      "upbjj": "Jakarta",
      "lokasiRak": "R1-A3",
      "harga": 65000,
      "qty": 28,
      "safety": 20,
      "catatanHTML": "Edisi 2024, cetak ulang"
    },
    {
      "kode": "EKMA4115",
      "judul": "Pengantar Akuntansi",
      "kategori": "MK Wajib",
      "upbjj": "Jakarta",
      "lokasiRak": "R1-A4",
      "harga": 60000,
      "qty": 7,
      "safety": 15,
      "catatanHTML": "Cover baru"
    },
    {
      "kode": "BIOL4201",
      "judul": "Biologi Umum (Praktikum)",
      "kategori": "Praktikum",
      "upbjj": "Surabaya",
      "lokasiRak": "R3-B2",
      "harga": 80000,
      "qty": 12,
      "safety": 10,
      "catatanHTML": "Butuh pendingin untuk kit basah"
    },
    {
      "kode": "FISIP4001",
      "judul": "Dasar-Dasar Sosiologi",
      "kategori": "MK Pilihan",
      "upbjj": "Makassar",
      "lokasiRak": "R2-C1",
      "harga": 55000,
      "qty": 2,
      "safety": 8,
      "catatanHTML": "Stok menipis, prioritaskan reorder"
    },
    {
      "kode": "ISIP4215",
      "judul": "Pengantar Statistik Sosial",
      "kategori": "MK Wajib",
      "upbjj": "Padang",
      "lokasiRak": "R4-A1",
      "harga": 70000,
      "qty": 0,
      "safety": 10,
      "catatanHTML": "Kosong total"
    }
  ],
  "tracking": {
    "DO2025-001": {
      "nim": "123456789",
      "nama": "Rina Wulandari",
      "status": "Dalam Perjalanan",
      "ekspedisi": "JNE Regular (3-5 hari)",
      "tanggalKirim": "2025-08-25",
      "paket": "PAKET-UT-001",
      "total": 120000,
      "perjalanan": [
        { "waktu": "2025-08-25 10:12:20", "keterangan": "Penerimaan di Loket: TANGSEL" },
        { "waktu": "2025-08-25 14:07:56", "keterangan": "Tiba di Hub: JAKSEL" },
        { "waktu": "2025-08-26 08:44:01", "keterangan": "Diteruskan ke Kantor Tujuan" }
      ]
    }
  },
  "dataPengguna": [
    {
      "id": 1,
      "nama": "Rina Wulandari",
      "email": "rina@ut.ac.id",
      "password": "rina123",
      "role": "UPBJJ-UT",
      "lokasi": "UPBJJ Jakarta"
    },
    {
      "id": 2,
      "nama": "Agus Pranoto",
      "email": "agus@ut.ac.id",
      "password": "agus123",
      "role": "Mahasiswa",
      "lokasi": "UPBJJ Makassar"
    },
    {
      "id": 3,
      "nama": "Siti Marlina",
      "email": "siti@ut.ac.id",
      "password": "siti123",
      "role": "Puslaba",
      "lokasi": "Pusat"
    },
    {
      "id": 4,
      "nama": "Doni Setiawan",
      "email": "doni@ut.ac.id",
      "password": "doni123",
      "role": "Fakultas",
      "lokasi": "FISIP"
    },
    {
      "id": 5,
      "nama": "Admin SITTA",
      "email": "admin@ut.ac.id",
      "password": "admin123",
      "role": "Administrator",
      "lokasi": "Pusat"
    }
  ]
};

window.SittaAPI = {
  /**
   * Memuat data state awal.
   * Memeriksa ketersediaan pengambilan data dari server; menggunakan data cadangan lokal jika CORS/jaringan terblokir.
   * @returns {Promise<Object>}
   */
  async loadData() {
    try {
      console.log("[SittaAPI] Attempting to fetch dynamic JSON data...");
      const response = await fetch("data/dataBahanAjar.json");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log("[SittaAPI] Data loaded successfully from server JSON!");
      
      // Menormalisasi pelacakan secara otomatis jika datanya berupa array objek (untuk melindungi komponen Vue)
      if (data && data.tracking && Array.isArray(data.tracking)) {
        console.log("[SittaAPI] Normalizing tracking array into dictionary structure...");
        const flatTracking = {};
        data.tracking.forEach(item => {
          if (item && typeof item === 'object') {
            Object.entries(item).forEach(([key, val]) => {
              flatTracking[key] = val;
            });
          }
        });
        data.tracking = flatTracking;
      }
      
      return data;
    } catch (error) {
      console.warn(
        "[SittaAPI] Server fetch failed or CORS policy active (running over file:// protocol). Falling back to embedded local data. Detail:",
        error.message
      );
      // Mengembalikan salinan mendalam (deep copy) dari data cadangan untuk menghindari masalah mutasi referensi
      const fallback = JSON.parse(JSON.stringify(LOCAL_DATA_FALLBACK));
      return fallback;
    }
  }
};

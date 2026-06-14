/**
 * Aplikasi Root Vue SPA yang Terpadu
 * Memasang elemen #app dan mengelola state global, tab aktif, autentikasi pengguna,
 * notifikasi toast, dan ucapan selamat dinamis.
 */

new Vue({
  el: "#app",
  data: {
    // State Aplikasi Dimuat secara Dinamis via SittaAPI
    state: {
      stok: [],
      tracking: {},
      paket: [],
      pengirimanList: [],
      upbjjList: [],
      kategoriList: [],
      dataPengguna: []
    },

    // State Navigasi Routing SPA
    tab: localStorage.getItem("sitta_tab") || "stok", // tab aktif: 'stok', 'tracking', 'order'

    // State Autentikasi
    isLoggedIn: false,
    user: null,

    // Ucapan Selamat Dinamis
    greeting: {
      text: "Selamat Datang",
      icon: "👋"
    },

    // State Toast Bersama
    toast: {
      show: false,
      message: "",
      type: "success"
    },

    // State Formulir Login
    loginEmail: "",
    loginPassword: "",
    showPassword: false,

    // Overlay pemuatan (loading)
    isLoadingData: true
  },
  watch: {
    // Pantau state tab untuk menyimpannya setelah halaman direfresh

    tab(newTab) {
      localStorage.setItem("sitta_tab", newTab);
    }
  },
  async mounted() {
    // 1. Menginisialisasi jam ucapan selamat
    this.updateGreeting();
    setInterval(this.updateGreeting, 60000);

    // 2. Memeriksa State Autentikasi
    this.checkAuth();

    // 3. Pengambilan Data Layanan Dinamis
    try {
      this.isLoadingData = true;
      const data = await window.SittaAPI.loadData();

      // Mengikat respons API secara reaktif ke State Aplikasi
      this.state.stok = data.stok || [];
      this.state.tracking = data.tracking || {};
      this.state.paket = data.paket || [];
      this.state.pengirimanList = data.pengirimanList || [];
      this.state.upbjjList = data.upbjjList || [];
      this.state.kategoriList = data.kategoriList || [];
      this.state.dataPengguna = data.dataPengguna || [];

      console.log("[SITTA Root] Dynamic App State initialized successfully!");
    } catch (err) {
      console.error("[SITTA Root] Critical failure loading initial state data:", err);
      this.showToast("Gagal memuat data sistem awal!", "error");
    } finally {
      this.isLoadingData = false;
    }
  },
  methods: {
    checkAuth() {
      const userData = localStorage.getItem("sitta_user");
      if (userData) {
        this.isLoggedIn = true;
        this.user = JSON.parse(userData);
      } else {
        this.isLoggedIn = false;
        this.user = null;
      }
    },
    logout() {
      localStorage.removeItem("sitta_user");
      localStorage.removeItem("sitta_tab");
      this.isLoggedIn = false;
      this.user = null;
      this.showToast("Anda telah keluar dari sistem SITTA.", "success");

      // Tunda pemuatan ulang halaman sedikit untuk pengalaman pengguna yang berkualitas tinggi
      setTimeout(() => {
        window.location.reload();
      }, 800);
    },
    handleLogin() {
      const email = this.loginEmail.toLowerCase().trim();
      const password = this.loginPassword.trim();

      if (!email || !password) {
        this.showToast("Harap lengkapi email dan password!", "warning");
        return;
      }

      // Cari di dalam pengguna yang dimuat secara dinamis
      const users = this.state.dataPengguna || [];
      const user = users.find(u => u.email.toLowerCase().trim() === email);

      if (!user) {
        this.showToast("Akun email tidak ditemukan dalam sistem SITTA!", "error");
        return;
      }

      if (user.password !== password) {
        this.showToast("Kata sandi yang Anda masukkan salah!", "error");
        return;
      }

      // Autentikasi Berhasil
      localStorage.setItem("sitta_user", JSON.stringify(user));
      this.isLoggedIn = true;
      this.user = user;
      this.tab = "home"; // Landing tab
      this.showToast(`Selamat datang ${user.nama}! Anda berhasil masuk.`, "success");

      // Bersihkan kolom kredensial
      this.loginEmail = "";
      this.loginPassword = "";
      this.showPassword = false;
    },
    changeTab(newTab) {
      if (!this.isLoggedIn) {
        this.showToast("Akses Ditolak! Harap login terlebih dahulu.", "error");
        return;
      }
      this.tab = newTab;
    },
    handleNewDO(doNumber) {
      console.log(`[SITTA Root] Successfully captured created DO event: ${doNumber}`);
    },
    showToast(message, type = "success") {
      this.toast.message = message;
      this.toast.type = type;
      this.toast.show = true;

      // Bersihkan otomatis setelah 3500ms
      setTimeout(() => {
        this.toast.show = false;
      }, 3500);
    },
    updateGreeting() {
      const hours = new Date().getHours();
      if (hours >= 4 && hours < 11) {
        this.greeting = { text: "Selamat Pagi", icon: "🌅" };
      } else if (hours >= 11 && hours < 15) {
        this.greeting = { text: "Selamat Siang", icon: "☀️" };
      } else if (hours >= 15 && hours < 18) {
        this.greeting = { text: "Selamat Sore", icon: "🌇" };
      } else {
        this.greeting = { text: "Selamat Malam", icon: "🌙" };
      }
    }
  }
});

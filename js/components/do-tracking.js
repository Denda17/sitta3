/**
 * Komponen Pelacakan DO (Delivery Order)
 * Memungkinkan mahasiswa dan administrator untuk melacak pengiriman paket, melihat lini masa progres,
 * serta memungkinkan administrator mengelola dan memperbarui tahapan pengiriman.
 * Elemen target: <do-tracking :tracking="state.tracking" :user="user" @show-toast="showToast"></do-tracking>
 */

Vue.component("do-tracking", {
  template: "#tpl-tracking",
  props: {
    tracking: {
      type: Object,
      required: true
    },
    user: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      searchQuery: "",
      hasSearched: false,
      searchResult: null,
      searchResultKey: "",

      // Modal Detail
      showDetailModal: false,
      selectedDoNumber: "",
      selectedDo: null,

      // Modal Tambah Progres
      showAddProgressModal: false,
      targetDoNumber: "",
      targetDo: null,
      currentLiveTime: "",
      liveTimeInterval: null,
      progressForm: {
        keterangan: "",
        markDelivered: false
      }
    };
  },
  destroyed() {
    if (this.liveTimeInterval) {
      clearInterval(this.liveTimeInterval);
    }
  },
  methods: {
    formatHarga(value) {
      return "Rp" + Number(value || 0).toLocaleString("id-ID");
    },
    /**
     * Memformat string tanggal ke format panjang bahasa Indonesia: "dd Bulan yyyy".
     * Contoh: "2025-08-25" -> "25 Agustus 2025" (Persyaratan Indikator 7)
     */
    formatDateLong(dateStr) {
      if (!dateStr) return "";
      
      // Jika sudah terformat, langsung kembalikan
      if (dateStr.includes("Agustus") || dateStr.includes("Januari") || dateStr.includes("Desember")) {
        return dateStr;
      }

      const months = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni", 
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
      ];
      
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const monthIdx = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        if (monthIdx >= 0 && monthIdx < 12) {
          return `${day} ${months[monthIdx]} ${year}`;
        }
      }

      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    },
    /**
     * Melakukan pencarian yang tidak sensitif huruf besar/kecil (case-insensitive) berdasarkan Nomor DO atau NIM.
     * Mendukung pemicu tombol Enter. (Indikator 2, 3, 4)
     */
    searchDO() {
      const query = this.searchQuery.trim().toUpperCase();
      this.hasSearched = true;
      this.searchResult = null;
      this.searchResultKey = "";

      if (!query) {
        this.hasSearched = false;
        return;
      }

      // 1. Coba cari berdasarkan kunci Nomor DO (case-insensitive)
      const foundKey = Object.keys(this.tracking).find(
        (key) => key.toUpperCase() === query
      );

      if (foundKey) {
        this.searchResult = this.tracking[foundKey];
        this.searchResultKey = foundKey;
        this.$emit("show-toast", `Nomor DO ${foundKey} ditemukan!`, "success");
        return;
      }

      // 2. Coba cari berdasarkan NIM
      const foundEntry = Object.entries(this.tracking).find(
        ([key, val]) => val.nim === query || val.nim.toUpperCase() === query
      );

      if (foundEntry) {
        this.searchResult = foundEntry[1];
        this.searchResultKey = foundEntry[0];
        this.$emit("show-toast", `Paket pengiriman NIM ${query} ditemukan!`, "success");
      } else {
        this.$emit("show-toast", "Pencarian DO tidak ditemukan!", "error");
      }
    },
    /**
     * Mengatur ulang (reset) state pencarian.
     * Terikat ke tombol keyboard Esc. (Indikator 4)
     */
    resetSearch() {
      this.searchQuery = "";
      this.hasSearched = false;
      this.searchResult = null;
      this.searchResultKey = "";
      this.$emit("show-toast", "Pencarian dibersihkan.", "success");
    },
    viewDetail(doNumber, doItem) {
      this.selectedDoNumber = doNumber;
      this.selectedDo = doItem;
      this.showDetailModal = true;
    },
    openAddProgress(doNumber, doItem) {
      this.targetDoNumber = doNumber;
      this.targetDo = doItem;
      this.progressForm.keterangan = "";
      this.progressForm.markDelivered = doItem.status === "Terkirim";
      this.showAddProgressModal = true;

      // Mulai jam live untuk pencatatan input
      this.updateLiveTime();
      this.liveTimeInterval = setInterval(this.updateLiveTime, 1000);

      this.$nextTick(() => {
        if (this.$refs.progressInput) this.$refs.progressInput.focus();
      });
    },
    updateLiveTime() {
      const now = new Date();
      // Memformat waktu sebagai: yyyy-mm-dd hh:mm:ss untuk log data yang konsisten
      const pad = (n) => n.toString().padStart(2, "0");
      const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
      this.currentLiveTime = `${dateStr} ${timeStr}`;
    },
    closeAddProgressModal() {
      this.showAddProgressModal = false;
      if (this.liveTimeInterval) {
        clearInterval(this.liveTimeInterval);
      }
    },
    submitProgressLog() {
      if (!this.progressForm.keterangan.trim()) {
        this.$emit("show-toast", "Keterangan log perjalanan tidak boleh kosong!", "warning");
        return;
      }

      // Tambahkan log lini masa (Indikator 4, 6)
      this.targetDo.perjalanan.push({
        waktu: this.currentLiveTime,
        keterangan: this.progressForm.keterangan.trim()
      });

      // Perbarui status DO
      if (this.progressForm.markDelivered) {
        this.targetDo.status = "Terkirim";
      } else {
        this.targetDo.status = "Dalam Perjalanan";
      }

      this.$emit(
        "show-toast",
        `Berhasil menambahkan log pengiriman ke ${this.targetDoNumber}!`,
        "success"
      );

      // Jika item terlacakan yang aktif cocok dengan DO yang diperbarui, segarkan tampilan
      if (this.searchResultKey === this.targetDoNumber) {
        this.searchResult = this.targetDo;
      }

      this.closeAddProgressModal();
    },
    deleteDO(doNumber) {
      if (confirm(`Apakah Anda yakin ingin menghapus data Delivery Order "${doNumber}"?`)) {
        // Penghapusan reaktif melalui metode instance Vue
        this.$delete(this.tracking, doNumber);
        this.$emit("show-toast", `Dokumen DO ${doNumber} berhasil dihapus!`, "success");
        
        // Bersihkan hasil pencarian aktif jika item yang dihapus cocok
        if (this.searchResultKey === doNumber) {
          this.resetSearch();
        }
      }
    }
  }
});

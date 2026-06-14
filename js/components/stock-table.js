/**
 * Komponen Tabel Stok
 * Mengelola tampilan, penyaringan (filtering), pengurutan (sorting), dan pengeditan bahan ajar stok.
 * Elemen target: <ba-stock-table :items="state.stok" :user="user" :upbjj-list="state.upbjjList" :kategori-list="state.kategoriList" @show-toast="showToast"></ba-stock-table>
 */

Vue.component("ba-stock-table", {
  template: "#tpl-stock",
  props: {
    items: {
      type: Array,
      required: true
    },
    user: {
      type: Object,
      default: null
    },
    upbjjList: {
      type: Array,
      required: true
    },
    kategoriList: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      filter: {
        upbjj: "",
        kategori: "",
        sortBy: "judul",
        warningOnly: false
      },
      showFormModal: false,
      isEditMode: false,
      formData: {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ""
      }
    };
  },
  computed: {
    /**
     * Menyaring dan mengurutkan daftar stok secara efisien tanpa komputasi ulang yang tidak perlu.
     * Mengimplementasikan Indikator 3, 4, 6.
     */
    filteredAndSortedStok() {
      // 1. Penyaringan (Filtering)
      let result = this.items.filter((item) => {
        let matchUpbjj = true;
        let matchKategori = true;
        let matchWarning = true;

        if (this.filter.upbjj) {
          matchUpbjj = item.upbjj === this.filter.upbjj;
        }

        // Logika filter opsi dependen: Filter kategori hanya diperiksa jika upbjj dipilih
        if (this.filter.upbjj && this.filter.kategori) {
          matchKategori = item.kategori === this.filter.kategori;
        }

        if (this.filter.warningOnly) {
          matchWarning = item.qty === 0 || item.qty < item.safety;
        }

        return matchUpbjj && matchKategori && matchWarning;
      });

      // 2. Pengurutan (Sorting)
      result = result.sort((a, b) => {
        if (this.filter.sortBy === "judul") {
          return a.judul.localeCompare(b.judul);
        } else if (this.filter.sortBy === "stok") {
          return a.qty - b.qty;
        } else if (this.filter.sortBy === "harga") {
          return a.harga - b.harga;
        }
        return 0;
      });

      return result;
    }
  },
  watch: {
    // Watcher 1: Mengosongkan filter kategori jika filter UT-Daerah diubah/dikosongkan (Indicator 5)
    "filter.upbjj": function (newVal) {
      if (!newVal) {
        this.filter.kategori = "";
      }
    },
    // Watcher 2: Memantau qty saat tambah/edit. Jika 0, otomatis beri catatan default (Indicator 5)
    "formData.qty": function (newVal) {
      if (newVal === 0 && !this.formData.catatanHTML) {
        this.formData.catatanHTML = "<span style='color:red;'>Kosong total</span>";
      }
    }
  },
  methods: {
    // Pemformat teks (Indikator 7)
    formatHarga(value) {
      return "Rp" + Number(value || 0).toLocaleString("id-ID");
    },
    formatQty(value) {
      return (value || 0) + " buah";
    },
    resetFilter() {
      this.filter.upbjj = "";
      this.filter.kategori = "";
      this.filter.sortBy = "judul";
      this.filter.warningOnly = false;
      this.$emit("show-toast", "Filter berhasil di-reset!", "success");
    },
    openAddModal() {
      this.isEditMode = false;
      this.resetForm();
      this.showFormModal = true;
      this.$nextTick(() => {
        if (this.$refs.kodeInput) this.$refs.kodeInput.focus();
      });
    },
    editItem(item) {
      this.isEditMode = true;
      // Salinan mendalam (deep copy) untuk mencegah mutasi langsung selama pengeditan
      this.formData = JSON.parse(JSON.stringify(item));
      this.showFormModal = true;
    },
    closeModal() {
      this.showFormModal = false;
      this.isEditMode = false;
      this.resetForm();
    },
    resetForm() {
      this.formData = {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: ""
      };
    },
    deleteItem(item) {
      if (
        confirm(
          `Apakah Anda yakin ingin menghapus data stok untuk buku "${item.judul}" (${item.kode})?`
        )
      ) {
        const index = this.items.findIndex((s) => s.kode === item.kode);
        if (index !== -1) {
          // Mutasi array secara langsung melalui referensi tanpa peringatan penetapan ulang
          this.items.splice(index, 1);
          this.$emit("show-toast", "Stok bahan ajar berhasil dihapus!", "success");
        } else {
          this.$emit("show-toast", "Gagal menghapus data stok!", "error");
        }
      }
    },
    saveData() {
      // Validasi sederhana untuk setiap kolom
      if (!this.formData.kode || !this.formData.kode.trim()) {
        this.$emit("show-toast", "Validasi Gagal: Kode mata kuliah wajib diisi!", "warning");
        return;
      }
      if (!this.formData.judul || !this.formData.judul.trim()) {
        this.$emit("show-toast", "Validasi Gagal: Judul mata kuliah wajib diisi!", "warning");
        return;
      }
      if (!this.formData.kategori) {
        this.$emit("show-toast", "Validasi Gagal: Kategori wajib dipilih!", "warning");
        return;
      }
      if (!this.formData.upbjj) {
        this.$emit("show-toast", "Validasi Gagal: UT-Daerah (UPBJJ) wajib dipilih!", "warning");
        return;
      }
      if (!this.formData.lokasiRak || !this.formData.lokasiRak.trim()) {
        this.$emit("show-toast", "Validasi Gagal: Lokasi rak wajib diisi!", "warning");
        return;
      }
      if (this.formData.harga === undefined || this.formData.harga === null || this.formData.harga === "" || this.formData.harga < 0) {
        this.$emit("show-toast", "Validasi Gagal: Harga harus berupa angka dan tidak boleh kurang dari 0!", "warning");
        return;
      }
      if (this.formData.qty === undefined || this.formData.qty === null || this.formData.qty === "" || this.formData.qty < 0) {
        this.$emit("show-toast", "Validasi Gagal: Jumlah stok (Qty) harus berupa angka dan tidak boleh kurang dari 0!", "warning");
        return;
      }
      if (this.formData.safety === undefined || this.formData.safety === null || this.formData.safety === "" || this.formData.safety < 0) {
        this.$emit("show-toast", "Validasi Gagal: Safety stok harus berupa angka dan tidak boleh kurang dari 0!", "warning");
        return;
      }

      if (this.isEditMode) {
        // Perbarui stok
        const index = this.items.findIndex((s) => s.kode === this.formData.kode);
        if (index !== -1) {
          this.items.splice(index, 1, JSON.parse(JSON.stringify(this.formData)));
          this.$emit("show-toast", "Data stok berhasil diperbarui!", "success");
        }
      } else {
        // Buat stok baru
        // Periksa duplikasi
        const exists = this.items.find((s) => s.kode === this.formData.kode);
        if (exists) {
          this.$emit("show-toast", `Kode ${this.formData.kode} sudah terdaftar!`, "error");
          return;
        }

        this.items.push(JSON.parse(JSON.stringify(this.formData)));
        this.$emit("show-toast", "Stok baru berhasil ditambahkan!", "success");
      }
      this.closeModal();
    }
  }
});

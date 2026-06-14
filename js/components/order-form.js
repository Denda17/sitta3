/**
 * Komponen Formulir Pemesanan
 * Memungkinkan pendaftaran Delivery Order baru, menghasilkan nomor urutan otomatis,
 * memantau input NIM, dan memicu event formulir.
 * Elemen target: <order-form :paket="state.paket" :ekspedisi="state.pengirimanList" :tracking="state.tracking" @show-toast="showToast" @change-tab="changeTab"></order-form>
 */

Vue.component("order-form", {
  template: "#tpl-order",
  props: {
    paket: {
      type: Array,
      required: true
    },
    ekspedisi: {
      type: Array,
      required: true
    },
    tracking: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      formData: {
        nim: "",
        nama: "",
        ekspedisi: "",
        paketKode: "",
        tanggalKirim: new Date().toISOString().split("T")[0]
      }
    };
  },
  computed: {
    /**
     * Computed Property 1: Menghasilkan Nomor DO otomatis (DO[Tahun]-[Sequence])
     * Membaca kunci database pelacakan yang ada untuk menaikkan urutan. (Indikator 4)
     */
    generatedDoNumber() {
      const keys = Object.keys(this.tracking);
      let yearToUse = new Date().getFullYear();

      // Temukan urutan maksimum dalam kunci dataset saat ini
      let maxSeq = 0;
      keys.forEach((key) => {
        const parts = key.split("-");
        if (parts.length === 2 && key.startsWith("DO")) {
          const seq = parseInt(parts[1], 10);
          if (!isNaN(seq) && seq > maxSeq) {
            maxSeq = seq;
            yearToUse = parts[0].replace("DO", "");
          }
        }
      });

      const nextSeq = maxSeq + 1;
      const seqString = nextSeq.toString().padStart(3, "0");
      return `DO${yearToUse}-${seqString}`;
    },
    /**
     * Computed Property 2: Mengambil detail paket yang dipilih (nama, bahan ajar, harga)
     */
    selectedPaketDetail() {
      if (!this.formData.paketKode) return null;
      return this.paket.find((p) => p.kode === this.formData.paketKode);
    }
  },
  watch: {
    // Watcher 1: Mengisi otomatis nama mahasiswa jika NIM 123456789 dimasukkan (Indikator 5)
    "formData.nim": function (newNim) {
      if (newNim === "123456789") {
        this.formData.nama = "Rina Wulandari";
        this.$emit(
          "show-toast",
          "Mahasiswa ditemukan: Rina Wulandari (Autofill Aktif)",
          "success"
        );
      }
    },
    // Watcher 2: Mengisi otomatis tanggal pengiriman dengan hari ini jika kosong saat kurir dipilih (Indikator 5)
    "formData.ekspedisi": function (newCourier) {
      if (newCourier && !this.formData.tanggalKirim) {
        this.formData.tanggalKirim = new Date().toISOString().split("T")[0];
      }
    },
    // Watcher 3: Mengatur ulang formulir dan fokus pada input NIM saat memasuki tab pemesanan
    "$root.tab": function (newTab) {
      if (newTab === "order") {
        this.resetForm();
        this.$nextTick(() => {
          if (this.$refs.nimInput) this.$refs.nimInput.focus();
        });
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      if (this.$refs.nimInput) this.$refs.nimInput.focus();
    });
  },
  methods: {
    formatHarga(value) {
      return "Rp" + Number(value || 0).toLocaleString("id-ID");
    },
    resetForm() {
      this.formData = {
        nim: "",
        nama: "",
        ekspedisi: "",
        paketKode: "",
        tanggalKirim: new Date().toISOString().split("T")[0]
      };
    },
    submitDO() {
      const newDoNumber = this.generatedDoNumber;
      const paketInfo = this.selectedPaketDetail;

      if (!this.formData.nim || !this.formData.nama || !this.formData.ekspedisi || !paketInfo) {
        this.$emit("show-toast", "Mohon lengkapi seluruh field formulir!", "warning");
        return;
      }

      // Siapkan Delivery Order baru
      const newDO = {
        nim: this.formData.nim.trim(),
        nama: this.formData.nama.trim(),
        status: "Pesanan Sedang Diproses",
        ekspedisi: this.formData.ekspedisi,
        tanggalKirim: this.formData.tanggalKirim,
        paket: paketInfo.kode,
        total: paketInfo.harga,
        perjalanan: [
          {
            waktu: new Date().toLocaleString("id-ID"),
            keterangan: "Pesanan DO baru berhasil dibuat dan masuk sistem."
          }
        ]
      };

      // Simpan ke objek pelacakan induk (Indikator 4)
      this.$set(this.tracking, newDoNumber, newDO);

      // Emit event untuk memperingatkan aplikasi, mengatur ulang tab, dan memicu alert sukses
      this.$emit("created", newDoNumber);
      this.$emit("show-toast", `Berhasil membuat Delivery Order: ${newDoNumber}`, "success");
      this.$emit("change-tab", "tracking");

      // Atur ulang
      this.resetForm();
    }
  }
});

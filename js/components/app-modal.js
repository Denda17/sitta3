/**
 * Komponen Modal Aplikasi yang Dapat Digunakan Kembali
 * Menampilkan modal kustom yang dapat ditutup dengan mengklik overlay, lengkap dengan header, tombol tutup, dan konten slot.
 * Elemen target: <app-modal :show="show" title="Modal Title" @close="onClose"></app-modal>
 */

Vue.component("app-modal", {
  template: "#tpl-modal",
  props: {
    show: {
      type: Boolean,
      required: true
    },
    title: {
      type: String,
      default: ""
    },
    width: {
      type: String,
      default: "500px"
    }
  },
  methods: {
    close() {
      this.$emit("close");
    }
  }
});

/**
 * Komponen Badge Status
 * Menampilkan badge status stok dengan pengodean warna dan simbol.
 * Elemen target: <status-badge :qty="item.qty" :safety="item.safety"></status-badge>
 */

Vue.component("status-badge", {
  template: "#tpl-badge",
  props: {
    qty: {
      type: Number,
      required: true
    },
    safety: {
      type: Number,
      required: true
    }
  }
});

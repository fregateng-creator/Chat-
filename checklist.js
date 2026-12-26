const Checklist = {
  ids: [],
  data: {},
  currentOperator: '+',

  init() {
    this.calcItems = document.getElementById('calcItems');
    this.calculateBtn = document.getElementById('calculateBtn');
    this.clearChecklistBtn = document.getElementById('clearChecklist');
    this.operatorBtns = document.querySelectorAll('.op-btn');
    this.bindEvents();
  },
  bindEvents() {
    this.calcItems.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('.calc-item-remove');
      if (removeBtn) this.uncheck(removeBtn.dataset.id);
    });
    this.operatorBtns.forEach(btn => {
      btn.addEventListener('click', () => this.setOperator(btn.dataset.op));
    });
    this.calculateBtn.addEventListener('click', () => this.calculate());
    this.clearChecklistBtn.addEventListener('click', () => this.clearAll());
  },
  toggle(id) {
    const index = this.ids.indexOf(id);
    if (index > -1) {
      this.ids.splice(index, 1);
      delete this.data[id];
    } else {
      this.ids.push(id);
      this.data[id] = { qty: 1 };
    }
    App.refresh();
  },
  uncheck(id) {
    const index = this.ids.indexOf(id);
    if (index > -1) {
      this.ids.splice(index, 1);
      delete this.data[id];
      App.refresh();
    }
  },
  setQty(id, qty) {
    if (!this.data[id]) this.data[id] = { qty: 1 };
    this.data[id].qty = qty;
    // Update subtotal di card tanpa re-render
    const card = document.querySelector(`.item-card[data-id="${id}"]`);
    if (card) {
      const item = Storage.getAll().find(i => i.id === id);
      if (item) {
        const subtotal = Number(item.price) * qty;
        const el = card.querySelector('.qty-total');
        if (el) el.textContent = '= ' + Utils.formatRupiah(subtotal);
      }
    }
    Render.renderCalculator();
    Render.hideResult();
  },
  clearAll() {
    if (this.ids.length === 0) return;
    if (confirm('Hapus semua checklist?')) {
      this.ids = [];
      this.data = {};
      Render.hideResult();
      App.refresh();
      Utils.showToast('Checklist dihapus');
    }
  },
  setOperator(op) {
    this.currentOperator = op;
    this.operatorBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.op === op);
    });
    Render.hideResult();
  },
  calculate() {
    if (this.ids.length === 0) {
      Utils.showToast('Pilih barang dulu');
      return;
    }
    const allItems = Storage.getAll();
    const checkedItems = allItems
      .filter(i => this.ids.includes(i.id))
      .map(i => ({ ...i, qty: this.data[i.id] ? this.data[i.id].qty : 1 }));
    const result = Utils.calculate(checkedItems, this.currentOperator);
    const formula = Utils.formatFormula(checkedItems, this.currentOperator);
    Render.showResult(result, formula);
    if (result !== null) Utils.showToast('✓ Perhitungan selesai');
  },
  getIds() { return [...this.ids]; },
  getData() { return { ...this.data }; },
  has(id) { return this.ids.includes(id); },
  getQty(id) { return this.data[id] ? this.data[id].qty : 1; }
};
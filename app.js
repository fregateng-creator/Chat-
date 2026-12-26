const App = {
  init() {
    this.itemsList = document.getElementById('itemsList');

    // Init semua modul
    Search.init();
    Category.init();
    Sort.init();
    Trash.init();
    Backup.init();
    Pin.init();
    Checklist.init();
    Form.init();
    Render.init();

    this.bindEvents();
    this.refresh();

    // Cegah double-tap zoom
    document.addEventListener('dblclick', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') {
        e.preventDefault();
      }
    }, { passive: false });
  },

  bindEvents() {
    // Delegasi event untuk list barang
    this.itemsList.addEventListener('click', (e) => {
      const checkBtn = e.target.closest('.item-check');
      if (checkBtn) { Checklist.toggle(checkBtn.dataset.id); return; }

      const favBtn = e.target.closest('.item-fav');
      if (favBtn) {
        Favorite.toggle(favBtn.dataset.id);
        this.refresh();
        return;
      }

      const editBtn = e.target.closest('.item-edit');
      if (editBtn) { Form.startEdit(editBtn.dataset.id); return; }

      const deleteBtn = e.target.closest('.item-delete');
      if (deleteBtn) { this.deleteItem(deleteBtn.dataset.id); return; }
    });

    // Input qty
    this.itemsList.addEventListener('input', (e) => {
      if (e.target.classList.contains('qty-input')) {
        const id = e.target.dataset.id;
        let qty = parseInt(e.target.value, 10);
        if (isNaN(qty) || qty < 1) qty = 1;
        Checklist.setQty(id, qty);
      }
    });
  },

  deleteItem(id) {
    const item = Storage.getAll().find(i => i.id === id);
    if (!item) return;
    if (confirm(`Hapus "${item.name}"? (Masuk ke Sampah)`)) {
      Storage.addToTrash(item);
      Storage.remove(id);
      if (Form.getEditingId() === id) Form.cancelEdit();
      Checklist.uncheck(id);
      Trash.updateBadge();
      this.refresh();
      Utils.showToast('Barang dipindahkan ke Sampah');
    }
  },

  refresh() {
    const keyword = Search.getKeyword();
    let items = keyword ? Storage.search(keyword) : Storage.getAll();
    Render.renderItems(items);
    Render.renderCalculator();
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
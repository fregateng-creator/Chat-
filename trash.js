const Trash = {
  init() {
    this.btn = document.getElementById('trashBtn');
    this.badge = document.getElementById('trashBadge');
    this.modal = document.getElementById('trashModal');
    this.list = document.getElementById('trashList');
    this.empty = document.getElementById('trashEmpty');
    this.emptyBtn = document.getElementById('emptyTrashBtn');
    this.bindEvents();
    this.updateBadge();
  },
  bindEvents() {
    this.btn.addEventListener('click', () => this.open());

    // Tutup modal
    this.modal.querySelectorAll('[data-close="trash"]').forEach(el => {
      el.addEventListener('click', () => this.close());
    });

    // Event delegation untuk restore/delete
    this.list.addEventListener('click', (e) => {
      const restoreBtn = e.target.closest('.trash-restore');
      if (restoreBtn) {
        this.restore(restoreBtn.dataset.id);
        return;
      }
      const deleteBtn = e.target.closest('.trash-delete');
      if (deleteBtn) {
        this.permanentDelete(deleteBtn.dataset.id);
      }
    });

    this.emptyBtn.addEventListener('click', () => this.emptyTrash());
  },
  open() {
    this.render();
    this.modal.classList.remove('hidden');
  },
  close() {
    this.modal.classList.add('hidden');
  },
  render() {
    const trash = Storage.getTrash();
    if (trash.length === 0) {
      this.list.innerHTML = '';
      this.empty.classList.remove('hidden');
      this.emptyBtn.disabled = true;
      this.emptyBtn.style.opacity = '0.5';
      return;
    }
    this.empty.classList.add('hidden');
    this.emptyBtn.disabled = false;
    this.emptyBtn.style.opacity = '1';

    this.list.innerHTML = trash.map(item => `
      <li class="trash-item" data-id="${item.id}">
        <div class="trash-item-info">
          <div class="trash-item-name">${Utils.escapeHtml(item.name)}</div>
          <div class="trash-item-price">${Utils.formatRupiah(item.price)}</div>
        </div>
        <div class="trash-item-actions">
          <button class="trash-action-btn trash-restore" data-id="${item.id}" title="Restore">↩️</button>
          <button class="trash-action-btn trash-delete" data-id="${item.id}" title="Hapus Permanen">✕</button>
        </div>
      </li>
    `).join('');
  },
  restore(id) {
    if (Storage.restoreFromTrash(id)) {
      Utils.showToast('✓ Barang dikembalikan');
      this.render();
      this.updateBadge();
      App.refresh();
    }
  },
  permanentDelete(id) {
    if (confirm('Hapus permanen? Tidak bisa dikembalikan!')) {
      if (Storage.permanentDelete(id)) {
        Utils.showToast('Barang dihapus permanen');
        this.render();
        this.updateBadge();
      }
    }
  },
  emptyTrash() {
    if (confirm('Kosongkan semua sampah? Tindakan ini tidak bisa dibatalkan!')) {
      if (Storage.emptyTrash()) {
        Utils.showToast('Sampah dikosongkan');
        this.render();
        this.updateBadge();
      }
    }
  },
  updateBadge() {
    const count = Storage.getTrash().length;
    if (count > 0) {
      this.badge.classList.remove('hidden');
      this.badge.textContent = count > 99 ? '99+' : count;
    } else {
      this.badge.classList.add('hidden');
    }
  }
};
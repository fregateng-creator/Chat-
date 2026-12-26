const Backup = {
  init() {
    this.backupBtn = document.getElementById('backupBtn');
    this.restoreBtn = document.getElementById('restoreBtn');
    this.clearAllBtn = document.getElementById('clearAllBtn');
    this.restoreFile = document.getElementById('restoreFile');
    this.bindEvents();
  },
  bindEvents() {
    this.backupBtn.addEventListener('click', () => this.backup());
    this.restoreBtn.addEventListener('click', () => this.restoreFile.click());
    this.restoreFile.addEventListener('change', (e) => this.handleRestore(e));
    this.clearAllBtn.addEventListener('click', () => this.clearAll());
  },
  backup() {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      items: Storage.getAll(),
      trash: Storage.getTrash()
    };
    const filename = `daftar-barang-${new Date().toISOString().slice(0,10)}.json`;
    Utils.downloadFile(filename, JSON.stringify(data, null, 2));
    Utils.showToast('✓ Backup berhasil didownload');
  },
  async handleRestore(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const content = await Utils.readFile(file);
      const data = JSON.parse(content);
      if (!data.items || !Array.isArray(data.items)) {
        Utils.showToast('❌ File tidak valid');
        return;
      }
      if (!confirm(`Restore ${data.items.length} barang? Data saat ini akan ditimpa.`)) {
        this.restoreFile.value = '';
        return;
      }
      Storage.saveAll(data.items);
      if (data.trash) Storage.saveTrash(data.trash);
      Utils.showToast(`✓ ${data.items.length} barang direstore`);
      Trash.updateBadge();
      App.refresh();
    } catch (err) {
      Utils.showToast('❌ Gagal membaca file');
    }
    this.restoreFile.value = '';
  },
  clearAll() {
    const items = Storage.getAll();
    if (items.length === 0) {
      Utils.showToast('Tidak ada barang untuk dihapus');
      return;
    }
    if (!confirm(`Hapus SEMUA ${items.length} barang? Barang akan masuk ke Sampah.`)) return;
    if (!confirm('Yakin? Ketik "YA" di prompt berikutnya untuk konfirmasi.')) return;
    const confirmText = prompt('Ketik "YA" untuk konfirmasi:');
    if (confirmText !== 'YA') {
      Utils.showToast('Dibatalkan');
      return;
    }
    // Pindahkan semua ke trash
    items.forEach(item => Storage.addToTrash(item));
    Storage.clearAll();
    App.checkedIds = [];
    App.checkedData = {};
    Trash.updateBadge();
    App.refresh();
    Utils.showToast(`✓ ${items.length} barang dipindahkan ke Sampah`);
  }
};
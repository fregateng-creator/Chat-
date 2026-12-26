const Storage = {
  KEY: 'daftar_barang_v1',
  TRASH_KEY: 'daftar_barang_trash_v1',
  PIN_KEY: 'daftar_barang_pin_v1',

  // === MAIN ITEMS ===
  getAll() {
    try {
      const data = localStorage.getItem(this.KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) { return []; }
  },
  saveAll(items) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(items));
      return true;
    } catch (e) {
      Utils.showToast('Gagal menyimpan data');
      return false;
    }
  },
  add(item) {
    const items = this.getAll();
    items.unshift(item);
    return this.saveAll(items);
  },
  update(id, newData) {
    const items = this.getAll();
    const index = items.findIndex(i => i.id === id);
    if (index === -1) return false;
    items[index] = { ...items[index], ...newData, updatedAt: Date.now() };
    return this.saveAll(items);
  },
  remove(id) {
    const items = this.getAll().filter(i => i.id !== id);
    return this.saveAll(items);
  },
  clearAll() {
    return this.saveAll([]);
  },
  search(keyword) {
    const kw = keyword.toLowerCase().trim();
    if (!kw) return this.getAll();
    return this.getAll().filter(item => item.name.toLowerCase().includes(kw));
  },

  // === TRASH ===
  getTrash() {
    try {
      const data = localStorage.getItem(this.TRASH_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) { return []; }
  },
  saveTrash(items) {
    try {
      localStorage.setItem(this.TRASH_KEY, JSON.stringify(items));
      return true;
    } catch (e) { return false; }
  },
  addToTrash(item) {
    const trash = this.getTrash();
    trash.unshift({ ...item, deletedAt: Date.now() });
    // Batasi max 50 item di trash
    if (trash.length > 50) trash.pop();
    return this.saveTrash(trash);
  },
  restoreFromTrash(id) {
    const trash = this.getTrash();
    const index = trash.findIndex(i => i.id === id);
    if (index === -1) return false;
    const item = trash[index];
    trash.splice(index, 1);
    this.saveTrash(trash);
    // Hapus metadata trash
    const { deletedAt, ...cleanItem } = item;
    return this.add(cleanItem);
  },
  permanentDelete(id) {
    const trash = this.getTrash().filter(i => i.id !== id);
    return this.saveTrash(trash);
  },
  emptyTrash() {
    return this.saveTrash([]);
  },

  // === PIN ===
  getPin() {
    try {
      return localStorage.getItem(this.PIN_KEY);
    } catch (e) { return null; }
  },
  setPin(pin) {
    if (!pin) {
      localStorage.removeItem(this.PIN_KEY);
      return true;
    }
    localStorage.setItem(this.PIN_KEY, pin);
    return true;
  },
  hasPin() {
    return !!this.getPin();
  },
  verifyPin(pin) {
    return this.getPin() === pin;
  }
};
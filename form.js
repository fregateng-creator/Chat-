const Form = {
  editingId: null,
  init() {
    this.form = document.getElementById('itemForm');
    this.formSection = document.querySelector('.form-section');
    this.formTitle = document.getElementById('formTitle');
    this.nameInput = document.getElementById('itemName');
    this.priceInput = document.getElementById('itemPrice');
    this.categoryInput = document.getElementById('itemCategory');
    this.submitBtn = document.getElementById('submitBtn');
    this.submitText = document.getElementById('submitText');
    this.cancelBtn = document.getElementById('cancelEditBtn');
    this.bindEvents();
  },
  bindEvents() {
    this.submitBtn.addEventListener('click', () => this.handleSubmit());
    this.cancelBtn.addEventListener('click', () => this.cancelEdit());
    this.priceInput.addEventListener('input', (e) => {
      e.target.value = Utils.cleanNumber(e.target.value);
    });
  },
  handleSubmit() {
    if (this.editingId) this.updateItem();
    else this.addItem();
  },
  addItem() {
    const name = this.nameInput.value.trim();
    const price = Utils.cleanNumber(this.priceInput.value);
    const category = this.categoryInput.value;

    if (!name) { Utils.showToast('Nama barang tidak boleh kosong'); this.nameInput.focus(); return; }
    if (!price) { Utils.showToast('Harga tidak valid'); this.priceInput.focus(); return; }

    const newItem = {
      id: Utils.generateId(),
      name, price: Number(price), category,
      favorite: false,
      createdAt: Date.now()
    };
    if (Storage.add(newItem)) {
      Utils.showToast('✓ Barang ditambahkan');
      this.form.reset();
      this.nameInput.focus();
      App.refresh();
    }
  },
  startEdit(id) {
    const item = Storage.getAll().find(i => i.id === id);
    if (!item) return;
    this.editingId = id;
    this.nameInput.value = String(item.name || '');
    this.priceInput.value = String(item.price || '');
    this.categoryInput.value = item.category || 'Umum';

    this.formSection.classList.add('editing');
    this.formTitle.textContent = 'Edit Barang';
    this.submitText.textContent = 'Update Barang';
    this.submitBtn.querySelector('.btn-icon').textContent = '✓';
    this.cancelBtn.classList.remove('hidden');

    this.formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      this.nameInput.focus();
      this.nameInput.select();
    }, 300);
  },
  updateItem() {
    const name = this.nameInput.value.trim();
    const price = Utils.cleanNumber(this.priceInput.value);
    const category = this.categoryInput.value;

    if (!name) { Utils.showToast('Nama tidak boleh kosong'); this.nameInput.focus(); return; }
    if (!price) { Utils.showToast('Harga tidak valid'); this.priceInput.focus(); return; }
    if (!this.editingId) { Utils.showToast('Error'); this.cancelEdit(); return; }

    if (Storage.update(this.editingId, { name, price: Number(price), category })) {
      Utils.showToast('✓ Barang diupdate');
      this.cancelEdit();
      App.refresh();
    } else {
      Utils.showToast('Gagal update');
    }
  },
  cancelEdit() {
    this.editingId = null;
    this.form.reset();
    this.formSection.classList.remove('editing');
    this.formTitle.textContent = 'Tambah Barang';
    this.submitText.textContent = 'Tambah Barang';
    this.submitBtn.querySelector('.btn-icon').textContent = '＋';
    this.cancelBtn.classList.add('hidden');
  },
  isEditing() { return this.editingId !== null; },
  getEditingId() { return this.editingId; }
};
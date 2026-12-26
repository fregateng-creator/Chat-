const Category = {
  current: 'all',
  init() {
    this.btn = document.getElementById('categoryFilterBtn');
    this.dropdown = document.getElementById('categoryDropdown');
    this.bindEvents();
  },
  bindEvents() {
    this.btn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Tutup dropdown lain
      document.getElementById('sortDropdown').classList.add('hidden');
      this.dropdown.classList.toggle('hidden');
      this.btn.classList.toggle('active');
    });

    this.dropdown.querySelectorAll('.sort-option').forEach(opt => {
      opt.addEventListener('click', () => {
        this.setCategory(opt.dataset.category);
        this.dropdown.querySelectorAll('.sort-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        this.dropdown.classList.add('hidden');
        this.btn.classList.remove('active');
      });
    });

    // Tutup saat klik di luar
    document.addEventListener('click', (e) => {
      if (!this.btn.contains(e.target) && !this.dropdown.contains(e.target)) {
        this.dropdown.classList.add('hidden');
        this.btn.classList.remove('active');
      }
    });
  },
  setCategory(cat) {
    this.current = cat;
    App.refresh();
  },
  getCategory() { return this.current; },
  filter(items) {
    if (this.current === 'all') return items;
    return items.filter(i => (i.category || 'Umum') === this.current);
  }
};
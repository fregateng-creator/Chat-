const Sort = {
  current: 'default',
  init() {
    this.btn = document.getElementById('sortBtn');
    this.dropdown = document.getElementById('sortDropdown');
    this.bindEvents();
  },
  bindEvents() {
    this.btn.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('categoryDropdown').classList.add('hidden');
      document.getElementById('categoryFilterBtn').classList.remove('active');
      this.dropdown.classList.toggle('hidden');
      this.btn.classList.toggle('active');
    });

    this.dropdown.querySelectorAll('.sort-option').forEach(opt => {
      opt.addEventListener('click', () => {
        this.setSort(opt.dataset.sort);
        this.dropdown.querySelectorAll('.sort-option').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        this.dropdown.classList.add('hidden');
        this.btn.classList.remove('active');
      });
    });

    document.addEventListener('click', (e) => {
      if (!this.btn.contains(e.target) && !this.dropdown.contains(e.target)) {
        this.dropdown.classList.add('hidden');
        this.btn.classList.remove('active');
      }
    });
  },
  setSort(sort) {
    this.current = sort;
    App.refresh();
  },
  getSort() { return this.current; },
  sort(items) {
    const sorted = [...items];
    switch (this.current) {
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'default':
      default:
        // Sudah default (terbaru)
        break;
    }
    return sorted;
  }
};
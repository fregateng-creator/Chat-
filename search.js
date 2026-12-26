const Search = {
  keyword: '',

  init() {
    this.input = document.getElementById('searchInput');
    this.clearBtn = document.getElementById('clearSearch');
    this.noResults = document.getElementById('noResults');

    this.bindEvents();
  },

  bindEvents() {
    // Input dengan debounce
    const debouncedSearch = Utils.debounce((value) => {
      this.setKeyword(value);
      App.refresh();
    }, 200);

    this.input.addEventListener('input', (e) => {
      const value = e.target.value;
      this.toggleClearBtn(value);
      debouncedSearch(value);
    });

    // Tombol clear
    this.clearBtn.addEventListener('click', () => {
      this.clear();
      this.input.focus();
    });
  },

  setKeyword(value) {
    this.keyword = value.trim().toLowerCase();
  },

  getKeyword() {
    return this.keyword;
  },

  toggleClearBtn(value) {
    if (value.length > 0) {
      this.clearBtn.classList.remove('hidden');
    } else {
      this.clearBtn.classList.add('hidden');
    }
  },

  clear() {
    this.input.value = '';
    this.keyword = '';
    this.toggleClearBtn('');
    App.refresh();
  },

  toggleNoResults(show) {
    if (show) {
      this.noResults.classList.remove('hidden');
    } else {
      this.noResults.classList.add('hidden');
    }
  }
};
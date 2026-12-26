const Render = {
  init() {
    this.list = document.getElementById('itemsList');
    this.emptyState = document.getElementById('emptyState');
    this.countEl = document.getElementById('itemCount');
    this.totalItemsEl = document.getElementById('totalItems');
    this.totalValueEl = document.getElementById('totalValue');
    this.checklistBadge = document.getElementById('checklistBadge');
    this.checklistCount = document.getElementById('checklistCount');
    this.calcSection = document.getElementById('calculatorSection');
    this.calcItems = document.getElementById('calcItems');
    this.calcResult = document.getElementById('calcResult');
    this.calcResultValue = document.getElementById('calcResultValue');
    this.calcResultFormula = document.getElementById('calcResultFormula');
  },

  renderItems(items) {
    const keyword = Search.getKeyword();
    let allItems = Storage.getAll();

    // Apply filter kategori
    items = Category.filter(items);
    allItems = Category.filter(allItems);

    // Prioritaskan favorite
    items = Favorite.prioritize(items);

    // Apply sort
    items = Sort.sort(items);

    const checkedIds = Checklist.getIds();
    const checkedData = Checklist.getData();

    // Counter
    if (keyword || Category.getCategory() !== 'all') {
      this.countEl.textContent = `${items.length} dari ${Storage.getAll().length}`;
    } else {
      this.countEl.textContent = `${items.length} barang`;
    }

    // Checklist badge
    if (checkedIds.length > 0) {
      this.checklistBadge.classList.remove('hidden');
      this.checklistCount.textContent = checkedIds.length;
    } else {
      this.checklistBadge.classList.add('hidden');
    }

    // Empty state
    if (Storage.getAll().length === 0) {
      this.list.innerHTML = '';
      this.emptyState.classList.remove('hidden');
      Search.toggleNoResults(false);
      this.updateStats(Storage.getAll());
      return;
    }
    this.emptyState.classList.add('hidden');

    if (items.length === 0) {
      this.list.innerHTML = '';
      Search.toggleNoResults(true);
      this.updateStats(Storage.getAll());
      return;
    }
    Search.toggleNoResults(false);

    // Render cards
    this.list.innerHTML = items.map(item => {
      const name = Utils.escapeHtml(item.name);
      const price = Utils.formatRupiah(item.price);
      const isChecked = Checklist.has(item.id);
      const isFav = item.favorite;
      const category = item.category || 'Umum';
      const checkedClass = isChecked ? 'checked' : '';
      const favClass = isFav ? 'favorite' : '';
      const qty = Checklist.getQty(item.id);
      const subtotal = Number(item.price) * Number(qty);

      return `
        <li class="item-card ${checkedClass} ${favClass}" data-id="${item.id}">
          <button class="item-check" data-id="${item.id}" aria-label="Checklist">
            ${isChecked ? '✓' : ''}
          </button>
          <button class="item-fav ${isFav ? 'active' : ''}" data-id="${item.id}" aria-label="Favorit">
            ${isFav ? '⭐' : '☆'}
          </button>
          <div class="item-body">
            <div class="item-name-row">
              <div class="item-name">${name}</div>
              <span class="category-badge cat-${category}">${category}</span>
            </div>
            <div class="item-price">${price}</div>
            <div class="item-qty">
              <span class="qty-label">Jumlah:</span>
              <input type="number" class="qty-input" data-id="${item.id}" value="${qty}" min="1" inputmode="numeric">
              <span class="qty-total">= ${Utils.formatRupiah(subtotal)}</span>
            </div>
          </div>
          <div class="item-actions">
            <button class="btn-action item-edit" data-id="${item.id}" aria-label="Edit">✏️</button>
            <button class="btn-action item-delete" data-id="${item.id}" aria-label="Hapus">🗑</button>
          </div>
        </li>
      `;
    }).join('');

    this.updateStats(Storage.getAll());
  },

  renderCalculator() {
    const checkedIds = Checklist.getIds();
    const checkedData = Checklist.getData();
    const allItems = Storage.getAll();
    const checkedItems = allItems
      .filter(i => checkedIds.includes(i.id))
      .map(i => ({ ...i, qty: checkedData[i.id] ? checkedData[i.id].qty : 1 }));

    if (checkedItems.length === 0) {
      this.calcSection.classList.add('hidden');
      this.calcResult.classList.add('hidden');
      return;
    }
    this.calcSection.classList.remove('hidden');

    this.calcItems.innerHTML = checkedItems.map(item => {
      const name = Utils.escapeHtml(item.name);
      const qty = Number(item.qty || 1);
      const subtotal = Number(item.price) * qty;
      const priceText = Utils.formatRupiah(item.price);
      const subtotalText = Utils.formatRupiah(subtotal);
      const detail = qty > 1 ? `${priceText} × ${qty}` : priceText;
      return `
        <div class="calc-item" data-id="${item.id}">
          <div class="calc-item-info">
            <div class="calc-item-name">${name}</div>
            <div class="calc-item-detail">${detail}</div>
            <div class="calc-item-price">${subtotalText}</div>
          </div>
          <button class="calc-item-remove" data-id="${item.id}">✕</button>
        </div>
      `;
    }).join('');
  },

  showResult(result, formula) {
    if (result === null) { this.calcResult.classList.add('hidden'); return; }
    this.calcResult.classList.remove('hidden');
    this.calcResultValue.textContent = Utils.formatRupiah(result);
    this.calcResultFormula.textContent = formula;
  },
  hideResult() { this.calcResult.classList.add('hidden'); },

  updateStats(items) {
    this.totalItemsEl.textContent = items.length;
    const totalValue = items.reduce((sum, i) => sum + Number(i.price), 0);
    this.totalValueEl.textContent = Utils.formatRupiah(totalValue);
  }
};
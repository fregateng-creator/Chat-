const Utils = {
  formatRupiah(angka) {
    const num = Number(angka) || 0;
    return 'Rp ' + num.toLocaleString('id-ID');
  },
  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },
  debounce(fn, delay = 250) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 7);
  },
  showToast(message, duration = 2000) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden', 'toast-out');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.add('toast-out');
      setTimeout(() => toast.classList.add('hidden'), 250);
    }, duration);
  },
  cleanNumber(str) {
    return String(str).replace(/\D/g, '');
  },
  calculate(items, operator) {
    if (!items || items.length === 0) return 0;
    const subtotals = items.map(i => Number(i.price) * Number(i.qty || 1));
    if (subtotals.length === 1) return subtotals[0];
    let result = subtotals[0];
    for (let i = 1; i < subtotals.length; i++) {
      const num = subtotals[i];
      switch (operator) {
        case '+': result += num; break;
        case '-': result -= num; break;
        case '*': result *= num; break;
        case '/':
          if (num === 0) { Utils.showToast('Tidak bisa membagi dengan 0'); return null; }
          result /= num; break;
        default: result += num;
      }
    }
    return result;
  },
  formatFormula(items, operator) {
    const opSymbol = { '+': '+', '-': '−', '*': '×', '/': '÷' }[operator] || '+';
    return items.map((item, idx) => {
      const qty = Number(item.qty || 1);
      const price = Number(item.price).toLocaleString('id-ID');
      const subtotal = (Number(item.price) * qty).toLocaleString('id-ID');
      let part = qty > 1 ? `${price} × ${qty} = ${subtotal}` : price;
      return idx === 0 ? part : `${opSymbol} ${part}`;
    }).join(' ');
  },
  downloadFile(filename, content, mimeType = 'application/json') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
  readFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }
};
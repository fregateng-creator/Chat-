const Pin = {
  currentInput: '',
  mode: 'unlock',
  initialized: false,

  init() {
    // Cegah double init
    if (this.initialized) return;
    this.initialized = true;

    this.screen = document.getElementById('pinScreen');
    this.subtitle = document.getElementById('pinSubtitle');
    this.display = document.getElementById('pinDisplay');
    this.settingsBtn = document.getElementById('pinSettingsBtn');
    this.modal = document.getElementById('pinModal');
    this.toggle = document.getElementById('pinToggle');
    this.setupArea = document.getElementById('pinSetupArea');
    this.pinInput = document.getElementById('pinInput');
    this.saveBtn = document.getElementById('savePinBtn');

    // Pastikan modal tertutup saat init
    this.modal.classList.add('hidden');

    this.bindEvents();
    this.checkLock();
  },

  bindEvents() {
    // Keypad
    this.screen.querySelectorAll('.pin-key[data-key]').forEach(key => {
      key.addEventListener('click', () => this.addDigit(key.dataset.key));
    });

    document.getElementById('pinClear').addEventListener('click', () => this.removeDigit());

    document.getElementById('pinCancel').addEventListener('click', () => {
      // Hanya berfungsi di mode setup (tapi setup tidak ada cancel di keypad)
      this.currentInput = '';
      this.updateDisplay();
    });

    // Settings button - hanya bisa dibuka jika sudah unlock
    this.settingsBtn.addEventListener('click', () => {
      // Cek apakah screen PIN masih aktif
      if (!this.screen.classList.contains('hidden')) {
        Utils.showToast('Buka PIN dulu');
        return;
      }
      this.openSettings();
    });

    // Tutup modal
    this.modal.querySelectorAll('[data-close="pin"]').forEach(el => {
      el.addEventListener('click', () => this.closeModal());
    });

    // Toggle PIN
    this.toggle.addEventListener('change', () => {
      if (this.toggle.checked) {
        this.setupArea.classList.remove('hidden');
        this.pinInput.focus();
      } else {
        this.setupArea.classList.add('hidden');
        Storage.setPin(null);
        this.pinInput.value = '';
        Utils.showToast('PIN dinonaktifkan');
      }
    });

    // Save PIN
    this.saveBtn.addEventListener('click', () => this.savePin());

    // Enter key di input PIN
    this.pinInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.savePin();
    });
  },

  checkLock() {
    if (Storage.hasPin()) {
      this.mode = 'unlock';
      this.currentInput = '';
      this.subtitle.textContent = 'Masukkan PIN untuk membuka';
      this.screen.classList.remove('hidden');
      this.updateDisplay();
    } else {
      this.screen.classList.add('hidden');
    }
  },

  addDigit(digit) {
    if (this.currentInput.length >= 6) return;
    this.currentInput += digit;
    this.updateDisplay();

    const pin = Storage.getPin();
    const targetLength = pin ? pin.length : 4;

    if (this.currentInput.length === targetLength) {
      setTimeout(() => this.verify(), 150);
    }
  },

  removeDigit() {
    this.currentInput = this.currentInput.slice(0, -1);
    this.updateDisplay();
  },

  updateDisplay() {
    const dots = this.display.querySelectorAll('.pin-dot');
    dots.forEach((dot, i) => {
      dot.classList.remove('filled', 'error');
      if (i < this.currentInput.length) {
        dot.classList.add('filled');
      }
    });
  },

  showError() {
    const dots = this.display.querySelectorAll('.pin-dot');
    dots.forEach(dot => dot.classList.add('error'));
    setTimeout(() => {
      this.currentInput = '';
      this.updateDisplay();
    }, 500);
  },

  verify() {
    if (this.mode !== 'unlock') return;

    if (Storage.verifyPin(this.currentInput)) {
      this.screen.classList.add('hidden');
      this.currentInput = '';
      this.updateDisplay();
      Utils.showToast('✓ Terbuka');
    } else {
      this.showError();
      Utils.showToast('❌ PIN salah');
    }
  },

  openSettings() {
    // Jangan buka jika PIN screen masih aktif
    if (!this.screen.classList.contains('hidden')) {
      Utils.showToast('Buka PIN dulu');
      return;
    }
    this.modal.classList.remove('hidden');
    this.toggle.checked = Storage.hasPin();
    this.setupArea.classList.toggle('hidden', !this.toggle.checked);
    this.pinInput.value = '';
  },

  closeModal() {
    this.modal.classList.add('hidden');
    this.pinInput.value = '';
  },

  savePin() {
    const pin = Utils.cleanNumber(this.pinInput.value);
    if (pin.length < 4 || pin.length > 6) {
      Utils.showToast('PIN harus 4-6 digit');
      return;
    }
    if (Storage.setPin(pin)) {
      Utils.showToast('✓ PIN tersimpan');
      this.pinInput.value = '';
      this.closeModal();
    }
  }
};
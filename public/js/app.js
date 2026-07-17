// ==========================================================================
// BAST PRO - CLIENT APPLICATION LOGIC
// ==========================================================================

// Global State
let bastList = [];
let formItemsData = [];

// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initIcons();
  initSidebar();
  initThemeToggle();
  initNavigation();
  initFormItems();
  initFormSubmit();
  initPrintController();
  initBackupRestore();
  initSectionToggles();
  
  // Fetch initial data from API
  fetchBastData();
});

// Helper: Initialize Lucide Icons
function initIcons() {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
}

// Section Header Checkbox Toggle Logic
function initSectionToggles() {
  const checkHeader = document.getElementById('check-show-header');
  const checkTtd = document.getElementById('check-show-ttd');

  if (checkHeader) {
    checkHeader.addEventListener('change', () => {
      updateSectionToggleState('check-show-header', 'wrapper-section-header');
    });
    updateSectionToggleState('check-show-header', 'wrapper-section-header');
  }

  if (checkTtd) {
    checkTtd.addEventListener('change', () => {
      updateSectionToggleState('check-show-ttd', 'wrapper-section-ttd');
    });
    updateSectionToggleState('check-show-ttd', 'wrapper-section-ttd');
  }
}

function updateSectionToggleState(checkboxId, wrapperId) {
  const check = document.getElementById(checkboxId);
  const wrapper = document.getElementById(wrapperId);
  if (!check || !wrapper) return;

  const isChecked = check.checked;
  if (isChecked) {
    wrapper.classList.remove('disabled-section');
    wrapper.querySelectorAll('input, textarea, select').forEach(el => {
      el.disabled = false;
    });
  } else {
    wrapper.classList.add('disabled-section');
    wrapper.querySelectorAll('input, textarea, select').forEach(el => {
      el.disabled = true;
    });
  }
}

// Helper: Show Toast Notification
function showToast(message, isError = false) {
  const toast = document.getElementById('toast-message');
  const toastText = document.getElementById('toast-text');
  
  toastText.textContent = message;
  toast.style.background = isError 
    ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' 
    : 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)';
    
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// Helper: Compress Image
function compressImage(file, callback) {
  const reader = new FileReader();
  reader.onload = function(evt) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 1024;
      const MAX_HEIGHT = 1024;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }
      } else {
        if (height > MAX_HEIGHT) {
          width *= MAX_HEIGHT / height;
          height = MAX_HEIGHT;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(function(blob) {
        callback(blob);
      }, 'image/jpeg', 0.8);
    };
    img.src = evt.target.result;
  };
  reader.readAsDataURL(file);
}

// Helper: Upload Image to Server
async function uploadImageToServer(blob) {
  const formData = new FormData();
  formData.append('file', blob, 'image.jpg');

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData
  });

  if (!res.ok) {
    throw new Error('Gagal mengupload gambar');
  }

  const data = await res.json();
  return data.url;
}

// ==========================================================================
// 1. SIDEBAR & THEME TOGGLE (Hide & Show Panel)
// ==========================================================================

function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const appWrapper = document.getElementById('app-wrapper');
  const toggleIn = document.getElementById('toggle-sidebar-in');
  const toggleOut = document.getElementById('toggle-sidebar-out');

  const updateSidebarState = () => {
    const isHidden = appWrapper.classList.contains('sidebar-hidden');
    if (toggleOut) {
      toggleOut.innerHTML = isHidden 
        ? `<i data-lucide="panel-left-open"></i>` 
        : `<i data-lucide="panel-left-close"></i>`;
      toggleOut.title = isHidden ? "Tampilkan Panel Sidebar" : "Sembunyikan Panel Sidebar";
      if (window.lucide) window.lucide.createIcons();
    }
  };

  if (toggleIn) {
    toggleIn.addEventListener('click', () => {
      sidebar.classList.add('collapsed');
      appWrapper.classList.add('sidebar-hidden');
      updateSidebarState();
    });
  }

  if (toggleOut) {
    toggleOut.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      appWrapper.classList.toggle('sidebar-hidden');
      updateSidebarState();
    });
  }

  updateSidebarState();
}

function initThemeToggle() {
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('theme-light');
    const isLight = document.body.classList.contains('theme-light');
    themeIcon.setAttribute('data-lucide', isLight ? 'moon' : 'sun');
    initIcons();
  });
}

// ==========================================================================
// 2. NAVIGATION BETWEEN VIEWS
// ==========================================================================

function initNavigation() {
  const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  const views = document.querySelectorAll('.view-section');
  const pageTitle = document.getElementById('page-title');
  const btnGotoInput = document.getElementById('btn-goto-input');

  function switchView(targetView) {
    navItems.forEach(item => {
      if (item.getAttribute('data-view') === targetView) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    views.forEach(view => {
      if (view.id === `view-${targetView}`) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });

    // Update Top Title
    if (targetView === 'dashboard') pageTitle.textContent = 'Dashboard Overview';
    if (targetView === 'input') pageTitle.textContent = 'Manajemen & Input Barang BAST';
    if (targetView === 'cetak') pageTitle.textContent = 'Pencetakan & Pratinjau BAST';

    initIcons();
  }

  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const target = item.getAttribute('data-view');
      switchView(target);
    });
  });

  if (btnGotoInput) {
    btnGotoInput.addEventListener('click', () => {
      resetForm();
      switchView('input');
    });
  }

  // Expose switchView globally for Edit action
  window.switchView = switchView;
}

// ==========================================================================
// 3. DYNAMIC ITEMS & PHOTO URL INPUTS LOGIC
// ==========================================================================

function initFormItems() {
  const btnAddItem = document.getElementById('btn-add-item');
  const btnAddItemBottom = document.getElementById('btn-add-item-bottom');
  
  // Initialize with 1 item by default if empty
  if (formItemsData.length === 0) {
    addNewItemRow();
  }

  btnAddItem.addEventListener('click', () => {
    addNewItemRow();
  });

  if (btnAddItemBottom) {
    btnAddItemBottom.addEventListener('click', () => {
      addNewItemRow();
    });
  }
}

function addNewItemRow(initialData = null) {
  const itemObj = initialData || {
    id: 'item-' + Date.now() + '-' + Math.floor(Math.random()*1000),
    namaBarang: '',
    jumlahFoto: 1,
    fotos: ['']
  };

  formItemsData.push(itemObj);
  renderAllItems();
}

function renderAllItems() {
  const container = document.getElementById('items-container');
  container.innerHTML = '';

  const nextNumSpan = document.getElementById('next-item-num');
  if (nextNumSpan) {
    nextNumSpan.textContent = formItemsData.length + 1;
  }

  formItemsData.forEach((item, idx) => {
    const itemCard = document.createElement('div');
    itemCard.className = 'item-card';
    itemCard.innerHTML = `
      <div class="item-header">
        <span class="item-number"><i data-lucide="package"></i> Barang #${idx + 1}</span>
        ${formItemsData.length > 1 ? `
          <button type="button" class="btn-icon btn-sm text-danger" onclick="removeItemRow(${idx})" title="Hapus Barang Ini">
            <i data-lucide="trash-2"></i>
          </button>
        ` : ''}
      </div>

      <div class="form-row mb-0">
        <div class="form-group col-8">
          <label>Nama Barang / Spesifikasi <span class="text-danger">*</span></label>
          <input type="text" class="form-control item-name-input" data-index="${idx}" placeholder="Contoh: PC All-in-One Core i5 16GB RAM" value="${item.namaBarang}" required>
        </div>
        <div class="form-group col-4">
          <label>Jumlah Foto Lampiran <span class="text-danger">*</span></label>
          <select class="form-control item-foto-count" data-index="${idx}">
            ${[1,2,3,4,5,6,8,10].map(n => `<option value="${n}" ${item.jumlahFoto === n ? 'selected' : ''}>${n} Foto</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="foto-inputs-wrapper mt-3">
        <label class="text-sm font-semibold mb-2 block" style="color: var(--text-secondary);">
          <i data-lucide="link"></i> Masukkan Tautan URL atau Browse Foto dari Komputer (${item.jumlahFoto} foto)
        </label>
        <div class="foto-inputs-grid">
          ${item.fotos.map((url, fIndex) => `
            <div class="foto-input-group">
              <span class="foto-label">Foto #${idx + 1}.${fIndex + 1}</span>
              <div class="foto-input-action-row">
                <input type="text" class="form-control foto-url-input" data-item-idx="${idx}" data-foto-idx="${fIndex}" placeholder="https://... atau klik tombol Browse &rarr;" value="${url}" required>
                <button type="button" class="btn-secondary btn-browse-file" data-item-idx="${idx}" data-foto-idx="${fIndex}" title="Pilih foto dari folder komputer Anda">
                  <i data-lucide="folder-open"></i> Browse File
                </button>
                <input type="file" class="hidden foto-file-picker" data-item-idx="${idx}" data-foto-idx="${fIndex}" accept="image/*">
              </div>
              <div class="mt-2">
                <label class="section-toggle-label text-sm" style="display:inline-flex; align-items:center; cursor:pointer;">
                  <input type="checkbox" class="check-default-photo" data-item-idx="${idx}" data-foto-idx="${fIndex}" ${url === '/uploads/default-photo.png' ? 'checked' : ''}>
                  <span class="toggle-box" style="width:16px;height:16px;min-width:16px;margin-right:8px;display:flex;align-items:center;justify-content:center;"><i data-lucide="check" style="width:12px;height:12px;"></i></span>
                  <span class="toggle-text">Belum ada foto (Gunakan Default)</span>
                </label>
              </div>
              ${url ? `
                <div class="foto-mini-preview">
                  <img src="${url}" alt="Preview Foto #${idx+1}.${fIndex+1}" onerror="this.parentElement.style.display='none'">
                  <span class="text-xs text-success" style="font-weight: 600;"><i data-lucide="check-circle"></i> Foto siap di-link / dilampirkan</span>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
    container.appendChild(itemCard);
  });

  // Attach dynamic event listeners for inputs inside cards
  document.querySelectorAll('.item-name-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const idx = parseInt(e.target.getAttribute('data-index'));
      formItemsData[idx].namaBarang = e.target.value;
    });
  });

  document.querySelectorAll('.item-foto-count').forEach(select => {
    select.addEventListener('change', (e) => {
      const idx = parseInt(e.target.getAttribute('data-index'));
      const newCount = parseInt(e.target.value);
      formItemsData[idx].jumlahFoto = newCount;

      // Adjust fotos array size dynamically
      const currentFotos = formItemsData[idx].fotos;
      if (newCount > currentFotos.length) {
        const diff = newCount - currentFotos.length;
        for (let i = 0; i < diff; i++) currentFotos.push('');
      } else if (newCount < currentFotos.length) {
        formItemsData[idx].fotos = currentFotos.slice(0, newCount);
      }

      renderAllItems();
    });
  });

  document.querySelectorAll('.foto-url-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const itemIdx = parseInt(e.target.getAttribute('data-item-idx'));
      const fotoIdx = parseInt(e.target.getAttribute('data-foto-idx'));
      formItemsData[itemIdx].fotos[fotoIdx] = e.target.value;
    });
  });

  document.querySelectorAll('.check-default-photo').forEach(check => {
    check.addEventListener('change', (e) => {
      const itemIdx = parseInt(e.target.getAttribute('data-item-idx'));
      const fotoIdx = parseInt(e.target.getAttribute('data-foto-idx'));
      
      if (e.target.checked) {
        formItemsData[itemIdx].fotos[fotoIdx] = '/uploads/default-photo.png';
      } else {
        if (formItemsData[itemIdx].fotos[fotoIdx] === '/uploads/default-photo.png') {
          formItemsData[itemIdx].fotos[fotoIdx] = '';
        }
      }
      renderAllItems();
    });
  });

  document.querySelectorAll('.btn-browse-file').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const itemIdx = btn.getAttribute('data-item-idx');
      const fotoIdx = btn.getAttribute('data-foto-idx');
      const fileInput = document.querySelector(`.foto-file-picker[data-item-idx="${itemIdx}"][data-foto-idx="${fotoIdx}"]`);
      if (fileInput) fileInput.click();
    });
  });

  document.querySelectorAll('.foto-file-picker').forEach(filePicker => {
    filePicker.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const itemIdx = parseInt(filePicker.getAttribute('data-item-idx'));
      const fotoIdx = parseInt(filePicker.getAttribute('data-foto-idx'));

      compressImage(file, async function(blob) {
        try {
          showToast('Sedang mengupload foto...', false);
          const url = await uploadImageToServer(blob);
          formItemsData[itemIdx].fotos[fotoIdx] = url;
          renderAllItems();
          showToast('Foto berhasil diupload!');
        } catch (err) {
          showToast('Gagal mengupload foto.', true);
        }
      });
    });
  });

  initIcons();
}

// Global expose removeItemRow
window.removeItemRow = function(index) {
  if (formItemsData.length <= 1) {
    showToast('Minimal harus ada 1 barang dalam dokumen BAST!', true);
    return;
  }
  formItemsData.splice(index, 1);
  renderAllItems();
};

// ==========================================================================
// 4. API FETCH & CRUD OPERATIONS
// ==========================================================================

async function fetchBastData() {
  try {
    const res = await fetch('/api/bast');
    const data = await res.json();
    bastList = data.basts || [];
    
    updateDashboard();
    updateExistingList();
    updatePrintSelect();
  } catch (err) {
    console.error('Error fetching data:', err);
    showToast('Gagal memuat data dari server.', true);
  }
}

function updateDashboard() {
  // Stats
  document.getElementById('stat-total-bast').textContent = bastList.length;
  
  let totalItems = 0;
  let totalPhotos = 0;
  
  bastList.forEach(bast => {
    if (bast.items) {
      totalItems += bast.items.length;
      bast.items.forEach(item => {
        totalPhotos += item.fotos ? item.fotos.length : 0;
      });
    }
  });

  document.getElementById('stat-total-items').textContent = totalItems;
  document.getElementById('stat-total-photos').textContent = totalPhotos;

  // Recent Cards
  const container = document.getElementById('bast-list-container');
  container.innerHTML = '';

  if (bastList.length === 0) {
    container.innerHTML = `<div class="empty-state">Belum ada dokumen BAST yang dibuat. Klik tombol di atas untuk membuat!</div>`;
    return;
  }

  bastList.forEach(bast => {
    const card = document.createElement('div');
    card.className = 'bast-card';
    card.innerHTML = `
      <div class="bast-card-header">
        <h3 class="bast-card-title">${bast.judul}</h3>
        <span class="bast-badge">${bast.nomor || 'No Number'}</span>
      </div>
      
      <div class="bast-meta">
        <div class="bast-meta-item"><i data-lucide="calendar"></i> <span>Tanggal: ${bast.tanggal || '-'}</span></div>
        <div class="bast-meta-item"><i data-lucide="users"></i> <span>Serah Terima: ${bast.pihakPertama || '-'} &rarr; ${bast.pihakKedua || '-'}</span></div>
        <div class="bast-meta-item"><i data-lucide="package"></i> <span>Jumlah Barang: ${bast.items ? bast.items.length : 0} Item</span></div>
      </div>

      <div class="bast-actions">
        <button class="btn-primary btn-sm full-width" onclick="viewPrintDoc('${bast.id}')">
          <i data-lucide="printer"></i> Lihat & Cetak
        </button>
        <button class="btn-secondary btn-sm" onclick="editBast('${bast.id}')" title="Edit Dokumen">
          <i data-lucide="edit"></i>
        </button>
        <button class="btn-icon btn-sm text-danger" onclick="deleteBast('${bast.id}')" title="Hapus Dokumen">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    `;
    container.appendChild(card);
  });

  initIcons();
}

function updateExistingList() {
  const container = document.getElementById('existing-bast-list');
  container.innerHTML = '';

  if (bastList.length === 0) {
    container.innerHTML = `<p class="text-muted text-center py-4">Belum ada dokumen.</p>`;
    return;
  }

  bastList.forEach(bast => {
    const el = document.createElement('div');
    el.className = 'existing-item';
    el.innerHTML = `
      <div class="existing-info">
        <h4>${bast.judul}</h4>
        <small>${bast.nomor || 'Tanpa Nomor'} &bull; ${bast.tanggal || '-'}</small>
      </div>
      <div class="existing-btns">
        <button class="btn-icon btn-sm" onclick="editBast('${bast.id}')" title="Edit"><i data-lucide="edit"></i></button>
        <button class="btn-icon btn-sm text-danger" onclick="deleteBast('${bast.id}')" title="Hapus"><i data-lucide="trash-2"></i></button>
      </div>
    `;
    container.appendChild(el);
  });

  initIcons();
}

function updatePrintSelect() {
  const select = document.getElementById('select-bast-print');
  const currentVal = select.value;
  select.innerHTML = `<option value="">-- Pilih Dokumen BAST --</option>`;

  bastList.forEach(bast => {
    const opt = document.createElement('option');
    opt.value = bast.id;
    opt.textContent = `${bast.judul} (${bast.nomor || 'No Number'})`;
    select.appendChild(opt);
  });

  if (currentVal && bastList.some(b => b.id === currentVal)) {
    select.value = currentVal;
  }
}

// ==========================================================================
// 5. FORM SUBMIT & EDIT/DELETE LOGIC
// ==========================================================================

function initFormSubmit() {
  const form = document.getElementById('bast-form');
  const btnReset = document.getElementById('btn-reset-form');
  const btnCancelEdit = document.getElementById('btn-cancel-edit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const editId = document.getElementById('edit-bast-id').value;
    const judul = document.getElementById('input-judul').value.trim();
    const nomor = document.getElementById('input-nomor').value.trim();
    const tanggal = document.getElementById('input-tanggal').value;
    const keterangan = document.getElementById('input-keterangan').value.trim();

    const ttdPihak1 = {
      judul: document.getElementById('input-pihak1-judul').value.trim() || 'PIHAK PERTAMA',
      sub: document.getElementById('input-pihak1-sub').value.trim() || 'Yang Menyerahkan,',
      jabatan: document.getElementById('input-pihak1-jabatan').value.trim(),
      nama: document.getElementById('input-pihak1-nama').value.trim(),
      nip: document.getElementById('input-pihak1-nip').value.trim(),
      ttdUrl: document.getElementById('input-pihak1-ttdurl').value.trim()
    };

    const ttdPihak2 = {
      judul: document.getElementById('input-pihak2-judul').value.trim() || 'PIHAK KEDUA',
      sub: document.getElementById('input-pihak2-sub').value.trim() || 'Yang Menerima,',
      jabatan: document.getElementById('input-pihak2-jabatan').value.trim(),
      nama: document.getElementById('input-pihak2-nama').value.trim(),
      nip: document.getElementById('input-pihak2-nip').value.trim(),
      ttdUrl: document.getElementById('input-pihak2-ttdurl').value.trim()
    };

    // Validate Items
    if (formItemsData.length === 0) {
      showToast('Minimal masukkan 1 barang!', true);
      return;
    }

    const payload = {
      judul,
      nomor,
      tanggal,
      pihakPertama: ttdPihak1.nama || 'Pihak 1',
      pihakKedua: ttdPihak2.nama || 'Pihak 2',
      keterangan,
      ttdPihak1,
      ttdPihak2,
      showHeader: document.getElementById('check-show-header') ? document.getElementById('check-show-header').checked : true,
      showTtd: document.getElementById('check-show-ttd') ? document.getElementById('check-show-ttd').checked : true,
      items: formItemsData
    };

    try {
      const url = editId ? `/api/bast/${editId}` : '/api/bast';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Gagal menyimpan');

      showToast(editId ? 'Dokumen berhasil diperbarui!' : 'Dokumen baru berhasil disimpan!');
      resetForm();
      fetchBastData();
      
      // Navigate to Dashboard after saving
      window.switchView('dashboard');
    } catch (err) {
      showToast('Terjadi kesalahan saat menyimpan dokumen.', true);
    }
  });

  btnReset.addEventListener('click', () => {
    resetForm();
  });

  btnCancelEdit.addEventListener('click', () => {
    resetForm();
  });

  document.querySelectorAll('.btn-browse-ttd').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      if (targetId === 'input-pihak1-ttdurl') {
        const fileInput = document.getElementById('file-pihak1-ttd');
        if (fileInput) fileInput.click();
      } else if (targetId === 'input-pihak2-ttdurl') {
        const fileInput = document.getElementById('file-pihak2-ttd');
        if (fileInput) fileInput.click();
      }
    });
  });

  const filePihak1 = document.getElementById('file-pihak1-ttd');
  if (filePihak1) {
    filePihak1.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      compressImage(file, async function(blob) {
        try {
          showToast('Sedang mengupload TTD...', false);
          const url = await uploadImageToServer(blob);
          document.getElementById('input-pihak1-ttdurl').value = url;
          showToast('Foto TTD Pihak Pertama berhasil diupload!');
        } catch (err) {
          showToast('Gagal mengupload TTD.', true);
        }
      });
    });
  }

  const filePihak2 = document.getElementById('file-pihak2-ttd');
  if (filePihak2) {
    filePihak2.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      compressImage(file, async function(blob) {
        try {
          showToast('Sedang mengupload TTD...', false);
          const url = await uploadImageToServer(blob);
          document.getElementById('input-pihak2-ttdurl').value = url;
          showToast('Foto TTD Pihak Kedua berhasil diupload!');
        } catch (err) {
          showToast('Gagal mengupload TTD.', true);
        }
      });
    });
  }
}

function resetForm() {
  document.getElementById('bast-form').reset();
  document.getElementById('edit-bast-id').value = '';
  document.getElementById('form-heading').innerHTML = `<i data-lucide="file-plus"></i> Buat Dokumen Lampiran BAST`;
  document.getElementById('btn-cancel-edit').classList.add('hidden');
  
  // Reset section toggle checkboxes
  const checkHeader = document.getElementById('check-show-header');
  const checkTtd = document.getElementById('check-show-ttd');
  if (checkHeader) {
    checkHeader.checked = true;
    updateSectionToggleState('check-show-header', 'wrapper-section-header');
  }
  if (checkTtd) {
    checkTtd.checked = true;
    updateSectionToggleState('check-show-ttd', 'wrapper-section-ttd');
  }

  // Reset default TTD
  document.getElementById('input-pihak1-judul').value = 'PIHAK PERTAMA';
  document.getElementById('input-pihak1-sub').value = 'Yang Menyerahkan,';
  document.getElementById('input-pihak1-jabatan').value = 'Kepala SMAN 1 Purbolinggo';
  document.getElementById('input-pihak1-nama').value = 'Yunanto Putro, S. Pd., M. M. Pd.';
  document.getElementById('input-pihak1-nip').value = 'NIP 19690226 199802 1 001';
  document.getElementById('input-pihak1-ttdurl').value = '';

  document.getElementById('input-pihak2-judul').value = 'PIHAK KEDUA';
  document.getElementById('input-pihak2-sub').value = 'Yang Menerima,';
  document.getElementById('input-pihak2-jabatan').value = 'a/n Kepala Dinas Pendidikan Dan Kebudayaan\nProvinsi Lampung\nKepala Bidang Pembinaan SMA';
  document.getElementById('input-pihak2-nama').value = 'Azah Rawan Sangun, S.Psi.';
  document.getElementById('input-pihak2-nip').value = 'NIP 19801003 201101 1 003';
  document.getElementById('input-pihak2-ttdurl').value = '';

  // Reset dynamic items
  formItemsData = [];
  addNewItemRow();
}

window.editBast = function(id) {
  const bast = bastList.find(b => b.id === id);
  if (!bast) return;

  document.getElementById('edit-bast-id').value = bast.id;
  document.getElementById('input-judul').value = bast.judul || '';
  document.getElementById('input-nomor').value = bast.nomor || '';
  document.getElementById('input-tanggal').value = bast.tanggal || '';
  document.getElementById('input-keterangan').value = bast.keterangan || '';

  const checkHeader = document.getElementById('check-show-header');
  const checkTtd = document.getElementById('check-show-ttd');
  if (checkHeader) {
    checkHeader.checked = bast.showHeader !== false;
    updateSectionToggleState('check-show-header', 'wrapper-section-header');
  }
  if (checkTtd) {
    checkTtd.checked = bast.showTtd !== false;
    updateSectionToggleState('check-show-ttd', 'wrapper-section-ttd');
  }

  const sig1 = bast.ttdPihak1 || {
    judul: 'PIHAK PERTAMA',
    sub: 'Yang Menyerahkan,',
    jabatan: '',
    nama: bast.pihakPertama || '',
    nip: '',
    ttdUrl: ''
  };
  const sig2 = bast.ttdPihak2 || {
    judul: 'PIHAK KEDUA',
    sub: 'Yang Menerima,',
    jabatan: '',
    nama: bast.pihakKedua || '',
    nip: '',
    ttdUrl: ''
  };

  document.getElementById('input-pihak1-judul').value = sig1.judul || 'PIHAK PERTAMA';
  document.getElementById('input-pihak1-sub').value = sig1.sub || 'Yang Menyerahkan,';
  document.getElementById('input-pihak1-jabatan').value = sig1.jabatan || '';
  document.getElementById('input-pihak1-nama').value = sig1.nama || '';
  document.getElementById('input-pihak1-nip').value = sig1.nip || '';
  document.getElementById('input-pihak1-ttdurl').value = sig1.ttdUrl || '';

  document.getElementById('input-pihak2-judul').value = sig2.judul || 'PIHAK KEDUA';
  document.getElementById('input-pihak2-sub').value = sig2.sub || 'Yang Menerima,';
  document.getElementById('input-pihak2-jabatan').value = sig2.jabatan || '';
  document.getElementById('input-pihak2-nama').value = sig2.nama || '';
  document.getElementById('input-pihak2-nip').value = sig2.nip || '';
  document.getElementById('input-pihak2-ttdurl').value = sig2.ttdUrl || '';

  // Deep copy items
  formItemsData = JSON.parse(JSON.stringify(bast.items || []));
  if (formItemsData.length === 0) addNewItemRow();
  else renderAllItems();

  document.getElementById('form-heading').innerHTML = `<i data-lucide="edit"></i> Edit Dokumen BAST`;
  document.getElementById('btn-cancel-edit').classList.remove('hidden');

  window.switchView('input');
  initIcons();
};

window.deleteBast = async function(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus dokumen BAST ini?')) return;

  try {
    const res = await fetch(`/api/bast/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Gagal menghapus');
    
    showToast('Dokumen berhasil dihapus.');
    fetchBastData();
  } catch (err) {
    showToast('Gagal menghapus dokumen.', true);
  }
};

window.viewPrintDoc = function(id) {
  window.switchView('cetak');
  const select = document.getElementById('select-bast-print');
  select.value = id;
  renderPrintPreview(id);
};

// ==========================================================================
// 6. PRINT CONTROLLER & PREVIEW RENDERER
// ==========================================================================

function initPrintController() {
  const select = document.getElementById('select-bast-print');
  const btnPrint = document.getElementById('btn-print-now');

  select.addEventListener('change', (e) => {
    const id = e.target.value;
    renderPrintPreview(id);
  });

  btnPrint.addEventListener('click', () => {
    const id = select.value;
    if (!id) {
      showToast('Pilih dokumen BAST terlebih dahulu sebelum mencetak!', true);
      return;
    }
    window.print();
  });
}

function formatTanggalIndo(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const monthIndex = parseInt(parts[1], 10) - 1;
    if (months[monthIndex]) {
      return `${parseInt(parts[2], 10)} ${months[monthIndex]} ${parts[0]}`;
    }
  }
  return dateStr;
}

function renderPrintPreview(id) {
  const container = document.getElementById('print-document-content');
  const emptyState = document.querySelector('.print-preview-container .empty-state');

  if (!id) {
    container.classList.add('hidden');
    if (emptyState) emptyState.classList.remove('hidden');
    return;
  }

  const bast = bastList.find(b => b.id === id);
  if (!bast) return;

  if (emptyState) emptyState.classList.add('hidden');
  container.classList.remove('hidden');

  const sig1 = bast.ttdPihak1 || {
    judul: 'PIHAK PERTAMA',
    sub: 'Yang Menyerahkan,',
    jabatan: 'Kepala SMAN 1 Purbolinggo',
    nama: bast.pihakPertama || 'Yunanto Putro, S. Pd., M. M. Pd.',
    nip: 'NIP 19690226 199802 1 001',
    ttdUrl: ''
  };
  const sig2 = bast.ttdPihak2 || {
    judul: 'PIHAK KEDUA',
    sub: 'Yang Menerima,',
    jabatan: 'a/n Kepala Dinas Pendidikan Dan Kebudayaan\nProvinsi Lampung\nKepala Bidang Pembinaan SMA',
    nama: bast.pihakKedua || 'Azah Rawan Sangun, S.Psi.',
    nip: 'NIP 19801003 201101 1 003',
    ttdUrl: ''
  };

  const showHeader = bast.showHeader !== false;
  const showTtd = bast.showTtd !== false;

  // Build Formal Document HTML (Conditionally display Header & Signatures)
  container.innerHTML = `
    ${showHeader ? `
      <div class="print-header">
        <h1>${bast.judul || 'LAMPIRAN BERITA ACARA SERAH TERIMA'}</h1>
        <h2>Nomor: ${bast.nomor || '-'}</h2>
      </div>

      ${(showTtd || bast.keterangan || bast.tanggal) ? `
      <table class="print-meta-table">
        ${showTtd ? `
        <tr>
          <td class="print-meta-label">Pihak Pertama (Penyerah)</td>
          <td class="print-meta-sep">:</td>
          <td>${sig1.nama || bast.pihakPertama || '-'}</td>
        </tr>
        <tr>
          <td class="print-meta-label">Pihak Kedua (Penerima)</td>
          <td class="print-meta-sep">:</td>
          <td>${sig2.nama || bast.pihakKedua || '-'}</td>
        </tr>
        ` : ''}
        ${bast.keterangan ? `
          <tr>
            <td class="print-meta-label">Keterangan</td>
            <td class="print-meta-sep">:</td>
            <td>${bast.keterangan}</td>
          </tr>
        ` : ''}
        ${bast.tanggal ? `
          <tr>
            <td class="print-meta-label">Tanggal Serah Terima</td>
            <td class="print-meta-sep">:</td>
            <td>${formatTanggalIndo(bast.tanggal)}</td>
          </tr>
        ` : ''}
      </table>
      ` : ''}
    ` : ''}

    <table class="print-items-table">
      <thead>
        <tr>
          <th class="col-no">No</th>
          <th class="col-nama">Nama Barang / Spesifikasi</th>
          <th class="col-foto">Foto Lampiran Barang (${bast.items ? bast.items.length : 0} Item)</th>
        </tr>
      </thead>
      <tbody>
        ${(bast.items || []).map((item, idx) => `
          <tr>
            <td class="col-no">${idx + 1}</td>
            <td class="col-nama">
              <strong>${item.namaBarang}</strong>
              <div style="margin-top: 0.5rem; font-size: 0.85rem; color: #555;">
                Lampiran: ${item.fotos ? item.fotos.length : 0} Foto
              </div>
            </td>
            <td class="col-foto">
              <div class="print-foto-grid">
                ${(item.fotos || []).map((url, fIndex) => {
                  const isDefault = url === '/uploads/default-photo.png';
                  return `
                  <div class="print-foto-item" ${isDefault ? 'style="border: 1px dashed #ccc; box-shadow: none;"' : ''}>
                    <img src="${url}" 
                         ${isDefault ? 'style="width: 100px; height: 100px; object-fit: contain; margin: 0 auto; display: block;"' : ''} 
                         onload="window.adjustPhotoLayout(this)" 
                         onerror="this.style.display='none';" 
                         alt="Foto Barang ${idx+1}.${fIndex+1}">
                    <div class="print-foto-caption">Foto #${idx+1}.${fIndex+1}</div>
                  </div>
                `}).join('')}
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    ${showTtd ? `
      <div class="print-signatures">
        <!-- PIHAK PERTAMA (KIRI) -->
        <div class="signature-box">
          <div class="sig-header">${sig1.judul || 'PIHAK PERTAMA'}</div>
          <div class="sig-sub">${sig1.sub || 'Yang Menyerahkan,'}</div>
          <div class="sig-job">${sig1.jabatan || ''}</div>
          <div class="sig-space">
            ${sig1.ttdUrl ? `<img src="${sig1.ttdUrl}" class="sig-img" alt="TTD Pihak Pertama">` : ''}
          </div>
          <div class="sig-name">${sig1.nama || '...........................................'}</div>
          <div class="sig-nip">${sig1.nip || ''}</div>
        </div>

        <!-- PIHAK KEDUA (KANAN) -->
        <div class="signature-box">
          <div class="sig-header">${sig2.judul || 'PIHAK KEDUA'}</div>
          <div class="sig-sub">${sig2.sub || 'Yang Menerima,'}</div>
          <div class="sig-job">${sig2.jabatan || ''}</div>
          <div class="sig-space">
            ${sig2.ttdUrl ? `<img src="${sig2.ttdUrl}" class="sig-img" alt="TTD Pihak Kedua">` : ''}
          </div>
          <div class="sig-name">${sig2.nama || '...........................................'}</div>
          <div class="sig-nip">${sig2.nip || ''}</div>
        </div>
      </div>
    ` : ''}
  `;

  // Auto adjust photo layouts for cached or immediately loaded images
  setTimeout(() => {
    container.querySelectorAll('.print-foto-item img').forEach(img => {
      if (img.complete && img.naturalWidth) {
        window.adjustPhotoLayout(img);
      }
    });
  }, 100);
}

// Automatic Photo Layout & Orientation Adjuster (Portrait / Landscape / Square)
window.adjustPhotoLayout = function(imgElement) {
  if (!imgElement) return;
  const itemBox = imgElement.closest('.print-foto-item');
  if (!itemBox) return;

  const width = imgElement.naturalWidth || imgElement.width || 0;
  const height = imgElement.naturalHeight || imgElement.height || 0;
  if (!width || !height) return;

  const ratio = width / height;
  itemBox.classList.remove('foto-landscape', 'foto-portrait', 'foto-square');

  if (ratio > 1.25) {
    itemBox.classList.add('foto-landscape');
  } else if (ratio < 0.85) {
    itemBox.classList.add('foto-portrait');
  } else {
    itemBox.classList.add('foto-square');
  }
};

// ==========================================================================
// 7. BACKUP & RESTORE JSON
// ==========================================================================

function initBackupRestore() {
  const btnBackup = document.getElementById('btn-backup');
  const fileRestore = document.getElementById('file-restore');

  if (btnBackup) {
    btnBackup.addEventListener('click', () => {
      window.location.href = '/api/backup';
    });
  }

  if (fileRestore) {
    fileRestore.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const json = JSON.parse(event.target.result);
          
          const res = await fetch('/api/restore', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(json)
          });

          if (!res.ok) throw new Error('Restore gagal');

          showToast('Database berhasil dipulihkan dari file backup!');
          fetchBastData();
        } catch (err) {
          showToast('File JSON backup tidak valid atau rusak.', true);
        }
      };
      reader.readAsText(file);
    });
  }
}

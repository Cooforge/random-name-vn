// Danh sách mặc định (131 chữ) trích xuất từ file Ten_da_loc_trung_lap_A-Z_1cba7f0f.txt
const DEFAULT_TXT_NAME = 'Ten_da_loc_trung_lap_A-Z_1cba7f0f.txt';
const DEFAULT_WORDS = [
  'An', 'Anh', 'Ái', 'Ánh', 'Ân', 'Bảo', 'Băng', 'Bình', 'Bích', 'Bùi',
  'Cẩm', 'Châu', 'Cường', 'Danh', 'Diễm', 'Diệu', 'Dung', 'Duy', 'Duyên', 'Dương',
  'Đạt', 'Đăng', 'Đặng', 'Đỗ', 'Đức', 'Gia', 'Giang', 'Hai', 'Hào', 'Hải',
  'Hạnh', 'Hạo', 'Hằng', 'Hân', 'Hiền', 'Hiếu', 'Hoa', 'Hoàng', 'Hồng', 'Huệ',
  'Huy', 'Huyền', 'Huỳnh', 'Hùng', 'Hưng', 'Hương', 'Khang', 'Khải', 'Khánh', 'Khoa',
  'Khởi', 'Khuyên', 'Kiên', 'Kiệt', 'Kim', 'Lan', 'Lâm', 'Lập', 'Lê', 'Linh',
  'Long', 'Lộc', 'Lý', 'Mai', 'Mạnh', 'Minh', 'Mỹ', 'Nam', 'Ngân', 'Nghĩa',
  'Ngọc', 'Ngô', 'Nguyên', 'Nguyễn', 'Nhật', 'Nhi', 'Nhung', 'Như', 'Niên', 'Oanh',
  'Phát', 'Phạm', 'Phong', 'Phú', 'Phúc', 'Phương', 'Phước', 'Phượng', 'Quang', 'Quân',
  'Quốc', 'Quỳnh', 'Sao', 'Sơn', 'Tài', 'Tân', 'Thanh', 'Thành', 'Thảo', 'Thái',
  'Thắng', 'Thiên', 'Thiện', 'Thịnh', 'Thọ', 'Thơ', 'Thư', 'Tiến', 'Tín', 'Toàn',
  'Trang', 'Trần', 'Trí', 'Trọng', 'Trung', 'Tuấn', 'Tuyết', 'Tùng', 'Vạn', 'Văn',
  'Vân', 'Việt', 'Vinh', 'Vĩnh', 'Võ', 'Vũ', 'Vượng', 'Vy', 'Xuân', 'Yến', 'Ý',
];

const SURNAME_ONLY = new Set([
  'Bùi', 'Đặng', 'Đỗ', 'Huỳnh', 'Lê', 'Ngô', 'Nguyễn', 'Phạm', 'Trần', 'Võ',
]);

const FEMALE_ONLY = new Set([
  'Ái', 'Ánh', 'Băng', 'Bích', 'Cẩm', 'Diễm', 'Diệu', 'Dung', 'Duyên',
  'Hạnh', 'Hằng', 'Hân', 'Hiền', 'Hoa', 'Hồng', 'Huệ', 'Huyền', 'Hương',
  'Khuyên', 'Kim', 'Lan', 'Mai', 'Mỹ', 'Ngân', 'Nhi', 'Nhung', 'Như',
  'Oanh', 'Phượng', 'Quỳnh', 'Sao', 'Thảo', 'Thơ', 'Thư', 'Trang',
  'Tuyết', 'Vân', 'Vy', 'Xuân', 'Yến',
]);

const MALE_ONLY = new Set([
  'Ân', 'Cường', 'Danh', 'Duy', 'Dương', 'Đạt', 'Đăng', 'Đức', 'Hai',
  'Hào', 'Hạo', 'Hiếu', 'Hoàng', 'Huy', 'Hùng', 'Hưng', 'Khang', 'Khải',
  'Khoa', 'Khởi', 'Kiên', 'Kiệt', 'Lâm', 'Lập', 'Long', 'Lộc', 'Mạnh',
  'Nam', 'Nghĩa', 'Niên', 'Phát', 'Phong', 'Phú', 'Phúc', 'Phước',
  'Quang', 'Quân', 'Quốc', 'Sơn', 'Tài', 'Tân', 'Thành', 'Thái', 'Thắng',
  'Thiện', 'Thịnh', 'Thọ', 'Tiến', 'Tín', 'Toàn', 'Trí', 'Trọng', 'Trung',
  'Tuấn', 'Tùng', 'Vạn', 'Văn', 'Việt', 'Vinh', 'Vĩnh', 'Vũ', 'Vượng',
]);

const state = {
  words: [...DEFAULT_WORDS],
  sourceName: DEFAULT_TXT_NAME,
  wordCount: 3,
  gender: 'all',
  surname: '',
  speed: 5,
  isRunning: false,
  timerId: null,
  generated: [],
  usedKeys: new Set(),
  nextId: 1,
};

// DOM elements
const surnameInput = document.getElementById('surnameInput');
const speedRange = document.getElementById('speedRange');
const speedLabel = document.getElementById('speedLabel');
const statSpeed = document.getElementById('statSpeed');
const formatPreview = document.getElementById('formatPreview');
const toggleRunBtn = document.getElementById('toggleRunBtn');
const generateOnceBtn = document.getElementById('generateOnceBtn');
const generateBatchBtn = document.getElementById('generateBatchBtn');
const copyAllBtn = document.getElementById('copyAllBtn');
const clearListBtn = document.getElementById('clearListBtn');
const wordSourceMeta = document.getElementById('wordSourceMeta');
const spotlightStatus = document.getElementById('spotlightStatus');
const latestName = document.getElementById('latestName');
const generatedCount = document.getElementById('generatedCount');
const remainingCount = document.getElementById('remainingCount');
const noticeBar = document.getElementById('noticeBar');
const emptyState = document.getElementById('emptyState');
const nameList = document.getElementById('nameList');

function normalizeKey(text) {
  return text.trim().replace(/\s+/g, ' ').normalize('NFC').toLocaleLowerCase('vi');
}

function cleanSurname(text) {
  return text.trim().replace(/\s+/g, ' ').normalize('NFC');
}

function parseVerticalTxt(content) {
  const lines = content.replace(/^\uFEFF/, '').split(/\r?\n/);
  const seen = new Set();
  const out = [];
  for (const raw of lines) {
    const word = raw.trim().replace(/\s+/g, ' ').normalize('NFC');
    if (!word) continue;
    const key = word.toLocaleLowerCase('vi');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(word);
  }
  return out;
}

function classifyWord(word) {
  const normalized = word.trim().normalize('NFC');
  if (SURNAME_ONLY.has(normalized)) return 'surname';
  if (MALE_ONLY.has(normalized)) return 'male';
  if (FEMALE_ONLY.has(normalized)) return 'female';
  return 'unisex';
}

function getPoolForGender(gender) {
  const filtered = state.words.filter((word) => {
    const cat = classifyWord(word);
    if (cat === 'surname') return false;
    if (gender === 'all') return true;
    return cat === gender || cat === 'unisex';
  });
  return filtered.length >= 2 ? filtered : state.words;
}

function getCandidateWords() {
  const surname = cleanSurname(state.surname);
  const blocked = new Set(surname ? surname.split(' ').map(normalizeKey) : []);
  return getPoolForGender(state.gender).filter((w) => !blocked.has(normalizeKey(w)));
}

function estimateMaxCombinations() {
  const surname = cleanSurname(state.surname);
  const n = getCandidateWords().length;
  if (surname) {
    if (state.wordCount === 2) return n;
    return n >= 2 ? n * (n - 1) : 0;
  }
  if (state.wordCount === 2) return n >= 2 ? n * (n - 1) : 0;
  return n >= 3 ? n * (n - 1) * (n - 2) : 0;
}

function inferGenderLabel(parts) {
  if (state.gender === 'male') return 'Nam';
  if (state.gender === 'female') return 'Nữ';
  let male = 0;
  let female = 0;
  for (const part of parts) {
    const cat = classifyWord(part);
    if (cat === 'male') male += 1;
    if (cat === 'female') female += 1;
  }
  if (male > female) return 'Nam';
  if (female > male) return 'Nữ';
  return 'Trung tính';
}

function findUnusedFallback(candidates, surnameTokens, needed) {
  const pool = [...candidates];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  if (needed === 1) {
    for (const a of pool) {
      const parts = [...surnameTokens, a];
      if (!state.usedKeys.has(normalizeKey(parts.join(' ')))) return parts;
    }
    return null;
  }

  if (needed === 2) {
    for (let i = 0; i < pool.length; i += 1) {
      for (let j = 0; j < pool.length; j += 1) {
        if (i === j) continue;
        const parts = [...surnameTokens, pool[i], pool[j]];
        if (!state.usedKeys.has(normalizeKey(parts.join(' ')))) return parts;
      }
    }
    return null;
  }

  for (let i = 0; i < pool.length; i += 1) {
    for (let j = 0; j < pool.length; j += 1) {
      if (i === j) continue;
      for (let k = 0; k < pool.length; k += 1) {
        if (k === i || k === j) continue;
        const parts = [...surnameTokens, pool[i], pool[j], pool[k]];
        if (!state.usedKeys.has(normalizeKey(parts.join(' ')))) return parts;
      }
    }
  }
  return null;
}

function generateOneUnique() {
  const surname = cleanSurname(state.surname);
  const surnameTokens = surname ? surname.split(' ') : [];
  const needed = surname ? state.wordCount - 1 : state.wordCount;
  const candidates = getCandidateWords();

  if (needed <= 0) {
    const fullName = surnameTokens.join(' ');
    const key = normalizeKey(fullName);
    if (state.usedKeys.has(key)) return null;
    return { fullName, genderLabel: inferGenderLabel([]) };
  }

  if (candidates.length < needed) return null;

  for (let attempt = 0; attempt < 200; attempt += 1) {
    const working = [...candidates];
    const picked = [];
    for (let i = 0; i < needed; i += 1) {
      const idx = Math.floor(Math.random() * working.length);
      picked.push(working[idx]);
      working.splice(idx, 1);
    }
    const parts = [...surnameTokens, ...picked];
    const fullName = parts.join(' ');
    const key = normalizeKey(fullName);
    if (!state.usedKeys.has(key)) {
      return { fullName, genderLabel: inferGenderLabel(picked) };
    }
  }

  const fallback = findUnusedFallback(candidates, surnameTokens, needed);
  if (!fallback) return null;
  const picked = surname ? fallback.slice(surnameTokens.length) : fallback;
  return { fullName: fallback.join(' '), genderLabel: inferGenderLabel(picked) };
}

function showNotice(message) {
  if (!message) {
    noticeBar.hidden = true;
    noticeBar.textContent = '';
    return;
  }
  noticeBar.hidden = false;
  noticeBar.textContent = message;
}

function updatePreview() {
  const surname = cleanSurname(state.surname);
  let sample;
  if (surname) {
    if (state.wordCount === 2) {
      sample = `${surname} ${state.gender === 'male' ? 'Minh' : state.gender === 'female' ? 'Linh' : 'An'}`;
    } else {
      sample = `${surname} ${state.gender === 'male' ? 'Minh Khang' : state.gender === 'female' ? 'Ngọc Anh' : 'Bảo Châu'}`;
    }
  } else if (state.wordCount === 2) {
    sample = state.gender === 'male' ? 'Minh Khang' : state.gender === 'female' ? 'Ngọc Anh' : 'Bảo An';
  } else {
    sample = state.gender === 'male' ? 'Gia Minh Khang' : state.gender === 'female' ? 'Khánh Ngọc Anh' : 'An Bảo Châu';
  }
  formatPreview.textContent = `Mẫu hiển thị: ${sample}`;
}

function updateStats() {
  const maxTotal = estimateMaxCombinations();
  const remaining = Math.max(0, maxTotal - state.generated.length);
  generatedCount.textContent = state.generated.length.toLocaleString('vi-VN');
  remainingCount.textContent = remaining.toLocaleString('vi-VN');
  speedLabel.textContent = `${state.speed} tên/s`;
  statSpeed.textContent = `${state.speed} tên/s`;
  copyAllBtn.disabled = state.generated.length === 0;
  clearListBtn.disabled = state.generated.length === 0;
  emptyState.hidden = state.generated.length > 0;
  wordSourceMeta.textContent = `${state.words.length} chữ · Không trùng lặp`;
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return fallbackCopy(text);
}

function fallbackCopy(text) {
  return new Promise((resolve) => {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(area);
    }
    resolve();
  });
}

function renderRow(item) {
  const li = document.createElement('li');
  li.className = 'name-row';

  const main = document.createElement('div');
  main.className = 'name-main';

  const indexSpan = document.createElement('span');
  indexSpan.className = 'row-index';
  indexSpan.textContent = String(item.id).padStart(2, '0');

  const nameSpan = document.createElement('span');
  nameSpan.className = 'row-name';
  nameSpan.textContent = item.fullName;

  main.append(indexSpan, nameSpan);

  const meta = document.createElement('div');
  meta.className = 'row-meta';

  const genderSpan = document.createElement('span');
  genderSpan.className = 'row-gender';
  genderSpan.textContent = item.genderLabel;

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'copy-item-btn';
  copyBtn.textContent = 'Sao chép';
  copyBtn.setAttribute('aria-label', `Sao chép tên ${item.fullName}`);
  copyBtn.addEventListener('click', () => {
    copyText(item.fullName).then(() => {
      copyBtn.textContent = 'Đã chép';
      copyBtn.classList.add('is-copied');
      setTimeout(() => {
        copyBtn.textContent = 'Sao chép';
        copyBtn.classList.remove('is-copied');
      }, 1400);
    });
  });

  meta.append(genderSpan, copyBtn);
  li.append(main, meta);
  nameList.prepend(li);
}

function appendGeneratedItem(item) {
  const record = {
    id: state.nextId++,
    fullName: item.fullName,
    genderLabel: item.genderLabel,
  };
  state.usedKeys.add(normalizeKey(record.fullName));
  state.generated.unshift(record);
  latestName.textContent = record.fullName;
  spotlightStatus.textContent = state.isRunning
    ? `Đang tạo ${state.speed} tên/s`
    : 'Tên vừa tạo';
  renderRow(record);
  updateStats();
}

function stepGenerate() {
  const next = generateOneUnique();
  if (!next) {
    stopRunning();
    spotlightStatus.textContent = 'Đã hết tổ hợp không trùng lặp';
    showNotice(
      'Đã tạo hết tất cả tổ hợp tên không trùng lặp với thiết lập hiện tại. Hãy xóa danh sách hoặc đổi tùy chọn để tiếp tục.'
    );
    return false;
  }
  showNotice('');
  appendGeneratedItem(next);
  return true;
}

function startRunning() {
  if (state.isRunning) return;
  state.isRunning = true;
  toggleRunBtn.textContent = 'Tạm dừng';
  toggleRunBtn.classList.add('is-running');
  spotlightStatus.textContent = `Đang tạo ${state.speed} tên/s`;
  stepGenerate();
  restartInterval();
}

function stopRunning() {
  state.isRunning = false;
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
  toggleRunBtn.textContent = 'Bắt đầu tạo';
  toggleRunBtn.classList.remove('is-running');
  if (state.generated.length > 0) {
    spotlightStatus.textContent = 'Đã tạm dừng';
  } else {
    spotlightStatus.textContent = 'Sẵn sàng tạo tên mới';
  }
}

function restartInterval() {
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
  if (!state.isRunning) return;
  const intervalMs = Math.max(33, Math.round(1000 / state.speed));
  state.timerId = setInterval(() => {
    stepGenerate();
  }, intervalMs);
}

// Event bindings
surnameInput.addEventListener('input', () => {
  state.surname = surnameInput.value;
  updatePreview();
  updateStats();
});

document.querySelectorAll('.quick-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const value = btn.getAttribute('data-surname') || '';
    surnameInput.value = value;
    state.surname = value;
    updatePreview();
    updateStats();
  });
});

document.querySelectorAll('[data-word-count]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.wordCount = Number(btn.getAttribute('data-word-count')) === 2 ? 2 : 3;
    document.querySelectorAll('[data-word-count]').forEach((el) => {
      const active = el === btn;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
    updatePreview();
    updateStats();
  });
});

document.querySelectorAll('[data-gender]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.gender = btn.getAttribute('data-gender') || 'all';
    document.querySelectorAll('[data-gender]').forEach((el) => {
      const active = el === btn;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-pressed', String(active));
    });
    updatePreview();
    updateStats();
  });
});

speedRange.addEventListener('input', () => {
  state.speed = Math.max(1, Math.min(30, Number(speedRange.value) || 1));
  updateStats();
  if (state.isRunning) {
    spotlightStatus.textContent = `Đang tạo ${state.speed} tên/s`;
    restartInterval();
  }
});

toggleRunBtn.addEventListener('click', () => {
  if (state.isRunning) {
    stopRunning();
  } else {
    startRunning();
  }
});

generateOnceBtn.addEventListener('click', () => {
  stepGenerate();
});

generateBatchBtn.addEventListener('click', () => {
  for (let i = 0; i < 10; i += 1) {
    if (!stepGenerate()) break;
  }
});

copyAllBtn.addEventListener('click', () => {
  if (state.generated.length === 0) return;
  const text = state.generated.map((item) => item.fullName).join('\n');
  copyText(text).then(() => {
    const oldText = copyAllBtn.textContent;
    copyAllBtn.textContent = `Đã chép ${state.generated.length} tên`;
    setTimeout(() => {
      copyAllBtn.textContent = oldText;
    }, 1600);
  });
});

clearListBtn.addEventListener('click', () => {
  stopRunning();
  state.generated = [];
  state.usedKeys.clear();
  state.nextId = 1;
  nameList.innerHTML = '';
  latestName.textContent = 'Nhấn "Bắt đầu tạo"';
  spotlightStatus.textContent = 'Sẵn sàng tạo tên mới';
  showNotice('');
  updateStats();
});

// Initial render
updatePreview();
updateStats();

// ============================================================
// WebAPK / PWA Install & Offline Service Worker (Zero-Leak UX)
// ============================================================
const pwaInstallBtn = document.getElementById('pwaInstallBtn');
let deferredInstallPrompt = null;

function isRunningAsInstalledApp() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.navigator.standalone === true
  );
}

async function isWebApkInstalledOnDevice() {
  if (isRunningAsInstalledApp()) return true;
  if (typeof navigator.getInstalledRelatedApps !== 'function') return false;
  try {
    const related = await navigator.getInstalledRelatedApps();
    return Array.isArray(related) && related.length > 0;
  } catch {
    return false;
  }
}

function hideInstallButtonSilently() {
  if (!pwaInstallBtn) return;
  pwaInstallBtn.hidden = true;
}

async function syncInstallButton() {
  if (!pwaInstallBtn) return;
  const installed = await isWebApkInstalledOnDevice();
  if (installed || !deferredInstallPrompt) {
    hideInstallButtonSilently();
    return;
  }
  pwaInstallBtn.hidden = false;
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  syncInstallButton();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  hideInstallButtonSilently();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    syncInstallButton();
  }
});

if (pwaInstallBtn) {
  pwaInstallBtn.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      hideInstallButtonSilently();
      return;
    }
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    hideInstallButtonSilently();
    try {
      await promptEvent.prompt();
      await promptEvent.userChoice;
    } catch {
      // Ignore canceled/interrupted native prompts silently
    }
  });
}

// Initial silent check (never displays "already installed" badge/message)
hideInstallButtonSilently();
syncInstallButton();

// Register real Service Worker on relative GitHub Pages scope
const swUpdateBar = document.getElementById('swUpdateBar');
const swUpdateReloadBtn = document.getElementById('swUpdateReloadBtn');
let swWaiting = null;
let swReloadRequested = false;

function showUpdateBar(registration) {
  swWaiting = registration.waiting;
  if (swUpdateBar) swUpdateBar.hidden = false;
}

if (swUpdateReloadBtn) {
  swUpdateReloadBtn.addEventListener('click', () => {
    if (swWaiting) swWaiting.postMessage('SKIP_WAITING');
    if (swUpdateBar) swUpdateBar.hidden = true;
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then((registration) => {
        if (registration.waiting && registration.active) {
          showUpdateBar(registration);
        }
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBar(registration);
            }
          });
        });
      })
      .catch(() => {
        // Fail silently in unsupported preview sandboxes
      });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloadRequested) return;
      swReloadRequested = true;
      window.location.reload();
    });
  });
}

// Hỗ trợ "App Shortcut" khai báo trong manifest (nhấn giữ icon ứng dụng)
(function runShortcutAction() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'generate-once') {
    generateOnceBtn.click();
  }
})();

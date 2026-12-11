const ADVENT_DATA = {
  storageKey: 'rolo_casita_minimal_v3',
  cooldownMs: 24 * 60 * 60 * 1000, // 24 horas en milisegundos

  days: {
    1: {
      headerText: 'Día 1 | Sorpresa dulce',
      mascotUrl: 'public/mascota1.png',
      type: 'message',
      title: 'Pastelito de zanahoria',
      description:
        'Comienza nuestra cuenta regresiva de cinco días con un pastelito esponjoso de zanahoria con especias cálidas y nuestro cremoso betún de la casa.'
    },
    2: {
      headerText: 'Día 2 | Antojo de cacao',
      mascotUrl: 'public/mascota2.png',
      type: 'message',
      title: '2 piezas de brownies',
      description:
        'Dos brownies intensos de chocolate con centro húmedo y cubierta ligeramente crujiente, recién salidos del horno.'
    },
    3: {
      headerText: 'Día 3 | Clásico artesanal',
      mascotUrl: 'public/mascota3.png',
      type: 'message',
      title: 'Bolsita de alfajores',
      description:
        'Alfajores suaves que se deshacen en cada bocado, rellenos con generoso dulce de leche y un toque sutil de azúcar glass.'
    },
    4: {
      headerText: 'Día 4 | Favorito de temporada',
      mascotUrl: 'public/mascota4.png',
      type: 'message',
      title: '2 nuditos de Nutella',
      description:
        'Dos nuditos recién horneados, suaves, esponjosos y rellenos de cremosa Nutella para consentirte antes del gran cierre.'
    },
    5: {
      headerText: 'Día 5 | Sorpresa final',
      mascotUrl: 'public/mascota5.png',
      type: 'coupon',
      title: 'Mini cake de roles',
      description:
        'Has abierto la puerta principal de nuestra casita. Disfruta nuestro clásico rol horneado en presentación mini cake para celebrar esta Navidad.'
    }
  }
};

/* ============================================================================
   ESTADO E INICIALIZACIÓN
   ============================================================================ */
let openedDays = new Set();
let lastOpenedAt = null;
let lastFocusedBtn = null;
let isOpeningTransition = false;
let countdownTimerId = null;

// Control del estado actual del modal ('none' | 'gift' | 'cooldown' | 'order')
let activeModalState = {
  mode: 'none',
  nextDay: null
};

document.addEventListener('DOMContentLoaded', () => {
  initSubtleSnow();
  loadCalendarState();
  syncHouseUI();
  startCountdownTicker();
  registerEvents();
});

/* ============================================================================
   NIEVE CONTINUA SUTIL EN EL FONDO
   ============================================================================ */
function initSubtleSnow() {
  const snowLayer = document.getElementById('snow-layer');
  if (!snowLayer) return;

  const flakeCount = window.innerWidth < 480 ? 22 : 32;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < flakeCount; i++) {
    const flake = document.createElement('span');
    flake.className = 'snowflake';

    const size = (Math.random() * 2.4 + 1.8).toFixed(1);
    const left = (Math.random() * 100).toFixed(2);
    const duration = (Math.random() * 10 + 12).toFixed(1);
    const delay = (-Math.random() * 18).toFixed(1);
    const opacity = (Math.random() * 0.26 + 0.16).toFixed(2);
    const sway = `${(Math.random() * 24 - 12).toFixed(0)}px`;

    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${left}%`;
    flake.style.opacity = opacity;
    flake.style.animationDuration = `${duration}s`;
    flake.style.animationDelay = `${delay}s`;
    flake.style.setProperty('--sway', sway);

    fragment.appendChild(flake);
  }

  snowLayer.appendChild(fragment);
}

/* ============================================================================
   PERSISTENCIA, ORDEN SECUENCIAL Y CUENTA REGRESIVA (24 HORAS)
   ============================================================================ */
function loadCalendarState() {
  try {
    const raw = localStorage.getItem(ADVENT_DATA.storageKey);
    if (!raw) return;

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      openedDays = new Set(parsed.map(Number));
      lastOpenedAt = openedDays.size > 0 ? Date.now() : null;
    } else if (parsed && typeof parsed === 'object') {
      openedDays = new Set((parsed.openedDays || []).map(Number));
      lastOpenedAt = typeof parsed.lastOpenedAt === 'number' ? parsed.lastOpenedAt : null;
    }
  } catch (err) {
    openedDays = new Set();
    lastOpenedAt = null;
  }
}

function saveCalendarState() {
  try {
    const payload = {
      openedDays: [...openedDays],
      lastOpenedAt
    };
    localStorage.setItem(ADVENT_DATA.storageKey, JSON.stringify(payload));
  } catch (err) {
    // Ignorar en almacenamiento privado
  }
}

function getNextExpectedDay() {
  for (let day = 1; day <= 5; day++) {
    if (!openedDays.has(day)) {
      return day;
    }
  }
  return null;
}

function getRemainingCooldownMs() {
  if (lastOpenedAt === null) return 0;
  const elapsed = Date.now() - lastOpenedAt;
  return Math.max(0, ADVENT_DATA.cooldownMs - elapsed);
}

function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

function updateCountdownUI() {
  const countdownEl = document.getElementById('next-slot-countdown');
  const nextDay = getNextExpectedDay();

  if (countdownEl) {
    // Mostrar cuenta regresiva cuando ya abrió al menos 1 y aún quedan casillas
    if (openedDays.size === 0 || nextDay === null) {
      countdownEl.hidden = true;
      countdownEl.classList.remove('is-ready');
    } else {
      const remainingMs = getRemainingCooldownMs();
      countdownEl.hidden = false;

      if (remainingMs > 0) {
        countdownEl.classList.remove('is-ready');
        countdownEl.textContent = `Casilla ${nextDay} disponible en: ${formatCountdown(remainingMs)}`;
      } else {
        countdownEl.classList.add('is-ready');
        countdownEl.textContent = `¡Ya puedes abrir la casilla ${nextDay}!`;
      }
    }
  }

  // Actualizar en vivo el texto si hay abierto un modal de espera o de orden
  const remainingMs = getRemainingCooldownMs();
  const descEl = document.getElementById('modal-description');
  const titleEl = document.getElementById('modal-title');

  if (activeModalState.mode === 'cooldown' && descEl && titleEl) {
    const targetDay = activeModalState.nextDay;
    if (remainingMs > 0) {
      descEl.textContent =
        `Puedes descubrir 1 sorpresa cada 24 horas. Vuelve en ${formatCountdown(remainingMs)} para abrir la casilla ${targetDay}.`;
    } else {
      titleEl.textContent = `¡Ya puedes abrir la casilla ${targetDay}!`;
      descEl.textContent =
        `Han pasado 24 horas. Cierra esta tarjeta y haz clic en la casilla ${targetDay}.`;
    }
  } else if (activeModalState.mode === 'order' && descEl) {
    const targetDay = activeModalState.nextDay;
    if (remainingMs > 0) {
      descEl.textContent =
        `Las sorpresas se descubren en orden del 1 al 5. Tu siguiente casilla es la ${targetDay} y estará disponible en ${formatCountdown(remainingMs)}.`;
    } else {
      descEl.textContent =
        `Las sorpresas se descubren en orden del 1 al 5. Haz clic en la casilla ${targetDay} para abrir tu siguiente regalo.`;
    }
  }
}

function startCountdownTicker() {
  updateCountdownUI();
  if (countdownTimerId) clearInterval(countdownTimerId);
  countdownTimerId = setInterval(updateCountdownUI, 1000);
}

function syncHouseUI() {
  document.querySelectorAll('[data-day]').forEach((el) => {
    const day = Number(el.dataset.day);
    el.classList.toggle('is-opened', openedDays.has(day));
    el.classList.remove('is-opening');
  });

  const statusEl = document.getElementById('progress-status');
  if (statusEl) {
    statusEl.textContent = `${openedDays.size} / 5 descubiertos`;
  }

  updateCountdownUI();
}

/* ============================================================================
   INTERACCIÓN DE CASILLAS Y TARJETA DE REGALO
   ============================================================================ */
function registerEvents() {
  document.querySelectorAll('[data-day]').forEach((el) => {
    el.addEventListener('click', () => handleDayClick(el));
  });

  document.getElementById('modal-close').addEventListener('click', closeGiftModal);
  document.getElementById('modal-back').addEventListener('click', closeGiftModal);

  document.getElementById('gift-modal').addEventListener('click', (e) => {
    if (e.target.id === 'gift-modal') closeGiftModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeGiftModal();
  });
}

function handleDayClick(el) {
  if (isOpeningTransition) return;

  const day = Number(el.dataset.day);
  const gift = ADVENT_DATA.days[day];
  if (!gift) return;

  lastFocusedBtn = el;
  const isAlreadyOpened = openedDays.has(day);

  // 1. Si ya fue descubierta, permitir volver a abrir su tarjeta en cualquier momento
  if (isAlreadyOpened) {
    isOpeningTransition = true;
    el.classList.add('is-opening');

    setTimeout(() => {
      syncHouseUI();
      openGiftModal(gift, day);
      isOpeningTransition = false;
    }, 180);
    return;
  }

  // 2. Verificar que se respete el orden estricto (1 -> 2 -> 3 -> 4 -> 5)
  const nextDay = getNextExpectedDay();
  const remainingMs = getRemainingCooldownMs();

  if (day !== nextDay) {
    openOutOfOrderModal(day, nextDay, remainingMs);
    return;
  }

  // 3. Verificar que hayan pasado 24 horas desde la apertura anterior
  if (remainingMs > 0) {
    openCooldownModal(day, remainingMs);
    return;
  }

  // 4. Descubrir y abrir la casilla correspondiente
  isOpeningTransition = true;
  el.classList.add('is-opening');

  openedDays.add(day);
  lastOpenedAt = Date.now();
  saveCalendarState();

  setTimeout(() => {
    syncHouseUI();
    openGiftModal(gift, day);
    isOpeningTransition = false;
  }, 420);
}

function openOutOfOrderModal(clickedDay, nextDay, remainingMs) {
  activeModalState = {
    mode: 'order',
    nextDay
  };

  document.getElementById('modal-kicker').textContent = `Casilla ${clickedDay} | Sigue el orden`;
  document.getElementById('modal-title').textContent = `Abre primero la casilla ${nextDay}`;

  const descEl = document.getElementById('modal-description');
  if (remainingMs > 0) {
    descEl.textContent =
      `Las sorpresas se descubren en orden del 1 al 5. Tu siguiente casilla es la ${nextDay} y estará disponible en ${formatCountdown(remainingMs)}.`;
  } else {
    descEl.textContent =
      `Las sorpresas se descubren en orden del 1 al 5. Haz clic en la casilla ${nextDay} para abrir tu siguiente regalo.`;
  }

  const mascotEl = document.getElementById('modal-mascot');
  if (mascotEl) {
    mascotEl.src = ADVENT_DATA.days[nextDay]?.mascotUrl || 'public/mascota1.png';
    mascotEl.alt = 'Mascota navideña Roló';
  }

  const slot = document.getElementById('modal-slot');
  if (slot) slot.innerHTML = '';

  const modal = document.getElementById('gift-modal');
  modal.hidden = false;
  document.getElementById('modal-back').focus();
}

function openCooldownModal(nextDay, remainingMs) {
  activeModalState = {
    mode: 'cooldown',
    nextDay
  };

  document.getElementById('modal-kicker').textContent = `Casilla ${nextDay} | Espera 24 horas`;
  document.getElementById('modal-title').textContent = `Aún no puedes abrir la casilla ${nextDay}`;
  document.getElementById('modal-description').textContent =
    `Puedes descubrir 1 sorpresa cada 24 horas. Vuelve en ${formatCountdown(remainingMs)} para abrir la casilla ${nextDay}.`;

  const mascotEl = document.getElementById('modal-mascot');
  if (mascotEl) {
    mascotEl.src = ADVENT_DATA.days[nextDay]?.mascotUrl || 'public/mascota1.png';
    mascotEl.alt = 'Mascota navideña Roló';
  }

  const slot = document.getElementById('modal-slot');
  if (slot) slot.innerHTML = '';

  const modal = document.getElementById('gift-modal');
  modal.hidden = false;
  document.getElementById('modal-back').focus();
}

function openGiftModal(gift, day) {
  activeModalState = {
    mode: 'gift',
    nextDay: null
  };

  document.getElementById('modal-kicker').textContent = gift.headerText;
  document.getElementById('modal-title').textContent = gift.title;
  document.getElementById('modal-description').textContent = gift.description;

  const mascotEl = document.getElementById('modal-mascot');
  if (mascotEl) {
    mascotEl.src = gift.mascotUrl || `public/mascota${day}.png`;
    mascotEl.alt = `Mascota navideña Roló · Día ${day}`;
  }

  const slot = document.getElementById('modal-slot');
  slot.innerHTML = buildSlotContent(gift);

  const copyBtn = slot.querySelector('[data-copy-code]');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const code = copyBtn.getAttribute('data-copy-code');
      copyText(code, () => {
        copyBtn.textContent = 'Copiado';
        setTimeout(() => {
          copyBtn.textContent = 'Copiar';
        }, 1800);
      });
    });
  }

  const modal = document.getElementById('gift-modal');
  modal.hidden = false;
  document.getElementById('modal-back').focus();
}

function buildSlotContent(gift) {
  if (gift.type === 'coupon' && gift.couponCode) {
    return `
      <div class="minimal-coupon">
        <strong>${escapeHTML(gift.couponCode)}</strong>
        <button type="button" class="minimal-inline-btn" data-copy-code="${escapeHTML(gift.couponCode)}">
          Copiar
        </button>
      </div>
      ${
        gift.ctaUrl
          ? `<div style="margin-top: 12px;">
               <a href="${escapeHTML(gift.ctaUrl)}" target="_blank" rel="noopener noreferrer" class="minimal-inline-btn">
                 ${escapeHTML(gift.ctaText || 'Canjear')}
               </a>
             </div>`
          : ''
      }
    `;
  }

  if (gift.type === 'link' && gift.ctaUrl) {
    return `
      <a href="${escapeHTML(gift.ctaUrl)}" target="_blank" rel="noopener noreferrer" class="minimal-inline-btn">
        ${escapeHTML(gift.ctaText || 'Abrir enlace')}
      </a>
    `;
  }

  if (gift.type === 'image' && gift.imageUrl) {
    return `
      <img src="${escapeHTML(gift.imageUrl)}" alt="${escapeHTML(gift.title)}" class="minimal-gift-image" />
    `;
  }

  return '';
}

function closeGiftModal() {
  const modal = document.getElementById('gift-modal');
  if (modal.hidden) return;
  modal.hidden = true;
  activeModalState = { mode: 'none', nextDay: null };
  if (lastFocusedBtn) lastFocusedBtn.focus();
}

function copyText(text, onDone) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onDone).catch(() => fallbackCopy(text, onDone));
  } else {
    fallbackCopy(text, onDone);
  }
}

function fallbackCopy(text, onDone) {
  const input = document.createElement('textarea');
  input.value = text;
  document.body.appendChild(input);
  input.select();
  document.execCommand('copy');
  input.remove();
  if (onDone) onDone();
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
const ADVENT_CONFIG = {
  storageKey: 'casita_adviento_5dias_v1',

  // Cambia a `true` si deseas que cada día se desbloquee según el calendario real
  lockByDate: false,
  startDayOfDecember: 20, // Día 1 = 20 dic ... Día 5 = 24 dic

  gifts: {
    1: {
      badge: 'DÍA 01 · PRIMERA VENTANA',
      ornament: '✦',
      type: 'message',
      title: 'Comienza la cuenta regresiva',
      message:
        'Que estos cinco días previos a la Navidad estén llenos de calidez, pequeños detalles y momentos para disfrutar sin prisa.'
    },
    2: {
      badge: 'DÍA 02 · SEGUNDA VENTANA',
      ornament: '✧',
      type: 'coupon',
      title: 'Un detalle especial para ti',
      message:
        'Disfruta de un 15% de descuento exclusivo utilizando este código en tu próxima compra navideña.',
      couponCode: 'NAVIDAD15',
      ctaText: 'Canjear beneficio',
      ctaUrl: '#'
    },
    3: {
      badge: 'DÍA 03 · TERCERA VENTANA',
      ornament: '✦',
      type: 'link',
      title: 'Música para una tarde de invierno',
      message:
        'Preparamos una selección de melodías cálidas y clásicos navideños para acompañar tu café o cena en casa.',
      ctaText: 'Escuchar selección',
      ctaUrl: 'https://open.spotify.com'
    },
    4: {
      badge: 'DÍA 04 · CUARTA VENTANA',
      ornament: '✧',
      type: 'message',
      title: 'Casi llegamos a Nochebuena',
      message:
        'Mañana se abrirá la puerta principal de la casita con nuestra sorpresa final. Gracias por acompañarnos en cada día.'
    },
    5: {
      badge: 'DÍA 05 · PUERTA PRINCIPAL',
      ornament: '★',
      type: 'coupon',
      title: '¡Feliz Navidad! Sorpresa Final',
      message:
        'Has abierto la puerta principal de nuestra casita navideña. Reclama tu regalo especial de Nochebuena con el siguiente código.',
      couponCode: 'NOCHEBUENA25',
      ctaText: 'Reclamar sorpresa final',
      ctaUrl: '#'
    }
  }
};

/* ============================================================================
   LÓGICA INTERACTIVA DEL CALENDARIO
   ============================================================================ */
let openedDays = new Set();
let lastTrigger = null;

document.addEventListener('DOMContentLoaded', () => {
  loadState();
  renderHouseState();
  bindEvents();
});

function loadState() {
  try {
    const raw = localStorage.getItem(ADVENT_CONFIG.storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        openedDays = new Set(parsed.map(Number));
      }
    }
  } catch (e) {
    openedDays = new Set();
  }
}

function saveState() {
  try {
    localStorage.setItem(ADVENT_CONFIG.storageKey, JSON.stringify([...openedDays]));
  } catch (e) {
    // Ignorar en modo incógnito restringido
  }
}

function renderHouseState() {
  const interactiveElements = document.querySelectorAll('[data-day]');
  interactiveElements.forEach((el) => {
    const day = Number(el.dataset.day);
    const isOpened = openedDays.has(day);
    el.classList.toggle('is-opened', isOpened);
    el.classList.remove('is-opening');
  });

  const label = document.getElementById('progress-label');
  const count = openedDays.size;
  label.textContent =
    count === 5
      ? '5 de 5 días descubiertos · ¡Feliz Navidad!'
      : `${count} de 5 días descubiertos`;
}

function bindEvents() {
  document.querySelectorAll('[data-day]').forEach((el) => {
    el.addEventListener('click', () => onElementClick(el));
  });

  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  document.getElementById('modal-back-btn').addEventListener('click', closeModal);

  document.getElementById('gift-modal').addEventListener('click', (event) => {
    if (event.target.id === 'gift-modal') closeModal();
  });

  document.getElementById('reset-btn').addEventListener('click', () => {
    openedDays.clear();
    saveState();
    renderHouseState();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });
}

function isLockedByDate(day) {
  if (!ADVENT_CONFIG.lockByDate) return false;
  const now = new Date();
  const isDecember = now.getMonth() === 11;
  const targetDay = ADVENT_CONFIG.startDayOfDecember + (day - 1);
  return !isDecember || now.getDate() < targetDay;
}

function onElementClick(el) {
  const day = Number(el.dataset.day);
  const gift = ADVENT_CONFIG.gifts[day];
  if (!gift) return;

  if (isLockedByDate(day)) {
    const unlockDate = ADVENT_CONFIG.startDayOfDecember + (day - 1);
    alert(`Esta sorpresa estará disponible el ${unlockDate} de diciembre.`);
    return;
  }

  lastTrigger = el;
  const isFirstOpen = !openedDays.has(day);

  // Activa la apertura física de las hojas de la ventana o puerta
  el.classList.add('is-opening');

  if (isFirstOpen) {
    openedDays.add(day);
    saveState();
  }

  // Espera a que se aprecie el giro 3D de la ventana/puerta antes de abrir la tarjeta
  setTimeout(() => {
    renderHouseState();
    openModal(gift);
  }, isFirstOpen ? 480 : 160);
}

function openModal(gift) {
  document.getElementById('modal-day-badge').textContent = gift.badge;
  document.getElementById('modal-ornament').textContent = gift.ornament || '✦';
  document.getElementById('modal-title').textContent = gift.title;
  document.getElementById('modal-message').textContent = gift.message;

  const extraContainer = document.getElementById('modal-extra');
  extraContainer.innerHTML = renderGiftExtra(gift);

  const copyBtn = extraContainer.querySelector('[data-copy]');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const code = copyBtn.getAttribute('data-copy');
      copyToClipboard(code, () => {
        copyBtn.textContent = '¡Código copiado!';
        setTimeout(() => {
          copyBtn.textContent = 'Copiar código';
        }, 2000);
      });
    });
  }

  const modal = document.getElementById('gift-modal');
  modal.hidden = false;
  document.getElementById('modal-back-btn').focus();
}

function renderGiftExtra(gift) {
  if (gift.type === 'coupon' && gift.couponCode) {
    const hasLink = gift.ctaUrl && gift.ctaUrl !== '#';
    return `
      <div class="coupon-panel">
        <span class="coupon-code-text">${escapeHTML(gift.couponCode)}</span>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="action-outline-btn" data-copy="${escapeHTML(gift.couponCode)}">
            Copiar código
          </button>
          ${
            hasLink
              ? `<a href="${escapeHTML(gift.ctaUrl)}" target="_blank" rel="noopener noreferrer" class="action-outline-btn">
                   ${escapeHTML(gift.ctaText || 'Canjear')}
                 </a>`
              : ''
          }
        </div>
      </div>
    `;
  }

  if (gift.type === 'link' && gift.ctaUrl) {
    return `
      <a href="${escapeHTML(gift.ctaUrl)}" target="_blank" rel="noopener noreferrer" class="action-outline-btn">
        ${escapeHTML(gift.ctaText || 'Abrir enlace')}
      </a>
    `;
  }

  if (gift.type === 'image' && gift.imageUrl) {
    return `
      <img src="${escapeHTML(gift.imageUrl)}" alt="${escapeHTML(gift.title)}" class="gift-preview-img" />
      ${
        gift.ctaUrl && gift.ctaUrl !== '#'
          ? `<a href="${escapeHTML(gift.ctaUrl)}" target="_blank" rel="noopener noreferrer" class="action-outline-btn">
               ${escapeHTML(gift.ctaText || 'Ver más')}
             </a>`
          : ''
      }
    `;
  }

  return '';
}

function closeModal() {
  const modal = document.getElementById('gift-modal');
  if (modal.hidden) return;
  modal.hidden = true;
  if (lastTrigger) lastTrigger.focus();
}

function copyToClipboard(text, callback) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(callback).catch(() => fallbackCopy(text, callback));
  } else {
    fallbackCopy(text, callback);
  }
}

function fallbackCopy(text, callback) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
  if (callback) callback();
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
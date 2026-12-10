/**
 * ============================================================================
 * CALENDARIO DE ADVIENTO · 5 DÍAS (ROLÓ BAKEHOUSE)
 * ============================================================================
 * Personaliza el contenido de cada día en `ADVENT_DATA.days`.
 *
 * Tipos disponibles (`type`):
 *  - 'message' : Solo mensaje editorial centrado.
 *  - 'coupon'  : Código promocional copiable con botón minimalista.
 *  - 'link'    : Botón píldora hacia un enlace externo (WhatsApp, Spotify, etc.).
 *  - 'image'   : Fotografía o tarjeta visual junto al mensaje.
 */

const ADVENT_DATA = {
  storageKey: 'rolo_casita_minimal_v2',

  // Cambia a `true` si quieres bloquear los días según la fecha real de diciembre
  lockByDate: false,
  startDayOfDecember: 20,

  days: {
    1: {
      headerText: 'Día 1 | Bienvenida dulce',
      type: 'message',
      title: 'Un detalle especial para ti',
      description:
        'Comienza nuestra cuenta regresiva de cinco días. Gracias por acompañarnos y compartir el aroma de esta temporada.'
    },
    2: {
      headerText: 'Día 2 | Beneficio exclusivo',
      type: 'coupon',
      title: '15% de descuento en tu caja',
      description:
        'Disfruta un regalo especial en tu próximo pedido de roles recién horneados.',
      couponCode: 'ROLO15'
    },
    3: {
      headerText: 'Día 3 | Ambiente navideño',
      type: 'link',
      title: 'Música para acompañar tu café',
      description:
        'Preparamos una selección tranquila de melodías navideñas para tus tardes de invierno.',
      ctaText: 'Abrir playlist',
      ctaUrl: 'https://open.spotify.com'
    },
    4: {
      headerText: 'Día 4 | Antesala de Nochebuena',
      type: 'message',
      title: 'Un detalle especial para ti',
      description:
        'Mañana se abrirá la puerta principal de la casita con nuestra sorpresa final. Gracias por acompañarnos en cada día.'
    },
    5: {
      headerText: 'Día 5 | Sorpresa final',
      type: 'coupon',
      title: '¡Feliz Navidad! Regalo especial',
      description:
        'Has abierto la puerta principal de nuestra casita. Canjea un topping gourmet sin costo en tu caja navideña.',
      couponCode: 'NAVIDADROLO',
      ctaText: 'Canjear por WhatsApp',
      ctaUrl: 'https://wa.me/525611978255'
    }
  }
};

/* ============================================================================
   ESTADO E INICIALIZACIÓN
   ============================================================================ */
let openedDays = new Set();
let lastFocusedBtn = null;
let isOpeningTransition = false;

document.addEventListener('DOMContentLoaded', () => {
  initSubtleSnow();
  loadOpenedDays();
  syncHouseUI();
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
   PERSISTENCIA Y ESTADO DE LA CASITA
   ============================================================================ */
function loadOpenedDays() {
  try {
    const saved = JSON.parse(localStorage.getItem(ADVENT_DATA.storageKey) || '[]');
    if (Array.isArray(saved)) {
      openedDays = new Set(saved.map(Number));
    }
  } catch (err) {
    openedDays = new Set();
  }
}

function saveOpenedDays() {
  try {
    localStorage.setItem(ADVENT_DATA.storageKey, JSON.stringify([...openedDays]));
  } catch (err) {
    // Ignorar en almacenamiento privado
  }
}

function syncHouseUI() {
  document.querySelectorAll('[data-day]').forEach((el) => {
    const day = Number(el.dataset.day);
    el.classList.toggle('is-opened', openedDays.has(day));
    el.classList.remove('is-opening');
  });

  const statusEl = document.getElementById('progress-status');
  statusEl.textContent = `${openedDays.size} / 5 descubiertos`;
}

/* ============================================================================
   INTERACCIÓN DE VENTANAS, PUERTA Y TARJETA DE REGALO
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

  document.getElementById('reset-calendar').addEventListener('click', () => {
    if (isOpeningTransition) return;
    openedDays.clear();
    saveOpenedDays();
    syncHouseUI();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeGiftModal();
  });
}

function isDayLocked(day) {
  if (!ADVENT_DATA.lockByDate) return false;
  const now = new Date();
  const isDecember = now.getMonth() === 11;
  const unlockDay = ADVENT_DATA.startDayOfDecember + (day - 1);
  return !isDecember || now.getDate() < unlockDay;
}

function handleDayClick(el) {
  if (isOpeningTransition) return;

  const day = Number(el.dataset.day);
  const gift = ADVENT_DATA.days[day];
  if (!gift) return;

  if (isDayLocked(day)) {
    const dateNum = ADVENT_DATA.startDayOfDecember + (day - 1);
    alert(`Disponible a partir del ${dateNum} de diciembre.`);
    return;
  }

  lastFocusedBtn = el;
  const isFirstTime = !openedDays.has(day);

  isOpeningTransition = true;
  el.classList.add('is-opening');

  if (isFirstTime) {
    openedDays.add(day);
    saveOpenedDays();
  }

  // Espera progresiva para disfrutar el giro suave de las hojas antes de abrir la tarjeta
  const revealDelay = isFirstTime ? 720 : 240;

  setTimeout(() => {
    syncHouseUI();
    openGiftModal(gift);
    isOpeningTransition = false;
  }, revealDelay);
}

function openGiftModal(gift) {
  document.getElementById('modal-kicker').textContent = gift.headerText;
  document.getElementById('modal-title').textContent = gift.title;
  document.getElementById('modal-description').textContent = gift.description;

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
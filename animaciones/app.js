/**
 * ============================================================================
 * CALENDARIO DE ADVIENTO DIGITAL · ROLO.BAKEHOUSE
 * Archivo de configuración y lógica interactiva (Vanilla JS)
 *
 * CÓMO PERSONALIZAR LOS 5 DÍAS:
 * Edita el objeto `CALENDAR_CONFIG.days` abajo. Cada día soporta distintos tipos
 * de regalo mediante la propiedad `type`:
 *  - 'coupon'   : Muestra un código de descuento copiable + botón opcional.
 *  - 'recipe'   : Muestra una tarjeta de receta/mensaje especial (y foto opcional).
 *  - 'surprise' : Muestra un vale sorpresa con botón de canje directo.
 *  - 'link'     : Muestra un botón hacia una playlist, menú secreto o web.
 *  - 'video'    : Inserta un video responsivo (YouTube embed o archivo MP4).
 *  - 'message'  : Dedicatoria editorial pura.
 * ============================================================================
 */

const CALENDAR_CONFIG = {
  brandName: 'rolo.bakehouse',
  whatsappNumber: '525611978255',
  storageKey: 'rolo_advent_opened_days_v1',

  // Cambia a `true` si deseas bloquear los días según la fecha real de diciembre
  lockByCalendarDate: false,
  startDayOfDecember: 20, // Ej. Día 1 = 20 dic ... Día 5 = 24 dic

  days: {
    1: {
      dayNumber: '01',
      tag: 'DÍA 01 · BIENVENIDA DULCE',
      icon: '🥐',
      type: 'coupon',
      title: '15% de descuento en tu primera caja navideña',
      description:
        'Comenzamos esta cuenta regresiva con el aroma de la canela recién horneada. Usa este código exclusivo en tu próximo pedido de roles.',
      couponCode: 'ROLOADV15',
      ctaText: 'Pedir por WhatsApp',
      ctaUrl: 'https://wa.me/525611978255?text=Hola%20Rol%C3%B3%2C%20quiero%20canjear%20mi%20cup%C3%B3n%20ROLOADV15%20del%20Calendario%20de%20Adviento'
    },
    2: {
      dayNumber: '02',
      tag: 'DÍA 02 · RECETA SECRETA',
      icon: '✨',
      type: 'recipe',
      title: 'Glaseado Cremoso de Vainilla y Canela',
      description:
        'Un pequeño secreto de nuestra cocina para acompañar tus desayunos decembrinos o darle un toque especial a tus postres en casa.',
      // Opcional: coloca aquí la URL de una foto de producto
      imageUrl: '',
      recipeTitle: 'Ingredientes para 1 taza:',
      recipeItems: [
        '110 g de queso crema a temperatura ambiente',
        '30 g de mantequilla sin sal suavizada',
        '¾ de taza de azúcar glass tamizada',
        '1 cucharadita de extracto natural de vainilla',
        '1 pizca de canela molida y 1 cda. de leche tibia'
      ]
    },
    3: {
      dayNumber: '03',
      tag: 'DÍA 03 · SORPRESA DEL OSITO',
      icon: '🧸',
      type: 'surprise',
      title: '¡Ganaste un Rol Clásico de Canela Gratis!',
      description:
        'Nuestro osito repostero preparó una sorpresa especial para ti: en la compra de cualquier caja de 4 roles, te regalamos 1 Rol Clásico adicional.',
      badgeText: 'VALE DULCE · CÓDIGO: OSITOROLO',
      ctaText: 'Reclamar mi rol gratis',
      ctaUrl: 'https://wa.me/525611978255?text=Hola%20Rol%C3%B3%2C%20gan%C3%A9%20el%20vale%20OSITOROLO%20del%20D%C3%ADa%203'
    },
    4: {
      dayNumber: '04',
      tag: 'DÍA 04 · AMBIENTE DE PANADERÍA',
      icon: '🎶',
      type: 'link',
      title: 'Playlist: Horneando en Navidad',
      description:
        'Preparamos una selección cálida de jazz navideño y melodías acústicas para acompañarte mientras envuelves regalos o disfrutas un café.',
      ctaText: 'Escuchar playlist navideña',
      ctaUrl: 'https://open.spotify.com'
    },
    5: {
      dayNumber: '05',
      tag: 'DÍA 05 · GRAN FINAL DE ADVIENTO',
      icon: '🎄',
      type: 'coupon',
      title: 'Pase VIP al Christmas Menu + Topping Extra',
      description:
        '¡Felicidades por abrir las 5 puertas de La Casita de Roló! Disfruta topping gourmet sin costo (Biscoff, nuez caramelizada o frutos rojos) en tu caja navideña.',
      couponCode: 'NAVIDADROLO',
      ctaText: 'Reservar mi caja navideña',
      ctaUrl: 'https://wa.me/525611978255?text=Hola%20Rol%C3%B3%2C%20complet%C3%A9%20los%205%20d%C3%ADas%20y%20quiero%20usar%20NAVIDADROLO'
    }
  }
};

/* ============================================================================
   ESTADO DE LA APLICACIÓN
   ============================================================================ */
let openedDays = new Set();
let lastFocusedElement = null;

document.addEventListener('DOMContentLoaded', () => {
  loadOpenedState();
  applyUrlDedication();
  syncDoorsUI();
  bindEvents();
});

/* ============================================================================
   PERSISTENCIA Y PERSONALIZACIÓN POR URL (?para=Nombre&de=Remitente)
   ============================================================================ */
function loadOpenedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(CALENDAR_CONFIG.storageKey) || '[]');
    if (Array.isArray(saved)) {
      openedDays = new Set(saved.map(Number));
    }
  } catch (err) {
    openedDays = new Set();
  }
}

function saveOpenedState() {
  try {
    localStorage.setItem(CALENDAR_CONFIG.storageKey, JSON.stringify([...openedDays]));
  } catch (err) {
    // Ignorar errores de almacenamiento privado
  }
}

function applyUrlDedication() {
  const params = new URLSearchParams(window.location.search);
  const toName = (params.get('para') || '').trim();
  const fromName = (params.get('de') || '').trim();
  updateDedicationBanner(toName, fromName);
}

function updateDedicationBanner(toName, fromName) {
  const banner = document.getElementById('dedication-banner');
  const textEl = document.getElementById('dedication-text');

  if (!toName && !fromName) {
    banner.hidden = true;
    return;
  }

  const parts = [];
  if (toName) parts.push(`Para: ${toName}`);
  if (fromName) parts.push(`De: ${fromName}`);
  textEl.textContent = parts.join(' · ');
  banner.hidden = false;
}

/* ============================================================================
   SINCRONIZACIÓN DE PUERTAS Y PROGRESO
   ============================================================================ */
function syncDoorsUI() {
  const doorButtons = document.querySelectorAll('.door-item');
  doorButtons.forEach((btn) => {
    const day = Number(btn.dataset.day);
    const isOpened = openedDays.has(day);
    btn.classList.toggle('is-opened', isOpened);
    btn.classList.remove('is-opening');
  });

  // Actualizar puntos y contador
  const count = openedDays.size;
  document.querySelectorAll('.p-dot').forEach((dot) => {
    const dotDay = Number(dot.dataset.dot);
    dot.classList.toggle('is-active', openedDays.has(dotDay));
  });

  const progressText = document.getElementById('progress-text');
  progressText.textContent =
    count === 5
      ? '¡5 de 5 sorpresas descubiertas! Feliz Navidad ✦'
      : `${count} de 5 sorpresas descubiertas`;
}

/* ============================================================================
   MANEJO DE EVENTOS E INTERACCIÓN DE LOS 5 DÍAS
   ============================================================================ */
function bindEvents() {
  // Clic en cada una de las 5 puertas/ventanas
  document.querySelectorAll('.door-item').forEach((btn) => {
    btn.addEventListener('click', () => handleDoorClick(btn));
  });

  // Cerrar modal de regalo
  document.getElementById('btn-close-gift').addEventListener('click', closeGiftModal);
  document.getElementById('btn-back-facade').addEventListener('click', closeGiftModal);
  document.getElementById('gift-modal').addEventListener('click', (e) => {
    if (e.target.id === 'gift-modal') closeGiftModal();
  });

  // Personalizador de regalo
  document.getElementById('btn-open-customizer').addEventListener('click', openCustomizerModal);
  document.getElementById('btn-close-customizer').addEventListener('click', closeCustomizerModal);
  document.getElementById('customizer-modal').addEventListener('click', (e) => {
    if (e.target.id === 'customizer-modal') closeCustomizerModal();
  });
  document.getElementById('customizer-form').addEventListener('submit', handleCustomizerSubmit);

  // Reiniciar progreso
  document.getElementById('btn-reset-calendar').addEventListener('click', () => {
    openedDays.clear();
    saveOpenedState();
    syncDoorsUI();
  });

  // Tecla Escape para cerrar modales
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeGiftModal();
      closeCustomizerModal();
    }
  });
}

function isDayDateLocked(dayNumber) {
  if (!CALENDAR_CONFIG.lockByCalendarDate) return false;
  const now = new Date();
  const isDecember = now.getMonth() === 11;
  const requiredDay = CALENDAR_CONFIG.startDayOfDecember + (dayNumber - 1);
  return !isDecember || now.getDate() < requiredDay;
}

function handleDoorClick(btn) {
  const day = Number(btn.dataset.day);
  const giftData = CALENDAR_CONFIG.days[day];
  if (!giftData) return;

  if (isDayDateLocked(day)) {
    const unlockDate = CALENDAR_CONFIG.startDayOfDecember + (day - 1);
    alert(`Esta puerta se abrirá el ${unlockDate} de diciembre.`);
    return;
  }

  lastFocusedElement = btn;
  const firstTimeOpening = !openedDays.has(day);

  // Activar animación arquitectónica de apertura
  btn.classList.add('is-opening');

  if (firstTimeOpening) {
    spawnSparkleBurst(btn);
    openedDays.add(day);
    saveOpenedState();
  }

  // Esperar a que la puerta se abra suavemente antes de desplegar la tarjeta
  const delay = firstTimeOpening ? 440 : 140;
  setTimeout(() => {
    syncDoorsUI();
    openGiftModal(giftData);
  }, delay);
}

/* ============================================================================
   RENDERIZADO POLIMÓRFICO DEL REGALO
   ============================================================================ */
function openGiftModal(gift) {
  const modal = document.getElementById('gift-modal');
  document.getElementById('modal-day-pill').textContent = gift.tag;
  document.getElementById('modal-visual-header').textContent = gift.icon || '✦';
  document.getElementById('modal-gift-title').textContent = gift.title;
  document.getElementById('modal-gift-description').textContent = gift.description;

  const slot = document.getElementById('modal-dynamic-slot');
  slot.innerHTML = buildDynamicGiftHTML(gift);

  // Vincular botón de copiado si es un cupón
  const copyBtn = slot.querySelector('[data-copy-code]');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const code = copyBtn.getAttribute('data-copy-code');
      copyTextToClipboard(code, () => {
        copyBtn.textContent = '¡Código copiado!';
        setTimeout(() => {
          copyBtn.textContent = 'Copiar código';
        }, 2000);
      });
    });
  }

  modal.hidden = false;
  document.getElementById('btn-back-facade').focus();
}

function buildDynamicGiftHTML(gift) {
  switch (gift.type) {
    case 'coupon':
      return `
        <div class="coupon-box">
          <span class="coupon-label">Código promocional</span>
          <div class="coupon-code-row">
            <span class="coupon-code">${escapeHTML(gift.couponCode)}</span>
            <button type="button" class="copy-code-btn" data-copy-code="${escapeHTML(gift.couponCode)}">
              Copiar código
            </button>
          </div>
          ${
            gift.ctaUrl
              ? `<div style="margin-top: 12px;">
                   <a href="${escapeHTML(gift.ctaUrl)}" target="_blank" rel="noopener noreferrer" class="external-link-btn">
                     ${escapeHTML(gift.ctaText || 'Canjear ahora')}
                   </a>
                 </div>`
              : ''
          }
        </div>
      `;

    case 'recipe':
      return `
        ${gift.imageUrl ? `<img src="${escapeHTML(gift.imageUrl)}" alt="${escapeHTML(gift.title)}" class="gift-media-img" />` : ''}
        <div class="recipe-card">
          <h3>${escapeHTML(gift.recipeTitle || 'Receta de la casa')}</h3>
          <ul>
            ${(gift.recipeItems || []).map((item) => `<li>${escapeHTML(item)}</li>`).join('')}
          </ul>
        </div>
      `;

    case 'surprise':
      return `
        <div class="mystery-box-reveal">
          <p style="margin:0 0 10px; font-weight:700; color:var(--burgundy); font-size:0.86rem;">
            ${escapeHTML(gift.badgeText || 'SORPRESA DESBLOQUEADA')}
          </p>
          ${
            gift.ctaUrl
              ? `<a href="${escapeHTML(gift.ctaUrl)}" target="_blank" rel="noopener noreferrer" class="external-link-btn">
                   ${escapeHTML(gift.ctaText || 'Reclamar sorpresa')}
                 </a>`
              : ''
          }
        </div>
      `;

    case 'link':
      return `
        <div style="text-align:center;">
          <a href="${escapeHTML(gift.ctaUrl)}" target="_blank" rel="noopener noreferrer" class="external-link-btn">
            ${escapeHTML(gift.ctaText || 'Abrir enlace')} →
          </a>
        </div>
      `;

    case 'video':
      return `
        <div class="video-embed-wrap">
          <iframe
            src="${escapeHTML(gift.videoUrl)}"
            title="${escapeHTML(gift.title)}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>
      `;

    case 'message':
    default:
      return '';
  }
}

function closeGiftModal() {
  const modal = document.getElementById('gift-modal');
  if (modal.hidden) return;
  modal.hidden = true;
  if (lastFocusedElement) lastFocusedElement.focus();
}

/* ============================================================================
   PERSONALIZADOR PARA CLIENTES (GENERADOR DE ENLACE)
   ============================================================================ */
function openCustomizerModal() {
  const params = new URLSearchParams(window.location.search);
  document.getElementById('input-to').value = params.get('para') || '';
  document.getElementById('input-from').value = params.get('de') || '';
  document.getElementById('customizer-feedback').textContent = '';
  document.getElementById('customizer-modal').hidden = false;
  document.getElementById('input-to').focus();
}

function closeCustomizerModal() {
  document.getElementById('customizer-modal').hidden = true;
}

function handleCustomizerSubmit(e) {
  e.preventDefault();
  const toVal = document.getElementById('input-to').value.trim();
  const fromVal = document.getElementById('input-from').value.trim();

  const url = new URL(window.location.href);
  if (toVal) url.searchParams.set('para', toVal);
  else url.searchParams.delete('para');

  if (fromVal) url.searchParams.set('de', fromVal);
  else url.searchParams.delete('de');

  window.history.replaceState({}, '', url.toString());
  updateDedicationBanner(toVal, fromVal);

  copyTextToClipboard(url.toString(), () => {
    document.getElementById('customizer-feedback').textContent =
      '¡Dedicatoria aplicada y enlace copiado al portapapeles!';
  });
}

/* ============================================================================
   UTILIDADES (PARTÍCULAS FESTIVAS, PORTAPAPELES, SEGURIDAD HTML)
   ============================================================================ */
function spawnSparkleBurst(targetEl) {
  const layer = document.getElementById('sparkle-layer');
  const rect = targetEl.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const symbols = ['✦', '✧', '✦', '•'];
  const colors = ['#D4A359', '#FAF5EE', '#B82025'];

  for (let i = 0; i < 14; i++) {
    const span = document.createElement('span');
    span.className = 'particle';
    span.textContent = symbols[i % symbols.length];
    span.style.left = `${originX}px`;
    span.style.top = `${originY}px`;
    span.style.color = colors[i % colors.length];

    const angle = (Math.PI * 2 * i) / 14;
    const distance = 45 + Math.random() * 55;
    span.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    span.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);

    layer.appendChild(span);
    setTimeout(() => span.remove(), 1150);
  }
}

function copyTextToClipboard(text, onSuccess) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onSuccess).catch(() => fallbackCopy(text, onSuccess));
  } else {
    fallbackCopy(text, onSuccess);
  }
}

function fallbackCopy(text, onSuccess) {
  const temp = document.createElement('textarea');
  temp.value = text;
  document.body.appendChild(temp);
  temp.select();
  document.execCommand('copy');
  temp.remove();
  if (onSuccess) onSuccess();
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
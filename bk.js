/* ===================================================
   BURGER KING CLONE – bk.js
   =================================================== */

/* ---------- STATE ---------- */
let currentSlide = 0;
const TOTAL_SLIDES = 5;
let autoSlideTimer = null;
let isTransitioning = false;   // guard against mid-transition jumps
let orderMode = 'delivery';    // 'delivery' | 'dinein'
let cartCount = 0;

/* ===================================================
   DOM READY
   =================================================== */
document.addEventListener('DOMContentLoaded', () => {
  // Set footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Fire location alert then show modal
  showLocationAlert();

  // Init slider
  initSlider();

  // Init toggle slider width
  updateToggleSlider('delivery');
});

/* ===================================================
   LOCATION ALERT + MODAL
   =================================================== */
function showLocationAlert() {
  // Small delay so page renders first
  setTimeout(() => {
    alert('Unable to fetch the location. Please enter manually.');
    // After user clicks OK, open the order mode modal
    openModal();
  }, 600);
}

function openModal() {
  const overlay = document.getElementById('location-modal');
  if (overlay) overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = document.getElementById('location-modal');
  if (overlay) overlay.classList.remove('active');
  document.body.style.overflow = '';
}

function selectOrderMode(mode) {
  orderMode = mode;

  // Highlight selected card
  document.querySelectorAll('.modal-option-card').forEach(card => card.classList.remove('selected'));
  const btn = document.getElementById(mode === 'delivery' ? 'modal-delivery-btn' : 'modal-dinein-btn');
  if (btn) btn.classList.add('selected');

  // Short delay then close modal and sync navbar
  setTimeout(() => {
    closeModal();
    setNavMode(mode);
  }, 320);
}

// Close modal when clicking overlay backdrop (outside box)
document.addEventListener('click', (e) => {
  const overlay = document.getElementById('location-modal');
  if (overlay && e.target === overlay) {
    closeModal();
  }
});

// Close on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

/* ===================================================
   NAVBAR TOGGLE SWITCH (Delivery / Dine In)
   =================================================== */
function setNavMode(mode) {
  orderMode = mode;

  const deliveryBtn = document.getElementById('toggle-delivery');
  const dineinBtn   = document.getElementById('toggle-dinein');

  if (!deliveryBtn || !dineinBtn) return;

  if (mode === 'delivery') {
    deliveryBtn.classList.add('active');
    dineinBtn.classList.remove('active');
    deliveryBtn.setAttribute('aria-pressed', 'true');
    dineinBtn.setAttribute('aria-pressed', 'false');
  } else {
    dineinBtn.classList.add('active');
    deliveryBtn.classList.remove('active');
    dineinBtn.setAttribute('aria-pressed', 'true');
    deliveryBtn.setAttribute('aria-pressed', 'false');
  }

  updateToggleSlider(mode);
  updateModeBanner(mode);
}

function updateToggleSlider(mode) {
  const slider     = document.getElementById('toggle-slider');
  const deliveryBtn = document.getElementById('toggle-delivery');
  const dineinBtn   = document.getElementById('toggle-dinein');

  if (!slider || !deliveryBtn || !dineinBtn) return;

  if (mode === 'delivery') {
    // Slide to delivery button position
    slider.style.left   = '4px';
    slider.style.width  = deliveryBtn.offsetWidth + 'px';
  } else {
    // Slide to dine-in button position
    slider.style.left  = (deliveryBtn.offsetWidth + 6) + 'px';
    slider.style.width = dineinBtn.offsetWidth + 'px';
  }
}

// Recompute slider on window resize
window.addEventListener('resize', () => {
  updateToggleSlider(orderMode);
});

function updateModeBanner(mode) {
  const bannerText = document.getElementById('mode-banner-text');
  const bannerIcon = document.getElementById('mode-banner-icon');

  if (!bannerText) return;

  if (mode === 'delivery') {
    bannerText.innerHTML = "You're ordering for <strong>Delivery</strong>";
    if (bannerIcon) {
      bannerIcon.innerHTML = `<path d="M19 7h-3V6a4 4 0 0 0-8 0v1H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z"/>`;
    }
  } else {
    bannerText.innerHTML = "You're ordering for <strong>Dine In / Take Away</strong>";
    if (bannerIcon) {
      bannerIcon.innerHTML = `<path d="M11 2H9C7.9 2 7 2.9 7 4v5c0 1.1.9 2 2 2h1v11h2V11h1c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 8V4h2v6h-2zM17 2v11h2v7h2V2h-4z"/>`;
    }
  }
}

/* ===================================================
   HERO SLIDER
   =================================================== */
function initSlider() {
  const track = document.getElementById('slider-track');

  // ── Clone first slide and append at the END so wrap-around feels seamless
  if (track) {
    const firstSlide = track.querySelector('.slide:first-child');
    if (firstSlide) {
      const clone = firstSlide.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.classList.add('slide-clone');
      track.appendChild(clone);
    }
  }

  // Set initial position without animation
  _setTrackPosition(0, false);
  updateDots(0);
  startAutoSlide();

  // Pause on hover
  const sliderEl = document.querySelector('.hero-slider');
  if (sliderEl) {
    sliderEl.addEventListener('mouseenter', stopAutoSlide);
    sliderEl.addEventListener('mouseleave', startAutoSlide);
  }

  // Touch / swipe support
  let touchStartX = 0;
  const track2 = document.getElementById('slider-track');
  if (track2) {
    track2.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    track2.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].screenX;
      if (Math.abs(diff) > 50) changeSlide(diff > 0 ? 1 : -1);
    }, { passive: true });
  }
}

/** Move the track to a given position index (can be TOTAL_SLIDES for the clone). */
function _setTrackPosition(index, animate = true) {
  const track = document.getElementById('slider-track');
  if (!track) return;
  if (animate) {
    track.style.transition = 'transform 0.7s cubic-bezier(0.77,0,0.175,1)';
  } else {
    track.style.transition = 'none';
  }
  track.style.transform = `translateX(-${index * 100}%)`;
}

/** Update dot indicators using real slide index (0–TOTAL_SLIDES-1). */
function updateDots(realIndex) {
  document.querySelectorAll('.dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === realIndex);
  });
}

/** Trigger entry animations on the current visible slide overlay. */
function triggerSlideAnimation(realIndex) {
  const slides = document.querySelectorAll('.slide:not(.slide-clone)');
  const slide = slides[realIndex];
  if (!slide) return;
  const overlay = slide.querySelector('.slide-overlay');
  if (!overlay) return;
  overlay.querySelectorAll('.slide-badge, .slide-title, .slide-desc, .slide-cta').forEach(el => {
    el.style.animation = 'none';
    void el.offsetWidth;   // force reflow
    el.style.animation = '';
  });
}

/**
 * Navigate to a real slide index (0 – TOTAL_SLIDES-1).
 * direction=1 → forward  |  direction=-1 → backward
 */
function goToSlide(realIndex) {
  if (isTransitioning) return;

  // Clamp backwards wrap
  if (realIndex < 0) realIndex = TOTAL_SLIDES - 1;

  if (realIndex < TOTAL_SLIDES) {
    // Normal slide
    isTransitioning = true;
    currentSlide = realIndex;
    _setTrackPosition(realIndex, true);
    updateDots(realIndex);
    triggerSlideAnimation(realIndex);
    setTimeout(() => { isTransitioning = false; }, 750);
  } else {
    // Going FORWARD past last slide → animate to clone of slide 0, then snap back
    isTransitioning = true;
    _setTrackPosition(TOTAL_SLIDES, true); // clone is at index TOTAL_SLIDES
    updateDots(0);                          // dot 0 lights up immediately
    setTimeout(() => {
      // After animation completes, silently jump to real slide 0
      _setTrackPosition(0, false);
      void document.getElementById('slider-track').offsetWidth; // reflow
      currentSlide = 0;
      isTransitioning = false;
    }, 730); // slightly after transition (700ms)
  }
}

function changeSlide(direction) {
  if (isTransitioning) return;
  goToSlide(currentSlide + direction);
  resetAutoSlide();
}

function startAutoSlide() {
  stopAutoSlide();
  autoSlideTimer = setInterval(() => {
    goToSlide(currentSlide + 1);
  }, 4500);
}

function stopAutoSlide() {
  if (autoSlideTimer) {
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
  }
}

function resetAutoSlide() {
  stopAutoSlide();
  startAutoSlide();
}

/* ===================================================
   SEARCH BAR TOGGLE
   =================================================== */
function toggleSearch() {
  const wrap = document.getElementById('search-bar-wrap');
  const input = document.getElementById('search-input');
  if (!wrap) return;
  const isOpen = wrap.classList.toggle('open');
  if (isOpen && input) {
    setTimeout(() => input.focus(), 100);
  }
}

// Search on Enter
document.addEventListener('keydown', (e) => {
  const input = document.getElementById('search-input');
  if (e.key === 'Enter' && document.activeElement === input) {
    const query = input.value.trim();
    if (query) {
      highlightSearchResults(query);
    }
  }
});

function highlightSearchResults(query) {
  // Scroll to menu section and visually highlight matched cards
  const menuSection = document.getElementById('menu');
  if (menuSection) {
    menuSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  // Close search bar
  const wrap = document.getElementById('search-bar-wrap');
  if (wrap) wrap.classList.remove('open');
}

/* ===================================================
   MOBILE MENU TOGGLE
   =================================================== */
function toggleMobileMenu() {
  const links = document.getElementById('navbar-links');
  const hamburger = document.getElementById('hamburger');
  if (!links || !hamburger) return;
  const isOpen = links.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  // Also inject toggle switch into mobile nav if needed
  injectMobileToggle(isOpen);
}

function injectMobileToggle(isOpen) {
  const links = document.getElementById('navbar-links');
  if (!links) return;

  const existing = document.getElementById('mobile-toggle-row');

  if (isOpen && !existing) {
    const row = document.createElement('div');
    row.id = 'mobile-toggle-row';
    row.style.cssText = `
      display: flex;
      background: #f0ebe3;
      border-radius: 999px;
      padding: 4px;
      gap: 2px;
      margin-bottom: 8px;
      position: relative;
    `;
    row.innerHTML = `
      <button onclick="setNavMode('delivery'); setMobileActiveToggle(this);"
        id="mob-toggle-delivery"
        style="flex:1;padding:10px 12px;border-radius:999px;font-size:0.82rem;font-weight:700;
               background:${orderMode==='delivery'?'#5a2d0c':'transparent'};
               color:${orderMode==='delivery'?'#fff':'#7a6e62'};
               border:none;cursor:pointer;transition:all 0.3s;font-family:inherit;">
        🛵 Delivery
      </button>
      <button onclick="setNavMode('dinein'); setMobileActiveToggle(this);"
        id="mob-toggle-dinein"
        style="flex:1;padding:10px 12px;border-radius:999px;font-size:0.82rem;font-weight:700;
               background:${orderMode==='dinein'?'#5a2d0c':'transparent'};
               color:${orderMode==='dinein'?'#fff':'#7a6e62'};
               border:none;cursor:pointer;transition:all 0.3s;font-family:inherit;">
        🍽️ Dine In
      </button>
    `;
    links.insertBefore(row, links.firstChild);
  } else if (!isOpen && existing) {
    existing.remove();
  }
}

function setMobileActiveToggle(clickedBtn) {
  const row = document.getElementById('mobile-toggle-row');
  if (!row) return;
  row.querySelectorAll('button').forEach(btn => {
    btn.style.background = 'transparent';
    btn.style.color = '#7a6e62';
  });
  clickedBtn.style.background = '#5a2d0c';
  clickedBtn.style.color = '#fff';
}

// Close mobile menu when a link is clicked
document.addEventListener('click', (e) => {
  const links = document.getElementById('navbar-links');
  const hamburger = document.getElementById('hamburger');
  const navbar = document.getElementById('navbar');
  if (!links || !hamburger || !navbar) return;
  if (!navbar.contains(e.target) && links.classList.contains('open')) {
    links.classList.remove('open');
    hamburger.classList.remove('open');
  }
});

/* ===================================================
   CART
   =================================================== */
function addToCart(btn) {
  cartCount++;

  // Update badge
  const badge = document.getElementById('cart-badge');
  if (badge) {
    badge.textContent = cartCount;
    badge.style.transform = 'scale(1.4)';
    setTimeout(() => { badge.style.transform = 'scale(1)'; }, 200);
  }

  // Animate button
  const originalText = btn.innerHTML;
  btn.style.background = '#22c55e';
  const isSmall = btn.classList.contains('small');
  btn.innerHTML = isSmall ? '✓' : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width:15px;height:15px"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg> Added!`;

  setTimeout(() => {
    btn.style.background = '';
    btn.innerHTML = originalText;
  }, 1500);

  // Show toast notification
  const name = btn.dataset.name || 'Item';
  const price = btn.dataset.price || '';
  showToast(`🛒 ${name} added to cart${price ? ' • ₹ ' + price : ''}`, 'success');
}

/* ===================================================
   TOAST NOTIFICATIONS
   =================================================== */
let toastContainer = null;

function getToastContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.style.cssText = `
      position: fixed;
      bottom: 28px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 99999;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      pointer-events: none;
    `;
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}

function showToast(message, type = 'info') {
  const container = getToastContainer();

  const toast = document.createElement('div');
  const colors = {
    success: { bg: '#22c55e', color: '#fff' },
    error:   { bg: '#ef4444', color: '#fff' },
    info:    { bg: '#5a2d0c', color: '#fff' },
  };
  const style = colors[type] || colors.info;

  toast.style.cssText = `
    background: ${style.bg};
    color: ${style.color};
    padding: 12px 24px;
    border-radius: 999px;
    font-size: 0.9rem;
    font-weight: 600;
    font-family: 'Inter', Arial, sans-serif;
    box-shadow: 0 8px 32px rgba(0,0,0,0.18);
    opacity: 0;
    transform: translateY(16px) scale(0.92);
    transition: all 0.35s cubic-bezier(0.4,0,0.2,1);
    pointer-events: none;
    white-space: nowrap;
  `;
  toast.textContent = message;
  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0) scale(1)';
    });
  });

  // Animate out and remove
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(16px) scale(0.92)';
    setTimeout(() => toast.remove(), 380);
  }, 2800);
}

/* ===================================================
   SMOOTH SCROLL for nav links
   =================================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--navbar-h')) || 76;
      const top = target.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top, behavior: 'smooth' });

      // Close mobile menu if open
      const links = document.getElementById('navbar-links');
      const hamburger = document.getElementById('hamburger');
      if (links && links.classList.contains('open')) {
        links.classList.remove('open');
        if (hamburger) hamburger.classList.remove('open');
      }
    }
  });
});

/* ===================================================
   SCROLL ANIMATIONS (Intersection Observer)
   =================================================== */
const observerOptions = {
  root: null,
  rootMargin: '0px 0px -60px 0px',
  threshold: 0.12,
};

const fadeInObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      fadeInObserver.unobserve(entry.target);
    }
  });
}, observerOptions);

// Inject fade-in CSS once
(function injectFadeCSS() {
  const style = document.createElement('style');
  style.textContent = `
    .fade-in {
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .fade-in.visible {
      opacity: 1;
      transform: translateY(0);
    }
    .fade-in-delay-1 { transition-delay: 0.1s; }
    .fade-in-delay-2 { transition-delay: 0.2s; }
    .fade-in-delay-3 { transition-delay: 0.3s; }
    .fade-in-delay-4 { transition-delay: 0.4s; }
    .fade-in-delay-5 { transition-delay: 0.5s; }
    .fade-in-delay-6 { transition-delay: 0.6s; }
    /* Cart badge smooth transition */
    .cart-badge {
      transition: transform 0.2s ease, background 0.2s ease;
    }
    /* Mobile nav toggle animation */
    .navbar-links {
      animation-duration: 0.25s;
    }
  `;
  document.head.appendChild(style);
})();

// Apply fade-in to elements after DOM ready
window.addEventListener('load', () => {
  const fadeTargets = [
    ...document.querySelectorAll('.menu-card'),
    ...document.querySelectorAll('.deal-card'),
    ...document.querySelectorAll('.deal-pill'),
    ...document.querySelectorAll('.section-header'),
    document.querySelector('.location-section'),
    document.querySelector('.app-promo'),
    document.querySelector('.mode-banner'),
  ].filter(Boolean);

  fadeTargets.forEach((el, i) => {
    el.classList.add('fade-in');
    const delay = Math.min(i % 6, 5);
    if (delay > 0) el.classList.add(`fade-in-delay-${delay}`);
    fadeInObserver.observe(el);
  });
});

/* ===================================================
   NAVBAR SCROLL SHRINK EFFECT
   =================================================== */
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  if (window.scrollY > 60) {
    navbar.style.boxShadow = '0 4px 28px rgba(90,45,12,0.14)';
    navbar.style.height    = '60px';
    document.documentElement.style.setProperty('--navbar-h', '60px');
  } else {
    navbar.style.boxShadow = '0 2px 20px rgba(90,45,12,0.1)';
    navbar.style.height    = '';
    document.documentElement.style.setProperty('--navbar-h', '76px');
  }
  // Keep toggle slider aligned after resize
  updateToggleSlider(orderMode);
}, { passive: true });

/* ===================================================
   LOCATION INPUT ENTER
   =================================================== */
const locationInput = document.getElementById('location-input');
if (locationInput) {
  locationInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = locationInput.value.trim();
      if (val) {
        showToast(`📍 Searching stores near "${val}"…`, 'info');
        locationInput.blur();
      }
    }
  });
}

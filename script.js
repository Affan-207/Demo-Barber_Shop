/**
 * L. NYEMBO BARBERSHOP — script.js
 * 
 * Handles:
 *  1. Scroll-based reveal animations via IntersectionObserver
 *  2. Sticky nav style switching (transparent → frosted, light ↔ dark bg)
 *  3. Parallax drift on hero SVG image
 *  4. Mobile hamburger menu
 *  5. Smooth "book now" / CTA hover micro-interactions (CSS handles most)
 */

/* ── 1. SCROLL REVEAL (IntersectionObserver) ──────────────── */
const revealElements = document.querySelectorAll(
  '.reveal-up, .reveal-left, .reveal-right, .reveal-scale'
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Un-observe after reveal — fire only once
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,        // element 12% in view → trigger
    rootMargin: '0px 0px -40px 0px'
  }
);

revealElements.forEach((el) => revealObserver.observe(el));


/* ── 2. STICKY NAV BEHAVIOUR ──────────────────────────────── */
const header   = document.getElementById('header');
const heroEl   = document.querySelector('.hero');

/**
 * Update header classes based on scroll position:
 *   - .scrolled   → frosted-glass effect (on dark sections)
 *   - .on-light   → swap to dark text (when over the cream hero)
 */
function updateHeader() {
  const scrollY      = window.scrollY;
  const heroBottom   = heroEl ? heroEl.getBoundingClientRect().bottom : 0;

  // Frosted bg once user has scrolled past 60px
  header.classList.toggle('scrolled', scrollY > 60);

  // Light mode when the hero/footer cream section is behind the nav
  const isOverLight = heroBottom > 0 || scrollY < 50;
  header.classList.toggle('on-light', isOverLight);
}

window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader(); // run once on load


/* ── 3. HERO SVG SUBTLE PARALLAX ─────────────────────────── */
const heroSvg = document.querySelector('.hero-tools-svg');

if (heroSvg && window.matchMedia('(min-width: 769px)').matches) {
  window.addEventListener('scroll', () => {
    const offset = window.scrollY;
    // Moves upward at 30% of scroll speed — classic parallax feel
    heroSvg.style.transform = `translateY(${offset * 0.18}px)`;
  }, { passive: true });
}


/* ── 4. MOBILE HAMBURGER MENU ─────────────────────────────── */
const hamburger = document.querySelector('.nav-hamburger');
const navLinks  = document.querySelector('.nav-links');
const navCta    = document.querySelector('.nav-cta');

if (hamburger) {
  let menuOpen = false;

  hamburger.addEventListener('click', () => {
    menuOpen = !menuOpen;

    // Toggle links visibility
    navLinks.style.display   = menuOpen ? 'flex' : '';
    navCta.style.display     = menuOpen ? 'flex' : '';

    if (menuOpen) {
      // Mobile dropdown layout
      navLinks.style.flexDirection  = 'column';
      navLinks.style.position       = 'fixed';
      navLinks.style.top            = '60px';
      navLinks.style.left           = '0';
      navLinks.style.width          = '100%';
      navLinks.style.background     = 'rgba(10,10,10,0.97)';
      navLinks.style.padding        = '1.5rem 2rem';
      navLinks.style.gap            = '1.5rem';
      navLinks.style.zIndex         = '850';

      navCta.style.position         = 'fixed';
      navCta.style.top              = `${60 + (navLinks.querySelectorAll('li').length * 50) + 24}px`;
      navCta.style.left             = '2rem';
      navCta.style.zIndex           = '850';
      navCta.style.background       = '#fff';
      navCta.style.color            = '#1a1a1a';
    } else {
      // Reset all styles
      ['flexDirection','position','top','left','width','background',
       'padding','gap','zIndex'].forEach(p => navLinks.style[p] = '');
      ['position','top','left','zIndex','background','color']
       .forEach(p => navCta.style[p] = '');
    }

    // Animate hamburger icon → X
    const spans = hamburger.querySelectorAll('span');
    if (menuOpen) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Close menu on nav link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menuOpen = false;
      hamburger.click();
    });
  });
}


/* ── 5. GALLERY STAGGER ENTRANCE ─────────────────────────── */
const galleryItems = document.querySelectorAll('.gallery-item');

const galleryObserver = new IntersectionObserver(
  (entries, obs) => {
    if (entries.some(e => e.isIntersecting)) {
      galleryItems.forEach((item, i) => {
        item.style.opacity   = '0';
        item.style.transform = 'translateY(30px)';
        item.style.transition = `opacity 0.6s ease ${i * 0.08}s, transform 0.6s ease ${i * 0.08}s`;

        // Small timeout so the transition actually fires
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            item.style.opacity   = '1';
            item.style.transform = 'translateY(0)';
          });
        });
      });
      galleryItems.forEach(item => obs.unobserve(item));
    }
  },
  { threshold: 0.1 }
);

if (galleryItems.length) galleryObserver.observe(galleryItems[0]);


/* ── 6. HERO TITLE LETTER ENTRANCE ───────────────────────── */
/**
 * Split hero title into individual <span> characters and
 * animate each one with a staggered slide+fade from below.
 * Duration: 0.5s ease-out. Stagger: 0.03s per char.
 */
const heroTitle = document.querySelector('.hero-title');

if (heroTitle) {
  const text = heroTitle.textContent;
  heroTitle.textContent = '';

  // Each character wrapped in a span
  [...text].forEach((char, i) => {
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.style.cssText = `
      display: inline-block;
      opacity: 0;
      transform: translateY(22px);
      transition: opacity 0.45s ease-out ${0.1 + i * 0.025}s,
                  transform 0.45s ease-out ${0.1 + i * 0.025}s;
    `;
    heroTitle.appendChild(span);
  });

  // Trigger on next paint
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      heroTitle.querySelectorAll('span').forEach(span => {
        span.style.opacity   = '1';
        span.style.transform = 'translateY(0)';
      });
    });
  });
}


/* ── 7. SMOOTH SCROLL FOR ANCHOR LINKS ───────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const headerOffset = 72;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ---- Appointment booking and Calendar Integration ---- */

const API_URL = "https://script.google.com/macros/s/AKfycbwDmzp9z0ErJStKLpNdT6HTeAtMnqOUOHJp08LNHmgpc3Rbg_cvhUSxyljd_4TxNv2n/exec";

const dateInput = document.getElementById("date");
const timeslotSelect = document.getElementById("timeslot-select");
const bookingForm = document.getElementById("booking-form");
const timeslotError = document.getElementById("timeslot-error");

// Prevent past-date selection
if (dateInput) {
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);
  dateInput.addEventListener('input', () => {
    dateInput.classList.toggle('has-value', !!dateInput.value);
  });
}

// Load available slots when date changes
if (dateInput) {
  dateInput.addEventListener("change", async function () {
    const dateValue = this.value;
    if (!dateValue) return;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "getSlots", date: dateValue })
      });
      const data = await response.json();

      if (timeslotSelect) {
        timeslotSelect.innerHTML = '<option value="">Select a time</option>';
        if (!data.slots || data.slots.length === 0) {
          timeslotSelect.innerHTML = '<option value="">No slots available</option>';
        } else {
          data.slots.forEach(slot => {
            const opt = document.createElement('option');
            opt.value = dateValue + 'T' + slot;
            opt.textContent = slot;
            timeslotSelect.appendChild(opt);
          });
        }
        timeslotSelect.style.display = 'block';
        if (timeslotError) timeslotError.style.display = 'none';
      }
    } catch (err) {
      console.error("Error fetching slots:", err);
      if (timeslotError) {
        timeslotError.textContent = 'Could not fetch available slots. Please try again.';
        timeslotError.style.display = 'block';
      }
    }
  });
}

// Validate slot and submit booking
if (bookingForm) {
  bookingForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    if (!timeslotSelect) return;
    const selected = timeslotSelect.value;
    if (!selected) {
      if (timeslotError) {
        timeslotError.textContent = 'Please select a time.';
        timeslotError.style.display = 'block';
      }
      return;
    }

    const [dateOnly, timeOnly] = selected.split('T');

    // 1️⃣ Check availability first
    try {
      const resp = await fetch(API_URL, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: 'checkSlot', date: dateOnly, slot: timeOnly })
      });
      const result = await resp.json();
      if (!result.available) {
        if (timeslotError) {
          timeslotError.textContent = 'That time has already been taken.';
          timeslotError.style.display = 'block';
        }
        return;
      }
    } catch (err) {
      console.error('Error checking slot:', err);
      if (timeslotError) {
        timeslotError.textContent = 'Could not verify availability. Please try again.';
        timeslotError.style.display = 'block';
      }
      return;
    }

    // 2️⃣ Book slot
    try {
      const bookingResp = await fetch(API_URL, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: 'bookSlot',
          date: dateOnly,
          slot: timeOnly,
          name: document.getElementById('name')?.value || "Client",
          phone: document.getElementById('phone')?.value || "",
          email: document.getElementById('email')?.value || "",
          service: document.getElementById('service')?.value || ""
        })
      });
      const bookingResult = await bookingResp.json();
      if (bookingResult.success) {
        alert('Your appointment has been booked!');
        bookingForm.reset();
        if (timeslotSelect) {
          timeslotSelect.style.display = 'none';
          timeslotSelect.innerHTML = '<option value="">Select a time</option>';
        }
      } else {
        alert('Unable to complete the booking: ' + (bookingResult.message || 'please try again'));
      }
    } catch (err) {
      console.error('Error booking slot:', err);
      alert('Network error while booking. Please try again later.');
    }
  });
}
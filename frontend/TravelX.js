/* ═══════════════════════════════════════════════════════════════
   TravelX Premium — JavaScript
   All original business logic preserved.
   Added: Toast system, scroll animations, navbar scroll,
          mobile nav, smooth UX improvements.
═══════════════════════════════════════════════════════════════ */

/* ─── Helpers ────────────────────────────────────────────────── */
const qs  = s => document.querySelector(s);
const qsa = s => Array.from(document.querySelectorAll(s));
const LS  = localStorage;
const API_URL= "https://travelx-y8pz.onrender.com/#"

/* ─── Toast Notification System ─────────────────────────────── */
function showToast(message, type = 'success', duration = 3500) {
  const container = qs('#toastContainer');
  if (!container) return;

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span>${escapeHTML(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

/* ─── Modal ──────────────────────────────────────────────────── */
function openModal(html) {
  qs('#modalContent').innerHTML = `
    <div class="modal-header">
      <button class="modal-close-btn" onclick="closeModal()" aria-label="Close">✕</button>
    </div>
    ${html}
  `;
  qs('#modal').style.display = 'flex';
  qs('#modal').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  qs('#modal').style.display = 'none';
  qs('#modal').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

/* ─── Login Modal ────────────────────────────────────────────── */
function openLogin() {
  qs('#loginModal').style.display = 'flex';
  qs('#loginModal').setAttribute('aria-hidden', 'false');
  qs('#loginEmail').value = '';
  qs('#loginPassword').value = '';
  document.body.style.overflow = 'hidden';
}
function closeLogin() {
  qs('#loginModal').style.display = 'none';
  qs('#loginModal').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function attemptLogin() {
  const email    = qs('#loginEmail').value.trim();
  const password = qs('#loginPassword').value;

  if (!email || !password) {
    showToast('Please enter your email and password', 'error');
    return;
  }

  fetch(`${API_URL}/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      LS.setItem('token', data.token);
      LS.setItem('tx_user', JSON.stringify(data.user));
      updateNavbar();
      closeLogin();
      showToast(`Welcome back, ${data.user.name}!`, 'success');
    } else {
      showToast(data.message || 'Invalid credentials. Please try again.', 'error');
    }
  })
  .catch(err => {
    console.error(err);
    showToast('Server error. Please try again later.', 'error');
  });
}

/* ─── Signup Modal ───────────────────────────────────────────── */
function openSignup() {
  qs('#signupModal').style.display = 'flex';
  qs('#signupModal').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeSignup() {
  qs('#signupModal').style.display = 'none';
  qs('#signupModal').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function doSignup() {
  const name     = qs('#signupName').value.trim();
  const email    = qs('#signupEmail').value.trim();
  const password = qs('#signupPassword').value;

  if (!name || !email || !password) {
    showToast('Please fill in all fields', 'error');
    return;
  }

  fetch(`${API_URL}/api/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  })
  .then(r => r.json())
  .then(d => {
    if (d.success) {
      showToast('Account created! Please login to continue.', 'success');
      closeSignup();
      openLogin();
    } else {
      showToast(d.message || 'User already exists. Try logging in.', 'error');
    }
  })
  .catch(err => {
    console.error(err);
    showToast('Server error. Please try again later.', 'error');
  });
}

/* ─── Navbar Auth State ──────────────────────────────────────── */
function updateNavbar() {
  const user = JSON.parse(LS.getItem('tx_user') || 'null');

  ['loginBtn', 'signupBtn'].forEach(id => {
    const el = qs('#' + id);
    if (el) el.style.display = user ? 'none' : '';
  });

  const mobileLoginBtn  = qs('#mobileLoginBtn');
  const mobileSignupBtn = qs('#mobileSignupBtn');
  const mobileUserInfo  = qs('#mobileUserInfo');
  if (mobileLoginBtn)  mobileLoginBtn.style.display  = user ? 'none' : '';
  if (mobileSignupBtn) mobileSignupBtn.style.display  = user ? 'none' : '';
  if (mobileUserInfo)  mobileUserInfo.style.display   = user ? 'flex' : 'none';

  const userInfoEl = qs('#userInfo');
  const userNameEl = qs('#userName');
  if (userInfoEl) userInfoEl.style.display = user ? 'inline-flex' : 'none';
  if (userNameEl && user) userNameEl.textContent = user.name;
}

function logout() {
  LS.removeItem('token');
  LS.removeItem('tx_user');
  updateNavbar();
  showToast('You have been logged out.', 'info');
}

/* ─── My Bookings ────────────────────────────────────────────── */
function showMyBookings() {
  const token = LS.getItem('token');
  if (!token) { showToast('Please login first', 'error'); return; }

  fetch(`${API_URL}/api/my-bookings`, {
    headers: { 'Authorization': 'Bearer ' + token }
  })
  .then(r => r.json())
  .then(data => {
    if (!data.success) { showToast(data.message, 'error'); return; }

    let html = '<h3>My Bookings</h3>';
    if (data.bookings.length === 0) {
      html += '<p class="small">No bookings found. Start exploring packages!</p>';
    } else {
      data.bookings.forEach(b => {
        html += `
          <div style="margin:12px 0;padding:16px;border:1px solid rgba(255,255,255,0.08);border-radius:12px;background:rgba(255,255,255,0.03)">
            <p><strong>Package:</strong> ${escapeHTML(b.destination)}</p>
            <p><strong>Date:</strong> ${escapeHTML(b.date)}</p>
            <p><strong>Email:</strong> ${escapeHTML(b.email)}</p>
          </div>`;
      });
    }
    html += `<div style="margin-top:16px;text-align:right"><button class="btn" onclick="closeModal()">Close</button></div>`;
    openModal(html);
  })
  .catch(err => {
    console.error(err);
    showToast('Failed to load bookings. Please try again.', 'error');
  });
}

/* ─── Search ─────────────────────────────────────────────────── */
function performSearch() {
  const from   = qs('#from').value || 'your city';
  const to     = qs('#to').value   || 'destination in India';
  const nights = qs('#nights').value;
  openModal(`
    <h3>Search Results</h3>
    <p class="small">${escapeHTML(from)} → <strong>${escapeHTML(to)}</strong> · ${escapeHTML(nights)} nights</p>
    <p class="small" style="margin-top:8px">Loading curated packages for your journey…</p>
    <div style="margin-top:16px;text-align:right">
      <button class="btn" onclick="closeModal()">Close</button>
    </div>
  `);
}

/* ─── Book Now ───────────────────────────────────────────────── */
function bookNow(pkg, student = false) {
  const token = LS.getItem('token');
  if (!token) {
    showToast('Please login to book a package', 'error');
    openLogin();
    return;
  }

  openModal(`
    <h3>Book — ${escapeHTML(pkg)}</h3>
    ${student ? '<p class="small" style="color:#f59e0b">✨ Student special pricing applied</p>' : ''}
    <div style="margin-top:16px">
      <input id="travName" placeholder="Traveler name" style="margin-bottom:4px">
      <input id="travEmail" placeholder="Email address" style="margin-bottom:4px">
      <div style="margin-top:12px;display:flex;gap:10px;justify-content:flex-end">
        <button class="btn ghost" onclick="closeModal()">Cancel</button>
        <button class="btn" onclick="confirmBooking('${encodeURIComponent(pkg)}', ${student})">Confirm Booking</button>
      </div>
    </div>
  `);
}

function confirmBooking(pkgEnc, student = false) {
  const name        = qs('#travName')?.value?.trim() || 'Guest';
  const destination = decodeURIComponent(pkgEnc);
  const date        = new Date().toISOString().slice(0, 10);
  const token       = LS.getItem('token');

  fetch(`${API_URL}/api/book`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify({ destination, date })
  })
  .then(r => r.json())
  .then(data => {
    if (!data.success) { showToast(data.message, 'error'); return; }

    closeModal();
    showToast('Booking confirmed!', 'success');
    openModal(`
      <h3>Booking Confirmed ✓</h3>
      <p><strong>Package:</strong> ${escapeHTML(destination)}</p>
      <p><strong>Traveler:</strong> ${escapeHTML(name)}</p>
      <p class="small">${student ? '✨ Student discount applied.' : '📧 Confirmation sent to your email.'}</p>
      <div style="margin-top:16px;text-align:right">
        <button class="btn" onclick="closeModal()">Done</button>
      </div>
    `);
  })
  .catch(err => {
    console.error(err);
    showToast('Booking failed. Please try again.', 'error');
  });
}

/* ─── Package Helpers ────────────────────────────────────────── */
function savePackage(pkg) {
  const list = JSON.parse(LS.getItem('tx_wishlist') || '[]');
  if (list.includes(pkg)) { showToast('Already saved to wishlist', 'info'); return; }
  list.push(pkg);
  LS.setItem('tx_wishlist', JSON.stringify(list));
  showToast('Saved to wishlist!', 'success');
}

function viewDetails(packageName) {
  openModal(`
    <h3>${escapeHTML(packageName)}</h3>
    <p class="small">This travel package includes comfortable accommodation, guided sightseeing, local transportation, and complete customer assistance throughout your journey.</p>
    <p class="small" style="margin-top:8px">TravelX ensures transparent pricing, safe arrangements, and well-organized itineraries. Detailed travel plans are shared after booking confirmation.</p>
    <div style="margin-top:16px;text-align:right">
      <button class="btn" onclick="closeModal()">Close</button>
    </div>
  `);
}

/* ─── Filter ─────────────────────────────────────────────────── */
function applyFilter(btn) {
  qsa('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const f = btn.dataset.filter;

  qsa('#featuredCards .dest-card').forEach(c => {
    const cat = c.getAttribute('data-category') || 'India';
    c.style.display = (f === 'All' || f === cat || (f !== 'All' && cat.includes(f))) ? '' : 'none';
  });
  qsa('.pkg-card').forEach(p => {
    const type = p.getAttribute('data-type') || 'India';
    const cat  = p.getAttribute('data-cat')  || '';
    const show = (f === 'All') || (f === type) || (f === cat);
    p.style.display = show ? '' : 'none';
  });
}

/* ─── Student Discount ───────────────────────────────────────── */
function applyStudentCode(pkgName) {
  openModal(`
    <h3>Student Discount</h3>
    <p class="small">Enter your student discount code for <strong>${escapeHTML(pkgName)}</strong></p>
    <div style="margin-top:12px">
      <input id="studentCodeInput" placeholder="Enter code (e.g. STUDENT50)" style="text-transform:uppercase">
    </div>
    <div style="margin-top:12px;display:flex;gap:10px;justify-content:flex-end">
      <button class="btn ghost" onclick="closeModal()">Cancel</button>
      <button class="btn" onclick="validateStudentCode()">Apply Code</button>
    </div>
  `);
}
function validateStudentCode() {
  const code = qs('#studentCodeInput')?.value?.trim()?.toUpperCase() || '';
  const valid = ['STUDENT50', 'TXSTU2025', 'KIET2026'];
  if (valid.includes(code)) {
    closeModal();
    showToast('Student discount applied! 🎉', 'success');
  } else {
    showToast('Invalid code. Try STUDENT50 or KIET2026', 'error');
  }
}

/* ─── Offer Popup ────────────────────────────────────────────── */
function redeemOffer() {
  dismissPopup();
  openModal(`
    <h3>Offer Applied ✓</h3>
    <p class="small">Code <strong>TXIND2000</strong> will be applied at checkout (₹2,000 off selected packages). Students may combine codes where noted.</p>
    <div style="margin-top:16px;text-align:right">
      <button class="btn" onclick="closeModal()">Got it</button>
    </div>
  `);
}
function dismissPopup() {
  LS.setItem('tx_popup_dismissed', '1');
  const wrap = qs('#popupWrap');
  if (wrap) { wrap.style.opacity = '0'; wrap.style.transform = 'translateY(20px)'; setTimeout(() => wrap.style.display = 'none', 300); }
}

/* ─── Route Guidance ─────────────────────────────────────────── */
function openRoute() {
  const from = encodeURIComponent(qs('#routeFrom')?.value || '');
  const to   = encodeURIComponent(qs('#routeTo')?.value  || '');
  if (!to) { showToast('Please enter a destination', 'error'); return; }
  window.open(`https://www.google.com/maps/dir/?api=1&origin=${from}&destination=${to}&travelmode=driving`, '_blank');
}
function openRouteFor(place) {
  const origin = prompt('Enter your origin city (leave blank to use current location in Google Maps):');
  const dest   = encodeURIComponent(place);
  window.open(`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin || '')}&destination=${dest}&travelmode=driving`, '_blank');
}

/* ─── Callback ───────────────────────────────────────────────── */
function requestCallback() {
  const name  = qs('#cbName')?.value?.trim()  || '';
  const phone = qs('#cbPhone')?.value?.trim() || '';
  if (!name || !phone) { showToast('Please enter your name and phone number', 'error'); return; }
  const req = JSON.parse(LS.getItem('tx_callbacks') || '[]');
  req.unshift({ name, phone, time: new Date().toISOString(), type: 'quick' });
  LS.setItem('tx_callbacks', JSON.stringify(req));
  qs('#cbName').value = '';
  qs('#cbPhone').value = '';
  showToast('Callback requested! Our team will reach out shortly.', 'success');
}
function requestCallback2() {
  const name  = qs('#cbName2')?.value?.trim()  || '';
  const phone = qs('#cbPhone2')?.value?.trim() || '';
  if (!name || !phone) { showToast('Please enter your name and phone number', 'error'); return; }
  const req = JSON.parse(LS.getItem('tx_callbacks') || '[]');
  req.unshift({ name, phone, time: new Date().toISOString(), type: 'contact' });
  LS.setItem('tx_callbacks', JSON.stringify(req));
  qs('#cbName2').value = '';
  qs('#cbPhone2').value = '';
  showToast('Callback requested! We\'ll be in touch.', 'success');
}

/* ─── Contact Form ───────────────────────────────────────────── */
function submitContact(e) {
  e.preventDefault();
  const name  = qs('#contactName')?.value?.trim()    || '';
  const email = qs('#contactEmail')?.value?.trim()   || '';
  const msg   = qs('#contactMessage')?.value?.trim() || '';
  if (!name || !email || !msg) { showToast('Please fill in all fields', 'error'); return; }
  const logs = JSON.parse(LS.getItem('tx_contacts') || '[]');
  logs.unshift({ name, email, msg, time: new Date().toISOString() });
  LS.setItem('tx_contacts', JSON.stringify(logs));
  qs('#contactForm').reset();
  showToast('Message sent! We\'ll respond within 2 hours.', 'success');
}

/* ─── Chat Widget ────────────────────────────────────────────── */
function toggleChat() {
  const win = qs('#chatWindow');
  if (!win) return;
  const isOpen = win.style.display === 'flex';
  win.style.display = isOpen ? 'none' : 'flex';
  if (!isOpen) renderChat();
}
function sendChat() {
  const input = qs('#chatInput');
  const text  = input?.value?.trim() || '';
  if (!text) return;
  const msgs = JSON.parse(LS.getItem('tx_chat') || '[]');
  msgs.push({ from: 'user', text, time: new Date().toISOString() });
  const botReplies = [
    'Thanks for reaching out! Our travel experts will respond shortly.',
    `Great question about "${text}"! Let me connect you with the right team.`,
    'We have some amazing packages for that! I\'ll have a specialist contact you.',
    'Got it! Please check our packages section or call +91 98765 43210 for immediate help.'
  ];
  msgs.push({ from: 'bot', text: botReplies[Math.floor(Math.random() * botReplies.length)], time: new Date().toISOString() });
  LS.setItem('tx_chat', JSON.stringify(msgs));
  input.value = '';
  renderChat();
}
function renderChat() {
  const body = qs('#chatBody');
  if (!body) return;
  const msgs = JSON.parse(LS.getItem('tx_chat') || '[]');
  body.innerHTML = '';
  msgs.slice(-30).forEach(m => {
    const d = document.createElement('div');
    if (m.from === 'user') {
      d.innerHTML = `
        <div style="display:flex;justify-content:flex-end;margin-bottom:2px">
          <div style="background:linear-gradient(135deg,#6C63FF,#8B5CF6);color:#fff;padding:9px 14px;border-radius:18px 18px 4px 18px;font-size:.875rem;max-width:85%;line-height:1.5">${escapeHTML(m.text)}</div>
        </div>
        <div style="text-align:right;font-size:.6875rem;color:rgba(255,255,255,.35);margin-bottom:8px">${new Date(m.time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div>`;
    } else {
      d.innerHTML = `
        <div style="display:flex;align-items:flex-end;gap:8px;margin-bottom:2px">
          <div style="width:28px;height:28px;background:linear-gradient(135deg,#6C63FF,#00C6FF);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.6875rem;font-weight:800;color:#fff;flex-shrink:0">TX</div>
          <div style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);padding:9px 14px;border-radius:18px 18px 18px 4px;font-size:.875rem;color:rgba(255,255,255,.85);max-width:85%;line-height:1.5">${escapeHTML(m.text)}</div>
        </div>
        <div style="font-size:.6875rem;color:rgba(255,255,255,.35);margin-left:36px;margin-bottom:8px">${new Date(m.time).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div>`;
    }
    body.appendChild(d);
  });
  body.scrollTop = body.scrollHeight;
}

/* ─── Utility ────────────────────────────────────────────────── */
function escapeHTML(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/* ─── Mobile Nav ─────────────────────────────────────────────── */
function toggleMobileNav() {
  const nav = qs('#mobileNav');
  if (!nav) return;
  const isOpen = nav.classList.contains('open');
  nav.classList.toggle('open', !isOpen);
  nav.setAttribute('aria-hidden', isOpen ? 'true' : 'false');
}
function closeMobileNav() {
  const nav = qs('#mobileNav');
  if (nav) { nav.classList.remove('open'); nav.setAttribute('aria-hidden', 'true'); }
}

/* ─── Navbar Scroll ──────────────────────────────────────────── */
window.addEventListener('scroll', () => {
  const header = qs('header');
  if (!header) return;
  header.classList.toggle('scrolled', window.scrollY > 60);
});

/* ─── Scroll Animations (Intersection Observer) ─────────────── */
(function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  qsa('[data-animate]').forEach(el => observer.observe(el));
})();

/* ─── Keyboard Accessibility ─────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
    closeLogin();
    closeSignup();
    closeMobileNav();
    qs('#popupWrap') && (qs('#popupWrap').style.display = 'none');
  }
});

/* ─── Click outside modals to close ─────────────────────────── */
[qs('#modal'), qs('#loginModal'), qs('#signupModal')].forEach(overlay => {
  if (!overlay) return;
  overlay.addEventListener('click', e => {
    if (e.target === overlay) {
      closeModal();
      closeLogin();
      closeSignup();
    }
  });
});

/* ─── Init ───────────────────────────────────────────────────── */
(function init() {
  updateNavbar();
  if (LS.getItem('tx_popup_dismissed')) {
    const wrap = qs('#popupWrap');
    if (wrap) wrap.style.display = 'none';
  }
  if (!LS.getItem('tx_chat')) {
    LS.setItem('tx_chat', JSON.stringify([{
      from: 'bot',
      text: 'Hello! Welcome to TravelX. Ask me about packages, student deals, or routes across India! 🇮🇳',
      time: new Date().toISOString()
    }]));
  }
})();

/* ===========================
   FORGE FITNESS — Full-Stack JS
   =========================== */

// --- API Base URL ---
const API_URL = '/api';

// --- Auth Utilities ---
function setToken(token) {
  localStorage.setItem('forge_token', token);
}

function getToken() {
  return localStorage.getItem('forge_token');
}

function removeToken() {
  localStorage.removeItem('forge_token');
}

async function fetchAPI(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }
  return data;
}

// --- Toast Notifications ---
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  setTimeout(() => {
    toast.className = 'toast';
  }, 3000);
}

// --- Modal Utilities ---
function openModal(type) {
  document.getElementById(`${type}-modal`).classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal(type) {
  document.getElementById(`${type}-modal`).classList.remove('active');
  document.body.style.overflow = '';
}

function switchModal(from, to) {
  closeModal(from);
  setTimeout(() => openModal(to), 300);
}

// --- Authentication UI ---
function updateNavForAuth() {
  const token = getToken();
  const navAuth = document.getElementById('nav-auth-buttons');
  const navUser = document.getElementById('nav-user-menu');
  const mobAuth = document.getElementById('mobile-auth-buttons');
  const mobUser = document.getElementById('mobile-user-menu');

  if (token) {
    if (navAuth) navAuth.style.display = 'none';
    if (navUser) navUser.style.display = 'flex';
    if (mobAuth) mobAuth.style.display = 'none';
    if (mobUser) mobUser.style.display = 'flex';
  } else {
    if (navAuth) navAuth.style.display = 'flex';
    if (navUser) navUser.style.display = 'none';
    if (mobAuth) mobAuth.style.display = 'flex';
    if (mobUser) mobUser.style.display = 'none';
  }
}

function logout() {
  removeToken();
  showToast('Logged out successfully', 'success');
  if (window.location.pathname.includes('dashboard')) {
    window.location.href = '/';
  } else {
    updateNavForAuth();
  }
}

// --- Landing Page Specific Logic ---
document.addEventListener('DOMContentLoaded', () => {
  // Update Nav based on Auth state
  updateNavForAuth();

  // Load dynamic data on landing page
  if (document.getElementById('classes-grid')) {
    loadLandingClasses();
    loadLandingTrainers();
  }

  // Bind Forms
  const loginForm = document.getElementById('login-form');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  const signupForm = document.getElementById('signup-form');
  if (signupForm) signupForm.addEventListener('submit', handleSignup);

  const contactForm = document.getElementById('contact-form');
  if (contactForm) contactForm.addEventListener('submit', handleContact);

  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) newsletterForm.addEventListener('submit', handleNewsletter);

  // --- Static Animations (from original script) ---
  setupLandingAnimations();
});

function setupLandingAnimations() {
  // Navbar scroll
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const handleNavScroll = () => {
      if (window.scrollY > 60) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
    };
    window.addEventListener('scroll', handleNavScroll);
    handleNavScroll();
  }

  // Mobile menu
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  const navOverlay = document.querySelector('.nav-overlay');

  if (hamburger) {
    const toggleMobileNav = () => {
      hamburger.classList.toggle('active');
      mobileNav.classList.toggle('open');
      navOverlay.classList.toggle('active');
      document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
    };
    hamburger.addEventListener('click', toggleMobileNav);
    navOverlay.addEventListener('click', toggleMobileNav);
    
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (mobileNav.classList.contains('open')) toggleMobileNav();
      });
    });
  }

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;
      e.preventDefault();
      const target = document.querySelector(targetId);
      if (target && navbar) {
        const navHeight = navbar.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  // Scroll reveal
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealElements.forEach((el, i) => {
      el.style.transitionDelay = `${i % 4 * 0.1}s`;
      revealObserver.observe(el);
    });
  }

  // Animated counters
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length > 0) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(counter => counterObserver.observe(counter));
  }

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 2000;
    const startTime = performance.now();
    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(update);
  }

  // Testimonials Carousel
  const track = document.querySelector('.testimonials-track');
  const dots = document.querySelectorAll('.testimonials-nav .dot');
  if (track && dots.length > 0) {
    let currentSlide = 0;
    const totalSlides = dots.length;
    let autoSlideInterval;
    function goToSlide(index) {
      currentSlide = index;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
    }
    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => { goToSlide(i); resetAutoSlide(); });
    });
    function nextSlide() { goToSlide((currentSlide + 1) % totalSlides); }
    function resetAutoSlide() {
      clearInterval(autoSlideInterval);
      autoSlideInterval = setInterval(nextSlide, 5000);
    }
    resetAutoSlide();
  }

  // Parallax Hero
  const heroSection = document.querySelector('.hero');
  const heroBg = document.querySelector('.hero-bg img');
  if (heroBg && heroSection) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      const heroHeight = heroSection.offsetHeight;
      if (scrolled < heroHeight) {
        heroBg.style.transform = `translateY(${scrolled * 0.3}px) scale(1.1)`;
      }
    });
  }

  // Class Filter Tabs
  const filterBtns = document.querySelectorAll('.classes-filter .filter-btn');
  if (filterBtns.length > 0 && !window.location.pathname.includes('dashboard')) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        const classCards = document.querySelectorAll('#classes-grid .class-card');
        classCards.forEach(card => {
          if (filter === 'all' || card.getAttribute('data-category') === filter) {
            card.style.display = 'block';
            card.style.animation = 'fadeInUp 0.5s ease forwards';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }
}

// --- Auth Handlers ---
async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('login-submit-btn');
  const errorDiv = document.getElementById('login-error');
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    btn.textContent = 'Logging in...';
    btn.disabled = true;
    errorDiv.style.display = 'none';

    const res = await fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    setToken(res.token);
    closeModal('login');
    showToast('Logged in successfully!', 'success');
    updateNavForAuth();
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = 'block';
  } finally {
    btn.textContent = 'Log In';
    btn.disabled = false;
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const btn = document.getElementById('signup-submit-btn');
  const errorDiv = document.getElementById('signup-error');
  const name = document.getElementById('signup-name').value;
  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  const confirm = document.getElementById('signup-confirm').value;

  if (password !== confirm) {
    errorDiv.textContent = 'Passwords do not match.';
    errorDiv.style.display = 'block';
    return;
  }

  try {
    btn.textContent = 'Creating account...';
    btn.disabled = true;
    errorDiv.style.display = 'none';

    const res = await fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });

    setToken(res.token);
    closeModal('signup');
    showToast('Account created successfully!', 'success');
    updateNavForAuth();
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = 'block';
  } finally {
    btn.textContent = 'Create Account';
    btn.disabled = false;
  }
}

// --- Data Loaders (Landing Page) ---
async function loadLandingClasses() {
  try {
    const data = await fetchAPI('/classes');
    const grid = document.getElementById('classes-grid');
    grid.innerHTML = data.classes.map(c => `
      <div class="class-card reveal" data-category="${c.category}">
        <img src="${c.image}" alt="${c.name}" style="${c.image_style}">
        <div class="card-overlay">
          <div class="card-meta">
            <span class="card-tag difficulty">${c.difficulty}</span>
            <span class="card-tag duration">${c.duration} min</span>
          </div>
          <h3>${c.name}</h3>
          <p>${c.description}</p>
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('Error loading classes:', err);
  }
}

async function loadLandingTrainers() {
  try {
    const data = await fetchAPI('/trainers');
    const grid = document.getElementById('trainers-grid');
    grid.innerHTML = data.trainers.map(t => `
      <div class="trainer-card reveal">
        <div class="trainer-avatar">
          <img src="${t.image}" alt="${t.name}" style="object-position: ${t.image_position};">
        </div>
        <h3>${t.name}</h3>
        <p class="trainer-role">${t.specialty}</p>
        <div class="trainer-socials">
          <a href="${t.instagram}" aria-label="Instagram">📷</a>
          <a href="${t.twitter}" aria-label="Twitter">🐦</a>
          <a href="#" aria-label="LinkedIn">💼</a>
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('Error loading trainers:', err);
  }
}

async function handleContact(e) {
  e.preventDefault();
  const btn = document.getElementById('contact-submit-btn');
  try {
    btn.innerHTML = 'Sending...';
    btn.disabled = true;

    await fetchAPI('/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: document.getElementById('contact-name').value,
        email: document.getElementById('contact-email').value,
        subject: document.getElementById('contact-subject').value,
        message: document.getElementById('contact-message').value
      })
    });

    document.getElementById('contact-form').reset();
    showToast('Message sent successfully!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.innerHTML = `Send Message <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`;
    btn.disabled = false;
  }
}

async function handleNewsletter(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  const input = e.target.querySelector('input');
  const original = btn.textContent;
  btn.textContent = 'Subscribing...';
  
  try {
    await fetchAPI('/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email: input.value })
    });
    btn.textContent = 'Subscribed!';
    showToast('Thanks for subscribing!', 'success');
  } catch (err) {
    showToast('Subscription failed.', 'error');
  } finally {
    setTimeout(() => {
      btn.textContent = original;
      input.value = '';
    }, 2000);
  }
}

// ===========================
// DASHBOARD LOGIC
// ===========================

let currentUser = null;

async function initDashboard() {
  try {
    const data = await fetchAPI('/auth/me');
    currentUser = data.user;
    
    // Set user info
    document.getElementById('dash-name').textContent = currentUser.name.split(' ')[0];
    document.getElementById('dash-user-name').textContent = currentUser.name;
    document.getElementById('dash-plan-name').textContent = currentUser.membership.toUpperCase();
    
    // Profile form
    document.getElementById('profile-name').value = currentUser.name;
    document.getElementById('profile-email').value = currentUser.email;
    document.getElementById('profile-phone').value = currentUser.phone || '';
    document.getElementById('profile-membership').value = currentUser.membership.toUpperCase();

    // Stats
    document.getElementById('stat-membership').textContent = currentUser.membership.charAt(0).toUpperCase() + currentUser.membership.slice(1);
    const date = new Date(currentUser.joined_at);
    document.getElementById('stat-member-since').textContent = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    // Mark current membership
    document.querySelectorAll('.membership-option').forEach(el => el.classList.remove('active'));
    document.getElementById(`plan-${currentUser.membership}`).classList.add('active');

    // Load data
    await loadDashboardBookings();
    await loadDashboardClasses();
    
    // Update booking count stat
    const dataProfile = await fetchAPI('/members/profile');
    document.getElementById('stat-total-bookings').textContent = dataProfile.user.total_bookings;

  } catch (err) {
    if (err.message.includes('token') || err.message.includes('Access denied')) {
      logout();
    } else {
      showToast(err.message, 'error');
    }
  }
}

function switchDashTab(tabId) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.dash-panel').forEach(p => p.classList.remove('active'));
  
  document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
  document.getElementById(`panel-${tabId}`).classList.add('active');
}

async function loadDashboardBookings() {
  try {
    const data = await fetchAPI('/bookings');
    const overviewList = document.getElementById('overview-bookings');
    const fullList = document.getElementById('bookings-list');
    
    if (data.bookings.length === 0) {
      const empty = `<p class="empty-state">You don't have any upcoming classes booked yet.</p>`;
      overviewList.innerHTML = empty;
      fullList.innerHTML = empty;
      return;
    }

    const html = data.bookings.map(b => `
      <div class="booking-item">
        <div class="booking-info">
          <div class="booking-icon">💪</div>
          <div class="booking-details">
            <h4>${b.class_name}</h4>
            <p>with ${b.trainer_name || 'Staff'}</p>
          </div>
        </div>
        <div class="booking-meta">
          <div class="booking-schedule">
            <div class="day">${b.schedule_day}</div>
            <div class="time">${b.schedule_time}</div>
          </div>
          <button class="btn-cancel" onclick="cancelBooking(${b.id})">Cancel</button>
        </div>
      </div>
    `).join('');

    overviewList.innerHTML = data.bookings.slice(0, 3).map(b => `
      <div class="booking-item" style="padding: 16px;">
        <div class="booking-info">
          <div class="booking-icon" style="width:36px;height:36px;font-size:1rem;">💪</div>
          <div class="booking-details">
            <h4 style="font-size:0.9rem;">${b.class_name}</h4>
            <p style="font-size:0.75rem;">${b.schedule_day} at ${b.schedule_time}</p>
          </div>
        </div>
      </div>
    `).join('');
    
    fullList.innerHTML = html;
  } catch (err) {
    console.error('Error loading bookings:', err);
  }
}

async function loadDashboardClasses() {
  try {
    const data = await fetchAPI('/classes');
    const grid = document.getElementById('browse-classes');
    
    document.getElementById('stat-classes-available').textContent = data.classes.length;

    grid.innerHTML = data.classes.map(c => `
      <div class="browse-card" data-category="${c.category}">
        <div class="browse-card-header">
          <h4>${c.name}</h4>
          <span class="category-tag">${c.category}</span>
        </div>
        <p>${c.description}</p>
        <div class="browse-card-footer">
          <div class="browse-card-meta">
            <span>📅 ${c.schedule_day}</span>
            <span>⏰ ${c.schedule_time}</span>
            <span>👤 ${c.spots_remaining} left</span>
          </div>
          ${c.is_booked ? 
            `<button class="btn-booked" disabled>✓ Booked</button>` :
            (c.spots_remaining <= 0 ? 
              `<button class="btn-booked" style="color:#ff4d4d;background:rgba(255,77,77,0.1);border-color:rgba(255,77,77,0.2)" disabled>Full</button>` :
              `<button class="btn-book" onclick="bookClass(${c.id}, this)">Book Now</button>`
            )
          }
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('Error loading classes:', err);
  }
}

function filterDashClasses(category, btn) {
  document.querySelectorAll('.classes-filter .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  document.querySelectorAll('.browse-card').forEach(card => {
    if (category === 'all' || card.getAttribute('data-category') === category) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}

async function bookClass(classId, btn) {
  try {
    const orig = btn.textContent;
    btn.textContent = 'Booking...';
    btn.disabled = true;

    await fetchAPI(`/classes/${classId}/book`, { method: 'POST' });
    showToast('Class booked successfully!', 'success');
    
    // Refresh data
    await loadDashboardBookings();
    await loadDashboardClasses();
    
    const dataProfile = await fetchAPI('/members/profile');
    document.getElementById('stat-total-bookings').textContent = dataProfile.user.total_bookings;
  } catch (err) {
    showToast(err.message, 'error');
    btn.textContent = 'Book Now';
    btn.disabled = false;
  }
}

async function cancelBooking(bookingId) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;
  
  try {
    await fetchAPI(`/bookings/${bookingId}`, { method: 'DELETE' });
    showToast('Booking cancelled.', 'success');
    
    // Refresh data
    await loadDashboardBookings();
    await loadDashboardClasses();
    
    const dataProfile = await fetchAPI('/members/profile');
    document.getElementById('stat-total-bookings').textContent = dataProfile.user.total_bookings;
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleProfileUpdate(e) {
  e.preventDefault();
  const name = document.getElementById('profile-name').value;
  const phone = document.getElementById('profile-phone').value;
  const btn = e.target.querySelector('button');

  try {
    btn.textContent = 'Saving...';
    btn.disabled = true;

    const data = await fetchAPI('/members/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, phone })
    });

    currentUser = data.user;
    document.getElementById('dash-name').textContent = currentUser.name.split(' ')[0];
    document.getElementById('dash-user-name').textContent = currentUser.name;
    
    showToast('Profile updated successfully!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.textContent = 'Save Changes';
    btn.disabled = false;
  }
}

function selectPlan(plan) {
  // If on landing page and not logged in, prompt signup
  if (!getToken()) {
    openModal('signup');
    return;
  }
  // If on landing page but logged in, redirect to dashboard
  if (!window.location.pathname.includes('dashboard')) {
    window.location.href = '/dashboard';
    return;
  }
  
  // If on dashboard, change membership
  changeMembership(plan);
}

async function changeMembership(plan) {
  try {
    await fetchAPI('/members/membership', {
      method: 'PUT',
      body: JSON.stringify({ plan })
    });

    currentUser.membership = plan;
    document.getElementById('dash-plan-name').textContent = plan.toUpperCase();
    document.getElementById('stat-membership').textContent = plan.charAt(0).toUpperCase() + plan.slice(1);
    document.getElementById('profile-membership').value = plan.toUpperCase();
    
    document.querySelectorAll('.membership-option').forEach(el => el.classList.remove('active'));
    document.getElementById(`plan-${plan}`).classList.add('active');

    showToast(`Membership updated to ${plan.toUpperCase()}!`, 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// --- BMI Calculator ---
function calculateBMI(e) {
  e.preventDefault();
  const height = parseFloat(document.getElementById('bmi-height').value) / 100;
  const weight = parseFloat(document.getElementById('bmi-weight').value);
  
  if (height > 0 && weight > 0) {
    const bmi = (weight / (height * height)).toFixed(1);
    
    let category = '';
    let color = '';
    
    if (bmi < 18.5) {
      category = 'Underweight';
      color = '#ffb400';
    } else if (bmi >= 18.5 && bmi <= 24.9) {
      category = 'Normal Weight';
      color = '#00cc66';
    } else if (bmi >= 25 && bmi <= 29.9) {
      category = 'Overweight';
      color = '#ff4d00';
    } else {
      category = 'Obese';
      color = '#ff0844';
    }
    
    document.getElementById('bmi-value').textContent = bmi;
    document.getElementById('bmi-value').style.color = color;
    document.getElementById('bmi-category').textContent = category;
    
    document.getElementById('bmi-result').style.display = 'block';
  }
}

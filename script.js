// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', isOpen);
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// Menu category tabs
const tabs = document.querySelectorAll('.menu-tab');
const panels = document.querySelectorAll('[data-cat-panel]');
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const cat = tab.dataset.cat;
    panels.forEach(panel => {
      panel.hidden = panel.dataset.catPanel !== cat;
    });
  });
});

// Scroll reveal
const revealTargets = document.querySelectorAll(
  '.menu-item, .about-copy, .about-media, .gallery-item, .review-card, .contact-info, .contact-form'
);
revealTargets.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealTargets.forEach(el => observer.observe(el));

// Sticky header shrink + back-to-top button + active nav link on scroll
const siteHeader = document.querySelector('.site-header');
const backToTop = document.getElementById('backToTop');
const sections = document.querySelectorAll('main section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

function onScroll() {
  const scrolled = window.scrollY > 40;
  siteHeader.classList.toggle('scrolled', scrolled);
  backToTop.classList.toggle('show', window.scrollY > 500);

  let current = '';
  sections.forEach(section => {
    const top = section.offsetTop - 120;
    if (window.scrollY >= top) current = section.id;
  });
  navAnchors.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Contact form — posts to the backend (server/server.js) at /api/contact
const form = document.getElementById('contactForm');
const formNote = document.getElementById('formNote');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = form.name.value.trim();
  const phone = form.phone.value.trim();
  const message = form.message.value.trim();
  if (!name || !phone || !message) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  formNote.textContent = 'Sending...';
  formNote.className = 'form-note';

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, message }),
    });
    const data = await res.json();

    if (res.ok && data.ok) {
      formNote.textContent = data.message || `Thanks, ${name}! We'll get back to you soon.`;
      formNote.classList.add('form-note-success');
      form.reset();
    } else {
      formNote.textContent = data.error || 'Something went wrong. Please try again.';
      formNote.classList.add('form-note-error');
    }
  } catch (err) {
    // Server not running (e.g. viewing index.html directly without `npm start`)
    formNote.textContent = "Couldn't reach the server. Run the backend (see README) and try again.";
    formNote.classList.add('form-note-error');
  } finally {
    submitBtn.disabled = false;
  }
});

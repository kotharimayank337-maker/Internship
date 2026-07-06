// ---------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------
// Point this at your running backend. Defaults to localhost:5000,
// which matches backend/.env.example's PORT.
const API_BASE = window.PORTFOLIO_API_BASE || 'http://localhost:5000/api';

// ---------------------------------------------------------------
// Small fetch helper
// ---------------------------------------------------------------
async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`GET ${path} failed (${res.status})`);
  return res.json();
}

async function apiPost(path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `POST ${path} failed (${res.status})`);
  return data;
}

// ---------------------------------------------------------------
// API status indicator
// ---------------------------------------------------------------
async function checkApiStatus() {
  const chip = document.getElementById('api-status');
  const text = document.getElementById('api-status-text');
  const tbStatus = document.getElementById('tb-status');
  try {
    const health = await apiGet('/health');
    chip.classList.add('is-ok');
    text.textContent = `API online · ${health.dataStore}`;
    if (tbStatus) tbStatus.textContent = `LIVE (${health.dataStore})`;
  } catch (err) {
    chip.classList.add('is-down');
    text.textContent = 'API offline';
    if (tbStatus) tbStatus.textContent = 'OFFLINE';
  }
}

// ---------------------------------------------------------------
// Projects
// ---------------------------------------------------------------
let allProjects = [];
let activeFilter = 'all';

function renderProjects() {
  const grid = document.getElementById('project-grid');
  const filtered = activeFilter === 'all'
    ? allProjects
    : allProjects.filter((p) => p.category === activeFilter);

  if (!filtered.length) {
    grid.innerHTML = '<p class="empty-note">No projects in this category yet.</p>';
    return;
  }

  grid.innerHTML = filtered
    .map((p, i) => `
      <article class="project-card">
        ${p.featured ? '<span class="p-featured-badge">★ FEATURED</span>' : ''}
        <span class="p-index">${String(i + 1).padStart(2, '0')} / ${p.year || ''}</span>
        <h3>${escapeHtml(p.title)}</h3>
        <p class="p-summary">${escapeHtml(p.summary)}</p>
        <div class="p-stack">${(p.stack || []).map((s) => `<span>${escapeHtml(s)}</span>`).join('')}</div>
        <div class="p-links">
          ${p.liveUrl ? `<a href="${escapeAttr(p.liveUrl)}" target="_blank" rel="noopener">Live ↗</a>` : ''}
          ${p.repoUrl ? `<a href="${escapeAttr(p.repoUrl)}" target="_blank" rel="noopener">Source ↗</a>` : ''}
        </div>
      </article>
    `)
    .join('');
}

async function loadProjects() {
  const grid = document.getElementById('project-grid');
  try {
    allProjects = await apiGet('/projects');
    renderProjects();
  } catch (err) {
    grid.innerHTML = `<p class="error-note">Couldn't load projects — is the backend running at ${API_BASE}?</p>`;
  }
}

function setupFilters() {
  const row = document.getElementById('project-filters');
  row.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    row.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-active', c === btn));
    renderProjects();
  });
}

// ---------------------------------------------------------------
// Skills
// ---------------------------------------------------------------
const CATEGORY_LABELS = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Database',
  devops: 'DevOps & Tooling',
  tools: 'Tools',
  other: 'Other',
};

async function loadSkills() {
  const container = document.getElementById('skills-columns');
  try {
    const skills = await apiGet('/skills');
    if (!skills.length) {
      container.innerHTML = '<p class="empty-note">No skills listed yet.</p>';
      return;
    }
    const groups = {};
    skills.forEach((s) => {
      const key = s.category || 'other';
      groups[key] = groups[key] || [];
      groups[key].push(s);
    });

    container.innerHTML = Object.entries(groups)
      .map(([category, items]) => `
        <div class="skill-group">
          <h4>${CATEGORY_LABELS[category] || category}</h4>
          ${items.map((s) => `
            <div class="skill-row">
              <span class="skill-name">${escapeHtml(s.name)}</span>
              <div class="skill-bar"><span style="width:${(s.level / 5) * 100}%"></span></div>
            </div>
          `).join('')}
        </div>
      `)
      .join('');
  } catch (err) {
    container.innerHTML = `<p class="error-note">Couldn't load skills — is the backend running at ${API_BASE}?</p>`;
  }
}

// ---------------------------------------------------------------
// Contact form
// ---------------------------------------------------------------
function setupContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('contact-status');
  const submitBtn = document.getElementById('contact-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    try {
      const res = await apiPost('/contact', payload);
      statusEl.textContent = res.message || 'Message sent — thank you!';
      statusEl.classList.add('is-ok');
      form.reset();
    } catch (err) {
      statusEl.textContent = err.message || 'Something went wrong. Please try again.';
      statusEl.classList.add('is-error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send message';
    }
  });
}

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function escapeAttr(str = '') {
  return escapeHtml(str).replace(/'/g, '&#39;');
}

// ---------------------------------------------------------------
// Init
// ---------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  checkApiStatus();
  loadProjects();
  loadSkills();
  setupFilters();
  setupContactForm();
});

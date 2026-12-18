import { profile, projects } from './content.js';

document.documentElement.classList.add('js');

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}" /></svg>`;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[character]);
const grid = $('#projects-grid');

// The practice example uses authored replies and feedback. No learner data or API calls.
const replies = [
  { line: 'Let me show you our premium plan.', feedback: 'You moved to pricing before learning why the first tool failed. Ask what got in the team’s way.' },
  { line: 'What stopped your team from using it?', feedback: 'Good discovery question. Give the buyer time to explain, then use their answer to decide what to demonstrate.' },
  { line: 'Our tool is much easier to use.', feedback: 'Ease of use is a guess. The issue could have been training, time or integration. Ask for an example first.' },
];

function featuredMentor(project) {
  return `<article class="project-card feature">
    <div class="feature-copy">
      <p class="project-category">Voice AI · LMES Academy</p>
      <h3>${escapeHtml(project.name)}</h3>
      <p>I lead the team building a practice room for sales calls. Reps rehearse with a voice agent or a peer, then review feedback for each stage of the conversation.</p>
      <button class="case-link" data-project="ai-mentor" aria-label="Explore AI Mentor">Read the case study ${icon('up-right')}</button>
    </div>
    <div class="practice">
      <p class="sample-label">Scripted roleplay and feedback</p>
      <blockquote>“We tried a similar tool last year. Nobody on my team used it.”</blockquote>
      <fieldset>
        <legend>How would you respond?</legend>
        ${replies.map(({line}, i) => `<button data-reply="${i}" aria-pressed="false">${line}</button>`).join('')}
      </fieldset>
      <p class="coach" aria-live="polite"></p>
    </div>
  </article>`;
}

grid.innerHTML = projects.map(project => {
  if (project.id === 'ai-mentor') return featuredMentor(project);
  return `<article class="project-card entry">
    <div class="project-identity">
      <h3>${escapeHtml(project.name)}</h3>
      <p class="tech-line">${project.stack.slice(0,3).map(escapeHtml).join(' · ')}</p>
    </div>
    <p class="project-summary">${escapeHtml(project.summary)}</p>
    <button class="project-open" data-project="${project.id}" aria-label="Explore ${escapeHtml(project.name)}">${icon('up-right')}</button>
  </article>`;
}).join('');

const choices = $$('[data-reply]', grid);
choices.forEach(choice => choice.addEventListener('click', () => {
  choices.forEach(item => item.setAttribute('aria-pressed', String(item === choice)));
  $('.coach', grid).textContent = replies[Number(choice.dataset.reply)].feedback;
}));

// Native dialogs retain keyboard focus and restore it to their opener on close.
const projectDialog = $('#project-dialog');
let lastDialogTrigger = null;
let returnHash = location.hash;

function openDialog(dialog, trigger) {
  lastDialogTrigger = trigger || document.activeElement;
  dialog.showModal();
  document.body.classList.add('modal-open');
  dialog.scrollTop = 0;
  $('.dialog-close', dialog).focus({ preventScroll: true });
}

$('.dialog-close', projectDialog).addEventListener('click', () => projectDialog.close());
projectDialog.addEventListener('click', event => {
  if (event.target !== projectDialog) return;
  const bounds = projectDialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) projectDialog.close();
});
projectDialog.addEventListener('close', () => {
  document.body.classList.remove('modal-open');
  const url = new URL(location.href);
  if (url.searchParams.has('project')) {
    url.searchParams.delete('project');
    url.hash = returnHash;
    history.replaceState(history.state, '', url);
  }
  if (lastDialogTrigger?.isConnected) lastDialogTrigger.focus({ preventScroll: true });
});

function projectUrlLink(url, label) {
  if (!url) return '';
  try {
    const validated = new URL(url);
    if (validated.protocol !== 'https:') return '';
    return `<a class="button button-ghost" href="${escapeHtml(validated.href)}" target="_blank" rel="noopener noreferrer">${label} ${icon('up-right')}</a>`;
  } catch { return ''; }
}

// Case links work on static hosts and survive reloads without a routing library.
function caseURL(id) {
  const url = new URL(location.href);
  url.searchParams.set('project', id);
  url.hash = '';
  return url;
}

const transcriptViews = [
  {
    label: 'As spoken',
    text: '<span lang="ta">நாளைக்கு</span> <mark>meeting link</mark> <span lang="ta">அனுப்ப முடியுமா?</span>',
    note: 'The speaker switches to English for two words, then finishes the question in Tamil.',
  },
  {
    label: 'Romanized',
    text: '<span lang="ta-Latn">Naalaikku</span> <mark>meeting link</mark> <span lang="ta-Latn">anuppa mudiyumaa?</span>',
    note: 'The sounds are the same. Writing Tamil in Latin letters introduces spelling variations that complicate evaluation.',
  },
  {
    label: 'English',
    text: 'Can you send the <mark>meeting link</mark> tomorrow?',
    note: 'Translation preserves the request but loses the language switch. A transcript should preserve what the caller said.',
  },
];

function transcriptExample() {
  return `<div class="transcript">
    <p class="sample-label">Illustrative example</p>
    <div aria-live="polite" aria-atomic="true">
      <p class="utterance">${transcriptViews[0].text}</p>
      <p class="explanation">${transcriptViews[0].note}</p>
    </div>
    <div class="versions" role="group" aria-label="Compare the sentence">
      ${transcriptViews.map((view, i) => `<button data-version="${i}" aria-pressed="${i === 0}">${view.label}</button>`).join('')}
    </div>
  </div>`;
}

const copyLink = $('.copy-case');
copyLink.addEventListener('click', async () => {
  const href = caseURL(projectDialog.dataset.id).href;
  try {
    await navigator.clipboard.writeText(href);
    copyLink.textContent = 'Copied';
  } catch {
    const input = $('.case-url');
    input.value = href;
    input.hidden = false;
    input.select();
  }
});

const incoming = projects.find(item => item.id === new URL(location.href).searchParams.get('project'));
if (incoming) {
  const opener = $(`[data-project="${incoming.id}"]`, grid);
  opener.scrollIntoView({ behavior: 'instant', block: 'center' });
  renderProjectDetails(incoming);
  openDialog(projectDialog, opener);
}

function renderProjectDetails(project) {
  if (!projectDialog.open) returnHash = location.hash;
  projectDialog.dataset.id = project.id;
  copyLink.textContent = 'Copy link';
  $('.case-url').hidden = true;
  history.replaceState(history.state, '', caseURL(project.id));
  const index = projects.indexOf(project);
  const previous = projects[(index + projects.length - 1) % projects.length];
  const next = projects[(index + 1) % projects.length];
  $('#dialog-position').textContent = `${project.number} / 0${projects.length}`;
  $('#project-dialog-content').innerHTML = `
    <div class="dialog-hero">
      <header class="case-heading">
        <div>
          <p class="project-category">${escapeHtml(project.category)}</p>
          <h2 id="project-dialog-title" tabindex="-1">${escapeHtml(project.name)}</h2>
        </div>

      </header>
      <p class="dialog-description">${escapeHtml(project.description)}</p>
      ${project.id === 'stt-tamil' ? transcriptExample() : ''}
      <dl class="dialog-meta"><div><dt>Context</dt><dd>${escapeHtml(project.context)}</dd></div><div><dt>My focus</dt><dd>${escapeHtml(project.role)}</dd></div></dl>
    </div>
    <section class="case-section"><h3>The problem</h3><p>${escapeHtml(project.challenge)}</p></section>
    <section class="case-section"><h3>The approach</h3><p>${escapeHtml(project.approach)}</p></section>
    <section class="case-section"><h3>What went into it</h3><ul>${project.highlights.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>
    <ul class="project-stack" aria-label="Technologies">${project.stack.map(tech => `<li>${escapeHtml(tech)}</li>`).join('')}</ul>
    <p class="case-takeaway">${escapeHtml(project.takeaway)}</p>
    <div class="dialog-actions"><a class="button button-primary" href="mailto:${profile.email}?subject=${encodeURIComponent(`Let's build something like ${project.name}`)}">Discuss a similar project ${icon('up-right')}</a>${projectUrlLink(project.liveUrl, 'Visit project')}${projectUrlLink(project.sourceUrl, 'View source')}</div>
    <nav class="case-navigation" aria-label="Browse case studies"><button data-case="${previous.id}" aria-label="Previous project, ${escapeHtml(previous.name)}"><span>← Previous</span><strong>${escapeHtml(previous.name)}</strong></button><button data-case="${next.id}" aria-label="Next project, ${escapeHtml(next.name)}"><span>Next →</span><strong>${escapeHtml(next.name)}</strong></button></nav>`;
}

$('main').addEventListener('click', event => {
  const trigger = event.target.closest('[data-project]');
  if (!trigger) return;
  const project = projects.find(item => item.id === trigger.dataset.project);
  if (!project) return;
  renderProjectDetails(project);
  openDialog(projectDialog, trigger);
});

projectDialog.addEventListener('click', event => {
  const version = event.target.closest('[data-version]');
  if (version) {
    const view = transcriptViews[Number(version.dataset.version)];
    $$('.versions button').forEach(item => item.setAttribute('aria-pressed', String(item === version)));
    $('.utterance').innerHTML = view.text;
    $('.explanation').textContent = view.note;
    return;
  }
  const trigger = event.target.closest('[data-case]');
  if (!trigger) return;
  const project = projects.find(item => item.id === trigger.dataset.case);
  if (!project) return;
  renderProjectDetails(project);
  projectDialog.scrollTop = 0;
  $('#project-dialog-title').focus({ preventScroll: true });
});

// Mobile navigation remains a normal set of links; Escape closes the disclosure.
const menuToggle = $('.menu-toggle');
const mobileNav = $('#mobile-nav');
function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileNav.classList.toggle('is-open', open);
  mobileNav.inert = !open;
}
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
$$('a', mobileNav).forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) setMenu(false);
});
window.matchMedia('(min-width: 721px)').addEventListener('change', event => {
  if (event.matches) setMenu(false);
});

// Explicit theme choice persists; storage restrictions never prevent navigation.
const themeButton = $('.theme-toggle');
function syncThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeButton.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
  themeButton.innerHTML = icon(dark ? 'sun' : 'moon');
  $('meta[name="theme-color"]').content = dark ? '#090a10' : '#f7f7fe';
}
syncThemeButton();
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('dhanush-theme', theme); } catch { /* Browsing with storage disabled is supported. */ }
  syncThemeButton();
});

let toastTimeout;
function showToast(message) {
  const toast = $('.toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove('is-visible'), 3000);
}
$('.copy-email').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(profile.email);
    showToast('Email address copied.');
  } catch {
    // Keep the visible address selectable when clipboard access is unavailable.
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents($('.email-row > a'));
    selection?.removeAllRanges();
    selection?.addRange(range);
    showToast('Email selected. Use your device’s copy action.');
  }
});

function updateTime() {
  $('[data-local-time]').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()) + ' IST';
}
updateTime();
setInterval(updateTime, 60000);
$('#copyright-year').textContent = new Date().getFullYear();

const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    $$('.desktop-nav a').forEach(link => {
      if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-15% 0px -65% 0px', threshold: 0 });
$$('main section[id], #about').forEach(section => navObserver.observe(section));

// A parametric 3D projection drawn with Canvas 2D. No network, AI inference, or WebGL.
// Stop rendering offscreen / in hidden tabs, respect reduced motion, and provide
// a pause button. DPR and frame rate are capped to keep mobile work bounded.
function createNeuralField() {
  const canvas = $('#neural-canvas');
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;
  const stage = canvas.parentElement;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const button = $('.animation-toggle');
  // Each strand has matching samples in all three shapes so interrupted
  // transitions can continue from the last displayed geometry.
  const strands = 44, steps = 168;
  const tau = Math.PI * 2;
  const { sin, cos } = Math;
  const points = [];
  for (let i = 0; i < strands; i++) {
    const phase = tau * i / strands;
    for (let j = 0; j <= steps; j++) {
      const t = tau * j / steps;
      const tube = phase + t * 3;
      const r = .66 + .28 * cos(3 * t) + .186 * cos(tube);
      const iris = .62 + .29 * cos(phase) + .078 * sin(9*t + phase);
      const language = [r * cos(2*t), r * sin(2*t), .4 * sin(3*t) + .19 * sin(tube)];
      points.push({
        language, current: [...language], start: [...language],
        vision: [iris*cos(t), iris*sin(t), .32*sin(phase) + .14*cos(5*t)],
        voice: [(j / steps - .5) * 2.36, 0, .3 * cos(phase)],
        t, phase, envelope: sin(t/2), first: j === 0,
      });
    }
  }
  let transitionStart = -Infinity;
  let width = 0;
  let height = 0;
  let animationId = 0;
  let paused = motionPreference.matches;
  let visible = true;
  let angle = .7;
  let field = $('.field-controls [aria-pressed="true"]').dataset.field;
  let pointer = { x: 0, y: 0 };
  let smoothPointer = { x: 0, y: 0 };
  let lastFrame = 0;

  function syncButton() {
    button.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    button.setAttribute('aria-pressed', String(paused));
    button.innerHTML = icon(paused ? 'play' : 'pause');
  }

  function render(timestamp = performance.now(), force = false) {
    if (!force && timestamp - lastFrame < 30) return;
    const delta = Math.min(50, Math.max(0, timestamp - lastFrame));
    lastFrame = timestamp;
    if (!paused) angle += delta * .00042;
    const progress = paused ? 1 : Math.min(1, Math.max(0, (timestamp - transitionStart) / 580));
    const mix = progress * progress * (3 - 2 * progress);
    context.clearRect(0, 0, width, height);
    const light = document.documentElement.dataset.theme === 'light';
    const radius = Math.min(width * .39, height * .399);
    const follow = 1 - Math.exp(-delta / 140);
    if (!paused) {
      smoothPointer.x += (pointer.x - smoothPointer.x) * follow;
      smoothPointer.y += (pointer.y - smoothPointer.y) * follow;
    }
    const yaw = .32*sin(angle) + smoothPointer.x * .85;
    const tilt = .29*cos(angle) - smoothPointer.y * .75;
    const ca = cos(yaw), sa = sin(yaw), cb = cos(tilt), sb = sin(tilt);
    const layers = Array.from({length: 24}, () => new Path2D());
    let px, py;
    for (const point of points) {
      if (field === 'voice') {
        const { t, phase, envelope } = point;
        point.voice[1] = envelope * (.5*sin(2*t + angle*3 + .7*sin(phase)) + .26*sin(phase+t*3));
      }
      const target = point[field];
      for (let k = 0; k < 3; k++) point.current[k] = point.start[k]*(1-mix) + target[k]*mix;
      const [x,y,z] = point.current;
      const rz = x*sa + z*ca;
      const depth = y*sb + rz*cb;
      const scale = radius / (1 - depth*.19);
      const u = width/2 + (x*ca - z*sa)*scale;
      const v = height/2 + (y*cb - rz*sb)*scale;
      if (!point.first) {
        const layer = layers[Math.min(23, Math.max(0, Math.floor(12 + depth*15)))];
        layer.moveTo(px,py);
        layer.lineTo(u,v);
      }
      px = u;
      py = v;
    }
    context.lineCap = 'round';
    layers.forEach((path, i) => {
      const depth = i/23;
      context.lineWidth = .55 + depth * .85;
      context.strokeStyle = light
        ? `hsla(${254-35*depth},82%,${68-depth*40}%,${.23+.65*depth})`
        : `hsla(${258-48*depth},100%,${55+depth*37}%,${.25+.74*depth})`;
      context.stroke(path);
    });
  }

  function tick(timestamp) {
    render(timestamp);
    animationId = requestAnimationFrame(tick);
  }
  function updateAnimation() {
    cancelAnimationFrame(animationId);
    render(performance.now(), true);
    if (!paused && visible && !document.hidden && !projectDialog.open) animationId = requestAnimationFrame(tick);
  }
  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    render(performance.now(), true);
  }

  new MutationObserver(updateAnimation).observe(projectDialog, { attributes:true, attributeFilter:['open'] });
  new ResizeObserver(resize).observe(stage);
  new MutationObserver(() => render(performance.now(), true)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    updateAnimation();
  }, { threshold: .05 }).observe(canvas);
  stage.addEventListener('pointermove', event => {
    if (paused || event.pointerType === 'touch') return;
    const rect = stage.getBoundingClientRect();
    pointer = { x: (event.clientX - rect.left) / rect.width - .5, y: (event.clientY - rect.top) / rect.height - .5 };
  });
  stage.addEventListener('pointerleave', () => { pointer = { x: 0, y: 0 }; });
  button.addEventListener('click', () => { paused = !paused; syncButton(); updateAnimation(); });
  const fieldCopy = {
    voice: { title: 'Voice', note: 'AI Mentor', id: 'ai-mentor' },
    vision: { title: 'Vision', note: 'AI Tutor', id: 'ai-tutor' },
    language: { title: 'Language', note: 'Tamil STT', id: 'stt-tamil' },
  };
  $$('[data-field]').forEach(control => {
    control.addEventListener('click', () => {
      if (field === control.dataset.field) return;
      for (const point of points) point.start = [...point.current];
      transitionStart = performance.now();
      field = control.dataset.field;
      const copy = fieldCopy[field];
      $('#field-title').textContent = copy.title;
      $('#field-note').textContent = copy.note;
      $('.field-project').dataset.project = copy.id;
      $('.neural-art').dataset.field = field;
      canvas.dataset.field = field;
      $$('[data-field]', $('.field-controls')).forEach(item => {
        const active = item === control;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      updateAnimation();
    });
  });
  motionPreference.addEventListener('change', event => { paused = event.matches; syncButton(); updateAnimation(); });
  document.addEventListener('visibilitychange', updateAnimation);
  syncButton();
  resize();
  updateAnimation();
}

createNeuralField();

'use strict';

const filters = document.querySelector('#filters');
const grid = document.querySelector('#project-grid');
const more = document.querySelector('#more-projects');
const count = document.querySelector('#project-count');
const empty = document.querySelector('#empty-gallery');
const dialog = document.querySelector('#player');
const video = document.querySelector('#project-video');
const playerTitle = document.querySelector('#player-title');
const playerDescription = document.querySelector('#player-description');
const playerCategory = document.querySelector('#player-category');
const playbackError = document.querySelector('#playback-error');
const playable = projects.filter(project => project.playable);
const categories = ['All', 'UGC', 'VSL', 'Podcast', 'Pixar 3D', 'Claymation', 'Commercial', 'Zack D Animation', 'AI Song'];
const featuredCount = 9;
const previousVideo = document.querySelector('#prev-video');
const nextVideo = document.querySelector('#next-video');
const sourcePortfolio = 'https://fusion-flow-creative.lovable.app/#portfolio';
let category = 'All';
let expanded = false;
let current;
let lastTrigger;

function createCard(project) {
  const article = document.createElement('article');
  article.className = 'project-card';
  const trigger = document.createElement(project.playable ? 'button' : 'a');
  trigger.className = 'project-trigger';
  const badge = document.createElement('span');
  badge.className = 'card-category';
  badge.textContent = project.category;
  const caption = document.createElement('span');
  const title = document.createElement('strong');
  title.className = 'card-title';
  title.textContent = project.title;
  const description = document.createElement('span');
  description.className = 'card-description';

  if (project.playable) {
    trigger.type = 'button';
    trigger.setAttribute('aria-label', `Play ${project.title}`);
    const image = new Image();
    image.src = `./assets/posters/${project.id}.webp`;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    const playIcon = document.createElement('span');
    playIcon.className = 'card-play';
    playIcon.setAttribute('aria-hidden', 'true');
    trigger.append(image, playIcon);
    trigger.addEventListener('click', () => {
      lastTrigger = trigger;
      showProject(project, true);
    });
    description.textContent = project.description;
  } else {
    trigger.href = sourcePortfolio;
    trigger.target = '_blank';
    trigger.rel = 'noopener';
    description.textContent = 'Video unavailable at the source. View original listing.';
  }

  caption.append(title, description);
  trigger.append(badge, caption);
  article.append(trigger);
  return article;
}

function renderGallery() {
  const filtered = category === 'All' ? projects : projects.filter(project => project.category === category);
  const displayed = category === 'All' && !expanded ? filtered.slice(0, featuredCount) : filtered;
  filters.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.category === category));
  });
  grid.replaceChildren(...displayed.map(createCard));
  count.textContent = displayed.length === filtered.length
    ? `${filtered.length} ${filtered.length === 1 ? 'project' : 'projects'}`
    : `${displayed.length} shown · ${filtered.length} projects in the collection`;
  more.hidden = category !== 'All' || filtered.length <= featuredCount;
  more.textContent = expanded ? 'Show fewer projects −' : `View more projects (${filtered.length - featuredCount}) +`;
  empty.hidden = displayed.length !== 0;
}

function currentPlaylist() {
  return category === 'All' ? playable : playable.filter(project => project.category === category);
}

function showProject(project, autoplay = false) {
  current = project;
  playerTitle.textContent = project.title;
  playerCategory.textContent = project.category;
  playerDescription.textContent = project.description;
  previousVideo.disabled = nextVideo.disabled = currentPlaylist().length < 2;
  playbackError.hidden = true;
  video.src = `./assets/videos/${project.id}.mp4`;
  video.poster = `./assets/posters/${project.id}.webp`;
  if (!dialog.open) dialog.showModal();
  const shareUrl = new URL(window.location.href);
  shareUrl.searchParams.set('video', project.id);
  shareUrl.hash = 'work';
  history.replaceState(null, '', shareUrl);
  if (autoplay) video.play().catch(() => {});
}

for (const name of categories) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.dataset.category = name;
  button.addEventListener('click', () => {
    category = name;
    expanded = false;
    renderGallery();
  });
  filters.append(button);
}
more.addEventListener('click', () => {
  expanded = !expanded;
  renderGallery();
  if (!expanded) document.querySelector('#work').scrollIntoView({ block: 'start' });
});
dialog.querySelector('.close-player').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
  current = undefined;
  const url = new URL(window.location.href);
  url.searchParams.delete('video');
  history.replaceState(null, '', url);
  lastTrigger?.focus();
});
video.addEventListener('error', () => {
  if (current) playbackError.hidden = false;
});
for (const [button, step] of [[previousVideo, -1], [nextVideo, 1]]) {
  button.addEventListener('click', () => {
    const list = currentPlaylist();
    const index = list.indexOf(current);
    showProject(list[(index + step + list.length) % list.length], true);
  });
}
renderGallery();
const linked = playable.find(project => project.id === new URLSearchParams(location.search).get('video'));
if (linked) showProject(linked);

const navigation = document.querySelector('#navigation');
const navToggle = document.querySelector('.nav-toggle');
function setNav(open) {
  navToggle.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
}
navToggle.addEventListener('click', () => setNav(navToggle.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  if (event.target.matches('a')) setNav(false);
});

const contactForm = document.querySelector('#contact-form');
const whatsapp = document.querySelector('#whatsapp-form');

function inquiryText() {
  const values = new FormData(contactForm);
  return [
    'Hi John Mark,',
    '',
    `Name: ${values.get('name').trim()}`,
    `Email: ${values.get('email').trim()}`,
    `Project type: ${values.get('type')}`,
    '',
    values.get('message').trim(),
  ].join('\r\n');
}
contactForm.addEventListener('submit', event => {
  event.preventDefault();
  const type = new FormData(contactForm).get('type');
  window.location.href = `mailto:johnmarksison25@gmail.com?subject=${encodeURIComponent(`Project inquiry — ${type}`)}&body=${encodeURIComponent(inquiryText())}`;
});
contactForm.addEventListener('input', () => {
  whatsapp.href = `https://wa.me/639504837219?text=${encodeURIComponent(inquiryText())}`;
});
document.querySelector('#year').textContent = new Date().getFullYear();

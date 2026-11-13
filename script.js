'use strict';
document.documentElement.classList.add('js-ready');
const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');
const systemTheme = matchMedia('(prefers-color-scheme: light)');
let manualTheme = false;
try { manualTheme = ['light', 'dark'].includes(localStorage.getItem('ef-theme')); } catch (_) { /* El almacenamiento es opcional. */ }
function applyTheme(theme) {
  root.dataset.bsTheme = theme;
  themeButton.setAttribute('aria-label', `Cambiar a tema ${theme === 'dark' ? 'claro' : 'oscuro'}`);
  document.getElementById('theme-icon').textContent = theme === 'dark' ? '☀' : '☾';
}
applyTheme(root.dataset.bsTheme);
themeButton.addEventListener('click', () => {
  const next = root.dataset.bsTheme === 'dark' ? 'light' : 'dark';
  applyTheme(next); manualTheme = true;
  try { localStorage.setItem('ef-theme', next); } catch (_) { /* Sigue funcionando sin persistencia. */ }
});
systemTheme.addEventListener('change', event => { if (!manualTheme) applyTheme(event.matches ? 'light' : 'dark'); });
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigation');
function closeMenu() { navigation.classList.remove('is-open'); menuButton.setAttribute('aria-expanded','false'); menuButton.setAttribute('aria-label','Abrir menú'); }
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && navigation.classList.contains('is-open')) { closeMenu(); menuButton.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.nav-shell')) closeMenu(); });
// Las anclas nativas conservan el historial y funcionan sin JavaScript.
const sections = [...document.querySelectorAll('main section[id]')];
const links = [...navigation.querySelectorAll('a')];
let scrollQueued = false;
function updateActiveSection() {
  const marker = window.scrollY + 150;
  let active = sections[0].id;
  sections.forEach(section => { if (section.offsetTop <= marker) active = section.id; });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 10) active = 'contacto';
  links.forEach(link => { const current = link.hash === `#${active}`; link.classList.toggle('active', current); if (current) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
  scrollQueued = false;
}
window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(updateActiveSection); } }, {passive:true});
updateActiveSection();
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('reveal-in'); observer.unobserve(entry.target); } }), {threshold:.12});
  document.querySelectorAll('.skill-card,.project,.timeline li').forEach(element => observer.observe(element));
}
const projects = {
  nova: {title:'Nova Store',description:'Una exploración de comercio digital con una estética limpia, acentos violetas y un producto como protagonista.',goal:'Facilitar la exploración de un catálogo sin saturar al visitante de información.',features:['Catálogo adaptable con jerarquía visual clara.','Ficha de producto con imágenes, descripción y características.','Filtros y carrito como posibles funciones de una futura versión.']},
  focus: {title:'Focus Board',description:'Una propuesta de tablero visual para organizar actividades y ver el avance de un vistazo.',goal:'Reducir la dispersión al separar lo pendiente, lo que está en proceso y lo completado.',features:['Columnas para clasificar las tareas por estado.','Etiquetas visuales para distinguir categorías.','Creación y edición de tareas como siguiente etapa del concepto.']},
  urban: {title:'Urban Studio',description:'Una propuesta editorial para un estudio creativo con tipografía protagonista y formas arquitectónicas.',goal:'Presentar una identidad y una selección de trabajos mediante una navegación sencilla.',features:['Portada con personalidad y presentación del estudio.','Galería adaptable de proyectos creativos.','Sección de servicios y contacto en una futura implementación.']}
};
const dialog = document.getElementById('project-dialog');
let dialogTrigger;
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
  const project = projects[button.dataset.project];
  document.getElementById('dialog-title').textContent = project.title;
  document.getElementById('dialog-description').textContent = project.description;
  document.getElementById('dialog-goal').textContent = project.goal;
  const list = document.getElementById('dialog-features'); list.replaceChildren();
  project.features.forEach(text => {const li = document.createElement('li'); li.textContent = text; list.append(li);});
  dialogTrigger = button; dialog.showModal(); document.body.style.overflow = 'hidden';
}));
document.querySelectorAll('.close-dialog,.close-action').forEach(button => button.addEventListener('click', () => dialog.close()));
dialog.addEventListener('click', event => {const box = dialog.getBoundingClientRect(); if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();});
dialog.addEventListener('close', () => {document.body.style.overflow = ''; dialogTrigger?.focus();});
const form = document.getElementById('contact-form');
form.querySelector('[type=submit]').disabled = false;
form.addEventListener('submit', event => {
  event.preventDefault();
  ['name','message'].forEach(id => {const field = document.getElementById(id); field.setCustomValidity(field.value.trim().length < field.minLength ? `Escribe al menos ${field.minLength} caracteres de contenido.` : '');});
  if (!form.reportValidity()) return;
  document.getElementById('form-status').textContent = 'Validación correcta. Este formulario es una demostración y no ha enviado tu mensaje';
});
form.addEventListener('input', event => {event.target.setCustomValidity?.(''); document.getElementById('form-status').textContent = '';});
document.getElementById('year').textContent = new Date().getFullYear();

(function () {
  'use strict';
  const products = Array.isArray(window.PGF_PRODUCTS) ? window.PGF_PRODUCTS.filter(p => p && p.id && p.name) : [];
  const productById = new Map(products.map(p => [String(p.id), p]));
  const grid = document.getElementById('product-grid');
  const controls = document.getElementById('catalog-controls');
  const filters = document.getElementById('filter-list');
  const search = document.getElementById('product-search');
  const drawer = document.getElementById('quote-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const quoteItems = document.getElementById('quote-items');
  const quoteTriggers = document.querySelectorAll('.quote-trigger');
  const copyButton = document.querySelector('.copy-enquiry');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  let category = 'All';
  let lastFocused;
  let quoteIds = [];
  try {
    const saved = JSON.parse(localStorage.getItem('pgf-quote-list') || '[]');
    if (Array.isArray(saved)) quoteIds = saved.map(String).filter(id => productById.has(id));
  } catch (_) { /* Saved browser data may be unavailable. */ }
  document.getElementById('year').textContent = new Date().getFullYear();

  const el = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  function toast(message) {
    document.querySelector('.toast')?.remove();
    const node = el('div', 'toast', message);
    node.setAttribute('role', 'status');
    document.body.append(node);
    setTimeout(() => node.remove(), 3000);
  }
  function saveQuote() {
    try { localStorage.setItem('pgf-quote-list', JSON.stringify(quoteIds)); } catch (_) { /* Ignore storage errors. */ }
    renderQuote();
  }
  function renderProducts() {
    if (!products.length) return;
    const term = search.value.trim().toLowerCase();
    const matches = products.filter(p => (category === 'All' || p.category === category) &&
      `${p.name} ${p.category || ''} ${p.description || ''}`.toLowerCase().includes(term));
    grid.replaceChildren();
    if (!matches.length) {
      grid.append(el('p', 'empty-search', 'No products match this search. Try another term or category.'));
      return;
    }
    matches.forEach(p => {
      const card = el('article', 'product-card');
      if (p.image) {
        const img = el('img'); img.src = p.image; img.alt = p.imageAlt || p.name; img.loading = 'lazy'; card.append(img);
      } else {
        const placeholder = el('div', 'product-photo-placeholder', '✳');
        placeholder.setAttribute('aria-hidden', 'true'); card.append(placeholder);
      }
      const info = el('div', 'product-info');
      info.append(el('span', 'product-category', p.category || 'Plant collection'));
      info.append(el('h3', '', p.name));
      if (p.packSize) info.append(el('p', '', `Pack size: ${p.packSize}`));
      if (p.description) info.append(el('p', '', p.description));
      const added = quoteIds.includes(String(p.id));
      const button = el('button', '', added ? 'Added to enquiry ✓' : 'Add to enquiry +');
      button.type = 'button';
      button.setAttribute('aria-label', `${added ? 'Remove' : 'Add'} ${p.name} ${added ? 'from' : 'to'} enquiry list`);
      button.addEventListener('click', () => {
        const id = String(p.id);
        quoteIds = quoteIds.includes(id) ? quoteIds.filter(x => x !== id) : [...quoteIds, id];
        saveQuote(); renderProducts();
        toast(quoteIds.includes(id) ? 'Added to your enquiry list' : 'Removed from your enquiry list');
      });
      info.append(button); card.append(info); grid.append(card);
    });
  }
  function renderFilters() {
    filters.replaceChildren();
    ['All', ...new Set(products.map(p => p.category).filter(Boolean))].forEach(name => {
      const button = el('button', name === category ? 'active' : '', name);
      button.type = 'button'; button.setAttribute('aria-pressed', String(name === category));
      button.addEventListener('click', () => { category = name; renderFilters(); renderProducts(); });
      filters.append(button);
    });
  }
  if (products.length) {
    document.getElementById('catalog-preview').hidden = true;
    controls.hidden = false;
    renderFilters(); renderProducts();
    search.addEventListener('input', renderProducts);
  }
  function renderQuote() {
    const count = quoteIds.length;
    quoteTriggers.forEach(trigger => {
      const badge = trigger.querySelector('.quote-count');
      badge.textContent = count; badge.hidden = count === 0;
    });
    copyButton.disabled = count === 0;
    quoteItems.replaceChildren();
    if (!count) {
      const empty = el('div', 'drawer-empty');
      empty.append(el('span', '', '✳'), el('h3', '', 'Nothing on your list yet.'),
        el('p', '', products.length ? 'Explore the catalog and add the plants you would like to ask about.' : 'Products will appear here once the wholesale catalog is published.'));
      quoteItems.append(empty); return;
    }
    quoteIds.forEach(id => {
      const p = productById.get(id), row = el('div', 'quote-item');
      if (p.image) { const img = el('img'); img.src = p.image; img.alt = ''; row.append(img); }
      const detail = el('div'); detail.append(el('h3', '', p.name));
      detail.append(el('p', '', [p.category, p.packSize && `Pack: ${p.packSize}`].filter(Boolean).join(' · ')));
      row.append(detail);
      const remove = el('button', '', '×'); remove.type = 'button';
      remove.setAttribute('aria-label', `Remove ${p.name}`);
      remove.addEventListener('click', () => { quoteIds = quoteIds.filter(x => x !== id); saveQuote(); renderProducts(); });
      row.append(remove); quoteItems.append(row);
    });
  }
  function openDrawer() {
    lastFocused = document.activeElement; drawer.hidden = false; backdrop.hidden = false;
    document.body.classList.add('drawer-open');
    quoteTriggers.forEach(button => button.setAttribute('aria-expanded', 'true'));
    drawer.querySelector('.drawer-close').focus();
  }
  function closeDrawer() {
    drawer.hidden = true; backdrop.hidden = true; document.body.classList.remove('drawer-open');
    quoteTriggers.forEach(button => button.setAttribute('aria-expanded', 'false'));
    lastFocused?.focus();
  }
  quoteTriggers.forEach(button => button.addEventListener('click', openDrawer));
  drawer.querySelector('.drawer-close').addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !drawer.hidden) closeDrawer();
    if (event.key === 'Escape' && !mobileNav.hidden) toggleMenu(false);
    if (event.key === 'Tab' && !drawer.hidden) {
      const items = [...drawer.querySelectorAll('button:not(:disabled),a[href]')];
      const first = items[0], last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  copyButton.addEventListener('click', async () => {
    const lines = ['Patil Green Farms — wholesale enquiry', '', ...quoteIds.map((id, i) => {
      const p = productById.get(id); return `${i + 1}. ${p.name}${p.packSize ? ` (Pack: ${p.packSize})` : ''}`;
    }), '', 'Please share availability, minimum order quantity and pricing.'];
    try { await navigator.clipboard.writeText(lines.join('\n')); toast('Enquiry copied to clipboard'); }
    catch (_) { toast('Unable to copy. Please select the items manually.'); }
  });
  function toggleMenu(open) {
    mobileNav.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuButton.addEventListener('click', () => toggleMenu(mobileNav.hidden));
  mobileNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => toggleMenu(false)));
  renderQuote();
})();

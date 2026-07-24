import { getMetadata, decorateIcons } from '../../scripts/aem.js';

/**
 * Loads the footer content fragment. Tries the local preview path first
 * (aem up --html-folder content), then the DA/EDS production path.
 * @returns {Promise<Document|null>}
 */
async function loadFooterFragment() {
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta
    ? new URL(footerMeta, window.location).pathname
    : '/footer';
  const candidates = ['/content/footer.plain.html', `${footerPath}.plain.html`];
  for (let i = 0; i < candidates.length; i += 1) {
    // eslint-disable-next-line no-await-in-loop
    const resp = await fetch(candidates[i]);
    if (resp.ok) {
      // eslint-disable-next-line no-await-in-loop
      const html = await resp.text();
      const doc = document.implementation.createHTMLDocument('footer');
      doc.body.innerHTML = html;
      return doc.body;
    }
  }
  return null;
}

/**
 * Loads and decorates the footer.
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const content = await loadFooterFragment();
  block.textContent = '';
  if (!content) return;

  const sections = [...content.children];
  const footer = document.createElement('div');
  footer.className = 'footer-inner';

  // Top area: brand column + link columns (all sections except the last bottom bar).
  const top = document.createElement('div');
  top.className = 'footer-top';
  const bottomSection = sections[sections.length - 1];
  sections.slice(0, -1).forEach((section, i) => {
    const col = document.createElement('div');
    col.className = 'footer-col';
    if (i === 0) col.classList.add('footer-brand');
    while (section.firstChild) col.append(section.firstChild);
    top.append(col);
  });
  footer.append(top);

  // Bottom bar: copyright + slogan.
  if (bottomSection) {
    const bottom = document.createElement('div');
    bottom.className = 'footer-bottom';
    while (bottomSection.firstChild) bottom.append(bottomSection.firstChild);
    footer.append(bottom);
  }

  block.append(footer);

  // Convert :icon-name: text tokens into span.icon elements (the local fetch
  // does not run the backend token->span conversion), then decorate into <img>.
  // This renders the :wknd-logo: brand mark in the footer brand column.
  footer.querySelectorAll('p, a, li').forEach((el) => {
    if (el.children.length === 0 && /:[a-z0-9-]+:/i.test(el.textContent)) {
      el.innerHTML = el.innerHTML.replace(/:([a-z0-9-]+):/gi, '<span class="icon icon-$1"></span>');
    }
  });
  decorateIcons(footer);
}

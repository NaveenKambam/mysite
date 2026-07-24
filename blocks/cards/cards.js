import { createOptimizedPicture } from '../../scripts/aem.js';

/*
 * Cards — WKND Adventures
 * Two variants share one authored structure (rows of cells):
 *  1. Story cards (with image): image cell + body cell (eyebrow <p>, <h3><a>, desc <p>).
 *     Rendered as a whole-card link with an orange category pill, Syncopate title
 *     and muted description. Mirrors the tabs "Browse by Activity" cards.
 *  2. No-image cards (text only): body cell with <h3> + prose <p>. Rendered as a
 *     bordered text card (no pill, no link wrapper). Block gets `.no-images`.
 */

export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-card-image';
      else div.className = 'cards-card-body';
    });
    ul.append(li);
  });

  // optimize images
  ul.querySelectorAll('picture > img').forEach((img) => img
    .closest('picture')
    .replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }])));

  const hasImages = !!ul.querySelector('.cards-card-image');
  if (!hasImages) block.classList.add('no-images');

  // enrich each card body: eyebrow -> pill, unwrap h3 link, mark description
  ul.querySelectorAll('.cards-card-body').forEach((body) => {
    const h3 = body.querySelector('h3');
    const titleLink = h3 ? h3.querySelector('a') : null;
    const href = titleLink ? titleLink.getAttribute('href') : null;

    // a leading paragraph (before the heading) is the category eyebrow
    const first = body.firstElementChild;
    if (first && first.tagName === 'P' && h3 && first !== h3) {
      const tag = document.createElement('span');
      tag.className = 'cards-card-tag';
      tag.textContent = first.textContent.trim();
      first.replaceWith(tag);
    }

    // unwrap the inner title link so the whole card can become the link
    if (h3 && titleLink) h3.textContent = titleLink.textContent.trim();

    // remaining body paragraphs are descriptions
    body.querySelectorAll('p').forEach((p) => p.classList.add('cards-card-desc'));

    // whole-card link (story cards only)
    if (href) {
      const li = body.closest('li');
      const card = document.createElement('a');
      card.className = 'cards-card-link';
      card.href = href;
      while (li.firstElementChild) card.append(li.firstElementChild);
      li.append(card);
    }
  });

  block.replaceChildren(ul);
}

// eslint-disable-next-line import/no-unresolved
import { toClassName, createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Transform a nested "cards" table inside a tab panel into a grid of
 * whole-card links (image on top, category eyebrow, title, description).
 * The parser emits: table > tbody > tr[ td(image) | td(eyebrow + h3>a + desc) ].
 * @param {Element} panel The tab panel element
 */
function buildCards(panel) {
  const table = panel.querySelector('table');
  if (!table) return;

  const ul = document.createElement('ul');
  ul.className = 'tabs-cards';

  table.querySelectorAll('tbody > tr').forEach((row) => {
    const cells = [...row.children];
    if (cells.length < 2) return;
    const [imageCell, bodyCell] = cells;

    const titleLink = bodyCell.querySelector('h3 a, a');
    const href = titleLink ? titleLink.getAttribute('href') : '#';

    const li = document.createElement('li');
    const card = document.createElement('a');
    card.className = 'tabs-card';
    card.href = href;

    // image
    const imageWrap = document.createElement('div');
    imageWrap.className = 'tabs-card-image';
    const img = imageCell.querySelector('img');
    if (img) {
      imageWrap.append(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
    }

    // body
    const body = document.createElement('div');
    body.className = 'tabs-card-body';
    [...bodyCell.children].forEach((node) => {
      const el = node.cloneNode(true);
      if (el.tagName === 'P' && !body.querySelector('.tabs-card-tag') && !body.querySelector('h3')) {
        // first paragraph before the heading is the category eyebrow
        const tag = document.createElement('span');
        tag.className = 'tabs-card-tag';
        tag.textContent = el.textContent.trim();
        body.append(tag);
      } else if (el.tagName === 'H3') {
        // unwrap the inner link so the whole card is the link
        const inner = el.querySelector('a');
        if (inner) el.textContent = inner.textContent.trim();
        body.append(el);
      } else {
        el.classList.add('tabs-card-desc');
        body.append(el);
      }
    });

    card.append(imageWrap, body);
    li.append(card);
    ul.append(li);
  });

  table.replaceWith(ul);
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  // build tablist
  const tablist = document.createElement('div');
  tablist.className = 'tabs-list';
  tablist.setAttribute('role', 'tablist');

  // decorate tabs and tabpanels
  const tabs = [...block.children].map((child) => child.firstElementChild);
  tabs.forEach((tab, i) => {
    const id = toClassName(tab.textContent);

    // decorate tabpanel
    const tabpanel = block.children[i];
    tabpanel.className = 'tabs-panel';
    tabpanel.id = `tabpanel-${id}`;
    tabpanel.setAttribute('aria-hidden', !!i);
    tabpanel.setAttribute('aria-labelledby', `tab-${id}`);
    tabpanel.setAttribute('role', 'tabpanel');

    // build a card grid from the nested table
    buildCards(tabpanel);

    // build tab button
    const button = document.createElement('button');
    button.className = 'tabs-tab';
    button.id = `tab-${id}`;
    button.textContent = tab.textContent.trim();

    button.setAttribute('aria-controls', `tabpanel-${id}`);
    button.setAttribute('aria-selected', !i);
    button.setAttribute('role', 'tab');
    button.setAttribute('type', 'button');
    button.addEventListener('click', () => {
      block.querySelectorAll('[role=tabpanel]').forEach((panel) => {
        panel.setAttribute('aria-hidden', true);
      });
      tablist.querySelectorAll('button').forEach((btn) => {
        btn.setAttribute('aria-selected', false);
      });
      tabpanel.setAttribute('aria-hidden', false);
      button.setAttribute('aria-selected', true);
    });
    tablist.append(button);
    tab.remove();
  });

  block.prepend(tablist);
}

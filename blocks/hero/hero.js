/*
 * Hero Block
 *
 * A full-bleed hero: background image + dark overlay with white content on top.
 * The authored table has two rows:
 *   row 1 -> background image (a single picture/img cell)
 *   row 2 -> content cell (eyebrow, h1, then either a lead + CTAs, or a byline)
 *
 * Two variants are auto-detected from the content (no variant class needed):
 *   - Landing: an eyebrow, an h1, a lead paragraph, and one or more CTA links.
 *   - Article: an eyebrow, an h1, an avatar image, an author name, and a
 *     "date · read-time" meta line, rendered as a byline.
 *
 * This is a doc-project block, so no instrumentation is moved.
 */
export default function decorate(block) {
  const rows = [...block.children];

  // --- Background image (first row that contains a picture/img) ---
  const bgRow = rows.find((r) => r.querySelector('picture, img'));
  const contentRow = rows.find((r) => r !== bgRow) || rows[rows.length - 1];

  const bg = document.createElement('div');
  bg.className = 'hero-bg';
  if (bgRow) {
    const pic = bgRow.querySelector('picture') || bgRow.querySelector('img');
    if (pic) bg.append(pic);
    bgRow.remove();
  }
  const overlay = document.createElement('div');
  overlay.className = 'hero-overlay';
  bg.append(overlay);
  block.prepend(bg);

  // --- Content ---
  if (!contentRow) return;
  const content = document.createElement('div');
  content.className = 'hero-content';
  // The content cell is the inner div of the content row.
  let cell = contentRow.querySelector(':scope > div') || contentRow;
  // Unwrap nested single-child wrappers (buildBlock + md conversion can nest the
  // real content inside an extra <div> and/or a stray <p>), so we end up with the
  // flat run of eyebrow/h1/lead/buttons rather than a wrapped block that inflates
  // the hero's height.
  while (
    cell.children.length === 1
    && ['DIV', 'P'].includes(cell.firstElementChild.tagName)
    && cell.firstElementChild.querySelector('h1')
  ) {
    cell = cell.firstElementChild;
  }
  [...cell.children].forEach((el) => content.append(el));
  contentRow.replaceWith(content);

  const heading = content.querySelector('h1');

  // Eyebrow: the first standalone short paragraph before the h1.
  if (heading) {
    let node = heading.previousElementSibling;
    while (node && node.tagName !== 'P') node = node.previousElementSibling;
    if (node && node.tagName === 'P' && !node.querySelector('img, picture, a')) {
      node.classList.add('hero-eyebrow');
    }
  }

  // "after" the heading in document order (works for nested nodes too).
  const order = [...content.querySelectorAll('*')];
  const headingIndex = heading ? order.indexOf(heading) : -1;
  const after = (el) => headingIndex >= 0 && order.indexOf(el) > headingIndex;

  // Detect the article variant: an image (avatar) appears after the heading.
  const avatarSource = [...content.querySelectorAll('picture, img')]
    .map((img) => img.closest('picture') || img)
    .find((pic) => after(pic));

  if (avatarSource) {
    block.classList.add('hero-article');

    // Capture the name + meta text paragraphs BEFORE moving the avatar, so
    // document order is still intact (name first, then meta).
    const textParas = [...content.querySelectorAll('p')]
      .filter((p) => !p.classList.contains('hero-eyebrow') && after(p)
        && p.textContent.trim() && !p.querySelector('img, picture'));

    const byline = document.createElement('div');
    byline.className = 'hero-byline';

    const avatarWrap = document.createElement('div');
    avatarWrap.className = 'hero-byline-avatar';
    avatarWrap.append(avatarSource);

    const textWrap = document.createElement('div');
    textWrap.className = 'hero-byline-text';

    if (textParas[0]) { textParas[0].classList.add('hero-byline-name'); textWrap.append(textParas[0]); }
    if (textParas[1]) { textParas[1].classList.add('hero-byline-meta'); textWrap.append(textParas[1]); }

    byline.append(avatarWrap, textWrap);
    content.append(byline);

    // Remove any now-empty wrapper paragraphs (e.g. the one that held the avatar).
    content.querySelectorAll('p').forEach((p) => {
      if (!p.textContent.trim() && !p.querySelector('img, picture, a')) p.remove();
    });
  } else {
    block.classList.add('hero-landing');

    // Lead: the first text paragraph after the heading (not a button link).
    const lead = [...content.querySelectorAll('p')]
      .find((p) => after(p) && !p.classList.contains('hero-eyebrow')
        && !p.querySelector('a') && !p.querySelector('img, picture'));
    if (lead) lead.classList.add('hero-lead');

    // CTA links: gather every link after the heading (they may share one <p>
    // or be split across several) into one button group.
    const btnParas = [...content.querySelectorAll('p')]
      .filter((p) => after(p) && p.querySelector('a'));
    const links = btnParas.flatMap((p) => [...p.querySelectorAll('a')]);
    if (links.length) {
      const group = document.createElement('div');
      group.className = 'hero-buttons';
      links.forEach((link, i) => {
        link.classList.add('button');
        // First CTA is the accent/primary, the rest are ghost/secondary.
        link.classList.add(i === 0 ? 'primary' : 'secondary');
        group.append(link);
      });
      btnParas.forEach((p) => p.remove());
      content.append(group);
    }
  }
}

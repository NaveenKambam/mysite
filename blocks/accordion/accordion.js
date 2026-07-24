/*
 * Accordion Block (FAQ)
 * Each row = [question | answer]. Renders an accessible button that toggles
 * an animated answer region, matching the WKND "Quick Answers" / FAQ design.
 */

export default function decorate(block) {
  [...block.children].forEach((row) => {
    const label = row.children[0];
    const body = row.children[1];

    // item wrapper
    const item = document.createElement('div');
    item.className = 'accordion-item';

    // question button
    const button = document.createElement('button');
    button.className = 'accordion-item-label';
    button.type = 'button';
    button.setAttribute('aria-expanded', 'false');

    const labelText = document.createElement('span');
    labelText.className = 'accordion-item-label-text';
    labelText.append(...label.childNodes);

    const icon = document.createElement('span');
    icon.className = 'accordion-item-icon';
    icon.setAttribute('aria-hidden', 'true');

    button.append(labelText, icon);

    // answer body
    body.className = 'accordion-item-body';
    body.setAttribute('role', 'region');

    button.addEventListener('click', () => {
      const open = item.classList.toggle('is-open');
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    item.append(button, body);
    row.replaceWith(item);
  });
}

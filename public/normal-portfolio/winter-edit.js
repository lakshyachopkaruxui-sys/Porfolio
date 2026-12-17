// The photo links remain ordinary full-size image links without JavaScript.
const sheet = document.querySelector('#winter-edit');

if (sheet) {
  const frame = sheet.querySelector('.winter-print-frame');
  const caption = sheet.querySelector('.winter-print-caption');
  const count = sheet.querySelector('.winter-print-index');
  const announcement = sheet.querySelector('.winter-announcement');
  const choices = [...sheet.querySelectorAll('.winter-frame')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let revision = 0;
  let selected = 0;

  async function showPhoto(index) {
    const request = ++revision;
    announcement.classList.add('visually-hidden');
    announcement.textContent = '';
    if (index === selected) {
      return;
    }
    const choice = choices[index];
    const image = new Image(Number(choice.dataset.width), Number(choice.dataset.height));
    image.alt = choice.dataset.description;
    image.decoding = 'async';
    image.src = choice.href;
    try {
      await image.decode();
    } catch {
      if (request === revision) {
        announcement.classList.remove('visually-hidden');
        announcement.textContent = choice.dataset.caption + ' could not load. Select it again to retry.';
      }
      return;
    }
    if (request !== revision) return;
    frame.replaceChildren(image);
    caption.textContent = choice.dataset.caption;
    count.textContent = (index + 1) + ' / ' + choices.length;
    choices[selected].removeAttribute('aria-current');
    choice.setAttribute('aria-current', 'true');
    selected = index;
    announcement.textContent = 'Photograph ' + count.textContent + '. ' + caption.textContent;
    if (!reduced.matches && !document.documentElement.classList.contains('reduce-motion') && image.animate) {
      image.animate([{opacity: .8}, {opacity: 1}], {duration: 160, easing: 'ease-out'});
    }
  }

  choices.forEach((choice, index) => {
    choice.setAttribute('role', 'button');
    choice.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      void showPhoto(index);
    });
    choice.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case ' ': next = index; break;
        case 'ArrowLeft': next = (index + choices.length - 1) % choices.length; break;
        case 'ArrowRight': next = (index + 1) % choices.length; break;
        case 'Home': next = 0; break;
        case 'End': next = choices.length - 1; break;
        default: return;
      }
      event.preventDefault();
      choices[next].focus({preventScroll: true});
      void showPhoto(next);
    });
  });
}

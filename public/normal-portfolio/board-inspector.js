// Positions are relative to the square crop of the original workshop photograph.
const photo = new URL('./assets/cases/giggles/build-photos/IMG-20261007-WA0008.jpg', import.meta.url);
const parts = [
  {
    id: 'phone', label: 'Phone stand', x: 33, y: 40,
    note: 'The long orange holder keeps the question in view. The player reads it on the phone, then answers on the board.',
  },
  {
    id: 'shapes', label: 'Shape buttons', x: 74, y: 28,
    note: 'In a shape round, the player presses a matching blue shape. I wired the buttons and programmed the board to recognise the choice.',
  },
  {
    id: 'reader', label: 'Card reader', x: 47, y: 54,
    note: 'The smaller orange holder marks the reader’s place. When a player taps an answer card, my program checks its RFID identifier.',
  },
];

function makeButton(label, className) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  return button;
}

function createInspector() {
  const dialog = document.createElement('dialog');
  dialog.id = 'giggles-board-inspector';
  dialog.setAttribute('aria-labelledby', 'board-inspector-title');
  dialog.innerHTML = `
    <div class="board-inspector-shell">
      <header class="board-inspector-header">
        <h2 id="board-inspector-title" tabindex="-1">Inside the Giggles board</h2>
        <button type="button" class="normal-cta board-inspector-close">Close</button>
      </header>
      <div class="board-inspector-body">
        <figure class="board-inspector-figure">
          <div class="board-inspector-stage">
            <img width="960" height="1280" alt="The Giggles prototype on a workshop table, with orange phone and card-reader holders and four blue shapes.">
            <span class="board-inspector-ring" aria-hidden="true"></span>
          </div>
          <figcaption>Our prototype during assembly, before the board artwork went on.</figcaption>
        </figure>
        <div class="board-inspector-notes">
          <p id="board-inspector-prompt">Choose a part to see how it works.</p>
          <div class="board-inspector-choices" role="group" aria-labelledby="board-inspector-prompt"></div>
          <div class="board-inspector-note" aria-live="polite" aria-atomic="true">
            <h3></h3>
            <p></p>
          </div>
        </div>
      </div>
    </div>`;
  const title = dialog.querySelector('h2');
  const stage = dialog.querySelector('.board-inspector-stage');
  const choices = dialog.querySelector('.board-inspector-choices');
  const note = dialog.querySelector('.board-inspector-note');
  const noteHeading = note.querySelector('h3');
  const noteCopy = note.querySelector('p');
  const buttons = [];
  let selected;
  let origin;

  function choose(part) {
    if (part === selected) return;
    selected = part;
    stage.style.setProperty('--pin-x', part.x + '%');
    stage.style.setProperty('--pin-y', part.y + '%');
    for (const control of buttons) control.setAttribute('aria-pressed', String(control.dataset.boardPart === part.id));
    noteHeading.textContent = part.label;
    noteCopy.textContent = part.note;
  }

  for (const [index, part] of parts.entries()) {
    const number = String(index + 1);
    const pin = makeButton(number, 'board-inspector-pin');
    pin.setAttribute('aria-label', part.label + ', on the photograph');
    pin.style.left = part.x + '%';
    pin.style.top = part.y + '%';
    stage.append(pin);
    const label = makeButton(part.label, 'board-inspector-choice');
    const key = document.createElement('span');
    key.className = 'board-inspector-key';
    key.setAttribute('aria-hidden', 'true');
    key.textContent = number;
    label.prepend(key);
    choices.append(label);
    for (const button of [pin, label]) {
      button.dataset.boardPart = part.id;
      button.addEventListener('click', () => choose(part));
      buttons.push(button);
    }
  }
  dialog.querySelector('.board-inspector-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (origin?.isConnected) origin.focus({preventScroll: true});
  });
  document.body.append(dialog);
  return trigger => {
    if (dialog.open) return;
    origin = trigger;
    choose(parts[0]);
    stage.querySelector('img').src = photo.href;
    dialog.showModal();
    dialog.scrollTop = 0;
    title.focus({preventScroll: true});
  };
}

let openInspector;

export function addBoardInspector(link) {
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const actions = document.createElement('div');
  actions.className = 'board-inspector-actions';
  const trigger = makeButton('Inspect the board', 'normal-cta board-inspector-open');
  trigger.dataset.boardInspect = '';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', () => {
    openInspector ||= createInspector();
    openInspector(trigger);
  });
  link.replaceWith(actions);
  actions.append(link, trigger);
}

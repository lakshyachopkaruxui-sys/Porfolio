// The four adjacent card faces are the team's original print artwork.
const artwork = new URL('./assets/cases/giggles/final-documentation/communication-cards.webp', import.meta.url);
const cards = [
  {label: 'I am sorry', answer: 'I’m sorry.', left: 20},
  {label: 'Thank you', answer: 'Thank you!', left: 343},
  {label: 'Can you help me?', answer: 'Can you help me?', left: 670},
  {label: 'Please stop', answer: 'Please stop.', left: 996},
];

export function mountGigglesCardTurn(parent, questions) {
  const doc = parent.ownerDocument;
  function element(tag, className, parent, text) {
    const el = doc.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }
  const activity = element('section', 'giggles-turn', parent);
  const heading = element('h4', 'giggles-turn-title', activity, 'Try a turn from the question bank');
  heading.id = 'giggles-turn-title';
  activity.setAttribute('aria-labelledby', heading.id);
  const question = element('p', 'giggles-turn-question', activity);
  question.id = 'giggles-turn-question';
  question.tabIndex = -1;
  const deck = element('div', 'giggles-turn-deck', activity);
  deck.setAttribute('role', 'group');
  deck.setAttribute('aria-labelledby', question.id);
  const footer = element('div', 'giggles-turn-footer', activity);
  const feedback = element('p', 'giggles-turn-feedback', footer);
  feedback.setAttribute('role', 'status');
  feedback.setAttribute('aria-atomic', 'true');
  const next = element('button', 'normal-cta giggles-turn-next', footer, 'Try another turn');
  next.type = 'button';
  let round = 0;
  let mistakes = 0;
  let completed = false;

  function choose(card) {
    if (completed) return;
    const [, answer, hint] = questions[round];
    const correct = card.answer === answer;
    for (const choice of choices) {
      if (choice.card === card) choice.button.dataset.response = correct ? 'correct' : 'retry';
      else delete choice.button.dataset.response;
    }
    if (correct) {
      completed = true;
      for (const choice of choices) {
        choice.button.setAttribute('aria-disabled', 'true');
        choice.button.tabIndex = choice.card === card ? 0 : -1;
      }
      // Mirror the board rules. Explain what the final score leaves out.
      feedback.textContent = [
        '1 point on the first try. An answer after a hint would earn the same point.',
        '1 point on the second try. The score doesn’t show the first card you chose.',
        '1 point after a hint. The score looks the same as a first try.',
        '0 points after the reveal. You could still practise the reply and finish the turn.'
      ][Math.min(mistakes, 3)];
      next.hidden = false;
      return;
    }
    mistakes++;
    if (mistakes === 1) feedback.textContent = 'Try again. The question stays on the phone.';
    else if (mistakes === 2) feedback.textContent = 'Hint · ' + hint;
    else feedback.textContent = 'The answer is “' + cards.find(item => item.answer === answer).label + '”. Tap that card to finish the turn.';
  }

  const choices = cards.map(card => {
    const button = element('button', 'giggles-turn-card', deck);
    button.type = 'button';
    button.setAttribute('aria-label', card.label);
    const face = element('span', 'giggles-turn-face', button);
    const image = element('img', 'giggles-turn-art', face);
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.width = 1324;
    image.height = 491;
    // Source-space crop of one 310 × 445 card, within the 1324 × 491 print sheet.
    image.style.left = -(card.left / 310) * 100 + '%';
    image.addEventListener('error', () => {
      face.replaceChildren();
      face.textContent = card.label;
      face.classList.add('giggles-turn-text');
    }, {once: true});
    image.src = artwork.href;
    button.addEventListener('click', () => choose(card));
    return {button, card};
  });

  function reset() {
    mistakes = 0;
    completed = false;
    next.hidden = true;
    question.textContent = questions[round][0];
    feedback.textContent = 'Choose the reply you would tap on the card reader.';
    for (const {button} of choices) {
      delete button.dataset.response;
      button.removeAttribute('aria-disabled');
      button.tabIndex = 0;
    }
  }
  deck.addEventListener('keydown', event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  });
  next.addEventListener('click', () => {
    round = (round + 1) % questions.length;
    reset();
    question.focus({preventScroll: true});
  });
  reset();
}

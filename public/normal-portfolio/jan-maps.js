// Drawn in the study ink. All nouns, verbs and alternatives are live HTML.
// The research maps describe the original purchase, the relationship map the later prototype.
const ink = {
  phone:'M20 6Q21 4 25 4L44 3Q47 3 47 6L50 44Q50 48 47 48L26 50Q23 50 23 47ZM21 10 47 9M23 41 49 40M34 45l4-.4M28 18l4-2 3 5-2 3 4 4 3-2 4 4-4 4Q30 30 28 18ZM53 14q6 4 3 10M57 10q8 6 4 17M15 14q-5 4-3 12',
  blister: 'M13 16Q29 11 41 5L56 37 28 49Z M14 17L26 49M44 7L58 37 31 50 M21 20c3-6 10-3 8 2s-11 4-8-2 M33 15c3-5 10-3 8 2s-11 4-8-2M26 31c3-5 10-3 8 2s-11 4-8-2 M38 26c3-5 10-3 8 2s-11 4-8-2 M30 37l6 4m-5 0 4-6m6-1 6 2m-4 2 3-6M8 12 5 9M13 8 12 4',
  script: 'M16 7 44 5 52 13 54 43Q32 45 19 47Z M44 6v9l8-1M14 12l2 38 33-3M24 14l1 9m-1-9q10-1 5 4l-4 1 8 5m-1-5-4 6M37 21l9-1 M24 30l21-2M25 35l14-1M37 40l4-4q-1 7 3 2t3 1',
  kendra: 'M10 22l3 23 45-1 1-21M8 18l5-10 41-2 7 11Q34 19 8 18Z M8 18q2 12 10 2 6 8 11 0 6 7 11 0 4 8 10 0 8 7 11-3M20 9l-2 8m10-9 1 8m8-8 2 8m7-9 4 9M20 44l-1-16 12-1 1 17M39 30l13-1v9H39ZM45 31v5m-2-2h5M6 46l56-2',
  empty: 'M11 12l46-3 2 35-45 2ZM14 27l43-2M18 25l-1-9h6l1 9M27 25l-1-11h5l2 11M19 43l-1-9h7l1 9m5 0-1-11h5l1 10M40 43l-1-11h5l1 10M43 15l7 6m-1-7-5 7M7 47l52-2M56 5l3-3m1 6 4-1',
  operator: 'M25 14q0-10 11-9 11 0 8 12l-2 5q-7 9-14 0zM25 13q8 1 11-5 2 4 8 4M28 23l-1 4q-14 2-16 18m30-22 1 4q15 1 18 17M28 28l8 15 6-15M20 32l3 6-6 1 9 7m23-15-2 5 6 2-8 8M30 17h1m6 0h1M11 46l49-2M33 21q2 1 4-1',
  warehouse: 'M7 19 32 5 62 17M13 17l1 28 43-1-2-29M23 44l-1-20 25-1 2 20M23 28h23m-23 4 23-1M25 44v-8h8v8m5-1-1-8h8v8M26 15l13-1M9 46l51-2',
  card: 'M8 14Q7 10 14 10L55 7Q60 7 60 11L62 36Q62 39 59 39L13 43Q9 43 9 40Z M11 43l2 2 46-4M19 23q-1-7 5-6 5 0 4 6-4 7-9 0M16 33q1-8 8-7 6 0 8 6zM37 19l16-2M37 24l12-1M38 29l16-2M17 37l31-3',
  person: 'M15 46q0-15 14-17l1-3M42 26l1 3q14 2 13 16M24 16Q22 5 34 5q10-2 12 9l-1 5q-2 10-10 10-10-1-11-13zM24 15q8 0 13-6 2 5 8 4M30 18h1m7-1h1m-6 6q2 2 5-1M27 30q6 12 17-1M22 41v5m26-5v4',
  ask: 'M10 11Q10 8 14 8L52 6Q58 6 58 10L60 31Q60 34 57 34L34 36 20 46 22 37 14 38Q11 38 11 34ZM28 17q0-6 7-5 9 2 2 8-4 2-3 5M34 29l1-1m1 9 19-1',
  consent: 'M24 21l-1-6Q23 4 35 4T47 19M15 22l37-3q3 0 3 4l1 18q0 3-4 3l-33 2q-3 0-3-4ZM28 32l5 6 11-13M30 33l4 3 9-10M19 48l31-2',
  order: 'M10 22l21-9 27 6-23 11zM10 22l3 19 23 7 23-11-1-18M35 30l1 18M21 17l24 8v9l5-2v-9l-22-8M19 32l9 3M19 36l6 2M12 11 9 7M20 9l-1-5M52 11l3-5',
  receipt: 'M17 8l5 2 4-4 5 3 4-4 4 3 4-3 5 3 4-3 2 39-6-2-5 5-5-4-5 4-5-3-5 4-4-3ZM24 18l11-1m7-1h5M24 23l7-1m11 0 5-1M25 30l23-2M38 37l10-1'
};

const drawing = key => `<svg viewBox="0 0 70 54" aria-hidden="true" class="jm-ink"><path d="${ink[key]}"/></svg>`;
const arrow = `<svg class="jm-turn" aria-hidden="true" viewBox="0 0 80 18" preserveAspectRatio="none"><path d="M3 10Q31 7 75 9M66 3L76 9 67 15M8 11q24-2 42-2"/></svg>`;

function studyFigure(name, title, content) {
  const figure = document.createElement('figure');
  figure.className = 'jan-map jm-' + name;
  figure.setAttribute('aria-label', title);
  figure.innerHTML = content;
  return figure;
}
function fork(join = false) {
  const tips = join ? 'M294 41L300 49 306 41' : 'M94 41L100 49 106 41M294 41L300 49 306 41M494 41L500 49 506 41';
  return `<svg aria-hidden="true" class="jm-fork" viewBox="0 0 600 52" preserveAspectRatio="none">
    <path ${join ? 'transform="translate(0 52) scale(1 -1)"' : ''} d="M300 3L300 48M100 48Q98 28 116 27L282 25Q300 25 300 12Q300 25 317 25L481 26Q501 26 500 48"/>
    <path d="${tips}"/></svg>`;
}
function relationships() {
  const rows = [
    [['card','Health card'], 'identifies', ['person','Patient'], 'chooses a', ['script','Prescription']],
    [['operator','Kendra staff'], 'send an', ['ask','Access request'], 'may lead to', ['consent','Permission']],
    [['script','Prescription'], 'lists', ['blister','Medicines'], 'selected for a', ['order','Pickup order']],
    [['kendra','Kendra'], 'prepares a', ['order','Pickup order'], 'listed on a', ['receipt','Receipt']]
  ];
  return studyFigure('records', 'How the records in the patient app relate', rows.map(row =>
    `<div class="jm-relation">
      <div class="jm-chain">${row.slice(0,5).map(item =>
        typeof item === 'string' ? `<span class="jm-link">${item}${arrow}</span>` :
          `<strong>${drawing(item[0])}${item[1]}</strong>`).join(' ')}</div>

    </div>`).join(''));
}


export function mountJanMaps(entries) {
  const flow=entries.get('service-models').section;
  const path=studyFigure('counter','Three steps in a pharmacy visit',`<ol class="jm-triplet" role="list">
    <li>${drawing('person')}<div><strong>Family</strong><p>May ask the Kendra about opening hours and stock.</p></div>${arrow}</li>
    <li>${drawing('operator')}<div><strong>Pharmacy staff</strong><p>Match the prescription to a pack and check the quantity.</p></div>${arrow}</li>
    <li>${drawing('receipt')}<div><strong>Cashier</strong><p>Records the sale and gives the family a bill.</p></div></li>
  </ol>`);
  flow.querySelector('.story-body').after(path);
  const journey=entries.get('synthesis').section;
  const visual=studyFigure('journey','Three possible responses to a shortage',`<div class="jm-prompt">One item is out of stock.</div>${fork()}
    <ul class="jm-branches" role="list">
      <li>${drawing('phone')}<div><strong>Wait for a call</strong><p>Leave a number. After the call, return with the prescription.</p></div></li>
      <li>${drawing('kendra')}<div><strong>Try another Kendra</strong><p>Travel to a second store and show the prescription again.</p></div></li>
      <li>${drawing('blister')}<div><strong>Pay more today</strong><p>Ask the pharmacist about a costlier alternative in stock.</p></div></li>
    </ul>`);
  journey.querySelector('.story-body').after(visual);
  const records = entries.get('relationships').section;
  records.append(relationships());
}

// Source lookup is loaded only after the same-origin service explicitly says
// live AI is unconfigured. These are published excerpts, never model responses.
const projects = [
  ['connectaid', 'ConnectAid', /connect\s?aid/i],
  ['giggles', 'Giggles', /giggles/i],
  ['syringe', '20 cc Syringe', /syringe/i],
  ['pixel-mania', 'Pixel Mania', /pixel\s?mania/i],
  ['workplace-mode', 'Workplace Mode', /workplace\s?mode|automotive hmi/i],
  ['jan-aushadhi', 'Jan Aushadhi', /jan\s?(?:aushadhi|ausadhi|aushadi)/i],
  ['tear', 'TEAR', /\btear\b/i],
  ['dhan-drishti', 'Dhan Drishti', /dhan\s?dri(?:shti|sti)/i],
];
const work = {label: 'Browse projects', url: '#work'};
const about = {label: 'About Lakshya', url: '#about'};
const experience = {label: 'Read the experience section', url: '#background'};

async function read(path, signal) {
  const response = await fetch(new URL(path, import.meta.url), {signal});
  if (!response.ok) throw new Error('The portfolio excerpt could not load. Open a source below or try again.');
  return response.json();
}

export async function portfolioExcerpt(question, activeId, signal) {
  const matched = projects.find(([, , term]) => term.test(question));
  const recommend = /which project (?:should|first)|where (?:do|should|can) I start|recommend.{0,15}project|project.{0,15}(?:start with|look at first)/i.test(question);
  const current = projects.find(([id]) => id === activeId);
  const project = matched || (recommend ? projects.find(([id]) => id === 'jan-aushadhi') : current);
  const ownership = /contribut|\brole\b|ownership|responsibilit|personally|what (?:did|part)|who (?:made|built|designed)/i.test(question);
  const turn = /one turn|a turn|how (?:do|does).{0,20}(?:turn|game|giggles|board) work|how to play/i.test(question);
  const parts = /physical|materials?|components?|parts|made of|built (?:with|from)|3d.print|card reader|shape buttons?|phone holder/i.test(question);
  const overview = /about|overview|summari[sz]e|summary|explain|what is|what’s|what's|tell me about/i.test(question);
  if (project) {
    const [id, name] = project;
    const source = {label: 'Read ' + name, url: '#project-' + id};
    const topic=/outcome|test|learn|success|result|validat|finding|evidence|impact|chang.*after/i.test(question)?'result':
       /design decision|why|solution|approach|design choice/i.test(question)?'choice':
       /problem|challenge|difficult/i.test(question)?'problem':null;
    if (topic && !ownership) {
      const {openings} = await import('./field-notes.js?v=b815ef4088b2');
      const entry = openings[id];
      const text = topic === 'problem' ? entry.why
        : topic === 'choice' ? entry.decision || entry.how
        : entry.result || entry.how;
      return {text, sources:[source]};
    }
    const shortName = matched && question.replace(matched[2], '').trim().replace(/[?!.]/g, '') === '';
    if (ownership || recommend || (id === 'giggles' && (turn || parts)) || (matched && (overview || shortName))) {
      const {opening, story} = await read('./reader-data/' + id + '.json', signal);
      if (id === 'giggles' && (turn || parts) && !ownership) {
        const product = story.sections.find(section => section.id === 'product');
        const first = product?.blocks.find(block => block.type === 'paragraph')?.text;
        const physical = opening.views.find(view => view.label === 'Board in assembly');
        const assembly = story.sections.find(section => section.id === 'architecture')?.blocks
          .find(block => block.type === 'gallery')?.visuals;
        const electronics = assembly?.find(visual => visual.alt?.includes('ESP32'))?.alt;
        const printed = assembly?.find(visual => visual.alt?.includes('3D printer'))?.caption?.split(' · ')[0];
        const text = turn ? first : [physical?.alt, electronics, printed && 'The holders were fabricated using a 3D printer.'].filter(Boolean).join(' ');
        return {text: text || opening.intro, sources: [source]};
      }
      return {text: ownership ? opening.ownership : opening.intro, sources: [source]};
    }
  }
  if (/experience|work history|employ|internship|baragaun|novae|where.{0,14}worked/i.test(question)) {
    const resume = await read('./resume-content.json', signal);
    const records = resume.experience.filter(job => !/baragaun|novae/i.test(question) || question.toLowerCase().includes(job.organization.split(' ')[0].toLowerCase()));
    return {text: records.slice(0, 2).map(job => [job.title + ', ' + job.organization + '.', job.claims[0]].join(' ')).join('\n\n'), sources: [experience]};
  }
  if (/who is|about lakshya|background|profile|introduce|approach|kind of designer/i.test(question)) {
    const resume = await read('./resume-content.json', signal);
    return {text: resume.biofacts.slice(0, 2).map(item => item.text).join(' '), sources: [about]};
  }
  if (/contact|email|reach lakshya/i.test(question)) {
    return {text: 'Email Lakshya at lakshyachopkaruxui@gmail.com.', sources: [{label: 'Contact Lakshya', url: '#contact'}]};
  }
  const source = project && {label: 'Read ' + project[1], url: '#project-' + project[0]};
  return {text: 'Choose a published source to explore this question.', sources: [source, work, about].filter(Boolean)};
}

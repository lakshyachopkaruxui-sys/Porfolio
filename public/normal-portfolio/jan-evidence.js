// Original fieldwork and report artifacts; see the adjacent SOURCE.json records.
const fieldwork = 'assets/cases/jan-aushadhi/fieldwork/';
const models = 'assets/cases/jan-aushadhi/extended-evidence/';
const source = (name, width, height, alt, caption, extra = {}) => ({
  src: `${models}${name}.webp`, previewSrc: `${models}${name}-preview.webp`,
  width, height, alt, caption, ...extra,
});

export const JAN_FIELDWORK_PHOTOS = [
  {src: `${fieldwork}interview-visit.webp`, previewSrc: `${fieldwork}interview-visit-preview.webp`,
    width: 1800, height: 1350, personal: true,
    alt: 'Lakshya in a maroon shirt beside an older interview participant holding a child, with another child in front.',
    caption: 'Jan Aushadhi fieldwork · With an interview participant and children during our research visit.'},
  {src: `${fieldwork}team-interview.webp`, previewSrc: `${fieldwork}team-interview-preview.webp`,
    width: 1800, height: 1350, personal: true,
    alt: 'Lakshya and his three academic teammates standing with an interview participant during Jan Aushadhi fieldwork.',
    caption: 'Jan Aushadhi fieldwork · Our four-person academic team with an interview participant.'},
];

export const JAN_SOURCE_MODELS = {
  flow: source('flow-model', 3730, 2520,
    'Original contextual-inquiry flow model connects patients, family, clinicians, Kendras, pharmacies and medicine-supply actors.',
    'A medicine purchase connects the patient and family with clinicians, pharmacy staff and suppliers.'),
  priorities: source('stakeholder-priorities', 2136, 1746,
    'Original power–interest map groups patients, customers, Kendra operators, warehouse operators, manufacturers and government alongside other service actors.',
    'Our team placed patients and pharmacy operators in the high-interest group with less power, while government and manufacturers had more influence in our assessment.'),
  problem: source('problem-statement', 2360, 246,
    'Original selected problem statement links medicine spending with limited access to information about medicine options and prices.',
    'We narrowed the brief to what people can learn about medicine options and prices before making a purchase.'),
  brainstorming: source('brainstorming-map', 2270, 1135,
    'Original brainstorming map explores prescription upload, medicine availability, delivery, records, subscription, composition information and a medicine kiosk.',
    'Our early ideas ranged from checking stock before a visit to collecting medicines at a kiosk.'),
  team: source('brainstorming-team', 760, 425,
    'The project team discussing ideas at a table during the original Jan Aushadhi brainstorming session.',
    'Our team discussing the first service ideas together.', {personal: true}),
  selectedService: source('selected-service-flow', 1946, 3066,
    'Service diagram showing registration, identity verification and issue of a proposed health card.',
    'The proposed Kendra checks identity documents. Incomplete records need a follow-up. Successful verification leads to a digital copy or a physical card.', {kind: 'diagram'}),
  kiosk: source('kiosk-concept-pair', 1404, 676,
    'Two original kiosk concept illustrations: a close-up dispensing-machine proposal and a contextual hospital-corridor view.',
    'Two illustrations of the proposed kiosk show the machine and where someone might find it in a hospital corridor.'),
};

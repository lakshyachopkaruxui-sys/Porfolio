// Complete concept inventory from the unchanged 65-page team report.
// Original illustrations and new presentation diagrams have separate provenance.
import {JAN_SOURCE_MODELS} from './jan-evidence.js?v=20261104-flow-audit';
const p = text => ({type: 'paragraph', text});
const h = text => ({type: 'heading', text});
const list = items => ({type: 'list', items});
const disclosure = (title, blocks) => ({type: 'details', title, blocks});
const figure = visual => ({type: 'figure', visual});
const path = 'assets/cases/jan-aushadhi/concepts-20261108/';
const sourceFigure = (file, width, height, alt, caption) => figure({src: path + file, width, height, alt, caption});

export const JAN_BRAINSTORM_IDEAS = [
  'Medicine Maker — composition-setting app for chronic conditions',
  'DigiLocker for health needs', 'Jan Aushadhi branding rework', 'Composition teller',
  'Subscription model', 'WhatsApp integration', 'Creating a database',
  'Upload a prescription and order medicines', 'Medicine delivery',
  'ATM-style medicine kiosk', 'Scheduled medicine purchasing', 'Medicine takeaway system',
  'Check availability across Kendras', 'Quality-checker machine', 'Medicine arranger',
];
export const JAN_DEVELOPED_CONCEPTS = [
  {id: 'card-app', title: 'Unified health card and app', pages: [47,48,51,52,53,54,55,56,57,58,59,60,61,62,63], status: 'Selected by our team for further development'},
  {id: 'kiosk', title: 'Medicine-dispensing kiosk', pages: [48,49], status: 'Explored alternative; later interface-learning continuation'},
  {id: 'rfid', title: 'RFID-enabled medicine packaging', pages: [50], status: 'Explored traceability concept'},
];
export const JAN_APP_FEATURES = [
  'Medicine information', 'Kendra location and contact details', 'Order-ahead collection',
  'AI-assisted prescription reading and quantity suggestion', 'Medical history',
  'Prescription hub', 'Lab-test repository', 'Insurance tracking',
  'Card management', 'Permission-based third-party access', 'Expense tracking',
];
export const JAN_FUTURE_IDEAS = [
  'Store lab results', 'Connect wearable data', 'Medical-expense tracker',
  'AI health prediction', 'Calories and macros from food photos', 'Support-group community',
  'In-app video consultation', 'Consultation recording and automatic notes',
  'Medicine subscriptions and refills', 'Public-health emergency alerts',
  'Insurance comparison and claims portal', 'Medicine-demand prediction',
  'ABHA integration', 'Alexa / Google Home medicine reminders',
];
export const JAN_STORYBOARDS = [
  ['doctor-storyboard-source.png',794,1146,'Doctor','The doctor uses the card to retrieve the patient’s record during the proposed consultation.'],
  ['new-user-storyboard-source.png',870,1012,'New user','A first visit begins at the registration desk and ends with a card linked to the patient’s account.'],
  ['existing-user-storyboard-source.png',906,557,'Existing user','A returning user checks medicine details on a phone before arranging collection.'],
  ['kendra-storyboard-source.png',844,1495,'Kendra operator','The operator receives a request, checks the medicine and sends a ready-for-pickup message.'],
  ['pharmacy-storyboard-source.png',840,1415,'Local pharmacy operator','At the pharmacy counter, staff check the prescription and available medicines before collection.'],
];

// Each chapter opens on its key screen. Alternative states stay available in place.
const patientChapters = [
  ['Prescription', 'Two medicines on one list', 'Ramesh has a prescription from Lake Clinic. He can open it from Home or add a paper copy. The list keeps both medicines together while he checks what each costs.', [
    ['home','Home','Ramesh’s home screen shows a Lake Clinic prescription for two medicines with an estimated total of ₹20.'],
    ['scan','Add a copy','Take a photo, select a file or use a practice prescription.'],
    ['rx','Records','The prescriptions list shows the clinic, date, doctor and number of medicines.']]],
  ['Pack price', 'What does ₹12 buy?', 'A price means little without a quantity. Ramesh can check the strength and pack size together. If he wants to compare options, he can ask a professional to review the match.', [
    ['drug','Pack','Paracetamol 500 mg, 10 tablets per pack, for ₹12.'],
    ['match','Search','A single result shows the strength, number of tablets and price per pack.'],
    ['compare','Compare','A comparison for the same pack quantity offers professional review or keeping the original.'],
    ['cart','List','One pack of tablets and one ORS sachet bring the estimated total to ₹20.']]],
  ['Kendras', 'Is the shorter trip worth it?', 'Park Lane is 600 metres away and lists only the tablets. Market Road is twice as far and lists both items. Ramesh can weigh the extra distance against a second trip.', [
    ['partial','Options','Market Road offers both items for ₹20. Park Lane offers one for ₹12, with the ₹8 sachet still needed.'],
    ['stores','Nearby','A list of nearby Kendras shows distance, hours and the next pickup time.'],
    ['store','Details','Park Lane has directions, a phone number and a pickup window.']]],
  ['Language', 'The same choice in three languages', 'A patient reading in Marathi or Hindi still needs to spot the missing pack. I kept the complete and partial options in the same order, with the outstanding amount beside the missing item.', [
    ['mr','मराठी','The two pickup options and outstanding ₹8 are shown in Marathi.'],
    ['hi','हिन्दी','The same comparison in Hindi keeps the remaining ORS item below the partial option.'],
    ['partial','English','The English view lists full and partial pickup with the same quantities.']]],
  ['Partial pickup', 'The missing ₹8 stays visible', 'Ramesh chooses Park Lane. Before he sends the request, he sees exactly what the pharmacy can supply. The sachet stays on his list. It has not been reserved or paid for.', [
    ['partialConfirm','Confirm','The confirmation lists ₹12 payable and ₹8 still needed, with a choice to keep looking.'],
    ['review','Review','Pickup review shows the store, date, time and the two separate amounts.']]],
  ['Pickup time', 'Packed today. Collect tomorrow.', 'The pharmacy has packed the tablets. Ramesh’s slot is tomorrow from 4 to 5 pm. Until then he can contact the Kendra. The counter action appears during the booked hour.', [
    ['waiting','Before pickup','Packed tablets are listed with tomorrow’s time and a contact option.'],
    ['ready','During pickup','During the booked hour, At the counter becomes available.']]],
  ['Receipt', 'Where did the sachet go?', 'Ramesh pays ₹12 for the tablets. The receipt lists the unfilled sachet at ₹0 and returns it to his cart. The ₹8 difference is a purchase he still needs to make.', [
    ['receipt','Receipt','The receipt records ₹12 paid for tablets and ₹0 for the unfilled ORS.'],
    ['cart','Original list','Before pickup, the two items together cost an estimated ₹20.']]],
  ['Consent', 'Who can see the prescription?', 'On a separate visit, Ramesh can show his card or a prescription QR. A scan opens a request. He can check the pharmacy, person and record before allowing one view or declining.', [
    ['consent','Request','A request from Market Road Kendra asks to view only the Lake Clinic prescription once.'],
    ['wallet','Card','The card hides the photo and full number and offers an identification code.'],
    ['staffAsk','Card scan','A staff check of the card leads to a private choice about sharing.'],
    ['share','Recipient','Select who will scan the code and confirm the prescription.'],
    ['showcode','QR','A temporary QR identifies the request. The scan is simulated.'],
    ['shared','Allow','Access history distinguishes an allowed request from a viewed record.'],
    ['denied','Decline','Access history confirms there is no active permission.']]]
];

export function enrichJanConceptStory(story) {
  const direction = story.sections.find(section => section.id === 'direction');
  const earlier = direction.blocks;
  const kioskStart = earlier.findIndex(block => block.type === 'heading' && block.text === 'The earlier kiosk alternative');
  if (kioskStart < 0) throw new Error('Jan original kiosk evidence is missing');
  const oldKioskFigures = earlier.slice(kioskStart).filter(block => block.type === 'figure');
  const selected = {
    id: 'selected-service', title: 'Selected card and app', body: [], blocks: [
      p('Our team proposed a card to identify the patient and an app to manage prescriptions. I followed one fictional prescription through the app to see what a patient could decide before leaving home.'),
      {type: 'patient-screens', chapters: patientChapters},
      p('These screens come from the Android prototype, v2.3.1. The pharmacies, stock, payments and sharing requests are simulated. This is an independent design study.'),
      {type: 'sources', items: [{title: 'Try the earlier collection simulation', href: './design/jan-kiosk-lab-20261108/card-app.html', note: 'Explore how the service handles unavailable stock, an unclear prescription or a request that needs staff help.'}]},
      h('Who can promise a medicine is ready?'),
      {
        "type": "decision-spread",
        "exhibits": [
          {
            "label": "The patient asks",
            "src": "assets/cases/jan-aushadhi/evidence/collection-request-detail.webp",
            "fullSrc": "assets/cases/jan-aushadhi/concepts-20261108/kendra-storyboard-source.png",
            "alt": "Original storyboard panels show an order placed by phone and the pharmacy operator receiving the request.",
            "width": 844,
            "height": 490,
            "caption": "One caregiver already contacted the pharmacy before travelling. Our team’s proposed app gives that question a route to the Kendra operator."
          },
          {
            "label": "The pharmacy confirms",
            "src": "assets/cases/jan-aushadhi/evidence/stock-confirmation-detail.webp",
            "fullSrc": "assets/cases/jan-aushadhi/concepts-20261108/kendra-storyboard-source.png",
            "alt": "The operator checks the medicine and then issues a ready-for-pickup message in the same storyboard.",
            "width": 844,
            "height": 443,
            "caption": "In the next panels, the operator checks the stock and prepares the order before sending the pickup message. The customer-facing answer depends on that work."
          }
        ],
        "conclusion": {
          "label": "What a field pilot needs to check",
          "text": "Who updates stock, and what happens if staff cannot confirm it? A service pilot with pharmacy staff and caregivers would test whether this handoff works in practice."
        }
      },
      h('Three connected journeys'),
      {type: 'points', items: [
        {title: 'Join with help', body: 'A proposed registration centre checks documents and issues a physical or digital card. Consent and information requirements need review before real enrolment.'},
        {title: 'Keep the prescription available', body: 'The proposed doctor journey retrieves the permitted record and adds a prescription. It depends on consent, reliable records and staff access; no medical-record integration was built.'},
        {title: 'Plan collection', body: 'The proposed app checks medicine information and availability, then sends a collection request to the Kendra. The pharmacy prepares the order and helps with collection.'},
      ]},
      h('Where the service still needs a person'),
      {type: 'points', items: [
        {title: 'An availability result needs an owner', body: 'Our proposed pharmacy flow assigns stock checking to the operator. A real pre-travel result would need someone responsible for its accuracy and freshness. The new walkthrough supplies fictional results; an unknown result routes to help.'},
        {title: 'A request is not a reservation', body: 'The walkthrough creates a local reference awaiting store review. Staff would need to agree who receives it, when they confirm it and whether stock is held before anyone travels. No request in this prototype contacts a pharmacy.'},
        {title: 'The handoff must be completed', body: 'Our service design places prescription review, stock checks and fulfilment with pharmacy staff. Passing a reference to the help screen only marks that dependency; it does not mean staff accepted the request or authorised collection.'},
      ]},
      h('What the card and app were intended to contain'),
      list(JAN_APP_FEATURES),
      p('We also proposed AI-assisted reading and quantity calculation. These functions were not implemented or evaluated. The new walkthrough uses prepared fictional items and fixed limits; it does not interpret a prescription or recommend a medicine.'),
      disclosure('How enrolment and prescription collection would work', [
        figure(JAN_SOURCE_MODELS.selectedService),
        p('Our first enrolment flow placed biometric capture before consent, asked for up to ten years of medical history and allowed about a month to issue a card. I would revisit that burden and the timing of consent with staff and patients. The walkthrough starts after enrolment, with a prepared account.'),
        sourceFigure('doctor-flow-source.png',510,1261,'Diagram of the proposed doctor visit and access to prescription records.','Staff could scan a card or enter the code manually. The proposal also explores extracting text from a handwritten prescription. Accuracy and clinical verification remain unresolved.'),
        sourceFigure('pharmacy-flow-source.png',1041,1453,'Original proposed Kendra and local-pharmacy prescription and collection flow.','At the counter, a pharmacist would check stock before handing over the medicine. The proposed delivery route adds quantity review, an address, payment and tracking.'),
      ]),
      disclosure('Five perspectives on the service', [
        p('We storyboarded how five people might use the proposed card and app. These scenes illustrate the concept.'),
        ...JAN_STORYBOARDS.map(([file,width,height,actor,caption]) => sourceFigure(file,width,height,`Illustrated storyboard of the proposed service from the ${actor.toLowerCase()} perspective.`,caption)),
      ]),
    ],
  };
  return {...story, sections: story.sections.flatMap(section => {
    if (section.id === 'direction') return [{...section, body: [], blocks: [
      p('We generated fifteen early ideas and developed three directions: a unified health card and app, a dispensing kiosk, and RFID-enabled packaging. We developed the card and app further. The kiosk and packaging remained alternatives.'),
      {type: 'points', items: JAN_DEVELOPED_CONCEPTS.map(concept => ({title: concept.title, body: concept.status + '.'}))},
      h('Why develop a shared card and app?'),
      p('We chose the card and app because they could help someone find their prescription and ask about stock before leaving home. We have yet to compare these concepts with patients or pharmacy staff.'),
      {type: 'points', items: [
        {title: 'Reach the decision before travel', body: 'The mapped purchase already involved contacting the pharmacy for availability. An app or another remote channel could support that earlier step; a machine at the pharmacy cannot solve it on its own.'},
        {title: 'Carry information between people', body: 'The proposed card links a patient account to doctor and pharmacy interactions. The packaging concept instead identifies a package record. Those are different service roles, so one is not a direct replacement for the other.'},
        {title: 'Accept the coordination cost', body: 'The card/app depends on reliable records, current stock and participating staff. Its broader feature list does not remove those dependencies. The present walkthrough therefore concentrates on checking and requesting collection, with other functions left as proposed scope.'},
      ]},
      disclosure('See all fifteen brainstorming ideas', [
        p('Our early ideas explored where people might get information, store a prescription or collect an order.'),
        list(JAN_BRAINSTORM_IDEAS), figure(JAN_SOURCE_MODELS.brainstorming), figure(JAN_SOURCE_MODELS.team),
      ]),
      h('Unified health card and app'),
      p('We proposed one route for keeping prescription information accessible, understanding medicine options and planning a collection. We mapped what registration staff, doctors and pharmacy operators would each need to do.'),
      h('Medicine-dispensing kiosk'),
      p('We explored a machine beside a pharmacy to guide identification, prescription selection, stock checks, payment and collection. It would still depend on reliable stock, staff support and clear recovery when a purchase fails. Its illustrations are concept artwork, not hardware photographs.'),
      ...oldKioskFigures,
      p('The earlier flow considered missing prescriptions, unavailable stock, permitted quantities, retry/cancel and receipts. A kiosk at the pharmacy cannot by itself answer the question of availability before someone travels. That still needs a separate information channel.'),
      h('RFID-enabled medicine packaging'),
      p('We proposed a unique package identity linked to batch, expiry, billing and supporting quality records. The intended route was tagging, a recorded bill, and access through a shared link. The tag and the records behind it were not implemented; the illustration does not establish authenticity or medicine quality.'),
      {type: 'sources', items: [{title: 'Inspect the fictional package-record example', href: './design/jan-kiosk-lab-20261108/rfid-preview.html', note: 'New explanatory interaction · No tag reader or verified product record. It separates a record’s fields from evidence that a medicine is authentic.'}]},
      sourceFigure('rfid-packaging-source.png',1039,734,'Original concept illustration of a medicine carton and strips with package identity labels.','Concept illustration of a tagged medicine package. We explored how a package identifier could lead to batch and expiry information.'),
      p('We did not run a comparative test of the three concepts. I later returned to the kiosk as a separate exercise in designing for an unfamiliar interface.'),
    ]}, selected];
    if (section.id === 'proposed-journey') return [{...section, body: [], blocks: [
      ...(section.body || []).map(p),
      {type: 'sources', items: [{title: 'Try the separate kiosk interface exploration', href: './design/jan-kiosk-lab-20261108/', note: 'Later learning exercise · AI-assisted prototype. All identity, stock, payment and collection states are simulated; not evaluated with participants.'}]},
    ]}];
    if (section.id === 'next') return [{...section, body: [], points: undefined, blocks: [
      ...(section.body || []).map(p), ...(section.blocks || []),
      h('A lesson from the mapped purchase'),
      p('The caregiver sequence already used phone or WhatsApp contact to check a pharmacy before travelling. That experience shaped my next priority: make the stock result, request status and handoff to staff understandable before adding account features.'),
      ...(section.points?.length ? [{type: 'points', items: section.points}] : []),
      disclosure('Fourteen ideas for future exploration', [
        p('These ideas came out of brainstorming. Each would need a separate service, privacy and feasibility assessment before development.'),
        list(JAN_FUTURE_IDEAS),
      ]),
    ]}];
    return [section];
  })};
}

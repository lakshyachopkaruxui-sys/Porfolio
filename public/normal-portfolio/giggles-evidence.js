import {GIGGLES_FINAL_ASSETS} from './assets/cases/giggles/final-documentation/asset-data.js';
import {GIGGLES_TESTING_SESSIONS} from './giggles-final-data.js';
// Final-document Giggles narrative. See docs/giggles-final-source-audit-20261105.md.
// Artifact exports retain original pixels; concept and measured-outcome boundaries remain explicit.
const paragraph = text => ({type: 'paragraph', text});
const heading = text => ({type: 'heading', text});
const points = items => ({type: 'points', items});
const list = items => ({type: 'list', items});
const table = (caption, columns, rows) => ({type: 'table', caption, columns, rows});
const chapter = (id, title, blocks) => ({id, title, body: [], blocks});
const gallery = (visuals, layout) => ({type: 'gallery', visuals, ...(layout ? {layout} : {})});
const picture = visual => ({type: 'figure', visual});

const dimensions = {
  'read-the-room-concept': [1312,1199], 'sequencing-concept': [1312,1199],
  categories: [842,305], 'communication-cards': [2058,764], 'board-layout': [1600,1600],
  'emotion-cards': [2057,764], 'shape-controls': [2170,725],
  'child-logo': [720,360], 'child-start': [720,360], 'child-turn': [720,360],
  'child-correct': [720,360], 'child-retry': [720,360], 'child-hint': [720,360],
  'child-finish': [720,360], 'child-completed': [720,360],
  'teacher-profile': [390,1449], 'teacher-welcome': [390,844], 'teacher-add': [390,844],
  'teacher-setup': [390,844], 'teacher-children': [390,844], 'teacher-ai': [390,1834],
  'teacher-progress': [390,853], 'teacher-history': [390,936],
  'teacher-session': [390,1216], 'teacher-settings': [390,853],
  'research-flow': [1001,1369], 'research-classroom-sequence': [709,945],
  'research-parent-sequence': [709,945], 'research-artifacts': [1133,1203],
  'research-affinity': [940,1135], 'research-stakeholders': [940,997],
  'research-caregiver-comparison': [827,465],
};
const previews = new Set(['communication-cards', 'emotion-cards', 'shape-controls']);
function visual(name, alt, caption, extra = {}) {
  const [width,height] = dimensions[name];
  return {
    src: `assets/cases/giggles/evidence/${name}.webp`,
    ...(previews.has(name) ? {previewSrc: `assets/cases/giggles/evidence/${name}.preview.webp`} : {}),
    width, height, alt, caption, ...extra,
  };
}
const figure = (name, alt, caption, extra) => picture(visual(name, alt, caption, extra));
const childScreen = (name, alt, caption) => visual(`child-${name}`, alt, caption);
const teacherScreen = (name, alt, caption) => visual(`teacher-${name}`, alt, caption, {phone: true});

export const GIGGLES_QUESTION_BANK = {
  communication: [
    ['Someone keeps taking your pencil.', 'Please stop.', 'How would you stop someone?'],
    ['You cannot open your lunch box.', 'Can you help me?', 'Ask for help'],
    ['A friend gives you a gift.', 'Thank you!', 'What do you say when someone gives you something?'],
    ['You accidentally break your friend’s toy.', 'I’m sorry.', 'What do you say when you make a mistake?'],
    ['Your teacher gives you a sticker.', 'Thank you!', 'What do you say when someone gives you something?'],
    ['You cannot tie your shoelaces.', 'Can you help me?', 'Ask for help'],
  ],
  emotion: [
    ['Child is smiling and laughing.', 'Happy', 'Their face shows joy.'],
    ['Child is crying.', 'Sad', 'They look upset.'],
    ['Child is shouting.', 'Angry', 'Their face shows anger.'],
    ['Child is playing with balloons.', 'Happy', 'Their face shows joy.'],
    ['Child lost their toy.', 'Sad', 'They look upset.'],
    ['Child is lost in a crowded place.', 'Scared', 'They feel afraid.'],
  ],
  shape: [
    ['Ball', 'Circle', 'The shape has no corners.'],
    ['Window', 'Square', 'The shape has 4 equal sides.'],
    ['Pizza slice', 'Triangle', 'The shape has 3 sides.'],
    ['Clock face', 'Circle', 'The shape has no corners.'],
    ['Square photo frame', 'Square', 'The shape has 4 equal sides.'],
    ['Star cookie', 'Star', 'It has 5 pointy corners.'],
  ],
};

/** Final-document narrative; original build photographs and verified award remain supplementary evidence. */
export function enrichGigglesStory(story, {fieldVisit, buildPhotos = [], components = []} = {}) {
  const supplied = [...new Map(buildPhotos.filter(item => item?.src).map(item => [item.src, item])).values()];
  const productPhoto = supplied.find(item => item.kind === 'product') || supplied[0];
  const planningPhotos = supplied.filter(item => item !== productPhoto && item.kind === 'planning');
  const interactionPhotos = supplied.filter(item => item !== productPhoto && item.kind === 'interaction');
  const wiringPhotos = supplied.filter(item => item !== productPhoto && item.kind === 'wiring');
  const assemblyPhotos = supplied.filter(item => item !== productPhoto && !planningPhotos.includes(item) && !interactionPhotos.includes(item) && !wiringPhotos.includes(item));
  const photoBlocks = items => items.length ? [gallery(items, 'photos')] : [];
  const meraki = story.sections?.find(item => item.id === 'reflection')?.figures?.find(item => item.personal);
  const finalVisual = (file, caption) => {
    const {src, width, height, alt} = GIGGLES_FINAL_ASSETS[file];
    return {src, width, height, alt, caption};
  };

  return {
    ...story,
    overviewTitle: 'Designing a turn',
    introBlocks: [
      heading('Watch a turn on the board'),
      {
        type: 'video', src: 'assets/cases/giggles/tutorial/how-to-play.mp4',
        poster: 'assets/cases/giggles/tutorial/board.jpg', width: 576, height: 576,
        alt: 'Giggles gameplay tutorial showing the physical board and phone from above.',
        caption: 'A player moves their piece, reads the prompt on the phone and presses a blue shape on the board. Watch the phone respond before the next player takes a turn. · 35 seconds',
      },
    ],
    intro: 'When does a turn really start? A question could begin mid-count. When three children shared one phone, the board had to turn so each player could see. My teammates designed the screens. I programmed retries, hints and a rule that waits for the correct card or button press. Teachers guided one adult individually and three children together during a single visit. Eight issues surfaced. The proposed sensor change remains untested.',
    // Start with a different prompt from the worked lunch-box example above.
    communicationTurn: [2, 0, 1, 3, 4, 5].map(index => GIGGLES_QUESTION_BANK.communication[index]),
    methodsInChapters: true,
    readingTime: 20,
    award: {title: 'Best Project', event: 'Meraki · Pre-grad show'},
    sections: [
      chapter('challenge', 'What a turn needs to tell us', [
        paragraph('A correct answer alone does not tell an educator how a child reached it: independently, after several attempts or with a hint. Our design challenge was to make communication, emotion and shape practice clear and hands-on for autistic learners, while giving educators a way to understand the support behind each answer. We framed this challenge through secondary research.'),
        points([
          {title: 'For the learner', body: 'Show a clear prompt, offer physical answer choices and give predictable feedback, allowing for different response speeds and support needs.'},
          {title: 'For the educator', body: 'Understand attempts, time and support without having to write down every response while helping with the activity.'},
          {title: 'Our direction', body: 'Connect physical play to a simple phone interface, with a proposed record of how each answer was reached.'},
        ]),
        paragraph('We paired short English prompts with pictures and made the options tangible. The brief was to give children a way to practise these activities with an educator.'),
      ]),
      chapter('alternatives', 'Three ways to play', [
        paragraph('We explored three ways to answer physically: place an emotion token, arrange routine cards, or connect a situation with an emotion and response. We used SCAMPER, a set of prompts for changing an existing idea, to question the board, answer objects, feedback and progression while refining Giggles.'),
        ...photoBlocks(planningPhotos),
        heading('1 · An emotion-token station'),
        paragraph('Present a short situation, then place the corresponding emotion token on a base. This direction explored a star light, a celebration after five stars and progression towards more complex emotions and responses.'),
        gallery([
          finalVisual('ideation-emotion-reference-01.webp', 'Design reference. The face on the device responds to the card placed on top.'),
          finalVisual('ideation-emotion-reference-02.webp', 'Design reference. Each face has its own button and light, keeping the choice and its feedback together.'),
        ], 'photos'),
        heading('2 · Arrange an everyday routine'),
        paragraph('Place task cards in a sequence, receive feedback and rearrange them. The concept could grow from short routines to longer sequences and decisions about what should happen next.'),
        picture(finalVisual('ideation-sequencing.webp', 'In this early concept, players arrange picture cards in the order they would do a familiar task.')),
        heading('3 · Connect a situation, emotion and response'),
        paragraph('Read the Room explored scenario cards, emotion tokens and possible responses. Its proposed stars and levels belong to that alternative, rather than to the implemented Giggles firmware.'),
        picture(finalVisual('ideation-read-the-room.webp', 'Our Read the Room concept pairs a situation card with an emotion and a possible response.')),
        table('SCAMPER explorations', ['Prompt', 'What we explored'], [
          ['Substitute', 'Emotion tokens or physical shapes alongside RFID cards.'],
          ['Combine', 'Board movement and category-based learning activities.'],
          ['Adapt', 'Everyday situations: help, sharing, apologies and boundaries.'],
          ['Modify', 'Progress from recognition to more complex situation-based questions.'],
          ['Put to another use', 'Focused practice in one learning category.'],
          ['Eliminate', 'Unnecessary digital controls in the learner’s interaction.'],
          ['Reverse', 'Start from an emotion or response, then identify the situation.'],
        ]),
        paragraph('The alternatives separated three kinds of practice: recognising an emotion, ordering a routine and choosing a response to a situation. Giggles brought communication, emotion and shape activities into one board. That meant the questions could change while players kept the same turn sequence and physical-answer rule.'),
      ]),
      chapter('product', 'From ideas to a working board', [
        paragraph('A player rolls the die, moves a pawn and activates a learning category. A phone shows the question. The player answers with an RFID card, which the electronic reader recognises, or by pressing a matching shape. Lights, speech and on-screen feedback respond before the next turn.'),
        paragraph('We arranged 18 learning squares between Start and Finish. Each of the three categories has six squares. The printed board shows four shapes. Circle and Square were the two working buttons in the prototype.'),
        points([
          {title: 'Communication', body: 'Choose a phrase for an everyday situation, such as asking for help or setting a boundary.'},
          {title: 'Emotion', body: 'Match the activity’s expected emotion to an illustrated question.'},
          {title: 'Shapes and physical response', body: 'Find and press a matching shape, combining visual comparison with a tangible action.'},
        ]),
        picture(finalVisual('category-cards.webp', 'The board uses these three illustrations to tell players whether to choose a phrase, name a feeling or press a shape.')),
        gallery([
          childScreen('start', 'Giggles Start the Game screen instructing the player to tap a card to begin.', 'Start the game · Tap the START card.'),
          childScreen('turn', 'Player turn screen with a die and pawn, instructing the player to roll and move.', 'Take a turn · Roll the die and move the pawn.'),
        ]),
        paragraph('The working prototype runs the child-facing game, manages three-player turns and holds the current game state. The wider concept adds saved individual records and a Teacher App; these were not connected to the final electronics prototype.'),
        ...photoBlocks(interactionPhotos),
      ]),
      chapter('interaction', 'Connecting the cards, shapes and phone', [
        paragraph('The phone presents the question, but the answer happens on the board. For Communication and Emotion, the player chooses a card and taps it on the reader. For Shapes, the player presses a matching physical shape. This keeps the same question-and-answer sequence across the three activities.'),
        picture(finalVisual('communication-cards.webp', 'Communication answers · Four RFID-enabled phrase cards, reused across six situations.')),
        picture(finalVisual('emotion-cards.webp', 'Emotion answers · Happy, Sad, Angry and Scared are the expected responses within the activity.')),
        picture(finalVisual('shape-controls.webp', 'Shape-control design · The full set includes Triangle, Square, Circle and Star. Circle and Square are implemented in the final firmware.')),
        points([
          {title: 'Tap a card', body: 'For Communication and Emotion questions, the reader identifies the card and the controller checks it against the expected answer.'},
          {title: 'Press a shape', body: 'A Shape question enables the physical buttons and ignores unrelated RFID answers.'},
          {title: 'Read or hear the prompt', body: 'The landscape phone displays the question, active turn and feedback; answers belong on the reader or shape controls.'},
        ]),
        gallery([
          {src: 'assets/cases/giggles/field-visit/session-board-reader.jpg', width: 614, height: 460, alt: 'A player’s hand at the card reader beside the phone on the Giggles board.', caption: 'The player taps an answer beside the phone. The reader is within reach without covering the question.'},
          childScreen('correct', 'Communication question about someone taking a pencil, with positive correct-answer feedback.', 'For the pencil question, the green message confirms a correct answer.'),
        ]),
      ]),
      chapter('questions', 'Activities and questions', [
        paragraph('We wrote six prompts for each category and gave each a hint. The same four phrase cards and four emotion cards can answer different situations.'),
        table('Communication · Six prompts', ['Prompt', 'Expected card', 'Hint after the second wrong answer'], GIGGLES_QUESTION_BANK.communication),
        table('Emotion · Six prompts', ['Prompt', 'Expected card', 'Hint after the second wrong answer'], GIGGLES_QUESTION_BANK.emotion),
        paragraph('Emotion matches are simplified expectations inside the game. They are not universal rules about how someone must feel, and matching a card does not demonstrate real-world emotional understanding.'),
        table('Shapes · Six prompts', ['Displayed object', 'Expected shape', 'Stored hint'], GIGGLES_QUESTION_BANK.shape),
        paragraph('The board could recognise Circle and Square. Our question set also included Triangle and Star, and we could not confirm which prompts were active during play. Before the next session, I would check that every question has a working button.'),
      ]),
      chapter('feedback', 'Programming retries and hints', [
        paragraph('I programmed three levels of support: Try Again, a question-specific hint, then the answer. The same question stays active until the player gives the correct physical response, even after the answer is shown. This lets the player finish the action instead of being moved on immediately after a mistake.'),
        table('Feedback and turn progression', ['Event', 'What happens'], [
          ['First wrong answer', 'Red feedback and Try Again; keep the question active.'],
          ['Second wrong answer', 'Give the stored question-specific hint.'],
          ['Third and later wrong answers', 'Reveal the answer; still wait for the correct physical response.'],
          ['Correct before reveal', 'Green feedback, positive speech and a score increment, then advance the turn.'],
          ['Correct after reveal', 'Give positive feedback and advance, without the same pre-reveal point.'],
        ]),
        gallery([
          childScreen('retry', 'Emotion question with a Try Again feedback state.', 'Try Again · Invite another response.'),
          childScreen('hint', 'Ball shape question showing the hint that the shape has no corners.', 'Hint · Add question-specific support.'),
        ]),
        paragraph('The third wrong response does not force a new question. The child still supplies the correct card or implemented shape press before the next turn. A pre-reveal score can follow a hint, so it is not a measure of first-attempt correctness.'),
        gallery([
          childScreen('finish', 'Individual finish screen with a trophy and the message that the player has finished.', 'Player finish · Shown for five seconds.'),
          childScreen('completed', 'Final game-completed screen with two illustrated children.', 'Game completed · The replay card becomes available.'),
        ]),
      ]),
      chapter('architecture', 'Wiring the board and programming turns', [
        paragraph('I used an ESP32, a small programmable controller, to connect the card reader, sensors, shape buttons, feedback lights and phone interface. The RC522 reader identifies each RFID card. The phone connects over local Wi-Fi, so the working game does not need a separate computer or cloud server.'),
        heading('Physical event → game state → feedback'),
        points([
          {title: 'Read the input', body: 'A category sensor, RFID card or shape control supplies the physical event.'},
          {title: 'Apply the rules', body: 'The ESP32 chooses the question, checks the answer and coordinates feedback and turns.'},
          {title: 'Present the state', body: 'The phone reads the current game data from /state, updates the screen and speaks the prompt or feedback.'},
        ]),
        paragraph('This split gives each part one job: the controller decides which answers and inputs are valid, while the phone presents the current state. For example, a Shape question accepts a physical shape press and ignores an RFID answer; the replay card is accepted only after the whole game ends.'),
        heading('Build and integrate'),
        paragraph('We tested controller inputs separately, verified RFID identifiers and LED responses, then connected the interaction logic to the phone. This helped separate electrical, firmware and browser faults. The main loop keeps input handling, delayed advance, finish handling and web requests in separate functions.'),
        ...photoBlocks(assemblyPhotos),
        ...(components.length ? [heading('The components and their roles'), paragraph('The photos above show our build. The manufacturer photos below identify the kinds of parts we used.'), gallery(components, 'components')] : []),
        table('Prototype components', ['Component', 'Role'], [
          ['ESP32 development board', 'Runs the game rules, reads inputs and serves the phone interface over local Wi-Fi.'],
          ['MFRC522 / RC522', 'Reads START, answer and replay cards over SPI.'],
          ['Touch-sensor inputs', 'Three category inputs and a Finish input.'],
          ['Circle and Square controls', 'Implemented physical Shape answers.'],
          ['Red and green LEDs', 'Main feedback and dedicated shape feedback.'],
          ['RFID cards', 'Physical answers plus start/replay controls.'],
          ['Landscape phone/browser', 'Displays the active question and feedback, with speech output.'],
          ['LittleFS', 'Stores images served locally by the ESP32.'],
        ]),
        paragraph('I wrote the controller program in Arduino C++, using WiFi, WebServer, SPI, MFRC522 and LittleFS. SPI is the connection to the card reader; LittleFS stores the images on the controller. The phone reads JSON game data from /state and images from /img/. The controller checks answers and turns; the browser displays and speaks the result.'),
        table('Five states keep inputs in context', ['State', 'Purpose'], [
          ['GAME_NOT_STARTED', 'Wait for the START card.'],
          ['WAITING_FOR_MOVE', 'Wait for the active player’s category or finish input.'],
          ['QUESTION_ACTIVE', 'Enable the appropriate physical answer input.'],
          ['PLAYER_FINISH_SCREEN', 'Show individual completion for five seconds.'],
          ['GAME_FINISHED', 'Show final completion and accept the replay card.'],
        ]),
        paragraph('Each category was designed to cycle through its six questions before repeating. The controller handled turns for three players. Reading the die and tracking a pawn on each of the 18 squares were outside the verified build.'),
        ...photoBlocks(wiringPhotos),
        table('Recorded final GPIO map', ['Subsystem', 'Signal', 'GPIO'], [
          ['Board input','Communication','2'], ['Board input','Emotion','27'], ['Board input','Shape','33'], ['Board input','Finish','12'],
          ['RC522','SDA / SS','5'], ['RC522','RST','22'], ['RC522 SPI','SCK','18'], ['RC522 SPI','MISO','19'], ['RC522 SPI','MOSI','23'],
          ['Main feedback','Green LED','13'], ['Main feedback','Red LED','14'], ['Shape input','Square','25'], ['Shape input','Circle','21'],
          ['Square feedback','Green LED','15'], ['Square feedback','Red LED','26'], ['Circle feedback','Green LED','4'], ['Circle feedback','Red LED','32'],
        ]),
        paragraph('Shape buttons use internal pull-ups and read LOW when pressed. Category and finish inputs are active HIGH. The circuit shares a common ground. I used debounce timers to keep one physical press from registering several times.'),
        paragraph('Replay is accepted only at final completion. The card clears in-session data and returns to Start; it is ignored during normal play so a stray tap cannot restart the session.'),
        paragraph('We did not record a pass or fail for every electronics check. A full hardware check is still needed before another classroom session.'),
      ]),
      chapter('teacher-experience', 'Teacher app concept', [
        paragraph('The proposed Teacher App would let an educator set up a session and review a child’s attempts, support needs and history. Teammates designed these interfaces; I helped review and direct them. These screens use illustrative names and session data. Connecting them to saved play sessions was outside the prototype build.'),
        heading('Set up a session'),
        gallery([
          teacherScreen('welcome', 'Teacher-app welcome screen introducing games, progress tracking and an AI-insight concept.', 'Welcome'),
          teacherScreen('add', 'Add student concept with child name, age, grade and learning-path choices.', 'Create a child profile'),
          teacherScreen('setup', 'Session setup concept with three selected players and the learning-category setup.', 'Choose one to three players'),
        ]),
        heading('Review a child and their sessions'),
        gallery([
          teacherScreen('children', 'Child-profile list with search, profile cards and Add Child.', 'Choose a child’s profile'),
          teacherScreen('profile', 'Designed individual profile with sample session, accuracy, response-time and category metrics.', 'Mock profile. The design separates first attempts from overall accuracy and compares emotions, situations and shapes. The figures are examples.'),
          teacherScreen('session', 'Designed session detail with sample task results, response times, hints and support breakdown.', 'Session mockup. The first-try card shows 72%, while the breakdown shows 4 of 10. These inconsistent sample figures cannot establish learning outcomes.'),
          teacherScreen('history', 'Designed session history showing sample dates, accuracy, first-attempt results, time and hints.', 'Return to earlier sessions'),
          teacherScreen('progress', 'Designed progress screen with sample accuracy, response-time and attempt-support charts.', 'Look across sessions'),
        ]),
        table('Proposed session data', ['Record', 'What it would explain'], [
          ['Final result', 'Correct response or answer revealed.'],
          ['First-attempt correctness', 'Whether the initial response was correct.'],
          ['Attempts', 'Responses made before completion.'],
          ['Hint usage', 'Whether additional support was needed.'],
          ['Response time', 'Timing in context, rather than a stand-alone ability score.'],
          ['Category', 'The area practised.'],
          ['Timestamp and question ID', 'When and which question was answered.'],
          ['Session history', 'How a child’s own sessions relate over time.'],
        ]),
        heading('Summarise and share'),
        gallery([
          teacherScreen('settings', 'Designed settings screen with app preferences, notifications, game settings and support.', 'Teacher settings'),
          teacherScreen('ai', 'Concept screen with illustrative trends, suggestions and controls for sharing a progress summary.', 'Proposed AI summary. The screen compares two months and suggests activities for parents. Its sample percentages do not describe the classroom participants.'),
        ]),
        paragraph('The proposed AI layer would turn recorded gameplay into a plain-language, non-clinical summary for educators, parents or therapists. It depends on saving real session records first. The current screens use sample data; the prototype does not generate these reports.'),
        table('Working prototype and wider design', ['Area', 'Working electronics', 'Further development'], [
          ['Board and turns', 'Three category inputs, Finish and a three-player cycle.', 'Refined construction and complete embedded sensing.'],
          ['Answers', 'RFID answers; Circle and Square controls.', 'Complete Triangle and Star interactions and editable content.'],
          ['Child display', 'Locally hosted browser interface.', 'Connect the interface to a complete session system.'],
          ['Records', 'Current state and scores in ESP32 memory.', 'Persistent individual records across sessions.'],
          ['Teacher app', 'Not connected to the final electronics.', 'Setup, live monitoring, history and reports.'],
          ['Analytics and AI', 'Not persisted or implemented end to end.', 'Contextual progress views, summaries and reports from real records.'],
        ]),
        paragraph('Compare each child primarily with their own history. Response speed, retries and hints need an educator’s context; they should not diagnose, rank or define a child’s ability.'),
      ]),
      chapter('testing', 'Field testing', [
        paragraph('We tested Giggles with four participants at Vishwansh Foundation, Pune: one adult aged 24 individually, and three children aged 8–10 in a group game. We first explained the board, cards, shape buttons and a complete turn to the teachers. They then introduced and supported play using their familiar classroom approach.'),
        table('Four participants, two session formats', ['Format', 'Participants', 'Age', 'Support'], GIGGLES_TESTING_SESSIONS),
        paragraph('Participants were selected because they could read independently. Each participant played one session during a single visit, with teachers introducing and supporting both formats.'),
        gallery([
          {src: 'assets/cases/giggles/field-visit/session-answer-cards.jpg', width: 614, height: 460, alt: 'Giggles board during the Foundation visit, with a hand near three communication answer cards.', caption: 'During the visit · Communication cards beside the board and phone.'},
        ], 'photos'),
        ...(fieldVisit ? [picture({...fieldVisit, alt: 'The Giggles team with a Foundation representative during the documented testing visit.', caption: 'The team at Vishwansh Foundation, Pune, during the Giggles testing visit.'})] : []),
        heading('Use the classroom’s existing routines'),
        paragraph('Before play, the teacher wrote each player’s pawn colour on the whiteboard. This reused the class’s familiar place for instructions and reminders, giving players a visible reference for their pawn. Teachers supported the first one or two attempts as participants learned where to tap, press and choose.'),
        heading('One screen, three seats'),
        {
          type: 'decision-spread',
          exhibits: [
            {label: 'The design', ...finalVisual('board-layout.webp', 'We placed the phone inside the track so one player could read a question and reach the cards.')},
            {label: 'The classroom table', src: 'assets/cases/giggles/field-visit/session-answer-decks.jpg', width: 614, height: 460,
              alt: 'The phone sits inside the board at the classroom table, with the answer decks laid out beside it.',
              caption: 'Three children shared this setup. The board had to turn for the next player to see the screen.'},
          ],
          conclusion: {label: 'Proposed change', text: 'We proposed a rotating phone stand or mirrored displays so players could keep the board still. Both ideas still need a classroom trial.'},
        },
        table('Other moments during play', ['Documented situation', 'Support or system response', 'What it means for the next build'], [
          ['Children read questions and options aloud, chose a card and tapped the reader.', 'Teachers guided reading and the first one or two attempts. LEDs, audio and the phone responded to physical answers.', 'Preserve the physical answer and feedback loop; add a practice turn and reader cues so instructions arrive before the action.'],
          ['Children forgot their pawn or counted from Start; counting fingers also activated questions early.', 'The whiteboard kept pawn colours visible, but did not resolve turn and counting confusion. Touch sensors could respond before the pawn arrived.', 'Repeat player colour at the point of play and distinguish counting from arrival before recording question timing.'],
        ]),
        paragraph('Matching and pressing the shapes drew particular interest. Teachers helped during play, so a completed answer alone could not tell us whether a child answered independently.'),
        paragraph('The visit gave us observations about play. We did not measure a task-success rate or changes in learning over time.'),
      ]),
      chapter('findings', 'Where turns broke down', [
        paragraph('Eight issues surfaced during the visit. Four moments in a turn show where the game could do more of the explaining. The changes below are proposals for the next build. The game also had a language barrier across every turn: the screen and voice were English-only. The team proposed testing Hindi and Marathi text and audio, with a language choice for each child.'),
        points([
          {title: 'Learning the first turn', body: 'Children needed help with the first one or two attempts and had to learn the rules while playing. Try one narrated practice turn. Light the reader or shape button as its picture appears on screen so the learner can locate it on the board.'},
          {title: 'Choosing a card and answering', body: 'Players mixed up the two decks and tried to answer on the phone. Give each category a colour and symbol across the cards, tray and screen. Test whether an arrow, a spoken “Tap your card here” and a light at the reader guide the answer back to the board.'},
          {title: 'Finding your pawn', body: 'Alongside the shared-screen problem, children sometimes forgot their pawn colour or counted from Start. We proposed repeating the colour on screen and lighting the current square before counting.'},
          {title: 'Starting the question at the right moment', body: 'Counting fingers could trigger a question before the pawn arrived. Try pawn-only detection with a magnet or tag, or show the hops on screen.'},
        ]),
      ]),
      chapter('strengths', 'What worked', [
        heading('What the team saw'),
        paragraph('Teachers introduced the game through familiar classroom routines. Finding and pressing a matching shape drew particular interest, and children asked to play again. The visit did not measure longer-term engagement or learning.'),
        heading('What to carry into the next build'),
        paragraph('Keep one picture and question on a calm, consistent screen. The familiar examples, from opening a lunch box to tying shoelaces, give the question context. Cards and buttons make the answer tangible. An incorrect answer leaves room for another try, a hint and an eventual reveal.'),
        paragraph('Keep the option to hear the question. Everyone in this visit could read independently, so we still need to test spoken prompts with learners who rely on them.'),
      ]),
      chapter('next', 'Next steps', [
        paragraph('I would fix the instructions, shared-screen visibility and premature sensor activation before adding more metrics. If a question starts while a child is still counting, its timing and attempts would be hard to interpret. The next build should make the intended turn reliable, then be retested over several sessions before connecting saved records and the Teacher App.'),
        table('A proposed build order for the eight findings', ['Priority and findings', 'Next design or build decision', 'What to observe after the change'], [
          ['1 · Counting fingers trigger questions early.', 'Compare pawn-only detection with an explicit arrival action. First reconcile active Shape prompts with the controls actually available; neither fix is complete.', 'Count and move a pawn without starting a question early; then finish the intended answer and next turn. Check every active Shape prompt has a valid physical response.'],
          ['2 · First-use guidance, missing practice round, mixed card decks and touchscreen expectations.', 'Build one practice turn, consistent category symbols and a visible reader cue. Keep the answer on the board while making that location clear on screen.', 'Where does the learner try to answer? Record the teacher’s prompt, the learner’s action and the game response, including help still needed.'],
          ['3 · Shared-screen visibility and pawn/counting confusion.', 'Compare a central rotating stand with mirrored displays; repeat pawn colour and current position near the turn. These remain alternatives to try, not a selected tested solution.', 'Can each player see the prompt and start counting from the current position without rotating the whole board?'],
          ['4 · English-only text and audio.', 'Review the prompts and hints with educators before adding Hindi and Marathi. Define text, speech and support needs together, then test the chosen language flow.', 'Can the intended learner understand the instruction and answer options with their usual support? Keep outside help distinct from software hints.'],
        ]),
        points([
          {title: 'Test the next build over time', body: 'Run another round with more participants and several sessions. Record support, attempts, response time, hint use and sensor behaviour, while keeping teacher facilitation visible in the evidence.'},
          {title: 'Then connect the educator system', body: 'Persist a real session record before extending the dashboard or AI summaries. Review with educators whether attempts, hints and separately recorded teacher help explain the answer; do not treat a pre-reveal score as independent success.'},
        ]),
        heading('What this visit can support'),
        paragraph('Four participants and one visit give us issues to investigate, rather than evidence of a lasting learning benefit. Teachers helped participants, and early hardware caused some breakdowns. We have not measured learning, retention, changes in engagement over time or the effect of the proposed fixes.'),
        paragraph('The next version should keep one question at a time, a consistent layout, supportive feedback, audio and tangible shape interaction. The aim is to reduce avoidable setup and turn friction without removing the teacher’s role.'),
      ]),
      chapter('reflection', 'Meraki and reflection', [
        paragraph('Giggles received Best Project at Meraki, our pre-grad show. My main contribution was connecting the physical inputs, game rules and phone feedback into a working prototype. The classroom trial then showed what that working system still needed: clearer instructions and better support for shared play.'),
        ...(meraki ? [picture(meraki)] : []),
        points([
          {title: 'An input needs the right meaning', body: 'Debouncing filters repeated electrical signals. It does not distinguish a counting finger from a pawn. That requires a different sensing decision, not just another timer.'},
          {title: 'Physical controls still need guidance', body: 'A functioning reader or button is not enough if a player expects a touchscreen or mixes the card decks. The next action needs to be clear where the player is looking.'},
          {title: 'Shared play changes the requirements', body: 'A phone that is readable from one seat is not equally visible to three players. Screen position, pawn colour and counting cues need to work around the whole board.'},
        ]),
        paragraph('Team: Anarghya YS, Mayuri Bhide, Payal Sajnani, Ruchi Tongaonkar and Lakshya Chopkar. Mentor: Asst. Prof. Aryan Halkude.'),
      ]),
    ],
  };
}

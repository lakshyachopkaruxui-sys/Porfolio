// Condensed from the eight authored studies in normal-portfolio/reader-data.
// Handwritten notes are editorial prompts, never participant quotations.
export const openings = {
  'connectaid': {
    "what": "I designed shared controls for ConnectAid, a prototype for booking doctor visits and lab tests.",
    "why": "In our tests, people typed a specialty into search. Only the category list led to booking.",
    "how": "I coordinated six sessions. We connected search to the same booking flow as the list. We haven’t retested the change.",
    "finding": [
      "Usability findings",
      "Nine findings led to six changes. We haven’t retested them."
    ],
    "source": "testing",
    "scope": [
      "Who the survey reached",
      "Of 189 respondents, 114 were aged 21 to 30 and nobody was over 60. Relatives described how older patients arranged care. I’d need to watch older patients book for themselves before recommending this flow to them."
    ],
    "time": "8 weeks",
    "team": "5 people",
    "tools": "Figma, FigJam and Miro",
    "role": "I built the component library our five designers shared. I coordinated remote tests in which six people tried 11 tasks.",
    "decision": "We put Records in the bottom bar so a patient could find a report without reopening an appointment. Some people missed the entire bar.",
    "result": "We thickened the line above the active tab. On the opening screen that line sits above Home. I still need to check whether it helps anyone notice Records.",
    "note": "Can I book from search?"
  },
  'syringe': {
    "what": "I redesigned the grip and scale of a 20 cc syringe.",
    "why": "In our survey across syringe sizes, 12 of 25 people reported a small or painful thumb rest.",
    "how": "I curved the thumb rest for pushing and rounded the flange for drawing. Across three practitioners, mean grip security rose and perceived precision fell.",
    "finding": [
      "Pilot ratings",
      "Mean grip security rose while perceived dose precision fell."
    ],
    "source": "evaluation",
    "scope": [
      "Two different samples",
      "The survey covered several syringe sizes and included 15 doctors, five students, three nurses, a pharmacist and one other respondent. It helped us choose which surfaces to change. Only three practitioners compared the printed grip with a standard syringe."
    ],
    "time": "4 weeks",
    "team": "2 people",
    "tools": "Maya and 3D printing",
    "role": "I drew the thumb rest, finger supports and scale. Varun Panda modelled them in Maya. We did the research and printed the syringe together.",
    "decision": "Varun’s sketch braced the syringe against the palm. My design kept the familiar hold between two fingers and preserved 74 mm of plunger travel. We printed only my design.",
    "result": "Mean readability rose from 4.0 to 6.0. Mean perceived precision fell from 6.7 to 5.0. The print leaked, so we couldn’t measure the delivered dose.",
    "note": "Where does the thumb land?"
  },
  'giggles': {
    "what": "I wired and programmed a board game for autistic children to practise everyday phrases and recognise emotions.",
    "why": "Teachers sometimes helped before the game gave a hint. The score alone couldn’t tell us who needed help.",
    "how": "After three misses, I showed the answer and kept the reader on. A child could finish the turn without earning a point.",
    "finding": [
      "Classroom observations",
      "Teachers also helped in person. The board couldn’t record that."
    ],
    "source": "feedback",
    "scope": [
      "What the board could detect",
      "The board stored only the current game. Circle and Square worked on the board. Triangle and Star appeared in the question set, but we couldn’t confirm which prompts ran in class. A missing response could mean the button failed to register a choice."
    ],
    "time": "6 weeks, followed by classroom testing",
    "team": "5 designers",
    "tools": "ESP32, RFID and Arduino C++",
    "role": "I wired the sensors, buttons and card reader. I wrote the turn rules and reviewed my teammates’ teacher screens, which used sample attempts.",
    "decision": "A child could earn a point straight away or after a hint. I needed to know which attempt the card matched. In class, even a first attempt could follow a teacher’s prompt.",
    "result": "Some players reached for the phone showing the question. To test whether a light helps them find the reader, I’d watch where they reach first with the light on and off.",
    "note": "Let them finish the turn"
  },
  'pixel-mania': {
    "what": "I built a drawing game where tapping a square cycles through five colours.",
    "why": "Each square starts out cream. Reaching magenta takes four taps. Blue takes one.",
    "how": "I counted 72 blue squares in a visitor’s drawing. My calculation for a blank board was 288 taps to draw those squares in magenta by cycling, or 73 with a palette.",
    "finding": [
      "Calculated taps",
      "For the traced lettering, magenta takes 288 taps by cycling or 73 with a palette. Blue takes 72 either way."
    ],
    "source": "exhibition",
    "scope": [
      "What the tap count assumes",
      "I counted 72 blue squares in the saved image. Starting from blank squares with blue selected, magenta takes four taps per square or one palette choice and 72 taps. These are minimum counts. I did not record the visitor’s taps."
    ],
    "time": "4 weeks",
    "team": "Solo",
    "tools": "Figma and a browser prototype",
    "role": "I drew the artwork, designed five scenes in Figma and built the game with AI assistance. I made a separate board to compare cycling, a palette and a brush.",
    "decision": "A visitor spelled “Payal” in blue, the first colour in the cycle. Would they choose blue if every colour took one tap? The photograph alone can’t tell me.",
    "result": "An anonymous comment mentioned time. I couldn’t tell which part felt slow. I left the introduction out of the comparison so I could examine the work of painting separately.",
    "note": "What if it were magenta?"
  },
  'workplace-mode': {
    "what": "I built two desktop dashboards for changing songs with the map in view.",
    "why": "One driver recalled checking the screen repeatedly while waiting for music. Another tap could skip a song.",
    "how": "I simulated the same delay twice. One dashboard shows a status message. The other also keeps the last request beside the result.",
    "finding": [
      "Playback comparison",
      "I haven’t tested whether drivers know when to retry."
    ],
    "source": "task",
    "scope": [
      "Whose account shaped the task",
      "We interviewed six private and seven commercial drivers. Some may also have answered the survey. One private driver described switching views and waiting for music in separate accounts. I combined them in one desktop task."
    ],
    "time": "Prototype in November 2026",
    "team": "4 researchers, solo prototype",
    "tools": "HTML, CSS and JavaScript",
    "role": "I recruited and interviewed drivers and analysed responses. Our team collected 34 survey responses and interviewed 13 drivers. I built both prototypes independently.",
    "decision": "Saving a destination draft ranked first among eight ideas. Nobody described losing one. I chose the delay one driver recalled because I could reproduce that wait and change what the dashboard showed.",
    "result": "I’d start in a parked car. If drivers can already tell what happened by listening or using the steering controls, I’d drop the panel. The silent desktop prototype can’t establish a safety benefit.",
    "note": "Did the song change?"
  },
  'jan-aushadhi': {
    "what": "I designed a bilingual health card and an Android prototype for families collecting medicines from Jan Aushadhi pharmacies.",
    "why": "Finding out at the counter that a medicine is out of stock can mean a second trip.",
    "how": "We mapped a family’s options when a pack was missing. My prototype compares reported stock, cost and distance.",
    "role": "Our team studied pharmacy visits. I proposed the app and kiosk, designed the card and built the app prototype with AI assistance.",
    "time": "2025 research, 2026 prototype",
    "team": "Group project at MIT Institute of Design",
    "tools": "Figma, HTML, CSS and JavaScript",
    "note": "Is it worth the trip?",
    "source": "context"
  },
  'tear': {
    "what": "I designed an interactive dream for desktop and VR. Visitors pull a seam apart to glimpse another world.",
    "why": "I wanted people to explore without accidentally leaving the room.",
    "how": "Release to stay or hold the seam open to cross. I checked the revised route on desktop. It still needs a headset test.",
    "finding": [
      "First session",
      "One desktop visitor needed a spoken cue, then repeated the pull in later worlds."
    ],
    "source": "first-feedback",
    "scope": [
      "Which version people tried",
      "The recorded desktop visit and informal headset feedback came before I revised the guidance. I checked the new desktop route myself. The next headset session needs to show whether a new visitor can find the help target unaided."
    ],
    "time": "Course final, then independent development",
    "team": "Solo",
    "tools": "Three.js and WebXR",
    "role": "I wrote the story, designed the gesture and directed the art and sound. I built the experience with AI assistance and reviewed each revision inside the worlds.",
    "decision": "One visitor repeated the pull after a spoken cue. The room had also rendered incorrectly. I kept the gesture, made desktop help visible and left the cause of that first hesitation open.",
    "result": "In VR, showing both palms sometimes failed to open help. I replaced it with a target. Can a new visitor find it, and does it register a fingertip?",
    "note": "Peek before you cross"
  },
  'dhan-drishti': {
    "what": "I explored four ways to grow rice. One concept uses a pump to mist exposed roots.",
    "why": "A pump failure at night could leave the roots dry. Who could restore the spray in time?",
    "how": "I traced a repair from the alert to the restart. I couldn’t verify a safe time without mist, so I focused on who could restore the pump.",
    "finding": [
      "Repair scenario",
      "How long the backup needs to last is still unknown."
    ],
    "source": "scenario",
    "scope": [
      "What the rice study measured",
      "I could verify only the indexed passages of the 1991 paper by Chang and colleagues. They describe rice roots grown in mist. That tells me what researchers observed at the roots, but gives me no basis for predicting grain yield or water savings on a farm."
    ],
    "time": "3 weeks",
    "team": "Solo",
    "tools": "Literature review and scenario mapping",
    "role": "I used published research to identify six signs of change and developed four cultivation concepts. I used AI to illustrate the scenarios and make the films.",
    "decision": "In my paddy concept, a sensor advises the farmer when to water. In my mist chamber, a pump delivers nutrients to the roots. I followed a breakdown to see who could restore that supply.",
    "result": "I wrote that rice could suffer damage “within hours”. I found evidence of clogged misters, but no safe interval for rice in the sources I reviewed. I withdrew the estimate.",
    "note": "Who fixes the pump?"
  }
}

// Ink studies of the action or object at the heart of each project.
// Small corrections and overdraw keep the strokes loose at reading size.
const ink = {
 connectaid: [
 'M45 6Q61 3 79 6Q84 6 84 12L83 66Q84 74 77 74L45 73Q39 73 40 66L41 13Q41 7 45 6ZM45 8L43 64M53 10L69 10 M57 69Q62 68 66 69',
 'M48 17Q62 16 76 18L76 26L47 26ZM52 21a2 2 0 1 1 4 .2a2 2 0 1 1-4-.2M56 23l2 1M61 21l11 .1M48 33q2-4 6-1q4 3-1 7q-6 1-5-6M59 33l16-.3M60 37l10 .2M48 47q-1-5 5-5q5 2 2 6q-4 4-7-1M60 44l14 .4M60 48l8-.4M48 55l27-.6M49 60l11-.5',
 'M79 18Q99 4 108 16Q114 24 101 30Q96 33 92 31M97 26L91 31L97 35M34 34Q29 32 23 34L22 28L16 28L16 33L10 34L11 40L16 40L16 46L23 46L22 40L29 39L28 34'
 ],
 syringe:[
 'M26 54L82 19L96 40L39 75ZM28 54L82 22M40 72L93 39M59 35l5 7M65 31l3 5M71 27l5 8M77 24l3 4M51 40l4 6M45 45l3 3M40 48l4 5M88 26l7-5l5 7l-8 5M98 24L124 7M98 25L123 9',
 'M17 44Q13 39 22 37Q30 37 30 44L48 70Q49 76 46 77L38 73M24 56L14 62L20 71L31 64M8 57Q19 69 21 76Q16 80 4 60ZM19 48L28 44M15 45Q16 52 23 54',
 'M40 19Q23 7 20 24L20 31M14 24L20 31L24 23 M37 58L57 45M40 61L59 49M43 64L62 52 M71 47l13-8'
 ],
 giggles:[
 'M14 30L53 6Q58 3 64 6L115 29L69 59ZM14 30L14 48L68 76L115 46L115 29M68 59L68 76M19 35L65 59M71 60L111 35',
 'M43 29L60 19L81 28L64 40ZM47 30L64 38L77 29M34 26L25 31L33 35L42 30ZM54 42L46 46L55 50L63 45ZM82 41L91 35L99 39L89 45ZM80 17L88 21L80 25L72 21Z',
 'M34 24Q35 20 38 17Q31 11 37 6Q42 3 46 9Q49 14 43 17L46 23Q41 28 34 24ZM36 26Q40 29 45 25M34 27L39 29M101 11Q108 13 110 21L104 17M110 21L112 13'
 ],
 'workplace-mode':[
 'M8 19Q60 16 122 19L120 68Q62 71 8 68ZM9 21L10 66M67 20L66 68M73 27L92 26L92 43L72 44ZM80 32l6 3l-6 4zM97 30L114 30M97 35L110 35M77 51L111 50M97 48L98 54M91 57L91 63L97 60ZM80 59l6-2l-1 5ZM103 58v5l5-3Z',
 'M16 25L37 43L57 26M20 62L38 44L57 61M17 45L34 28L59 50M35 62L36 46L49 34L50 24M38 57L38 46L51 35L51 24M43 30L50 23L56 29',
 'M80 8Q90 1 102 11M99 5L103 11L96 12'
 ],
 'jan-aushadhi':[
 'M10 18L70 9L76 49Q76 52 73 52L14 62ZM12 20L17 60M20 27L40 24M21 32L35 30M22 43L45 39M22 47L40 44M22 51L31 49M52 23l5-1l1-6l6-1l.3 6l6-1l.2 5l-6 1l1 6l-6 1l-1-6l-5 1Z',
 'M82 16Q85 11 96 11L109 11Q114 11 114 16L115 68Q114 73 106 73L85 73Q80 72 81 65ZM93 15L101 15M91 68l12-.5 M88 35Q87 24 98 24Q109 25 108 36Q108 45 98 47Q88 47 88 35M91 35L96 41L105 30M89 54l19-1M91 58l13-.5',
 'M45 61Q62 78 75 62M67 62L76 61L74 68'
 ],
 'pixel-mania':[
 'M22 12L94 10L95 65L23 67ZM34 12L35 66M46 12L47 66M58 12L59 67M70 11L71 65M82 11L83 66M22 23L94 22M22 34L94 33M22 45L94 44M23 56L95 55M24 15L25 64',
 'M35 23l12 0v10l12 .5v-11h12v11l11-.5V44L70 44v11L58 55l.2 11l-12-.1V55L35 55ZM37 28l4-3M37 33l8-7M37 40l10-7M39 45l12-9M45 47l13-11M52 47l14-13M60 47l15-10M64 51l14-11',
 'M82 46L108 58L98 61L104 73L99 75L92 63L85 70ZM103 15q8-2 14 3M109 24l10 5'
 ],
 tear:[
 'M8 17L46 10L55 18L44 31L54 41L48 53L56 63L12 72ZM68 9L119 14L120 69L75 65L84 53L71 40L79 29L68 21L73 15ZM11 20L15 68M117 17L117 66',
 'M48 10L60 17L50 30L62 42L55 51L62 65M70 16L64 21L75 29L67 40L80 54L71 66M38 37Q26 39 19 42L28 33M19 42L30 45M88 37L111 40L102 34M111 40L101 45M55 72Q67 69 76 72',
 'M61 6l1-5M50 6L45 2M72 7L78 3'
 ],
 'dhan-drishti':[
 'M17 40Q62 38 111 40L104 68Q62 72 23 68ZM19 44L109 44M27 47L30 64M32 47l2 15M35 47l5 11M97 47l-3 14M102 47l-2 14',
 'M62 39Q57 16 47 7Q60 9 63 28Q65 10 83 4Q70 11 65 39M60 39Q54 23 33 20Q49 20 56 26M66 38Q71 22 91 18Q77 22 69 38M56 44Q65 53 55 58M61 45q7 9 2 18M67 44q-2 8 7 14M73 45l7 9',
 'M25 75L31 69M97 69l6 6M44 61l3-4M43 54l3 1M83 61l3 2M80 57l4-1'
 ]
};
export function drawNote(id, label) {
 const paper = document.createElement('span');
 paper.className='field-note';
 paper.setAttribute('aria-hidden','true');
 const ns='http://www.w3.org/2000/svg';
 const drawing=document.createElementNS(ns,'svg');
 drawing.setAttribute('viewBox','0 0 130 80');
 ink[id].forEach((d,i)=>{
   const path=document.createElementNS(ns,'path');
   path.setAttribute('d',d);
   path.setAttribute('stroke-width',i===0?'1.8':i===1?'1.55':'1.4');
   drawing.append(path);
 });
 const text=document.createElement('span');
 text.textContent=label;
 paper.append(drawing,text);
 return paper;
}

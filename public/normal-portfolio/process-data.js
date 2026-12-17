// Project-specific reading sequences, based on case-content-map.md.
// These are not a claim that every activity followed one fixed framework.
export const PROJECT_PROCESS = {
  'pixel-mania': {
    steps: [
      ['Start with one square', 'Use pixel-game inspiration to define the grid and a five-colour click sequence.'],
      ['Design and prototype in Figma', 'Define tokens, components, motion and the complete five-scene journey.'],
      ['Build the browser game', 'Use AI-assisted coding to implement the board. Check its controls, motion and timing against the Figma prototype.'],
      ['Observe exhibition use', 'Document visitors’ creations and informal written feedback on the iPad experience.'],
      ['Explore other ways to paint', 'Prepare three input options for a future comparison: cycle each square, pick a colour first, or draw a continuous stroke.'],
    ],
    tools: [['Figma', 'Original visual-system rules, reusable components, illustration and animation assets, the five-scene prototype and Pixel Pedia concept.'], ['AI-assisted vibe coding', 'Co-create a browser exploration, review its states against the design and refine the loading interval.'], ['Exhibition observation', 'Observe iPad use and review informal written comments; no structured task-success study.']],
  },
  syringe: {
    steps: [
      ['Understand the reach', 'We asked practitioners about everyday syringe use and compared hand dimensions with measurements from four syringe sizes.'],
      ['Explore two grips', 'I sketched changes to the finger and thumb contact points. Varun sketched a wing that would support the palm.'],
      ['Build the selected form', 'Varun modelled the design in Maya. We printed it so practitioners could handle both versions and compare them.'],
    ],
    tools: [['Dimensional audit', 'Measured geometry and anthropometric references inform the redesign.'], ['3D modelling by my teammate + shared 3D printing', 'My teammate created the Maya model from the selected concept. We worked on the printed prototype together.']],
  },
  connectaid: {
    steps: [
      ['Understand how people arrange care', 'We collected 189 survey responses, documented five interviews and compared four healthcare apps.'],
      ['Choose a direction', 'In a five-day sprint, we mapped the journey, voted on sketches and storyboarded the route from choosing care to following up.'],
      ['Build and test the prototype', 'We used our shared Figma components to build the flows. Six people tried the prototype in remote moderated sessions.'],
    ],
    tools: [['Figma', 'Shared colour and type styles, component variants and the interactive prototype.'], ['FigJam, Miro and Google Forms', 'Survey collection, research synthesis and collaborative sprint boards.']],
    visuals: [
      {src:'assets/process/connectaid-storyboards.png',width:379,height:490,alt:'Original ConnectAid storyboard overview with sketched home, language, profile, lab, medicine and appointment flows.',caption:'Original storyboard overview. This small source is kept at its native display size.',note:'The team sketched connected service flows before presenting the high-fidelity interface.',compact:true},
      {src:'assets/process/connectaid-home.png',width:440,height:850,alt:'Pre-refinement ConnectAid home prototype with consultation, medicines and lab-test entry points.',caption:'Pre-refinement prototype: Home as the service hub. Sample offers are interface content, not a live service.',note:'Consultation, medicines and tests share one starting point. This version belongs to the documented pre-refinement scope.',phone:true},
      {src:'assets/process/connectaid-findings.png',width:1221,height:733,alt:'Original usability synthesis notes describe date input, overlooked bottom navigation, search, cart and lab-booking difficulties.',caption:'Original synthesis from the documented usability study. This is feedback, not measured improvement.',note:'The observations include difficult date entry, overlooked bottom navigation, search problems and repeated clicks while a side panel loaded.'},
    ],
  },
  giggles: {
    steps: [
      ['Frame the activity', 'Consider what a child can practise around a table and what an educator can learn from a turn.'],
      ['Explore physical answers', 'Sketch and compare emotion tokens, cards for sequencing a routine, and cards for responding to a situation.'],
      ['Build a playable turn', 'Connect the phone, card reader and shape buttons. Program a hint, a retry and a turn change.'],
      ['Take the board into the classroom', 'Observe individual and group play with teachers, then use those observations to plan the next prototype.'],
    ],
    tools: [['SCAMPER', 'Explore tangible objects, familiar scenarios, progression and a simpler child-facing interaction.'], ['ESP32 + Arduino C++ + RFID', 'I built the electronics, embedded response logic and functional prototype.'], ['Physical controls and local phone feedback', 'RFID cards, shape buttons, LEDs and local Wi-Fi connect physical play with phone feedback. Teammates designed the UI screens.'], ['Teacher-facilitated field testing', 'Explain the activity to teachers first, then observe one individual and one three-player session with their support.']],
  },
  'workplace-mode': {
    steps: [
      ['Listen to drivers', 'Use surveys and interviews to learn how people manage tasks on in-car displays.'],
      ['Choose a dashboard task', 'Group the reported difficulties and compare them with existing research and platform guidance.'],
      ['Compare design directions', 'Review eight concepts and select a track change that keeps route guidance visible.'],
      ['Build a desktop prototype', 'Give both versions the same map, media controls and simulated playback responses.'],
      ['Plan the driver sessions', 'The observation sheet is ready. Compare both versions with drivers after checking the controls in the actual vehicle.', true],
    ],
    tools: [['Google Forms · original study', 'Adapted questionnaires captured reported HMI experiences, agreement responses and open-ended material.'], ['Original affinity artifact', 'Preserved project synthesis. Its seven clusters and the paper’s four themes remain separately attributed.'], ['5W1H + branching Five Whys · new analysis', 'Narrow the task and stop causal chains at missing evidence.'], ['Job stories + provisional HTA · new analysis', 'Separate desired outcomes, task goals and conditional plans from unobserved click paths.'], ['Opportunity and assumption mapping · new analysis', 'Link each mechanism to a requirement and a test that could reject it.'], ['Concept selection + failure-mode review · new analysis', 'Apply hard gates before weighted trade-offs; examine unknown, stale and unintended states.'], ['HTML, CSS, JavaScript + editable SVG · new prototype', 'A deterministic desktop wireframe and source-grounded diagrams. No car, live navigation or provider is connected.']],
  },
};

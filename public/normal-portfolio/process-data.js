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
      {src:'assets/process/connectaid-storyboards.png',width:379,height:490,alt:'Original ConnectAid storyboard overview with sketched home, language, profile, lab, medicine and appointment flows.',caption:'The team sketched the steps from choosing a service to finishing a booking.',note:'The team sketched connected service flows before presenting the high-fidelity interface.',compact:true},
      {src:'assets/process/connectaid-home.png',width:440,height:850,alt:'Pre-refinement ConnectAid home prototype with consultation, medicines and lab-test entry points.',caption:'The first Home prototype brings doctor visits, medicines and lab tests together.',note:'Patients could choose one of four services from Home.',phone:true},
      {src:'assets/process/connectaid-findings.png',width:1221,height:733,alt:'Original usability synthesis notes describe date input, overlooked bottom navigation, search, cart and lab-booking difficulties.',caption:'These notes record where participants hesitated or lost track of their task.',note:'The observations include difficult date entry, overlooked bottom navigation, search problems and repeated clicks while a side panel loaded.'},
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
      ['Plan the driver sessions', 'Check the controls in the actual vehicle, then compare both versions with drivers.', true],
    ],
    tools: [
      ['Google Forms', 'We gathered ratings and open responses about using in-car displays.'],
      ['Affinity mapping', 'We grouped field notes by the kinds of difficulty drivers described.'],
      ['5W1H and Five Whys', 'I examined several explanations for delayed playback.'],
      ['Job stories and task analysis', 'I mapped what a driver needs to know before leaving or returning to a task.'],
      ['Opportunity and assumption mapping', 'I paired each design direction with a question that could rule it out.'],
      ['Concept comparison and failure review', 'I looked at delayed, unknown and out-of-order responses.'],
      ['HTML, CSS, JavaScript and SVG', 'I built a desktop comparison with simulated route guidance and playback.'],
    ],
  },
};

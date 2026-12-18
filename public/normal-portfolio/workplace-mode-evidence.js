// Original team research and the dated continuation have different provenance.
// Full claim and asset records: docs/hmi-*-20261108.md and refinement/SOURCE.json.
const path = 'assets/cases/workplace-mode/refinement/';
const p = text => ({type: 'paragraph', text});
const h = text => ({type: 'heading', text});
const table = (caption, headers, rows) => ({type: 'table', caption, headers, rows});
const points = items => ({type: 'points', items: items.map(([title, body]) => ({title, body}))});
const graphic = (file, width, height, alt, caption) => ({type: 'figure', visual: {src: path + file, width, height, alt, caption}});
const audioGraphic = (file, width, height, alt, caption) => ({type: 'figure', visual: {src: 'assets/cases/workplace-mode/audio-refinement/' + file, width, height, alt, caption}});
const chapter = (id, title, blocks) => ({id, title, body: [], blocks});

export const WORKPLACE_SOURCES = [
  {title: '[1] NHTSA · Visual–Manual Driver Distraction Guidelines (2013), Section V.J', href: 'https://www.govinfo.gov/content/pkg/FR-2013-04-26/html/2013-09883.htm', note: 'Voluntary US guidance for original-equipment visual–manual secondary tasks. Interruptibility and retained input are established recommendations, not a novelty claim or Indian approval.'},
  {title: '[2] Cooper et al. · Age-Related Differences in IVIS Demands (2020)', href: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2020.01154/full', note: 'Original on-road study, 125 participants and six vehicles. Voice preference, duration and demand were different questions. US context; age is not digital literacy.'},
  {title: '[3] Louveton, McCall & Engel · Touchscreen Menu Depth, Breadth and Tasks', href: 'https://arxiv.org/html/2404.11469v1', note: 'In a simulator study, 28 drivers tried four layouts across three tasks. The effect of each menu depended on the task.'},
  {title: '[4] Villing · Now, Where Was I? (2010)', href: 'https://aclanthology.org/P10-1082.pdf', note: 'An eight-person study of spoken dialogue informed my questions about returning to an interrupted task.'},
  {title: '[5] Transport Canada · Visual Display Distraction Guidelines (2019)', href: 'https://tc.canada.ca/en/road-transportation/stay-safe-when-driving/transport-canada-guidelines-limit-distraction-visual-displays-vehicles', note: 'Official voluntary guidance on driver-paced tasks, feedback, interruption and resumption. Stopped in traffic still counts as driving; this is not a desktop compliance test.'},
  {title: '[6] Google · Templated App Requirements', href: 'https://developers.google.com/cars/design/create-apps/ux-requirements/templated-apps', note: 'Platform requirements checked November 2026. Task exits, explicit route changes and scope-specific limits; not proof of a vehicle integration.'},
  {title: '[7] NEXA · Baleno Variant Specifications', href: 'https://www.nexaexperience.com/content/dam/msil/nexa/in/en/assets/documents/brochure/NEXA-Baleno-Brochure-15-07.pdf', note: 'The Baleno specifications list the Zeta’s 7-inch SmartPlay Pro and steering audio controls. Current retrieved specifications do not establish the hardware or firmware in the participant’s 2024 car.'},
  {title: '[8] Google · Android Auto System Widgets', href: 'https://developers.google.com/cars/design/android-auto/product-experience/system-ui/widgets', note: 'Media controls and navigation context already exist. These capabilities inform a competent comparison, rather than a claim that another Next button is a new invention.'},
  {title: '[9] Google · Media Design Responsibilities', href: 'https://developers.google.com/cars/design/create-apps/media-apps/overview', note: 'Google and car makers control important parts of the media interface; media-app developers have bounded responsibilities. The desktop prototype is not permission or an API for changing Android Auto’s system UI.'},
];

const WORKPLACE_SOURCE_STORY = {
  overviewTitle: 'The brief and the driver study',
  intro: 'Did the car hear me, or did the track change? One driver described awkward switches between music and maps, then repeated checks when a song took time to change. I kept the map visible in both prototypes. One acknowledges the button press separately from confirming the next track. Extra text could cost another glance. I still need to check whether drivers understand a pending, failed or uncertain request.',
  readingTime: 13,
  prototype: {url: './design/workplace-audio-lab-20261108/', label: 'Try the audio/navigation prototype'},
  sections: [
    chapter('challenge', 'Setting the scope', [
      p('The original Workplace Mode concept looked at how an in-car display might support people who drive for work. Before adding functions, we wanted to understand what driving with the existing controls was already like.'),
      p('Our paper compares 20 digitally confident drivers with 14 commercial drivers in Indian driving conditions. Their occupation, age and experience also differ, so digital familiarity alone cannot explain the differences between the groups.'),
      points([
        ['Our team’s work', 'Four of us studied how drivers used existing displays. The findings shaped the first Workplace Mode concept.'],
        ['My follow-up in November 2026', 'I compared eight design directions, chose music playback and built two versions of the same dashboard task.'],
        ['What the prototype explores', 'Can a driver see whether a track change is still pending while keeping route guidance in view? The desktop model simulates both the journey and playback.'],
      ]),
    ]),
    chapter('research', 'User research', [
      p('We used two questionnaires with ratings and open questions. They produced 34 responses. We also interviewed 13 drivers. Some people may have taken part in both activities.'),
      p('We asked about smartphone use, trying unfamiliar features and connecting devices. The private-driver form also covered stress, friction and safety preferences. These answers describe people’s experience in their own words.'),
      graphic('study-scope.svg', 1000, 820, 'Surveys included 20 digitally confident drivers and 14 commercial drivers. Separate interviews included six private and seven commercial drivers.', 'We received 34 survey responses and interviewed six private and seven commercial drivers. Some interviewees may also have answered the survey.'),
      table('How we gathered the responses', ['Method', 'How we interpreted it'], [
        ['Private-driver form · English, online', 'Digital comfort and interface experience are self-reported; no objective literacy or attention test is established.'],
        ['Commercial-driver form · English/Hindi adaptation', 'Simplified functional wording helps contextual fit. Equivalent measurement across forms is not established merely by using the same response scale.'],
        ['Grouping the findings', 'Our study surfaced four themes. The team also organised its field notes into the seven groups shown on the research board.'],
        ['Interpreting the numbers', 'We used recurring patterns to choose a task. The survey alone could not tell us how often individual problems occurred.'],
      ]),
      p('We interviewed private drivers by video and spoke to commercial drivers near refuelling queues. Where helpful, we read questions aloud in Hindi or English. Those settings may have influenced how each group answered.'),
      p('The findings reflect the drivers’ accounts. We did not track their eyes, measure driving performance or evaluate the proposed screens in this study.'),
    ]),
    chapter('findings', 'Research findings', [
      p('We grouped the findings into context-related stress, interaction depth, physical or visual displacement, and a preference for useful simplicity. A lower reported error count can coexist with avoiding the screen. That makes “more completed tasks” an incomplete definition of success.'),
      {type: 'figure', visual: {src: 'assets/cases/workplace-mode/evidence/affinity-map-original.jpg', previewSrc: 'assets/cases/workplace-mode/evidence/affinity-map-preview.webp', width: 2000, height: 2301, alt: 'Colour-coded research notes grouped in seven columns on the team’s affinity board.', caption: 'Seven clusters capture behaviour, trust, attention, errors, recovery, system limits and perceived safety. One recovery strategy was to press Home after a mistake.'}},
      table('Reported pattern → interpretation to investigate', ['What drivers described', 'Interpretation and boundary'], [
        ['Menu steps and switching', 'Task structure may create unnecessary search. The exact task and existing shortest route still need inspection.'],
        ['Freezing, lag or unexpected responses', 'Feedback uncertainty is one possible mechanism. Network delay, a frozen display and a wrong action need different remedies.'],
        ['Leaning or reaching', 'The seat, display and target arrangement matter. A desktop screen cannot establish a physical reach improvement.'],
        ['Avoiding interaction', 'Leaving the screen alone can be an adaptive response. It must not automatically be counted as failure.'],
      ]),
      p('Preferences also resist a single answer. The paper reports mixed responses to physical controls and voice, rather than a universal replacement for touch. The redesign therefore starts from a specific task, not a rule that one modality suits everyone.'),
    ]),
    chapter('secondary', 'Secondary research', [
      p('I used published research to challenge my design: keep existing shortcuts, let people leave optional work, and explain what is actually known. These sources changed the comparison requirements; their participants are separate from our study.'),
      table('External evidence → design consequence', ['Finding and source', 'Decision for this project'], [
        ['Interrupted tasks should retain input and make resumption understandable · NHTSA [1]', 'Use a state-preserving baseline. Adding a Resume button is not sufficient differentiation.'],
        ['Preference, time and interaction demand can diverge · Cooper et al. [2]', 'Evaluate understanding, errors and effort separately. Voice is not automatically low demand, and easier use may encourage more engagement.'],
        ['Menu effects depend on the task · Louveton et al. [3]', 'Compare a matched task with its required information. Fewer taps alone do not establish a better or safer interaction.'],
        ['Resumption uses task context · Villing [4]', 'Investigate the smallest useful reminder. The eight-person dialogue study did not validate an automated return feature.'],
        ['Driver-paced interaction and retained input · Transport Canada [5]', 'Allow leaving optional work. A deliberate no-return path remains valid.'],
        ['Platform constraints determine available behaviour · Google [6]', 'Keep an exit during waiting and distinguish reviewing a destination from applying a route change.'],
        ['Baleno variants use different equipment · NEXA [7]', 'Use Zeta’s 7-inch SmartPlay Pro as a provisional reference; do not mix Studio and Pro+ screens or claim the participant’s firmware is verified.'],
        ['Navigation and playback controls already coexist · Google [8]', 'Keep media widgets, recent-app access and supported steering controls. Test feedback meaning rather than removing competent shortcuts.'],
        ['System and app responsibilities differ · Google [9]', 'Treat the receipt as a system-level design exploration. Implementation needs the relevant platform owners and state interfaces, beyond a third-party media screen.'],
      ]),
      p('These sources inform a new design direction. They do not establish that Workplace Mode reduces distraction, works for every Indian driver, or meets an automotive approval process.'),
    ]),
    chapter('synthesis', 'Design requirements', [
      p('I grouped the difficulties by what drivers had to do: find a control, understand its response, reach it or decide whether to carry on. I turned those patterns into questions each concept would have to answer.'),
      graphic('evidence-to-requirements.svg', 1000, 1050, 'Four research patterns connect to design questions about finding controls, interpreting a response, reaching the screen and leaving a task.', 'Our requirements cover predictable routes, clear request status, physical reach and leaving a task unfinished. Testing reach requires real seat and display geometry.'),
      table('Requirements that can fail a concept', ['ID / requirement', 'Acceptance question'], [
        ['R1 · Predictable access', 'Does the comparison retain the shortest supported route and necessary context without adding another navigation detour?'],
        ['R2 · Truthful state', 'Can someone distinguish a received command, pending response, confirmed playback and an unknown result?'],
        ['R3 · Deliberate control', 'Can someone leave optional interaction without repeating a command or implying that an outstanding request was cancelled?'],
        ['R4 · Continuity', 'Does the existing media widget or steering control already meet the task? Navigation and request state must survive changing views.'],
        ['R5 · Appropriate scope', 'Can the central benefit be demonstrated with desktop/Figma resources? Reach and driving-attention claims require different equipment.'],
      ]),
    ]),
    chapter('framing', 'Refined design question', [
      p('When a music change responds slowly, what does the driver need to understand without losing navigation context? The six questions below narrow this investigation. The recorded account describes repeated checking; repeated tapping and the value of a new receipt remain questions to test.'),
      table('5W1H · new framing', ['Question', 'Working answer'], [
        ['Who?', 'I focused on the tasks drivers described and their familiarity with digital controls. Occupation alone could not tell me how comfortably someone used the screen.'],
        ['What?', 'Changing an unwanted track, understanding the response and retaining or returning to guidance. This combined task is a new synthesis of related accounts.'],
        ['When?', 'Around a delayed playback response or a view change. Optional audio interaction can be left alone.'],
        ['Where?', 'A desktop model informed by existing Android Auto patterns; provisional Maruti reference: Baleno Zeta, 7-inch SmartPlay Pro. Exact participant firmware remains unverified.'],
        ['Why?', 'Reduce avoidable search and misunderstanding while preserving the choice not to engage.'],
        ['How?', 'Compare ordinary clear feedback with an explicit action receipt, using the same task, controls and simulated response states.'],
      ]),
      h('Five Whys: follow different explanations'),
      graphic('causal-branches.svg', 1000, 1020, 'Four branches explore menu structure, delayed feedback, physical reach and the choice to leave a task.', 'A delayed song change might come from the network, the display or the player. Each would call for different feedback.'),
      p('The recorded song-change account supports examining response clarity. It does not establish the cause of the lag or prove that more status text will help. The candidate must improve understanding beyond the existing controls without adding another task.'),
    ]),
    chapter('opportunities', 'Task goals', [
      p('The current analysis focuses on two goals: find a familiar control without unnecessary searching, and understand an action well enough to wait, leave or return. These task stories guide the design; they are not participant quotes or the results of new interviews.'),
      points([
        ['Find the control', 'When I need a familiar adjustment, I want a predictable route to it so I can avoid searching across unrelated functions.'],
        ['Understand and leave an action', 'When an action does not respond as expected, I want to understand what happened and whether anything still needs my input, so I can wait, leave it or return deliberately.'],
      ]),
      table('Proposed task breakdown', ['Goal / plan', 'Question the baseline must answer'], [
        ['0 · Resolve or leave a secondary task', 'Is this task necessary now, postponable or unnecessary?'],
        ['1 · Find the function', 'Which steps are genuinely required and which are navigation detours?'],
        ['2 · Request a track change', 'Was the command captured locally, and what playback response is still outstanding?'],
        ['3 · Understand the result', 'What is confirmed, failed or unknown? Last confirmed playback may be stale.'],
        ['4 · Leave or return', 'Does navigation remain available? Returning must not repeat the relative Next command.'],
      ]),
      p('This is a proposed goal model with conditional plans, not an observed click path. The opportunity map follows three distinct branches: remove unnecessary search; make known and unknown state understandable; preserve useful context. Physical reach remains a separate investigation because a desktop preference test cannot settle it.'),
      graphic('opportunity-map.svg', 1000, 980, 'Three ways to reduce effort: predictable controls, understandable responses and the freedom to leave.', 'We considered removing a detour, explaining uncertain results and returning to a saved draft. Each idea needs a comparison against the controls drivers already use.'),
    ]),
    chapter('task', 'Choosing the task', [
      p('One private driver described frustrating switches between music and navigation. They also remembered checking repeatedly after a delayed song change. I brought those two observations together in a design scenario.'),
      audioGraphic('task-evidence.svg', 1000, 1010, 'Private-driver interview observations and the wider study informed a scenario about changing a track while keeping the route visible.', 'One driver repeatedly checked whether an unwanted song had changed. The account suggested a task to compare, without establishing a task time.'),
      table('Task choice and boundaries', ['Evidence or decision', 'What changes in the prototype'], [
        ['Primary task · change music and retain guidance', 'I narrowed the prototype to skipping an unwanted track while route guidance stays visible. The delay came from a driver’s account. The scenario is a design exercise.'],
        ['Current comparison context · existing Android Auto patterns', 'Keep widgets, recent-app access and steering controls. A real unit/version check is still needed before claiming a faithful product baseline.'],
        ['Provisional manufacturer reference · Baleno Zeta', 'The paper lists a 2024 Zeta; the current brochure identifies 7-inch SmartPlay Pro. I used it as a reference. The driver’s installed firmware is unknown.'],
        ['Competing task · parked phone/projection setup', 'GD01’s Fronx account gives this a concrete basis. Investigate it if current playback controls already solve the primary task.'],
      ]),
      p('Commercial drivers mentioned GPS and music requested by passengers. I would need to ask whether they also experience delayed playback before extending this scenario to them.'),
      p('Maruti’s native shell, Android Auto’s projected interface and the playback app have different responsibilities. This is a system-level interaction exploration. Shipping it would require the relevant platform owners and reliable playback-state interfaces; a browser drawing is not an Android Auto extension API. [9]'),
    ]),
    chapter('alternatives', 'Concept alternatives', [
      p('The earlier proposal combined a commercial work layer with inferred driving states and request holding. The continuation separates those dependencies and explores eight alternatives. They are new proposals, not directions all generated or tested during the original study.'),
      table('Candidate comparison · desktop-only scope', ['Direction / intended value', 'Main weakness / current disposition'], [
        ['Departure Plan · optional preparation before a trip', 'Existing setup flows already cover much of this. Keep only if a specific preparation failure is found.'],
        ['Return Point · resume a local draft deliberately', 'Ordinary persistence may already solve it. Investigate only against a competent baseline; no automatic replay.'],
        ['Reach Fit · a stable, physically suitable control arrangement', 'Strong link to reported reaching, but physical benefit needs a seat/display setup. Defer that claim.'],
        ['Phone Handover · explicit ownership during a device change', 'I set this idea aside because the study had not established a handover problem or whether the platform supported the proposed interaction.'],
        ['Decision-Cost Routes · preview route demands before setting off', 'Local data quality and established route features limit differentiation. No “safer route” score.'],
        ['Passenger Task Pass · bounded assistance for optional tasks', 'Assistance and permission needs require their own evidence. No access to critical controls.'],
        ['Car Familiarity Check · optional model-specific rehearsal', 'Could transfer burden to the driver instead of fixing the interface. Needs a verified unfamiliar-car problem.'],
        ['Repair Replay · review supported technical events after a drive', 'Useful only with real event capture and a service recipient. A report receipt is not a diagnosis or fix.'],
      ]),
      p('We set the comparison criteria before choosing a direction: support from the evidence, practical value, feasibility, failure handling, differentiation and what we could test. An option must show the true status and leave the decision to the user, whatever its overall score.'),
      p('Return Point ranked highest in an earlier broad concept review. The later task trace changed the direction: a delayed song change has a specific source account, while lost destination drafts do not. The current proposal therefore investigates playback-response clarity. The earlier ranking is not a result for this new design.'),
    ]),
    chapter('states', 'Comparison prototype', [
      p('The new desktop prototype compares two feedback approaches for the same music/navigation task. Both retain navigation context, media shortcuts and simulated steering controls. The proposed action receipt separates a captured command from a confirmed playback change, with no extra approval step for a normal track skip.'),
      audioGraphic('audio-comparison.svg', 1000, 1030, 'A competent existing-pattern comparison and an explicit action receipt share navigation, playback controls and response states; the proposed difference is the meaning of feedback.', 'Both desktop versions keep the same map, shortcuts and simulated service. One acknowledges input separately. This illustration does not reproduce verified vehicle firmware or connect to Android Auto.'),
      table('What each alternative must demonstrate', ['Approach', 'Keep it only if…'], [
        ['A · Existing-pattern comparison', 'I kept the existing shortcuts and feedback for pending, failed and unknown playback states. That gave the proposed design a fair comparison.'],
        ['B · Explicit action receipt', 'People understand the command and result more accurately without extra reading, extra controls or an unwanted action when returning.'],
      ]),
      audioGraphic('audio-state-contract.svg', 1000, 1220, 'Confirmed, locally received, pending, failed and unknown playback states stay distinct; matching responses or an authoritative state read establish the result without replaying Next.', 'The proposed player distinguishes confirmed, pending, failed and unknown results. After a lost reply, it checks the current track without replaying Next. Local mute remains independent.'),
      p('The simulation includes delayed, failed and unknown results. It models one relative track command at a time: returning or reloading cannot send another Next. Reading playback state requests information rather than repeating the action. Local mute changes the modeled output state; it does not cancel or confirm the track request.'),
      p('This is a silent model. In a real car, hearing the next song is also feedback. The first desktop evaluation can examine displayed-state understanding; it cannot establish how much the receipt changes real listening or repeated screen checking.'),
      {type: 'sources', items: [{title: 'Open the audio/navigation prototype', href: './design/workplace-audio-lab-20261108/', note: 'Compare both feedback approaches and the researcher-controlled response states. Track names and route drawing are illustrative; no audio, live navigation or vehicle is connected.'}]},
      p('The old Calm/Busy/Critical classifier and “held ride” story are not carried forward as validated behaviour. A screen cannot guarantee a provider reservation, infer a safe moment from its label, or repair a display process that cannot render.'),
    ]),
    chapter('constraints', 'Failure and recovery', [
      p('A track change can be pending, fail or lose its response. Playback can also change elsewhere while the screen has old information. The following responses belong to a new design contract, not a completed automotive safety assessment.'),
      h('Checking playback after a lost response'),
      {
        type: 'decision-spread',
        exhibits: [
          {
            label: 'The response is lost',
            src: 'assets/cases/workplace-mode/audio-refinement/unconfirmed-track-detail.webp',
            fullSrc: 'assets/cases/workplace-mode/audio-refinement/unconfirmed-track.webp',
            alt: 'Playback receipt for Open coast says the result is unknown. A Check playback state button appears.',
            width: 736, height: 428,
            caption: 'In my prototype, Next requests Open coast. When its reply is lost, the display keeps City morning as the last confirmed track.',
          },
          {
            label: 'The player answers',
            src: 'assets/cases/workplace-mode/audio-refinement/verified-track-detail.webp',
            fullSrc: 'assets/cases/workplace-mode/audio-refinement/verified-track.webp',
            alt: 'A refreshed receipt confirms that Open coast is playing and says the command was not repeated.',
            width: 736, height: 270,
            caption: 'Check playback state asks the simulated player what is playing. Its reply confirms Open coast without sending another command that might skip a second song.',
          },
        ],
        conclusion: {
          label: 'Next driver check',
          text: 'Can a driver tell what happened and choose a way to recover? These screens show the modelled behaviour. Driver comprehension and distraction still need evaluation.',
        },
      },
      h('Test the assumptions that could invalidate the direction'),
      p('First: does the current interface still leave the person uncertain? Second: can the relevant playback system expose truthful state? Third: does the receipt improve understanding beyond ordinary clear feedback? If those assumptions fail, revise or remove the extra receipt.'),
      table('Risk → design response → remaining check', ['Failure to examine', 'Proposed response / verification'], [
        ['Last confirmed track mistaken for current playback', 'Qualify last-known information when a result is unknown. Ask what the person believes is playing and what the system actually knows.'],
        ['Local input mistaken for confirmed completion', 'Show pending separately from confirmed. Verify the system responsible for the result, not just a local tap animation.'],
        ['Response lost after an action', 'Show an unknown result. No automatic replay; require authoritative reconciliation before a consequential retry.'],
        ['A delayed response arrives after newer information', 'My rule for the prototype is that a late response can update only its own request. Matching the request ID and state version keeps an older result from replacing the latest one.'],
        ['Mute mistaken for cancelled Skip', 'Keep local output state and the outstanding playback request separate. Muting must not announce that a remote command was cancelled.'],
        ['Display cannot render or connection is unavailable', 'A label cannot restore a lost connection or failed display. The desktop prototype can illustrate those conditions, while recovery on real hardware remains an open question.'],
        ['The receipt increases reading or checking', 'Compare the same task with ordinary feedback. Reject the extra explanation if it creates more work without useful understanding.'],
      ]),
    ]),
    chapter('reflection', 'What still needs testing with drivers', [
      p('I built two versions of the same playback task. My next step is to compare them with drivers, beginning with the controls they already use in their own vehicles.'),
      table('Planned formative evaluation · not conducted', ['Check', 'Method and decision'], [
        ['Problem and baseline fit', 'Reconstruct a real recent task with an intended driver, inspect the actual product and record its existing shortcuts, persistence and failure states. Drop a concept whose problem is absent.'],
        ['Matched desktop tasks', 'Use the same unwanted track, navigation context, shortcuts and response conditions. Alternate A/B order; record familiarity, assistance and the actual participants.'],
        ['State comprehension', 'Ask what the system received, which playback state is confirmed and what remains unknown. Record critical misunderstandings before preference.'],
        ['Interruption and return', 'Use a declared stationary interruption. Check whether the person regains guidance and understands the outstanding request without it being sent again.'],
        ['Delay, failure and unknown', 'I plan to simulate each condition and observe whether the driver waits, leaves, cancels or repeats the action. I would compare what they think happened with the actual simulated state.'],
        ['Progression beyond desktop', 'Only after useful formative findings: select actual hardware and an appropriate controlled study for reach, glance behaviour, workload and primary-task performance.'],
      ]),
      p('Success would mean a meaningful improvement over the real baseline in the chosen task, with fewer critical misunderstandings and no added control burden. The acceptable difference and decision rules should be set before collecting comparison results, once the baseline and participant access are known. Faster completion alone is not evidence of safer driving.'),
      p('The change in direction is deliberate: a broad work layer became one source-backed task, and a destination-draft demo became a comparison of playback feedback. If the best existing controls already meet the need, the parked phone-connection problem remains a stronger next investigation than adding another layer.'),
    ]),
    chapter('sources', 'Sources', [
      p('We wrote Cognitive Load Across Automobile HMI Systems in Indian Driving Conditions as a team: Ayushi Gupta, Lakshya Chopkar, Pranali Kasar and Vibha Shree MS. I returned to this research independently to design the playback comparison.'),
      {type: 'sources', items: WORKPLACE_SOURCES},
    ]),
  ],
};

// Keep the full analytical record, but let a recruiter follow the task decision
// without opening three separate framework chapters. Existing chapter IDs for
// the chosen task and all its evidence remain stable.
const sourceSections = new Map(WORKPLACE_SOURCE_STORY.sections.map(section => [section.id, section]));
const disclosure = (title, blocks) => ({type: 'details', title, blocks});
export const WORKPLACE_STORY = {
  ...WORKPLACE_SOURCE_STORY,
  readingTime: 11,
  sections: WORKPLACE_SOURCE_STORY.sections.filter(section => !['framing', 'opportunities'].includes(section.id)).map(section => {
    if (section.id === 'research') return {...section, blocks: [
      section.blocks[0],
      table('Who took part', ['Method', 'Participants', 'What we learned'], [
        ['Driver survey', '34 responses: 20 digitally confident and 14 commercial drivers', 'Recurring themes across groups that also differed in age, occupation and experience.'],
        ['Driver interviews', 'Six private and seven commercial drivers', 'Examples of how drivers used their own controls. Participation may overlap with the survey.'],
        ['Choosing the playback task', 'One private driver', 'Two related observations about switching screens and checking a delayed song change informed the task.'],
      ]),
      section.blocks[2],
      disclosure('Questionnaires, collection and interpretation limits', [section.blocks[1], ...section.blocks.slice(3)]),
    ]};
    if (section.id === 'task') return {...section, title: 'Why this task', blocks: [
      ...section.blocks,
      h('What I need to learn before keeping the receipt'),
      p('First I need to check the shortest ordinary route on an actual system. Steering controls, media widgets and audible playback may already resolve the task. The desktop comparison asks a narrower question: does the extra receipt help someone understand what is confirmed without adding unnecessary reading?'),
      disclosure('How I framed the question', sourceSections.get('framing').blocks),
      disclosure('Task goals and opportunity hypotheses', sourceSections.get('opportunities').blocks),
    ]};
    if (section.id === 'states') {
      const prototype = section.blocks.find(block => block.type === 'sources');
      return {...section, blocks: [
        section.blocks[0],
        h('Compare the same delayed track change'),
        p('Start both approaches on City morning, request Next toward Open coast, and choose the delayed response. Both keep the route, controls and last-confirmed track. Neither can call Open coast confirmed while the request is pending.'),
        table('Same condition, different explanation · current desktop model', ['Approach', 'What stays the same', 'What to inspect'], [
          ['A · Existing-pattern comparison', 'City morning remains last confirmed; the same Next request is pending and the same route stays available.', 'Ordinary pending feedback already explains that playback has not confirmed the change. This is a competent comparison, not an interface made silent to lose.'],
          ['B · Explicit action receipt', 'The same request, service response, controls and route context.', 'An added receipt separates input received locally from playback confirmation. It must earn its extra reading by improving understanding.'],
        ]),
        p('Switch both to an unknown outcome to inspect the harder case: the last-known track may be stale. Reading the current playback state must request information, not send Next again. These are annotated model states to try, not driver findings or OEM screenshots.'),
        prototype,
        ...section.blocks.slice(1).filter(block => block !== prototype),
      ]};
    }
    return section;
  }),
};

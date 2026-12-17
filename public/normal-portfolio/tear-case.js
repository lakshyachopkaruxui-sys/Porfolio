// Tear design progression; editorial evidence and audit in docs/tear-case-development-20261110.md.
export const TEAR_PROJECT = {
  "id": "tear",
  "title": "TEAR",
  "status": "Immersive experience · Working prototype",
  "summary": "A dream journey opened by hand: curiosity becomes wonder, fear and uncertain relief.",
  "role": "I owned the concept, interaction, journey, art direction and design review. I directed ChatGPT-assisted brainstorming, logic development, implementation and narrative iteration, and selected external assets.",
  "available": true,
  "sections": [
    {
      "id": "premise",
      "title": "A doorway you choose to open",
      "body": [
        "Pinch a seam, pull reality apart and decide whether to cross. A familiar room leads through Ocean, Shadow and Forest before returning with an unanswered question."
      ]
    }
  ]
};
export const TEAR_CONTEXT = {
  "type": "Immersive interaction and storytelling",
  "team": "Independent course project · Continued self-directed development",
  "role": "I owned the concept, interaction, journey, art direction and design review. I directed ChatGPT-assisted brainstorming, logic development, implementation and narrative iteration, and selected external assets.",
  "methods": [
    "Original participant feedback",
    "Self-directed study and reference review",
    "One-to-one AI-assisted ideation",
    "Interaction logic and prototyping",
    "Iterative visual and narrative critique",
    "Informal headset feedback",
    "Live desktop verification"
  ],
  "question": "What if leaving a dream began with your hands?",
  "overviewSections": [
    {
      "id": "concept",
      "title": "Pull reality apart",
      "body": [
        "A dream journey opened by hand: curiosity becomes wonder, fear and uncertain relief."
      ]
    },
    {
      "id": "iteration",
      "title": "Designing for presence",
      "body": [
        "Feedback reshaped the forest floor, volcanic atmosphere and first-person dream narration."
      ],
      "limitation": "Informal feedback and prototype checks; latest Quest 3S validation remains pending."
    }
  ]
};
export const TEAR_PROCESS = {
  "steps": [
    [
      "Submit the first experience",
      "Establish the hand-opened threshold and original environments for the course."
    ],
    [
      "Learn from the original user session",
      "Preserve the understandable gesture and memorable scale; revisit entry and help."
    ],
    [
      "Reframe the experience",
      "Study the gaps and define a more immersive, connected dream journey."
    ],
    [
      "Brainstorm, prototype and critique",
      "Work with ChatGPT on focused questions, inspect each response and refine smaller details."
    ],
    [
      "Connect and verify the journey",
      "Review worlds, voice, captions, links and crossings in the live desktop experience."
    ],
    [
      "Evaluate the latest headset build",
      "Check comfort, sustained performance and the emotional response on Quest 3S.",
      true
    ]
  ],
  "tools": [
    [
      "Concept and experience direction",
      "The brief, emotional journey, visual references, interaction choices and acceptance decisions."
    ],
    [
      "ChatGPT as a thinking and prototyping partner",
      "One-to-one brainstorming, alternatives, logic building, prototype implementation and focused revision. The case makes my review and selection visible."
    ],
    [
      "Original feedback and prototype review",
      "A recorded individual session, later informal friends’ feedback and desktop functional checks, kept distinct."
    ]
  ]
};
export const TEAR_COVER = {
  "src": "./assets/project-covers/evidence/tear-hands-editorial.webp",
  "width": 1280,
  "height": 670,
  "alt": "Two hands pull apart a room like paper, revealing a sunlit forest.",
  "caption": "AI-generated concept cover illustrating the two-handed gesture in TEAR."
};
export const TEAR_STORY = {
  "prototype": {
    "url": "https://imd-tear-webxr.vercel.app/",
    "label": "Explore Tear on desktop or Quest"
  },
  "intro": "I built a hand-opened doorway for my Immersive Media Design course and kept developing the dream after one visitor tried it. The later art direction, narration and prototype revisions were self-directed, with ChatGPT assisting implementation.",
  "readingTime": 12,
  "outcome": {
    "title": "From submitted prototype to continued exploration",
    "text": "The core gesture became a connected live journey with revised environments, a first-person dream voice and synchronized captions. This case follows what I kept, what I rejected and how each review shaped the next decision.",
    "target": "current-result"
  },
  "sections": [
    {
      "id": "submission",
      "title": "The original course prototype",
      "body": [
        "For my Immersive Media Design final, I built a prototype in which a visitor could pull a seam apart with both hands and cross into another world. These early Forest and Shadow concepts come from the course documentation.",
        "I kept working on one question after submission. Could the glimpse through a half-open doorway give someone a reason to cross?"
      ],
      "figures": [
        {
          "src": "assets/cases/tear/submission-forest.png",
          "width": 1838,
          "height": 995,
          "alt": "Early low-poly Forest concept preserved in the original course assignment.",
          "caption": "From the original course documentation · early Forest concept. Historical exploration, not a verified screenshot of the final submitted build."
        },
        {
          "src": "assets/cases/tear/submission-shadow.png",
          "width": 2048,
          "height": 689,
          "alt": "Early Shadow environment concept preserved in the original course assignment.",
          "caption": "From the original course documentation · early Shadow concept. Historical exploration, not a verified screenshot of the final submitted build."
        }
      ]
    },
    {
      "id": "first-feedback",
      "title": "One visitor’s first crossing",
      "body": [
        "One course participant needed a verbal prompt on desktop, then repeated the grip and pull across worlds. In their headset feedback, the gesture felt easy and the whale overhead stood out.",
        "The room failed to appear correctly at entry, and the two-palm help gesture was unreliable. The same participant suggested revisiting the Forest sky and trying atmospheric narration."
      ],
      "points": [
        {
          "title": "Getting started needed a prompt",
          "body": "I revisited entry guidance and made help something visible to find, rather than relying only on a remembered pose."
        },
        {
          "title": "The help gesture was unreliable",
          "body": "The revised interaction uses a visible target activated with an index fingertip. It gives the visitor a location to aim at."
        },
        {
          "title": "The whale was memorable",
          "body": "I kept Ocean’s upward attention and scale as a reference for the quality of presence I wanted elsewhere."
        }
      ],
      "figures": [
        {
          "src": "assets/cases/tear/final-guidance-20261110.png",
          "width": 1280,
          "height": 720,
          "alt": "Current live desktop field notes explain movement, gripping, crossing, voice and replay.",
          "caption": "Current live desktop guidance · 10 November 2026. This is the desktop counterpart to in-world help, not a capture of the headset fingertip target or a participant test."
        }
      ]
    },
    {
      "id": "reframing",
      "title": "Rethinking the invitation",
      "body": [
        "I wanted visitors to glimpse the next place while they could still choose to stay. On the home screen, motion and previews introduced the worlds. I removed an extra pull-to-reveal action so visitors could choose desktop or headset and begin."
      ],
      "points": [
        {
          "title": "Make the threshold matter",
          "body": "The visitor sees another place before deciding to cross. Curiosity starts while still standing in the familiar world."
        },
        {
          "title": "Make each place belong to the story",
          "body": "Ocean offers wonder, Shadow unsettles it, and Forest offers relief. The same opening carries a different emotional meaning in each place."
        },
        {
          "title": "Review from inside the experience",
          "body": "Ground detail, movement, sound, captions and interruptions all matter when the visitor is surrounded by the scene."
        }
      ]
    },
    {
      "id": "ai-collaboration",
      "title": "Directing the AI-assisted revisions",
      "flow": {
        "label": "The working pattern, repeated across the project",
        "steps": [
          {
            "title": "Describe the experience I wanted",
            "body": "Start with a feeling or friction: an alive forest, an unsettling sky, a doorway that invites a choice."
          },
          {
            "title": "Make the problem specific",
            "body": "Use a screenshot, a reference or a small sample to identify what is not working. Keep the other worlds outside that revision."
          },
          {
            "title": "Explore and build a response",
            "body": "Discuss options with ChatGPT, select a direction and translate it into something reviewable in the prototype."
          },
          {
            "title": "Inspect, reject or refine",
            "body": "Compare the result with the intention. Accept what works, identify the remaining mismatch and set the next focused change."
          }
        ]
      },
      "blocks": [
        {
          "type": "paragraph",
          "text": "I used ChatGPT as a thinking and prototyping partner across concept development, reference research, interaction logic, environment refinement and narration. I supplied the intended feeling, screenshots, references and constraints. ChatGPT helped propose directions, reason through behavior and turn selected ideas into a working prototype. I reviewed the result and decided what needed to change."
        },
        {
          "type": "paragraph",
          "text": "This was an ongoing dialogue, rather than one prompt followed by an accepted output. When a result missed the intention, I described the mismatch more precisely. I separated grass density from naturalness, mountain roughness from blockiness, and a frightened voice from a robotic voice with echo. Each distinction gave the next pass a clearer design question."
        },
        {
          "type": "paragraph",
          "text": "For interaction logic, I worked through what should happen when the visitor holds, releases, crosses or returns. For the story, I compared alternatives and listened to delivery options. The value of the AI-assisted process was making these ideas concrete enough to inspect and challenge; design judgment still required looking at the experience again."
        },
        {
          "type": "comparison",
          "beforeTitle": "An excerpt from my design review",
          "before": "“the change is very minimal”",
          "afterTitle": "Make the next review more concrete",
          "after": "The ground sample needed to be identifiable before I could judge it. I asked to mark the area, review the detail at that scale, and keep refining density and naturalness before extending it.",
          "note": "Short verbatim excerpt from my development conversation; the decision summary is paraphrased."
        },
        {
          "type": "details",
          "title": "Review artifact: the temporary 5 × 5 metre marker",
          "blocks": [
            {
              "type": "figure",
              "visual": {
                "src": "assets/cases/tear/sample-review-marker.png",
                "width": 512,
                "height": 640,
                "compact": true,
                "alt": "Temporary review marker labelled FOREST SAMPLE 5 by 5 metres with a downward arrow.",
                "caption": "Actual temporary review-marker artwork from the prototype. It identified the sample during review and was removed from the experience after rollout."
              }
            }
          ]
        }
      ]
    },
    {
      "id": "doorway",
      "title": "How the two-hand crossing works",
      "body": [
        "I wanted the transition to become part of the story. Instead of selecting a destination, the visitor holds the edge of one reality and reveals another. The next place is visible before committing to it.",
        "The interaction gives that decision a physical form. Pinch with both hands to grip. Move them apart to open the tear. Before crossing begins, releasing both grips lets it heal; holding it open takes the visitor through. A fresh grip begins the next transition.",
        "I placed the seam below eye level and amplified its response so the opening would ask for less reach. These were comfort-oriented design decisions, rather than evidence of a proven ergonomic benefit. Desktop controls provide another way to explore the same sequence."
      ],
      "figures": [
        {
          "src": "assets/cases/tear/earlier-shadow-room-tear.png",
          "width": 1919,
          "height": 1079,
          "alt": "An earlier prototype shows a tear between the shadow world and room.",
          "caption": "Earlier prototype: the doorway reveals a destination before crossing."
        }
      ],
      "states": [
        {
          "name": "Reveal",
          "context": "Both hands grip the seam and move apart.",
          "response": "The opening grows and reveals the next place before the visitor commits."
        },
        {
          "name": "Let it heal",
          "context": "Both grips release before crossing begins.",
          "response": "The tear closes in the current world, leaving room to reconsider."
        },
        {
          "name": "Cross",
          "context": "The visitor keeps the tear fully open.",
          "response": "The opening expands into the next world. Releasing during this transition does not reverse it."
        },
        {
          "name": "Begin again",
          "context": "The visitor has arrived in the next world.",
          "response": "A fresh seam is available. Release the previous grip and make a new pinch to continue."
        }
      ]
    },
    {
      "id": "journey",
      "title": "Five scenes in one dream",
      "body": [
        "The route stays simple: familiar room → Ocean → Shadow → Forest → familiar room. What changes is the visitor’s relationship with being there.",
        "These are intended emotional beats, not measured audience responses. Titles now read as the dreamer’s thoughts rather than a list of destinations."
      ],
      "flow": {
        "label": "The dream in five moments",
        "steps": [
          {
            "title": "Did I Wake Up?",
            "body": "A familiar room becomes impossible when a seam opens in the air."
          },
          {
            "title": "How Am I Breathing?",
            "body": "Underwater disbelief gives way to wonder and a wish to stay."
          },
          {
            "title": "Something Knows I’m Here",
            "body": "A nightmare reverses that wish. The character expects to wake, but cannot."
          },
          {
            "title": "Is This Finally Real?",
            "body": "A living forest offers relief without certainty."
          },
          {
            "title": "Did I Wake Up?",
            "body": "The same room returns, but the tear keeps the dream unresolved."
          }
        ]
      }
    },
    {
      "id": "forest",
      "title": "Rebuilding the forest floor",
      "body": [
        "Friends who tried the prototype in a headset noticed the detailed woodland in the distance and the sparse ground at their feet. The deer’s movement also broke the impression of a living forest.",
        "I marked a five-by-five-metre patch and reviewed it before extending the change. Varying the grass height, closing road-like gaps and blending the pond into the ground did more for this view than adding distant scenery. I removed the marker after extending the treatment.",
        "Extra detail made turning and walking slower. I asked for performance passes and kept the revised visual direction. Frame-time spikes and sustained Quest performance still need a device check."
      ],
      "comparison": {
        "before": "The distant woodland carried the forest identity while the near ground felt sparse or disconnected.",
        "after": "The review moved into grass coverage, height variation, soil, light, animal movement and the pond—details at the visitor’s own scale.",
        "note": "The earlier sample captures and current live view belong to different iterations and viewpoints; this is a progression, not a controlled visual experiment."
      },
      "figures": [
        {
          "src": "assets/cases/tear/forest-before.jpg",
          "width": 1100,
          "height": 760,
          "alt": "Sparse ground coverage in an earlier Forest iteration.",
          "caption": "Earlier intermediate offline composition preview. Materials and lighting are approximate; this is not a browser or headset capture. The live current view follows below."
        },
        {
          "src": "assets/cases/tear/forest-after.jpg",
          "width": 1100,
          "height": 760,
          "alt": "Denser varied grass in a later Forest review.",
          "caption": "Later intermediate offline composition preview. Materials and lighting are approximate; this is not a browser or headset capture. The live current view follows below."
        },
        {
          "src": "assets/cases/tear/final-forest-20261110.png",
          "width": 1280,
          "height": 720,
          "alt": "Current live Forest environment with layered grass, deer, a pond and the next seam.",
          "caption": "Current prototype · live desktop capture, 10 November 2026. The ground, light, animals and water were reviewed as one environment."
        }
      ]
    },
    {
      "id": "shadow",
      "title": "Redrawing the Shadow world",
      "body": [
        "The earlier woodland direction felt too close to Forest. I gave Shadow volcanic peaks, an oppressive red sky, unfamiliar creatures and nearby planets.",
        "One pass made the mountains too smooth. The next made them blocky. I refined the silhouette and asked for lava paths that followed the ground. Fear is the intended response. It remains a question for visitors."
      ],
      "figures": [
        {
          "src": "assets/cases/tear/final-shadow-20261110.png",
          "width": 1280,
          "height": 720,
          "alt": "Current live Shadow environment with volcanic terrain, lava, planets and unfamiliar figures.",
          "caption": "Current prototype · live desktop capture, 10 November 2026. Shadow now has a volcanic identity distinct from Forest."
        }
      ]
    },
    {
      "id": "voice",
      "title": "Finding the dreamer’s voice",
      "body": [
        "I explored several researched story directions with ChatGPT. An archive concept was initially selected and developed, but hearing it in the experience made its distance from the visitor clear. I rejected that direction and the robotic delivery. Repetition and echo also pulled attention toward the narration itself.",
        "The new premise became more immediate: I thought I had woken up, but a cut in the air led somewhere impossible. The voice was now the dreamer’s own reaction. Ocean made breathing underwater a discovery; Shadow turned the wish to stay into a need to wake; Forest allowed relief without settling whether the dream had ended.",
        "I kept refining the performance after the words improved. I asked for fear in the voice and breathing, compared two stronger directions and selected B: trying not to be heard. Shadow and return became more strained and hushed; Ocean kept wonder and Forest relief. Pauses gave the unanswered questions space.",
        "I also replaced destination-style labels with thoughts such as How Am I Breathing? and Is This Finally Real? Captions follow the final phrases, voice can be muted, and replay is a deliberate action. Crossing stops the previous speech so one world’s voice does not compete with the next."
      ],
      "figures": [
        {
          "src": "assets/cases/tear/dream-forest.png",
          "width": 1280,
          "height": 720,
          "alt": "Dream narration caption displayed over the Forest prototype.",
          "caption": "Desktop functional check of the new dream narration. This is not a headset listening study."
        }
      ]
    },
    {
      "id": "current-result",
      "title": "The revised desktop journey",
      "body": [
        "These captures show the revised desktop build. A visitor crosses Ocean, Shadow and Forest through the same hand-opened seam, then returns to a familiar room with the seam still visible."
      ],
      "figures": [
        {
          "src": "assets/cases/tear/final-homepage-20261110.png",
          "width": 1280,
          "height": 720,
          "alt": "Current live Tear homepage with animated Ocean preview, world choices, headset and desktop entry.",
          "caption": "Current prototype · live desktop homepage, 10 November 2026. Motion and world previews introduce the journey while the entry choices remain explicit."
        },
        {
          "src": "assets/cases/tear/final-ocean-20261110.png",
          "width": 1280,
          "height": 720,
          "alt": "Current live Ocean environment with marine life, coral and the seam to the next world.",
          "caption": "Current prototype · live desktop capture, 10 November 2026. Marine scale and the breathing-underwater narration support Ocean’s intended sense of wonder."
        },
        {
          "src": "assets/cases/tear/final-room-20261110.png",
          "width": 1280,
          "height": 720,
          "alt": "Current live room with the persistent tear between a desk and sofa.",
          "caption": "Current prototype · live desktop return, 10 November 2026. The familiar room returns; the seam leaves the dream unresolved."
        }
      ]
    },
    {
      "id": "evaluation",
      "title": "Desktop checks and the next headset session",
      "body": [
        "My desktop check covered the full route, movement, crossings, timed captions and portfolio links. The original individual session and later informal headset feedback preceded the latest revisions.",
        "Entry still takes time and earlier desktop checks recorded frame-time spikes. On a physical Quest 3S I would check sustained performance, tracking recovery, text while moving and voice clarity. I would also ask a new visitor how they knew to begin and what the final room meant to them."
      ]
    },
    {
      "id": "reflection",
      "title": "What I learned about art direction",
      "body": [
        "The most useful AI brief named something I could see or hear: the straight lava path, grass of one height, or a voice explaining too much. I could then inspect one change in context. More detail sometimes slowed movement, and a more dramatic sound could draw attention away from the voice. Those trade-offs stayed mine to judge."
      ]
    },
    {
      "id": "implementation",
      "title": "How the prototype runs",
      "body": [
        "The prototype uses Three.js and WebXR for desktop and Meta Quest 3S. Selected external models, textures, panoramas and sound work alongside procedural environments. ChatGPT assisted logic development, implementation and checks under my creative direction.",
        "Dream narration uses locally generated prerecorded Qwen3-TTS audio with timed captions. The voice model does not run during the experience. Source and licence records remain with the standalone project; its original creators retain credit."
      ]
    }
  ]
};

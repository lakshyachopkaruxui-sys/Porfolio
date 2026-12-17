// Tear design progression; editorial evidence and audit in docs/tear-case-development-20261110.md.
export const TEAR_PROJECT = {
  "id": "tear",
  "title": "TEAR",
  "status": "Immersive experience · Working prototype",
  "summary": "An interactive dream for desktop and VR. Visitors open a seam by hand and cross from an ordinary room into three imagined worlds.",
  "role": "I designed the two-hand gesture, environments and story. I directed the AI-assisted prototyping and selected the assets for the experience.",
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
  "role": "I designed the two-hand gesture, environments and story, selected the assets and directed AI-assisted implementation.",
  "methods": [
    "Immersive interaction design",
    "Environment and narrative direction",
    "AI-assisted prototyping",
    "Recorded participant session",
    "Informal headset feedback",
    "Desktop walkthrough"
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
      "Design the crossing",
      "I worked out what happens when a visitor grips the seam, pulls it open, holds it or lets go."
    ],
    [
      "Build the course prototype",
      "I used a familiar room and imagined environments to give visitors somewhere to leave and somewhere to go."
    ],
    [
      "Observe a first visit",
      "I recorded one participant trying the experience and used their feedback to decide what to revisit."
    ],
    [
      "Refine and check the journey",
      "I reviewed the environments, narration and controls, then walked the full route on desktop."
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
  "intro": "For my Immersive Media Design final, I asked what would make someone step out of a familiar room and into the unknown. I wanted them to see the next world through a small opening while they could still let go and stay.",
  "readingTime": 12,
  "sections": [
    {
      "id": "submission",
      "title": "The original course prototype",
      "body": [
        "I built the first prototype around a physical doorway. The room gave visitors a familiar starting point. The worlds beyond it gave them something to discover. I made desktop and headset entry points for the experience."
      ],
      "figures": [
        {
          "src": "assets/cases/tear/submission-forest.png",
          "width": 1838,
          "height": 995,
          "alt": "Early low-poly Forest concept preserved in the original course assignment.",
          "caption": "Early Forest concept from my course documentation. Angular trees frame a stream and a clearing."
        }
      ]
    },
    {
      "id": "doorway",
      "title": "How the two-hand crossing works",
      "body": [
        "A visitor pinches with both hands and moves them apart to reveal the next place. Letting go before crossing closes the seam. Holding it open carries the visitor through.",
        "I placed the seam below eye level and amplified its response so the opening would ask for less reach. Desktop controls let someone explore the same sequence using a screen. The comfort of the gesture still needs a headset check."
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
      "id": "first-feedback",
      "title": "Testing the course prototype with one visitor",
      "body": [
        "In the original course session, one visitor needed a spoken prompt to begin on desktop. After the first crossing, they repeated the grip and pull in the next worlds. In their headset feedback, they described the gesture as easy and remembered the whale above them.",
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
      "id": "journey",
      "title": "Writing the five-scene dream",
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
      "title": "Reworking Shadow after the design review",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Shadow and Forest both began with woodland scenery. In my design review, I wanted Shadow to feel unmistakably different as soon as the visitor crossed the seam."
        },
        {
          "type": "decision-spread",
          "exhibits": [
            {
              "label": "Course concept",
              "src": "assets/cases/tear/submission-shadow.png",
              "alt": "Early violet low-poly landscape with angular forms and floating platforms.",
              "width": 2048,
              "height": 689,
              "caption": "This image from my course documentation shows the early direction for Shadow."
            },
            {
              "label": "Revised Shadow",
              "src": "assets/cases/tear/final-shadow-20261110.png",
              "alt": "Desktop prototype of Shadow with a red sky, volcanic peaks and lava on the ground.",
              "width": 1280,
              "height": 720,
              "caption": "I directed a volcanic landscape with a red sky, unfamiliar creatures and nearby planets. After reviewing the slopes, I asked for less regular peaks and lava that followed the terrain."
            }
          ],
          "conclusion": {
            "label": "What remains to test",
            "text": "I checked this revision on desktop. In a future headset session I would ask visitors how Shadow felt after Ocean and how it differed from Forest."
          }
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
      "id": "implementation",
      "title": "How the prototype runs",
      "body": [
        "The prototype uses Three.js and WebXR for desktop and Meta Quest 3S. Selected external models, textures, panoramas and sound work alongside procedural environments. ChatGPT assisted logic development, implementation and checks under my creative direction.",
        "Dream narration uses locally generated prerecorded Qwen3-TTS audio with timed captions. The voice model does not run during the experience. Source and licence records remain with the standalone project; its original creators retain credit."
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
    }
  ],
  "overviewTitle": "The brief and the design process",
  "methodsInChapters": true
};

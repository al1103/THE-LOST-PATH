import { V2_LAYOUT, CITY_EVIDENCE, getExitPosition } from '../contracts.ts';
import type { ChapterDefinition, CinematicShot, DialogueLine, EndingChoice, FirstChoice, MachineChoice } from '../contracts.ts';

const STORIES: Omit<ChapterDefinition, 'theme' | 'mechanic' | 'steps' | 'interactables'>[] = [
  {
    "id": 1,
    "roman": "I",
    "title": "The City Without People",
    "subtitle": "Someone has sent you a warning in your own name.",
    "emotion": "Isolation, recognition and a reluctant pull toward the tower",
    "objective": "Explore the empty city, read the phone inside the bus, and follow the lights into the tower.",
    "hint": "The bus doors are open. You may explore the shop and office before entering the tower. Follow changes in the streetlights if the streets bring you back.",
    "secret": "The sender and rooftop figure suggest another Elias; the empty city and 03:17 remain unexplained.",
    "cliffhanger": "A figure with your shape watches from the roof as the first of twelve doors opens.",
    "color": "#c7a46b",
    "fog": "#18212b",
    "intro": [
      {
        "speaker": "Elias",
        "text": "Where is everyone?",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "Phone — sender: Elias",
        "text": "Do not enter the tower.",
        "duration": 3.5
      },
      {
        "speaker": "Phone — sender: Elias",
        "text": "Do not trust the voice calling you.",
        "duration": 3.5
      }
    ],
    "outro": [
      {
        "speaker": "Public Address",
        "text": "Elias. You are late.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Who is that on the roof?",
        "duration": 3.5
      }
    ],
    "documents": [
      {
        "id": "c01-doc-1",
        "title": "Torn Family Photograph",
        "text": "A woman and a child stand outside the convenience store. The father has been torn out of the photograph, leaving the edge of a dark sleeve. A thumb has rubbed the torn edge smooth. On the back: Keep a place for him. There is no readable name.",
        "position": [
          -14,
          1.2,
          4
        ],
        "secret": false
      },
      {
        "id": "c01-doc-2",
        "title": "Office Terminal — PROJECT ELIAS",
        "text": "PROJECT ELIAS — TEST 01. Session status: awaiting arrival. The screen wakes when you approach, though the office tower above is dark. A route preview shows the square, the bus stop, the fountain and the tower; every outward route returns to the same block.",
        "position": [
          13,
          1.2,
          -4
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [
        {
          "id": "c01-opening",
          "event": "awake",
          "duration": 9,
          "from": [
            0,
            0.25,
            18
          ],
          "to": [
            0,
            1.7,
            18
          ],
          "lookAt": [
            0,
            3,
            -8
          ],
          "lines": [
            {
              "speaker": "Elias",
              "text": "Where is everyone?",
              "duration": 3.5
            }
          ],
          "hideHUD": true
        }
      ],
      "midpoint": [
        {
          "id": "c01-midpoint",
          "event": "phone",
          "duration": 9,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "Phone — sender: Elias",
              "text": "Do not enter the tower.",
              "duration": 3.5
            },
            {
              "speaker": "Phone — sender: Elias",
              "text": "Do not trust the voice calling you.",
              "duration": 3.5
            }
          ]
        },
        {
          "id": "c01-tower-lights-action",
          "event": "tower-lights",
          "duration": 6,
          "from": [
            0,
            1.8,
            0
          ],
          "to": [
            0,
            1.8,
            -2
          ],
          "lookAt": [
            0,
            5,
            -10
          ],
          "lines": [
            {
              "speaker": "Public Address",
              "text": "Elias. You are late.",
              "duration": 3.5
            }
          ],
          "hideHUD": true
        }
      ],
      "outro": [
        {
          "id": "c01-climax",
          "event": "tower-corridor",
          "duration": 10,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": []
        },
        {
          "id": "c01-rooftop-double",
          "event": "roof-double",
          "duration": 5,
          "from": [
            0,
            3,
            -18
          ],
          "to": [
            0,
            4,
            -16
          ],
          "lookAt": [
            -8,
            10,
            3
          ],
          "lines": [
            {
              "speaker": "Elias",
              "text": "Who is that on the roof?",
              "duration": 3.5
            }
          ]
        }
      ]
    }
  },
  {
    "id": 2,
    "roman": "II",
    "title": "The Train Without a Destination",
    "subtitle": "Every departure leads back to a journey already taken.",
    "emotion": "Suspicion among an unmoving crowd",
    "objective": "Collect three separate fuses, restore station power, switch the track, and open the tunnel without drawing the attendant close.",
    "hint": "Search the platform alcoves for three fuses. Restore power before the panel and track switch. Watch the faceless attendant; pillars block sight and running makes noise.",
    "secret": "The unmasked passenger has Elias’s face; no narrator confirms the full reason.",
    "cliffhanger": "A passenger removes his mask: your own face. The tunnel beyond is not on the map.",
    "color": "#86a7b4",
    "fog": "#14232d",
    "intro": [
      {
        "speaker": "Elias",
        "text": "LAST SERVICE — 03:17. Where does it go?",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "Passenger with the Watch",
        "text": "You should not have come back.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "How do you know me?",
        "duration": 3.5
      }
    ],
    "outro": [
      {
        "speaker": "Unmasked Passenger",
        "text": "We have taken this train before.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "That tunnel is not on the map.",
        "duration": 3.5
      }
    ],
    "documents": [
      {
        "id": "c02-doc-1",
        "title": "Station Power Instructions",
        "text": "Three fuses are missing from the supply cabinet. Fit all three before energizing the passenger cars. Power does not set the points: use the control panel, then the track lever, then the tunnel release. Do not cross a closed interlock.",
        "position": [
          -13,
          1.2,
          13
        ],
        "secret": false
      },
      {
        "id": "c02-doc-2",
        "title": "Service Map with an Extra Tunnel",
        "text": "LAST SERVICE — 03:17. The printed map ends at the platform wall. A pencil line continues into blank paper and is labeled RETURN. Somebody has pressed a watch against the corner hard enough to leave its circular rim in the card.",
        "position": [
          13,
          1.2,
          -13
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [],
      "midpoint": [
        {
          "id": "c02-power-on",
          "event": "train-power",
          "duration": 3,
          "from": [
            1,
            2,
            8
          ],
          "to": [
            0,
            2,
            7
          ],
          "lookAt": [
            -7,
            2,
            -3
          ],
          "lines": []
        },
        {
          "id": "c02-midpoint",
          "event": "passenger-turn",
          "duration": 9,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "Passenger with the Watch",
              "text": "You should not have come back.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "How do you know me?",
              "duration": 3.5
            }
          ]
        },
        {
          "id": "c02-rail-ghost-train",
          "event": "ghost-train",
          "duration": 7,
          "from": [
            -4,
            2,
            -11
          ],
          "to": [
            -3,
            2,
            -12
          ],
          "lookAt": [
            3,
            2,
            -17
          ],
          "lines": [
            {
              "speaker": "Elias",
              "text": "LAST SERVICE — 03:17. Where does it go?",
              "duration": 3.5
            }
          ],
          "hideHUD": true
        }
      ],
      "outro": [
        {
          "id": "c02-climax",
          "event": "train-mask",
          "duration": 10,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": [
            {
              "speaker": "Unmasked Passenger",
              "text": "We have taken this train before.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "That tunnel is not on the map.",
              "duration": 3.5
            }
          ]
        }
      ]
    }
  },
  {
    "id": 3,
    "roman": "III",
    "title": "The House Beneath the Water",
    "subtitle": "A promise survives where the rooms did not.",
    "emotion": "Grief, a broken promise and rising panic",
    "objective": "Hold your gaze on the album, use the valves to change the water and floating route, then escape the basement as the house collapses.",
    "hint": "Study the album without looking away. Lower water to expose a passage, raise it to move the floating object, and watch which lock and reflection change.",
    "secret": "A fragmented accident ties Elias to the child; its complete history remains unrevealed.",
    "cliffhanger": "Outside the collapsing house, the child says: You let me die.",
    "color": "#93b4ac",
    "fog": "#172a2c",
    "intro": [
      {
        "speaker": "Elias",
        "text": "The train cannot have stopped inside a house.",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "Woman, Memory",
        "text": "You promised you would come back.",
        "duration": 3.5
      },
      {
        "speaker": "Child, Facing Away",
        "text": "Do you remember that day?",
        "duration": 3.5
      }
    ],
    "outro": [
      {
        "speaker": "Child, Outside",
        "text": "You let me die.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Wait. Tell me what happened.",
        "duration": 3.5
      }
    ],
    "documents": [
      {
        "id": "c03-doc-1",
        "title": "Watermarked Family Album",
        "text": "Elias as a child stands beside a woman in the living room. In the next picture the same chair is nearer the kitchen door. Water has softened the edges, but the woman’s hand remains sharp. Looking steadily at the page brings back the dry room and the scrape of that chair.",
        "position": [
          -5,
          1.2,
          13
        ],
        "secret": false
      },
      {
        "id": "c03-doc-2",
        "title": "Basement Valve Diagram",
        "text": "LOW WATER exposes the lower latch and the kitchen passage. HIGH WATER lifts the loose wooden chest beneath the broken landing. The chest moves with the water, not with the light. Return the level only after checking which doorway will close. Someone has crossed out the instruction to leave the child’s room sealed.",
        "position": [
          11,
          1.2,
          7
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [],
      "midpoint": [
        {
          "id": "c03-midpoint",
          "event": "album-memory",
          "duration": 9,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "Woman, Memory",
              "text": "You promised you would come back.",
              "duration": 3.5
            },
            {
              "speaker": "Child, Facing Away",
              "text": "Do you remember that day?",
              "duration": 3.5
            }
          ]
        },
        {
          "id": "c03-raft-collapse-action",
          "event": "house-collapse",
          "duration": 6,
          "from": [
            -6,
            3.2,
            -13
          ],
          "to": [
            -5,
            3.2,
            -14
          ],
          "lookAt": [
            0,
            3,
            -20
          ],
          "lines": [],
          "hideHUD": true
        }
      ],
      "outro": [
        {
          "id": "c03-outside-accusation",
          "event": "child-accuse",
          "duration": 6,
          "from": [
            0,
            1.7,
            -21
          ],
          "to": [
            0,
            1.7,
            -20
          ],
          "lookAt": [
            0,
            1.1,
            -16
          ],
          "lines": [
            {
              "speaker": "Child, Outside",
              "text": "You let me die.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Wait. Tell me what happened.",
              "duration": 3.5
            }
          ]
        }
      ]
    }
  },
  {
    "id": 4,
    "roman": "IV",
    "title": "Floor Zero",
    "subtitle": "Notice what changed. Walking in circles is not enough.",
    "emotion": "Identity under observation",
    "objective": "Read the test records, identify what changes in each corridor loop, and reach the director’s office.",
    "hint": "Compare each return with the previous corridor: chair, portrait, employee, door. Name the actual change; walking another lap alone does not open the way.",
    "secret": "The office tracks consciousness and subject versions; the original catastrophe is not yet explained.",
    "cliffhanger": "An empty chair turns toward you. The desk holds a photograph of your back outside the tower.",
    "color": "#a4afb5",
    "fog": "#22272e",
    "intro": [
      {
        "speaker": "Elias",
        "text": "They all have my name. Every file.",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "Office Terminal",
        "text": "TEST 04 — SUBJECT FAILED TO ACCEPT REALITY.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "There is a version number where my name should be.",
        "duration": 3.5714285714285716
      }
    ],
    "outro": [
      {
        "speaker": "Director’s Voice",
        "text": "You finally made it.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "There is nobody in the chair. Who took this photograph?",
        "duration": 3.9285714285714284
      }
    ],
    "documents": [
      {
        "id": "c04-doc-1",
        "title": "Subject Record — Test 04",
        "text": "SUBJECT: ELIAS. TEST 04. STATUS: FAILED TO ACCEPT REALITY. Consciousness state: retained. Result: recurrence authorized. Test date: 03:17 session marker. Version entry: 04. This is a test log, not a birth record; no explanation of the original event is attached.",
        "position": [
          -13,
          1.2,
          13
        ],
        "secret": false
      },
      {
        "id": "c04-doc-2",
        "title": "Photograph from Behind the Tower Visitor",
        "text": "You stand outside the tower, photographed from behind. The bus stop and fountain locate the shot in the city you just left. The photographer must have been close enough to touch your shoulder. A note on the director’s desk reads: Observation continues after the subject leaves the room.",
        "position": [
          13,
          1.2,
          -13
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [],
      "midpoint": [
        {
          "id": "c04-midpoint",
          "event": "office-loop",
          "duration": 9,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "Office Terminal",
              "text": "TEST 04 — SUBJECT FAILED TO ACCEPT REALITY.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "There is a version number where my name should be.",
              "duration": 3.5714285714285716
            }
          ]
        }
      ],
      "outro": [
        {
          "id": "c04-climax",
          "event": "empty-chair",
          "duration": 10,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": [
            {
              "speaker": "Director’s Voice",
              "text": "You finally made it.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "There is nobody in the chair. Who took this photograph?",
              "duration": 3.9285714285714284
            }
          ]
        }
      ]
    }
  },
  {
    "id": 5,
    "roman": "V",
    "title": "The Park of Smiles",
    "subtitle": "The audience has been seated all along.",
    "emotion": "Artificial joy becoming a performance for an unseen audience",
    "objective": "Win a memory fragment at each of the three attractions, then enter the theater.",
    "hint": "Stop the wheel in its marked window, use Q to reveal the mirror-house clue, and remain beside the ghost-train cart for the ride. Watch the mascots when you turn.",
    "secret": "An image shows Elias controlling a simulation; the observer viewpoint remains inside the fiction.",
    "cliffhanger": "The audience is waiting for the next chapter. The view pulls back toward an observer within the fiction.",
    "color": "#dd8bba",
    "fog": "#27182c",
    "intro": [
      {
        "speaker": "Park Announcer",
        "text": "Welcome back. We have kept every seat for you.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Then why is there nobody in line?",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "Recorded Elias",
        "text": "Keep the observer in the room.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "That is my route on the screen.",
        "duration": 3.5
      }
    ],
    "outro": [
      {
        "speaker": "Theater Announcer",
        "text": "The audience is waiting for the next chapter.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Who is sitting on the other side of that screen?",
        "duration": 3.5
      }
    ],
    "documents": [
      {
        "id": "c05-doc-1",
        "title": "Three Attraction Tokens",
        "text": "The wheel token carries a broken eye. The mirror-house token carries a face turned away. The ghost-train token carries a seated figure before a monitor. When placed together they form a single observation diagram, not a prize. Each token bears a fragment of a memory that changes the attraction behind you.",
        "position": [
          -13,
          1.2,
          13
        ],
        "secret": false
      },
      {
        "id": "c05-doc-2",
        "title": "Surveillance Operator’s Card",
        "text": "Review the subject’s route locally. A recorded view is not a second observer: it is a view of a moment already passed. If recording is unavailable, label any reconstruction as a reconstruction. Do not feed the subject’s private files into the display. The auditorium is already seated.",
        "position": [
          13,
          1.2,
          -13
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [
        {
          "id": "c05-opening",
          "event": "mascot-wave",
          "duration": 9,
          "from": [
            0,
            2,
            18
          ],
          "to": [
            1,
            2,
            16
          ],
          "lookAt": [
            -10,
            2,
            9
          ],
          "lines": [
            {
              "speaker": "Park Announcer",
              "text": "Welcome back. We have kept every seat for you.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Then why is there nobody in line?",
              "duration": 3.5
            }
          ]
        }
      ],
      "midpoint": [
        {
          "id": "c05-midpoint",
          "event": "mascot-wave",
          "duration": 9,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "Recorded Elias",
              "text": "Keep the observer in the room.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "That is my route on the screen.",
              "duration": 3.5
            }
          ]
        }
      ],
      "outro": [
        {
          "id": "c05-climax",
          "event": "park-theater",
          "duration": 10,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": [
            {
              "speaker": "Recorded Elias",
              "text": "Keep the observer in the room.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "That is my route on the screen.",
              "duration": 3.5
            },
            {
              "speaker": "Theater Announcer",
              "text": "The audience is waiting for the next chapter.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Who is sitting on the other side of that screen?",
              "duration": 3.5
            }
          ]
        }
      ]
    }
  },
  {
    "id": 6,
    "roman": "VI",
    "title": "Experiment Twelve",
    "subtitle": "They are already preparing the next you.",
    "emotion": "Terror at being replaceable",
    "objective": "Read the restoration log, inspect the active twelfth pod, release the breaker, and reach the terminal before the clone escape seals the lab.",
    "hint": "Check the twelve numbered pods before touching the breaker. After release you have an escape window: follow the lit route to the terminal, avoiding the moving copies.",
    "secret": "Twelve Elias instances exist; the restoration process does not yet explain every failure.",
    "cliffhanger": "TEST 12 — TERMINATED. PREPARING TEST 13. You are still moving.",
    "color": "#82b6bb",
    "fog": "#18292d",
    "intro": [
      {
        "speaker": "Elias",
        "text": "TEST 01. TEST 02. They kept all of them.",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "Elias in Pod Twelve",
        "text": "Do not let them make you for the thirteenth time!",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Open it. There is someone alive in there.",
        "duration": 3.5
      }
    ],
    "outro": [
      {
        "speaker": "Lab Terminal",
        "text": "TEST 12 — TERMINATED.",
        "duration": 3.5
      },
      {
        "speaker": "Lab Terminal",
        "text": "PREPARING TEST 13.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "I am still here.",
        "duration": 3.5
      }
    ],
    "documents": [
      {
        "id": "c06-doc-1",
        "title": "Memory Restoration Log",
        "text": "RESTORATION SERIES: retrieve episodic memory without forcing a complete loss event. TEST 01 through TEST 11 remain available for comparison. Do not mistake an older face, a wound or a hospital uniform for a different source identity. The reason for repeated failure is withheld from this restoration record.",
        "position": [
          -13,
          1.2,
          13
        ],
        "secret": false
      },
      {
        "id": "c06-doc-2",
        "title": "Pod Twelve Service Plate",
        "text": "TEST 12 — ACTIVE. Consciousness pattern: ELIAS. Breaker release opens the containment sequence; opened pods cannot be shut by the front panel. The service terminal remains accessible for seventy-five seconds after release. Termination refers to the test process. It is not permission to erase the subject’s saved record.",
        "position": [
          13,
          1.2,
          -13
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [
        {
          "id": "c06-opening",
          "event": "pods-awaken",
          "duration": 9,
          "from": [
            0,
            1.8,
            18
          ],
          "to": [
            1,
            1.8,
            15
          ],
          "lookAt": [
            9,
            1.8,
            0
          ],
          "lines": [
            {
              "speaker": "Elias",
              "text": "TEST 01. TEST 02. They kept all of them.",
              "duration": 3.5
            }
          ]
        }
      ],
      "midpoint": [
        {
          "id": "c06-midpoint",
          "event": "pods-awaken",
          "duration": 9,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "Elias in Pod Twelve",
              "text": "Do not let them make you for the thirteenth time!",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Open it. There is someone alive in there.",
              "duration": 3.5
            }
          ]
        },
        {
          "id": "c06-breaker-open-action",
          "event": "pods-open",
          "duration": 6,
          "from": [
            -4,
            2,
            -7
          ],
          "to": [
            -3,
            2,
            -8
          ],
          "lookAt": [
            4,
            2,
            -12
          ],
          "lines": [],
          "hideHUD": true
        }
      ],
      "outro": [
        {
          "id": "c06-climax",
          "event": "pods-open",
          "duration": 11.5,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": [
            {
              "speaker": "Lab Terminal",
              "text": "TEST 12 — TERMINATED.",
              "duration": 3.5
            },
            {
              "speaker": "Lab Terminal",
              "text": "PREPARING TEST 13.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "I am still here.",
              "duration": 3.5
            }
          ]
        }
      ]
    }
  },
  {
    "id": 7,
    "roman": "VII",
    "title": "The Temple Above",
    "subtitle": "The stone remembers deaths that are not this run.",
    "emotion": "Awe, vertigo and the weight of archived deaths",
    "objective": "Move the block, jump and climb between the islands, collect three bell fragments, and answer the guardian using the archived symbols.",
    "hint": "Space jumps; E near a climbable lip climbs. Push the block before the first island and unlock gravity bridges at the control. Count the twelve archived marks, not your falls this run.",
    "secret": "Twelve archived deaths predate this run; the guardian is not asking for twelve new falls.",
    "cliffhanger": "The bell freezes twelve islands and twelve Elias figures; a door appears in the sky.",
    "color": "#c8bb91",
    "fog": "#8fa3b0",
    "intro": [
      {
        "speaker": "Elias",
        "text": "There is nothing under these islands.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Those marks were carved before I arrived.",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "Guardian",
        "text": "How many times have you died?",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "You mean the deaths in these records. Not this journey.",
        "duration": 3.9285714285714284
      }
    ],
    "outro": [
      {
        "speaker": "Guardian",
        "text": "You have died here twelve times.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "And somebody kept every record.",
        "duration": 3.5
      }
    ],
    "documents": [
      {
        "id": "c07-doc-1",
        "title": "Wall of Archived Symbols",
        "text": "Twelve carved marks are grouped beneath the title CLOSED TRIALS. Each group ends with the same falling figure and a bell stroke. The fresh ledge has no thirteenth mark. A smaller inscription reads: The record counts those who came before you. It does not demand that you join them.",
        "position": [
          -3,
          1.2,
          16
        ],
        "secret": false
      },
      {
        "id": "c07-doc-2",
        "title": "Bell Fragment Memory",
        "text": "Three fragments carry three incomplete scenes: a hand missing a ledge, a bridge turning away, a door closing before a falling shadow. Their reverse sides fit the twelve archived marks. When assembled, the bell remembers the failures; it does not require a new fall to make a sound.",
        "position": [
          -4,
          2.2,
          5
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [],
      "midpoint": [],
      "outro": [
        {
          "id": "c07-climax",
          "event": "temple-bell",
          "duration": 10,
          "from": [
            2,
            6,
            -16
          ],
          "to": [
            1,
            6,
            -18
          ],
          "lookAt": [
            0,
            5,
            -22
          ],
          "lines": [
            {
              "speaker": "Guardian",
              "text": "You have died here twelve times.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "And somebody kept every record.",
              "duration": 3.5
            }
          ]
        }
      ]
    }
  },
  {
    "id": 8,
    "roman": "VIII",
    "title": "The Heart of the Machine",
    "subtitle": "A good intention did not prevent the failure.",
    "emotion": "Partial truth and a consequential choice",
    "objective": "Restore energy, cooling and control through their separate mechanisms, then choose how to handle the overloaded machine.",
    "hint": "Route energy to 1–0–1, hold the cooling control for three seconds, and synchronize control during its marked window. Your shutdown, restart or deeper choice will remain visible later.",
    "secret": "The machine finds no surviving external world. Elias’s wish to save people does not erase responsibility.",
    "cliffhanger": "REALITY ACCESS. NO SURVIVING WORLD DETECTED.",
    "color": "#92bfbd",
    "fog": "#172529",
    "intro": [
      {
        "speaker": "Elias",
        "text": "The stone is growing pipes.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "That rhythm is coming from the whole tower.",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "The First",
        "text": "I tried to stop you.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Who are you?",
        "duration": 3.5
      },
      {
        "speaker": "The First",
        "text": "You already know the answer.",
        "duration": 3.5
      }
    ],
    "outro": [
      {
        "speaker": "Access Console",
        "text": "REALITY ACCESS.",
        "duration": 3.5
      },
      {
        "speaker": "Access Console",
        "text": "NO SURVIVING WORLD DETECTED.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Then what have we been trying to reach?",
        "duration": 3.5
      }
    ],
    "documents": [
      {
        "id": "c08-doc-1",
        "title": "Emergency Prevention Journal",
        "text": "I built the protection sequence to keep people alive through the approaching failure. The warnings keep returning with my own authorization attached. Intention is not evidence of success. Preserve the incident chain even if the person who signed it begs you to remove his name. The missing activation record is routed to the city archive.",
        "position": [
          -13,
          1.2,
          13
        ],
        "secret": false
      },
      {
        "id": "c08-doc-2",
        "title": "Three-System Recovery Board",
        "text": "ENERGY: route the outside feeds on and the middle feed off, 1–0–1. COOLING: hold the valve until the three-second purge completes. CONTROL: synchronize inside the marked pulse window. Restoring one subsystem does not stand in for the other two. The final allocation is shutdown, restart or proceed deeper.",
        "position": [
          13,
          1.2,
          -13
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [],
      "midpoint": [
        {
          "id": "c08-midpoint",
          "event": "machine-overload",
          "duration": 11.5,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "The First",
              "text": "I tried to stop you.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Who are you?",
              "duration": 3.5
            },
            {
              "speaker": "The First",
              "text": "You already know the answer.",
              "duration": 3.5
            }
          ]
        },
        {
          "id": "c08-machine-choice-action",
          "event": "machine-overload",
          "duration": 4,
          "from": [
            0,
            2,
            -16
          ],
          "to": [
            0,
            2,
            -17
          ],
          "lookAt": [
            0,
            3,
            -21
          ],
          "lines": [],
          "hideHUD": true
        }
      ],
      "outro": [
        {
          "id": "c08-climax",
          "event": "machine-overload",
          "duration": 11.5,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": [
            {
              "speaker": "Access Console",
              "text": "REALITY ACCESS.",
              "duration": 3.5
            },
            {
              "speaker": "Access Console",
              "text": "NO SURVIVING WORLD DETECTED.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Then what have we been trying to reach?",
              "duration": 3.5
            }
          ]
        }
      ]
    }
  },
  {
    "id": 9,
    "roman": "IX",
    "title": "The Man in the Mirror",
    "subtitle": "A familiar face is still only a claim.",
    "emotion": "Distrust of a familiar face",
    "objective": "Read the mirrored route, use the memory lens to find the physical reflection path, and crouch past the shattered glass.",
    "hint": "Inspect the first mirror, then use Q to reveal the supported path. The glass hazard requires a low profile. Do not trust the survivor’s claim without evidence.",
    "secret": "The survivor’s copy claim is testimony, not final narration. The last mirror reveals a hospital memory.",
    "cliffhanger": "The First warns you not to look into the next mirror.",
    "color": "#a4afd0",
    "fog": "#232337",
    "intro": [
      {
        "speaker": "Elias",
        "text": "Every reflection is a different age.",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "Other Elias",
        "text": "I am the one who survived.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Then who am I?",
        "duration": 3.5
      },
      {
        "speaker": "Other Elias",
        "text": "You are only a copy.",
        "duration": 3.5
      }
    ],
    "outro": [
      {
        "speaker": "Elias",
        "text": "That is me in the hospital bed.",
        "duration": 3.5
      },
      {
        "speaker": "The First",
        "text": "Do not look into the next mirror.",
        "duration": 3.5
      }
    ],
    "documents": [
      {
        "id": "c09-doc-1",
        "title": "Mirror-Maze Maintenance Sketch",
        "text": "The normal view omits the narrow passage marked by a reflected handprint. Observe it through the lens before stepping onto its support. The bridge is real only while the local reflection state is active. A warning below the sketch reads: duck beneath the broken surface; arguing with the image will not stop the glass.",
        "position": [
          -13,
          1.2,
          13
        ],
        "secret": false
      },
      {
        "id": "c09-doc-2",
        "title": "Unverified Survivor’s Statement",
        "text": "The reflection calls himself the one who survived. His statement includes no date, no independent witness and no account of the other reflections. Someone has written beneath it: a claim in a familiar face is still a claim. The last mirror carries a hospital lead mark rather than a signature.",
        "position": [
          13,
          1.2,
          -13
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [],
      "midpoint": [
        {
          "id": "c09-midpoint",
          "event": "mirror-shatter",
          "duration": 11.5,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "Other Elias",
              "text": "I am the one who survived.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Then who am I?",
              "duration": 3.5
            },
            {
              "speaker": "Other Elias",
              "text": "You are only a copy.",
              "duration": 3.5
            }
          ]
        }
      ],
      "outro": [
        {
          "id": "c09-climax",
          "event": "mirror-shatter",
          "duration": 10,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": [
            {
              "speaker": "Elias",
              "text": "That is me in the hospital bed.",
              "duration": 3.5
            },
            {
              "speaker": "The First",
              "text": "Do not look into the next mirror.",
              "duration": 3.5
            }
          ]
        }
      ]
    }
  },
  {
    "id": 10,
    "roman": "X",
    "title": "The First Apocalypse",
    "subtitle": "You pressed it because you wanted to save everyone.",
    "emotion": "Responsibility for an irreversible catastrophe",
    "objective": "Recover the activation record, relive the failed rescue attempt, and outrun the collapsing route to witness the rooftop decision.",
    "hint": "Follow the evacuation lights after activation. The collapse has checkpoints; keep moving along visible support and remember the fountain and tower from the empty city.",
    "secret": "Elias activated the system to save humanity; its failure destroyed the real world, while the simulation retained surviving consciousnesses.",
    "cliffhanger": "A double on the roof presses the button you remember activating.",
    "color": "#d97665",
    "fog": "#452127",
    "intro": [
      {
        "speaker": "Elias",
        "text": "The fountain. The bus. This is the city before the silence.",
        "duration": 4.214285714285714
      }
    ],
    "midpoint": [
      {
        "speaker": "Emergency Recording",
        "text": "SYSTEM ACTIVATION AUTHORIZED: ELIAS.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "I turned it on. The failure spread from the system.",
        "duration": 3.642857142857143
      }
    ],
    "outro": [
      {
        "speaker": "Elias",
        "text": "Why did I do that?",
        "duration": 3.5
      },
      {
        "speaker": "The First",
        "text": "Because you wanted to save everyone.",
        "duration": 3.5
      }
    ],
    "documents": [
      {
        "id": "c10-doc-1",
        "title": "Activation Incident Chain",
        "text": "Operator Elias activated the consciousness-protection system in an attempt to save humanity. The system failed during activation. The resulting energy cascade destroyed the real world. Surviving consciousness patterns were retained inside the simulation. Do not rewrite this incident as an unrelated disaster Elias merely witnessed. Authorization and consequence belong to the same chain.",
        "position": [
          -13,
          1.2,
          13
        ],
        "secret": false
      },
      {
        "id": "c10-doc-2",
        "title": "Evacuation and Roof Log",
        "text": "Warning acknowledged. Evacuation incomplete. Red control released by Elias. External survival failed after the energy wave. A roof camera records a man with Elias’s face pressing the control while the bus below rises on the shock front. The earlier city view preserved this same rooftop silhouette from behind.",
        "position": [
          13,
          1.2,
          -13
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [],
      "midpoint": [
        {
          "id": "c10-midpoint",
          "event": "apocalypse-wave",
          "duration": 9,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "Emergency Recording",
              "text": "SYSTEM ACTIVATION AUTHORIZED: ELIAS.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "I turned it on. The failure spread from the system.",
              "duration": 3.642857142857143
            }
          ]
        }
      ],
      "outro": [
        {
          "id": "c10-climax",
          "event": "apocalypse-wave",
          "duration": 10,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": [
            {
              "speaker": "Elias",
              "text": "Why did I do that?",
              "duration": 3.5
            },
            {
              "speaker": "The First",
              "text": "Because you wanted to save everyone.",
              "duration": 3.5
            }
          ]
        }
      ]
    }
  },
  {
    "id": 11,
    "roman": "XI",
    "title": "The Creator of Twelve Worlds",
    "subtitle": "Understanding him does not mean obeying him.",
    "emotion": "Understanding without surrendering the right to choose",
    "objective": "Review your recovered records, compare the eleven trial purposes, and choose your relationship with The First before opening the final door.",
    "hint": "Review what you actually recovered; no invented complete archive is required. Trust, reject or take control: all three final A/B/C actions remain available.",
    "secret": "The First is the earliest Elias to complete the trials; he tried to protect the others from the pain of the truth.",
    "cliffhanger": "Only one of us may step through the system’s final boundary.",
    "color": "#c6b785",
    "fog": "#202630",
    "intro": [
      {
        "speaker": "Elias",
        "text": "All those places fit on the same wall.",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "System AI",
        "text": "Consciousness was uploaded when the real world was lost. The trials compare selves that can face the same truth.",
        "duration": 8
      },
      {
        "speaker": "The First",
        "text": "I was the first to pass through every trial. I knew what was left. I wanted to spare you the pain.",
        "duration": 7
      },
      {
        "speaker": "Elias",
        "text": "You kept me from the truth to protect me from it.",
        "duration": 3.5
      }
    ],
    "outro": [
      {
        "speaker": "The First",
        "text": "Only one of us may step through.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Through the system’s boundary. Not into an unharmed Earth.",
        "duration": 4.142857142857143
      }
    ],
    "documents": [
      {
        "id": "c11-doc-1",
        "title": "Eleven Trial Purposes",
        "text": "01 CITY: perception. 02 STATION: memory. 03 HOUSE: emotion. 04 OFFICE: identity. 05 PARK: observation. 06 LAB: self. 07 TEMPLE: death. 08 MACHINE: truth. 09 MIRRORS: copy. 10 APOCALYPSE: responsibility. 11 CONTROL: choice. None promises to restore the destroyed Earth. The twelfth door leaves the decision to the subject.",
        "position": [
          -13,
          1.2,
          13
        ],
        "secret": false
      },
      {
        "id": "c11-doc-2",
        "title": "First Instance Admission",
        "text": "I reached the end before the others and returned knowing the world was gone. I changed what they could see because I was afraid of what the full truth would do to them. Protecting them from pain became another way of controlling them. You may understand why I did it without agreeing to let me decide again.",
        "position": [
          13,
          1.2,
          -13
        ],
        "secret": true
      }
    ],
    "cinematics": {
      "intro": [],
      "midpoint": [
        {
          "id": "c11-midpoint",
          "event": "first-reveal",
          "duration": 19.5,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "System AI",
              "text": "Consciousness was uploaded when the real world was lost. The trials compare selves that can face the same truth.",
              "duration": 8
            },
            {
              "speaker": "The First",
              "text": "I was the first to pass through every trial. I knew what was left. I wanted to spare you the pain.",
              "duration": 7
            },
            {
              "speaker": "Elias",
              "text": "You kept me from the truth to protect me from it.",
              "duration": 3.5
            }
          ]
        }
      ],
      "outro": [
        {
          "id": "c11-climax",
          "event": "first-reveal",
          "duration": 10,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": [
            {
              "speaker": "The First",
              "text": "Only one of us may step through.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Through the system’s boundary. Not into an unharmed Earth.",
              "duration": 4.142857142857143
            }
          ]
        }
      ]
    }
  },
  {
    "id": 12,
    "roman": "XII",
    "title": "The Final Door",
    "subtitle": "Three choices. No hidden score decides for you.",
    "emotion": "Silence, a free decision and an unsettling final question",
    "objective": "Listen in the silent room, then choose Erase, Sacrifice or Loop. Each choice has its own consequence and post-credit scene.",
    "hint": "All three final actions are available. Erase ends the system; Sacrifice leaves Elias in The First’s place; Loop begins another run while preserving your history.",
    "secret": "There is no restored Earth behind the door. Erase, sacrifice and loop remain distinct and freely available.",
    "cliffhanger": "After the credits, a phone asks who is playing this game.",
    "color": "#ecece6",
    "fog": "#e8e8e4",
    "intro": [
      {
        "speaker": "The First",
        "text": "I have lived in this room for a very long time.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Does the real world still exist?",
        "duration": 3.5
      },
      {
        "speaker": "The First",
        "text": "No.",
        "duration": 3.5
      },
      {
        "speaker": "Elias",
        "text": "Then why do we keep going?",
        "duration": 3.5
      },
      {
        "speaker": "The First",
        "text": "Because you have never accepted that you failed.",
        "duration": 3.5
      }
    ],
    "midpoint": [
      {
        "speaker": "The First",
        "text": "I will not choose for you.",
        "duration": 3.5
      }
    ],
    "outro": [
      {
        "speaker": "Elias",
        "text": "This choice is mine.",
        "duration": 3.5
      }
    ],
    "documents": [],
    "cinematics": {
      "intro": [
        {
          "id": "c12-opening",
          "event": "white-room",
          "duration": 29,
          "from": [
            0,
            1.7,
            12
          ],
          "to": [
            0,
            1.7,
            10
          ],
          "lookAt": [
            0,
            1.4,
            -5
          ],
          "lines": [
            {
              "speaker": "The First",
              "text": "I have lived in this room for a very long time.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Does the real world still exist?",
              "duration": 3.5
            },
            {
              "speaker": "The First",
              "text": "No.",
              "duration": 3.5
            },
            {
              "speaker": "Elias",
              "text": "Then why do we keep going?",
              "duration": 3.5
            },
            {
              "speaker": "The First",
              "text": "Because you have never accepted that you failed.",
              "duration": 3.5
            }
          ],
          "hideHUD": true
        }
      ],
      "midpoint": [
        {
          "id": "c12-midpoint",
          "event": "white-room",
          "duration": 9,
          "from": [
            -2,
            2.1,
            8
          ],
          "to": [
            -1,
            2.1,
            7
          ],
          "lookAt": [
            0,
            1.5,
            -5
          ],
          "lines": [
            {
              "speaker": "The First",
              "text": "I will not choose for you.",
              "duration": 3.5
            }
          ],
          "hideHUD": true
        }
      ],
      "outro": [
        {
          "id": "c12-climax",
          "event": "white-room",
          "duration": 10,
          "from": [
            2,
            2.2,
            -16
          ],
          "to": [
            1,
            2.2,
            -18
          ],
          "lookAt": [
            0,
            1.2000000000000002,
            -22
          ],
          "lines": [
            {
              "speaker": "Elias",
              "text": "This choice is mine.",
              "duration": 3.5
            }
          ],
          "hideHUD": true
        }
      ]
    }
  }
];

const STEP_LABELS: Record<string, string> = {
  "city-phone": "Read the phone on the bus seat",
  "city-tower": "Approach the tower lights",
  "city-corridor": "Enter the twelve-door corridor",
  "fuse-a": "Take the first fuse",
  "fuse-b": "Take the second fuse",
  "fuse-c": "Take the third fuse",
  "station-power": "Restore power and activate the station panel",
  "station-rail": "Switch the track",
  "station-tunnel": "Open the unmapped tunnel",
  "house-album": "Hold your gaze on the family album",
  "water-low": "Lower the water to expose the latch",
  "basement-key": "Take the exposed basement key",
  "water-high": "Raise the water and lift the floating chest",
  "floating-raft": "Cross on the raised floating support",
  "house-escape": "Escape the collapsing basement",
  "office-login": "Log in to the subject record",
  "loop-chair": "Identify the missing chair",
  "loop-picture": "Identify the reversed portrait",
  "loop-worker": "Identify the employee who was not here",
  "office-director": "Enter the director’s office",
  "park-wheel": "Stop the fortune wheel in the marked window",
  "park-mirror": "Read the mirror-house clue through the lens",
  "park-ride": "Remain beside the ghost-train cart",
  "park-theater": "Enter the waiting audience’s theater",
  "lab-record": "Read the memory-restoration log",
  "pod-twelve": "Inspect active pod TEST 12",
  "lab-breaker": "Release the containment breaker",
  "lab-terminal": "Reach the termination terminal",
  "temple-block": "Push the block toward the first ledge",
  "bell-one": "Take the first bell fragment",
  "temple-gravity": "Unlock the gravity bridges",
  "bell-two": "Take the second bell fragment",
  "bell-three": "Take the third bell fragment",
  "temple-guardian": "Guardian: How many times have you died? (read the archived symbols)",
  "temple-bell": "Assemble and ring the bell",
  "machine-energy": "Route energy: 1–0–1",
  "machine-cooling": "Hold the cooling purge for three seconds",
  "machine-control": "Synchronize the control pulse",
  "machine-decision": "Choose shutdown, restart or proceed deeper",
  "mirror-clue": "Inspect the reflected route",
  "mirror-path": "Cross the lens-revealed path",
  "mirror-shards": "Crouch past the shattered mirror",
  "mirror-bed": "Look into the last hospital reflection",
  "apocalypse-record": "Recover the activation incident record",
  "apocalypse-switch": "Relive Elias activating the system",
  "apocalypse-run": "Run the collapsing evacuation route",
  "apocalypse-roof": "Witness the rooftop control",
  "control-records": "Review the records you actually recovered",
  "control-first": "Confront The First with the trial evidence",
  "control-decision": "Choose trust, rejection or control",
  "control-door": "Open the final boundary",
  "final-chair": "Listen to The First in the silent room",
  "final-choice": "Choose Erase, Sacrifice or Loop"
};

export const ENDING_DIALOGUE: Record<EndingChoice, DialogueLine[]> = {
  "erase": [
    {
      "speaker": "Elias",
      "text": "Let them go. No more trials.",
      "duration": 3.5
    }
  ],
  "sacrifice": [
    {
      "speaker": "Elias",
      "text": "Go. I will stay.",
      "duration": 3.5
    },
    {
      "speaker": "The First",
      "text": "Then this is goodbye.",
      "duration": 3.5
    }
  ],
  "loop": [
    {
      "speaker": "Elias",
      "text": "I will not choose.",
      "duration": 3.5
    }
  ]
};

export const FIRST_BRANCH_DIALOGUE: Record<FirstChoice, DialogueLine[]> = {
  "trust": [
    {
      "speaker": "The First",
      "text": "I will stand beside the door. The decision remains yours.",
      "duration": 4.071428571428571
    }
  ],
  "reject": [
    {
      "speaker": "The First",
      "text": "You do not have to trust me to make your own choice.",
      "duration": 3.7142857142857144
    }
  ],
  "control": [
    {
      "speaker": "Elias",
      "text": "No one else will authorize it for me.",
      "duration": 3.5
    }
  ]
};

export const MACHINE_BRANCH_DIALOGUE: Record<MachineChoice, DialogueLine[]> = {
  "shutdown": [
    {
      "speaker": "System",
      "text": "Auxiliary power only. The warning remains.",
      "duration": 3.5
    }
  ],
  "restart": [
    {
      "speaker": "System",
      "text": "Restart sequence retained. The amber displays are returning.",
      "duration": 4.285714285714286
    }
  ],
  "deeper": [
    {
      "speaker": "System",
      "text": "Deeper access retained. The heartbeat continues.",
      "duration": 3.5
    }
  ]
};

export const ENDING_CINEMATICS: Record<EndingChoice, CinematicShot[]> = {
  "erase": [
    {
      "id": "c12-ending-erase",
      "event": "erase",
      "duration": 10,
      "from": [
        0,
        1.7,
        1
      ],
      "to": [
        0,
        1.7,
        0
      ],
      "lookAt": [
        0,
        1.4,
        -5
      ],
      "lines": [
        {
          "speaker": "Elias",
          "text": "Let them go. No more trials.",
          "duration": 3.5
        }
      ],
      "hideHUD": true
    }
  ],
  "sacrifice": [
    {
      "id": "c12-ending-sacrifice",
      "event": "sacrifice",
      "duration": 12,
      "from": [
        0,
        1.7,
        1
      ],
      "to": [
        0,
        1.7,
        0
      ],
      "lookAt": [
        0,
        1.4,
        -5
      ],
      "lines": [
        {
          "speaker": "Elias",
          "text": "Go. I will stay.",
          "duration": 3.5
        },
        {
          "speaker": "The First",
          "text": "Then this is goodbye.",
          "duration": 3.5
        }
      ],
      "hideHUD": true
    }
  ],
  "loop": [
    {
      "id": "c12-ending-loop",
      "event": "loop",
      "duration": 10,
      "from": [
        0,
        1.7,
        1
      ],
      "to": [
        0,
        1.7,
        0
      ],
      "lookAt": [
        0,
        1.4,
        -5
      ],
      "lines": [
        {
          "speaker": "Elias",
          "text": "I will not choose.",
          "duration": 3.5
        }
      ],
      "hideHUD": true
    }
  ]
};

export const POST_CREDIT_DIALOGUE: DialogueLine[] = [
  {
    "speaker": "Phone",
    "text": "You have completed 12 chapters.",
    "duration": 3.5
  },
  {
    "speaker": "Phone",
    "text": "But who is playing this game?",
    "duration": 3.5
  }
];

export const CHAPTERS: ChapterDefinition[] = STORIES.map(story => {
  const layout = V2_LAYOUT.find(entry => entry.id === story.id);
  if (!layout) throw new Error('Missing chapter layout: ' + story.id);
  const steps = layout.steps.map(step => ({ ...step, position: [...step.position] as [number, number, number] }));
  const documents = story.documents.map((document, index) => story.id === 1 ? { ...document, position: [...CITY_EVIDENCE[index].position] as [number, number, number] } : document);
  return { ...story, documents, theme: layout.theme, mechanic: layout.mechanic, steps,
    interactables: [...steps.map(step => ({ id: step.id, label: STEP_LABELS[step.id] ?? step.id, kind: 'puzzle', position: step.position, data: { action: step.action } })),
      { id: 'exit', label: story.id === 12 ? 'Continue to the consequence' : 'Continue through the next door', kind: 'exit', position: getExitPosition(story.id) }]
  };
});

// Exact narrative scheduling: same event may be reused, but action and transition shot IDs are distinct.
export const ACTION_SHOT_IDS: Readonly<Record<string, readonly string[]>> = {
  "city-phone": [
    "c01-midpoint"
  ],
  "city-tower": [
    "c01-tower-lights-action"
  ],
  "city-corridor": [
    "c01-climax"
  ],
  "station-power": [
    "c02-power-on",
    "c02-midpoint"
  ],
  "station-rail": [
    "c02-rail-ghost-train"
  ],
  "house-album": [
    "c03-midpoint"
  ],
  "floating-raft": [
    "c03-raft-collapse-action"
  ],
  "office-login": [
    "c04-midpoint"
  ],
  "office-director": [
    "c04-climax"
  ],
  "park-theater": [
    "c05-climax"
  ],
  "pod-twelve": [
    "c06-midpoint"
  ],
  "lab-breaker": [
    "c06-breaker-open-action"
  ],
  "temple-bell": [
    "c07-climax"
  ],
  "machine-control": [
    "c08-midpoint"
  ],
  "machine-decision": [
    "c08-machine-choice-action"
  ],
  "mirror-path": [
    "c09-midpoint"
  ],
  "mirror-bed": [
    "c09-climax"
  ],
  "apocalypse-switch": [
    "c10-midpoint"
  ],
  "apocalypse-roof": [
    "c10-climax"
  ],
  "control-first": [
    "c11-midpoint"
  ],
  "control-door": [
    "c11-climax"
  ],
  "final-chair": [
    "c12-midpoint",
    "c12-climax"
  ]
};

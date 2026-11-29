# CHÚ BẢY — MƯỜI HAI ĐÊM

Current user brief, 2026-11-29. This replaces the active Elias/12-world implementation goal. Preserve the shipped 0.1.0 installer and the in-progress 0.2.0 sources. Deliver an installable, offline Windows first-person game, not a design document alone. Vietnamese is the audience and the in-game language.

## The experience

Tú lives alone in an old Vietnamese countryside house. At 02:00 someone knocks on the wooden front door: “Tú, chú Bảy về sớm. Mở cửa cho chú.” Tú remembers that chú Bảy died years ago. Survive twelve authored nights and discover how he died. His familiarity and conflicting memories matter more than loud scares. He is not a generic pursuing monster. No Western mansion, no science-fiction tower, no reused Elias plot.

Use stylized low-poly geometry, strong silhouettes, muted ochre plaster, aged brown timber, terracotta/patterned ceramic tiles, warm weak bulbs against cool moonlight. Clear, readable darkness; fixed exposure. A familiar lived-in house, not randomly scattered props or vast corridors. Approximate human scale: eye 1.6 m, doors about 0.85–1.2 m wide and 2.05 m high, normal domestic tables/chairs. These are construction choices, not unchangeable gameplay rules.

## The house

A believable connected layout contains a front courtyard and porch, wooden living room with tea table and family altar, small bedroom, storage room, old kitchen and a narrow side route. Worn yellow walls, dark hinged wooden doors/handles, louvered windows and tiled sloping roof. The player can see the roof/porch/courtyard as real architecture. No closed solid box covering a target, invisible wall or collider blocking the only route. Doorway openings, moving panels and colliders must agree.

Purposefully place ceramic vases, teapot and small cups, table/chairs, cabinet/chest, altar/incense burner, fan, old wall switches, fluorescent tube and bare warm bulbs, landline, readable clock at 02:00, slippers, hooks/clothes, keys, radio and Vietnamese cooking utensils. Use appropriate scale and supports. Hero props need recognizable shape at normal gameplay distance. Documents/photos are authored inspectable evidence, not white cubes with labels. Do not turn all props into prompts; every offered action changes state, reveals information, produces a meaningful sound or inspects real evidence.

## Player and interaction

Walk, sprint, crouch, look horizontally/vertically, interact, inspect, collect and use items, open/close doors, lock/unlock a door, switch household lights, open a drawer/search a cabinet, inspect photos/read documents, look through a door gap, respectfully interact with the altar and listen outside. One consistent input scheme, remappable/simple accessible settings if already supported. Default WASD/mouse, Shift, C, E, F, R battery, J journal, Escape pause. Show useful controls in Vietnamese. Small optional head motion, reduced-motion option, no heavy shake/blur. Proper collision, pause/input focus, retry and earned save/continue.

## Physical flashlight — essential deliverable

An actual aged metal torch in the right hand in the lower-right frame: barrel, larger head, reflector, glass lens, visible power switch and restrained wear/scratches. A proper low-poly three-dimensional human hand and forearm wraps around it with palm, thumb and four curled fingers; no 2D sprite, disembodied floating torch or fingers through the barrel. Author them as one camera-relative viewmodel rig with stable grip contacts, subtle walk/sprint/crouch sway and a visible thumb/switch toggle animation. Do not let the rig obscure the center of the frame. Inspect it at rest, moving, looking up/down and during toggles.

F actuates the switch, plays a quiet mechanical click and changes a real THREE.SpotLight attached to the lens. The spotlight world position/direction must follow the actual model, not just the camera origin. Light falls on the floor, ceiling, timber, plaster and ceramics with distance falloff and directional real shadows. Fixed tone mapping/exposure and independent household light state: switching the torch never increases ambient intensity or exposure. The torch direction corresponds to the visible lens and aims naturally toward the player's focus.

Provide a narrow subtle dusty beam, faded/noisy/transparent rather than a solid white cone; stop the visible beam at opaque geometry so it does not run through walls. Use reasonable shadow maps and allocate reusable geometry once. Low battery visibly weakens intensity; empty battery switches off. F cannot create light at zero. Replacement cells are actual collected items, R consumes one and restores charge with feedback. Minimal battery indicator. Drain uses playing time, not paused/menu time. House contains sufficient authored replacement cells and no resource soft lock. Flashlight, battery and household lights have one authoritative state shared by visuals, sound and horror events.

## Twelve nights

01 Narrative Lead authors twelve distinct playable sequences in this house, with a coherent gradually disclosed death, specific objectives/interactions/evidence, meaningful night transitions and a conclusion. Each night is a playable state, not a text-only chapter card or a request to press Next twelve times. Familiar domestic actions gain new implications. Keep the user's central facts intact and treat all additional names, dates and details as authored fiction.

Use the torch as a real mechanic. Early example: shine at the front-door gap to see a figure outside; switch off and back on and it is gone; turning back toward a chair reveals it inside. Trigger only on actual light state, gaze/position and earned progress; do not substitute subtitles for actors/animations. Escalate through memories, moved objects, familiar voices, conflicting telephone/radio information, light failures, searches and evidence. No constant combat. Opening a dangerous exterior door has a fair warning and a retry; failure does not erase earned nights. Final truth/ending follows player actions and evidence. No hard-coded fake completion or fabricated prior save.

## Sound

Quiet rural night: crickets, occasional distant dogs/motorbike, wind and rain on tiles, ceramic footfalls, old fan/radio, distinct wooden knocks and creaks. Spatialize exterior/room cues where practical. Silence matters. Chú Bảy should have natural Vietnamese male speech, restrained and familiar with pauses, not monster processing or loud drama. Root owns voice files and audio implementation; no browser voice availability required at runtime. Subtitles always available and mute/volume work. Never label oscillator tones or an unavailable speech-synthesis voice as recorded Vietnamese dialogue. All sounds/voices needed for offline play are packaged locally, with provenance documented. If natural voice cannot be sourced, report that limitation clearly instead of claiming it.

## Required evidence

Read back source changes; typecheck and test changed gameplay. Actual rendered house and hand images, not inferred mesh counts. Actual input: walk in darkness; F on; illuminate wooden door, floor, ceiling, furniture; F off/on; inspect thumb animation, hand placement and lens direction; deplete battery/replace an earned cell; verify ambient household light unchanged. Exercise door/drawer/cabinet/key/photo/document/altar/light/telephone/radio actions. Survive actual twelve-night route plus death/retry and earned Continue. Render/QA source and packaged evidence are reported separately. Package a new app identity into release/uncle-bay/0.3.0; never overwrite previous installers or saves. Do not claim clean Windows installation, code signing or commercial polish without that evidence.

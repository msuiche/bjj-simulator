# Jiu-Jitsu Simulator

A Brazilian jiu-jitsu match in the browser, built with three.js. Two cel-shaded fighters roll in a sunlit dojo: you pick techniques from whatever position you are in, an AI opponent does the same, and the match is scored the way a tournament would score it.

**Play it: https://bjj.msuiche.com**

![A double leg takedown in progress](docs/screenshots/takedown.jpg)

## What is in it

- **11 positions**, each playable from top or bottom: standing, closed guard, open guard, butterfly guard, half guard, turtle, side control, north-south, knee on belly, mount and back control.
- **71 techniques**: takedowns, guard passes, sweeps, escapes, back takes and 12 submissions (armbar, triangle, guillotine, kimura, americana, rear naked choke, arm triangle, bow and arrow, cross collar choke, straight ankle lock, omoplata, north-south choke).
- **Techniques play out in steps.** Each one has a set-up, a key movement and a finish, passing through authored in-between poses, with captions that follow along.
- **IBJJF-style scoring**: takedown 2, sweep 2, guard pass 3, knee on belly 2, mount 4, back 4, with advantages for near-submissions as the tie-breaker.
- **An opponent with a belt and a style.** White to black belt, and four temperaments: balanced, wrestler, guard player or submission hunter. You get a short window to defend each of their attempts.
- **Submissions are a fight.** A finish is a tug of war on the space bar against the other fighter's stamina, with a 12 second limit before the grip burns out.
- **A match tree.** Every decision is recorded with the options that were on the table, the one taken and how it went, alongside a graph of who held the better position. Open it mid-match (the match pauses) or review the whole match afterwards, replaying any step in 3D.
- **Drill mode**: every technique lands, you can jump straight to any position, and there is a half-speed study option.

![Cross collar choke from mount](docs/screenshots/submission.jpg)

| The match tree, open mid-match | Reviewing a finished match |
| --- | --- |
| ![Match tree](docs/screenshots/tree.jpg) | ![Match review](docs/screenshots/review.jpg) |

![Title screen](docs/screenshots/title.jpg)

## Controls

| Key | Action |
| --- | --- |
| `1`–`9` | Use a technique from the list |
| `R` | Breathe and base: recover stamina and make the next attack on you harder |
| `Space` | Defend an incoming technique; squeeze or escape a submission |
| `T` | Open the match tree (pauses the match) |
| `P` or `Esc` | Pause |
| Drag, scroll | Orbit and zoom the camera |

In review: `←` `→` step through the match, `Space` replays the current step, `Esc` returns to the result.

The View menu toggles name tags, floor rings, step captions, the opponent's options, study speed and speed trails, and has camera presets.

## Run it locally

```sh
npm install
npm run dev      # http://localhost:5180
npm run build    # static site in dist/
```

Requires Node 18 or newer. There is no backend: the build is a static site.

## How it works

Almost everything is generated in code at load time; the only asset file is the face.

- **Rig and poses** (`src/rig.js`, `src/poses.js`): each fighter is a pelvis, chest and head frame plus hand and foot targets solved with two-bone inverse kinematics. Positions are authored as world-space targets for both fighters at once, so grips and hooks line up.
- **Body** (`src/body.js`, `src/head.js`): the torso, sleeves and trousers are re-lofted around the solved joints every frame, which gives smooth elbows, knees and spine without skinning. Lapels, belt and jacket skirt ride on the torso surface. Shading is two-tone cel shading with inverted-hull ink outlines (`src/toon.js`).
- **Contact** (`src/contacts.js`): bodies are approximated by capsules and relaxed against each other every frame, so limbs rest on the other fighter instead of passing through.
- **Match logic** (`src/game.js`, `src/techniques.js`): a position graph with success odds driven by stamina, skill and timing; the opponent picks from the same graph.
- **Match tree and review** (`src/tree.js`): the recorded history drawn as a decision tree, and replayed step by step.
- **Stage and rendering** (`src/stage.js`, `src/post.js`, `src/fx.js`): a procedurally built dojo, ambient occlusion, bloom, grading, speed trails and impact effects.
- **Sound** (`src/audio.js`): synthesised with Web Audio, no samples.

## Credits

The face mesh in `public/face/` comes from a VRoid Studio sample model released under CC0; see [`public/face/SOURCE.md`](public/face/SOURCE.md). Built on [three.js](https://threejs.org) and [Vite](https://vitejs.dev).

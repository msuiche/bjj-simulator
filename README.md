# Jiu-Jitsu Simulator

A Brazilian jiu-jitsu match in the browser, built with three.js. Two cel-shaded fighters roll in a sunlit dojo: you pick techniques from whatever position you are in, an AI opponent does the same, and the match is scored the way a tournament would score it.

**Play it: https://bjj.msuiche.com**

![A double leg takedown in progress](docs/screenshots/takedown.jpg)

## What is in it

- **13 positions**, each playable from top or bottom: standing, closed guard, open guard, butterfly guard, half guard, octopus guard, kimura grip, turtle, side control, north-south, knee on belly, mount and back control.
- **92 techniques**: takedowns, guard passes, sweeps, escapes, back takes and 13 submissions (armbar, triangle, guillotine, kimura from the top and from guard, americana, rear naked choke, arm triangle, bow and arrow, cross collar choke, straight ankle lock, omoplata, north-south choke).
- **A Kimura system.** The figure-four grip from guard is a position of its own: from it you can finish, sweep to mount, climb to the back, or switch to a guillotine or triangle when they defend.
- **Techniques play out in steps.** Each one has a set-up, a key movement and a finish, passing through authored in-between poses, with captions that follow along.
- **IBJJF-style scoring**: takedown 2, sweep 2, guard pass 3, knee on belly 2, mount 4, back 4, with advantages for near-submissions as the tie-breaker.
- **An opponent with a belt and a style.** White to black belt, and four temperaments: balanced, wrestler, guard player or submission hunter. You get a short window to defend each of their attempts.
- **Submissions are a fight.** A finish is a tug of war on the space bar against the other fighter's stamina, with a 12 second limit before the grip burns out.
- **A match tree.** Every decision is recorded with the options that were on the table, the one taken and how it went, alongside a graph of who held the better position. Open it mid-match (the match pauses) or review the whole match afterwards, replaying any step in 3D.
- **Three ways to play.** *Spar* is a timed match in real time. *Turn by turn* alternates turns with no clock: you choose from a menu, see what each option does and where it leads, decide whether to defend each attack, and fight submissions round by round. *Drill* makes every technique land and lets you jump straight to any position.
- **A Learn panel.** For the position you are in: what it is, each thing you can do from it step by step, and a link to an instructional video by a well-known coach.

![Cross collar choke from mount](docs/screenshots/submission.jpg)

| The match tree, open mid-match | Reviewing a finished match |
| --- | --- |
| ![Match tree](docs/screenshots/tree.jpg) | ![Match review](docs/screenshots/review.jpg) |

| Turn by turn | The Learn panel |
| --- | --- |
| ![Turn by turn](docs/screenshots/turns.jpg) | ![Learn panel](docs/screenshots/learn.jpg) |

![Title screen](docs/screenshots/title.jpg)

## Controls

| Key | Action |
| --- | --- |
| `1`–`9` | Use a technique from the list |
| `R` | Breathe and base: recover stamina and make the next attack on you harder |
| `Space` | Defend an incoming technique; squeeze or escape a submission |
| `↑` `↓` `Enter` | Move through the technique menu and confirm |
| `T` | Open the match tree (pauses the match) |
| `L` | Open the Learn panel (pauses the match) |
| `P` or `Esc` | Pause |
| Drag, scroll | Orbit and zoom the camera |

In turn-by-turn mode, `Space` defends an incoming attack and `Enter` lets it come; in a submission, `1` goes all out and `2` holds steady.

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

The setup screen loads first. Starting a session or choosing **Watch demo** loads the 3D dojo. The poster shows the simulator’s own fighters. The face mesh is the only external model.

- **Rig and poses** (`src/rig.js`, `src/poses.js`, `src/poses/`): each fighter is a pelvis, chest and head frame plus hand and foot targets solved with two-bone inverse kinematics. Positions are authored as world-space targets for both fighters at once, so grips and hooks line up. Every pose carries a written description of what it should look like, which is also what the Learn panel shows.
- **Body** (`src/body.js`, `src/head.js`): the torso, sleeves and trousers are re-lofted around the solved joints every frame, which gives smooth elbows, knees and spine without skinning. Lapels, belt and jacket skirt ride on the torso surface. Shading is two-tone cel shading with inverted-hull ink outlines (`src/toon.js`).
- **Contact** (`src/contacts.js`): bodies are approximated by capsules and relaxed against each other every frame, so limbs rest on the other fighter instead of passing through.
- **Match logic** (`src/game.js`, `src/techniques.js`): a position graph with success odds driven by stamina, skill and timing; the opponent picks from the same graph.
- **Match tree and review** (`src/tree.js`): the recorded history drawn as a decision tree, and replayed step by step.
- **Stage and rendering** (`src/stage.js`, `src/post.js`, `src/fx.js`): a procedurally built dojo, ambient occlusion, bloom, grading, speed trails and impact effects.
- **Sound** (`src/audio.js`): synthesised with Web Audio, no samples.

### Checking poses

Two debug views make it possible to judge poses and techniques by eye:

```
/?sheet=60&el=15&dist=3&only=mount,armbar&cols=2      static poses side by side
/?story=double_leg,scissor&sheet=62&el=15&dist=3.3    one row per technique: start, each key pose
                                                      with the halfway point before it, and the end
```

`sheet` is the camera azimuth in degrees, `el` the elevation, `dist` the distance in metres. In storyboards the white fighter always performs the technique.

## Credits

The face mesh in `public/face/` comes from a VRoid Studio sample model released under CC0; see [`public/face/SOURCE.md`](public/face/SOURCE.md). The Learn panel links out to instructional videos on YouTube by their respective coaches and channels (listed in `src/videos.js`); none of that material is included here. Built on [three.js](https://threejs.org) and [Vite](https://vitejs.dev).

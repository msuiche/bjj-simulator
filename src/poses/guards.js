// Closed, open and butterfly guard, and the movements out of them.
// Format and conventions are described in ../poses.js.

export default {
  closedGuard: {
    label: 'Closed Guard',
    // What this should look like:
    about: "Bottom fighter on the back with legs wrapped around the top fighter's waist, ankles crossed behind the back. Top fighter kneels between the legs sitting on the heels, back fairly upright, hands on the bottom fighter's torso or hips. Bottom grips sleeves or collar.",
    top: {
      p: [0, 0.31, 0.42], pu: [0, 1, -0.35], pf: [0, 0.35, -1],
      cu: [0, 0.8, -0.6], cf: [0, -0.6, -0.8], hu: [0, 0.9, -0.45], hf: [0, -0.45, -0.9],
      lh: [-0.12, 0.25, -0.12], rh: [0.12, 0.25, -0.12], le: [-1, 0.3, 0.4], re: [1, 0.3, 0.4],
      lf: [-0.17, 0.06, 0.52], rf: [0.17, 0.06, 0.52], lk: [-0.35, -0.3, -1], rk: [0.35, -0.3, -1],
    },
    bottom: {
      p: [0, 0.13, 0], pu: [0, 0.1, -1], pf: [0, 1, 0.1],
      cu: [0, 0.22, -1], cf: [0, 1, 0.22], hu: [0, 0.5, -1], hf: [0, 1, 0.5],
      lh: [0.15, 0.36, -0.06], rh: [-0.15, 0.36, -0.06], le: [1, -0.4, 0], re: [-1, -0.4, 0],
      lf: [-0.05, 0.44, 0.62], rf: [0.05, 0.4, 0.6], lk: [1, 0.4, 0], rk: [-1, 0.4, 0],
    },
  },

  openGuard: {
    label: 'Open Guard',
    // What this should look like:
    about: "Bottom on the back with hips slightly raised, both feet on the top fighter's hips, knees bent, hands up controlling sleeves or collar. Top fighter stands in a low stance in front, bent forward, gripping the bottom fighter's knees or trousers.",
    top: {
      p: [0, 0.66, 0.78], pu: [0, 1, -0.35], pf: [0, 0.35, -1],
      cu: [0, 0.75, -0.65], cf: [0, -0.65, -0.75], hu: [0, 0.9, -0.4], hf: [0, -0.4, -0.9],
      lh: [-0.22, 0.55, 0.38], rh: [0.22, 0.55, 0.38], le: [-1, -0.2, 0.3], re: [1, -0.2, 0.3],
      lf: [-0.25, 0.08, 0.95], rf: [0.22, 0.08, 0.7], lk: [-0.3, 0, -1], rk: [0.3, 0, -1],
    },
    bottom: {
      p: [0, 0.14, 0], pu: [0, 0.15, -1], pf: [0, 1, 0.15],
      cu: [0, 0.45, -1], cf: [0, 1, 0.45], hu: [0, 0.6, -1], hf: [0, 1, 0.6],
      lh: [0.2, 0.5, 0], rh: [-0.2, 0.5, 0], le: [1, -0.4, 0], re: [-1, -0.4, 0],
      lf: [0.12, 0.6, 0.62], rf: [-0.12, 0.6, 0.62], lk: [1, 0.5, -0.2], rk: [-1, 0.5, -0.2],
    },
  },

  butterflyGuard: {
    label: 'Butterfly Guard',
    // What this should look like:
    about: "Bottom fighter sits upright, both feet hooked inside the top fighter's thighs, knees wide, underhooks around the top fighter's body, chest close. Top fighter kneels facing them, hands on the bottom fighter's shoulders or back.",
    top: {
      p: [0, 0.4, 0.52], pu: [0, 1, -0.3], pf: [0, 0.3, -1],
      cu: [0, 1, -0.2], cf: [0, -0.2, -1], hu: [-0.35, 0.85, -0.5], hf: [0.1, -0.5, -0.85],
      lh: [-0.2, 0.7, 0.2], rh: [0.2, 0.7, 0.2], le: [-1, -0.3, 0.3], re: [1, -0.3, 0.3],
      lf: [-0.24, 0.07, 0.72], rf: [0.24, 0.07, 0.72], lk: [-0.6, -0.3, -1], rk: [0.6, -0.3, -1],
    },
    bottom: {
      p: [0, 0.14, 0], pu: [0, 1, 0.3], pf: [0, -0.3, 1],
      cu: [0, 1, 0.45], cf: [0, -0.45, 1], hu: [0.5, 1, 0.2], hf: [0, -0.2, 1],
      lh: [0.07, 0.72, 0.58], rh: [-0.07, 0.7, 0.58], le: [1, -0.3, 0.6], re: [-1, -0.3, 0.6],
      lf: [0.16, 0.18, 0.44], rf: [-0.16, 0.18, 0.44], lk: [1, 0.5, 0], rk: [-1, 0.5, 0],
    },
  },

  guardOpen: {
    label: 'Guard opened',
    via: true,
    // What this should look like:
    about: "Inside the closed guard with the guard just broken. Top fighter postured tall on the knees, hands pinning the bottom fighter's knees or hips. Bottom fighter still on the back, legs open with feet on the mat or hips either side of the top fighter.",
    top: {
      p: [0, 0.33, 0.44], pu: [0, 1, -0.08], pf: [0, 0.08, -1],
      cu: [0, 1, -0.12], cf: [0, -0.12, -1], hu: [0, 1, -0.2], hf: [0, -0.25, -1],
      lh: [-0.3, 0.49, 0.18], rh: [0.3, 0.49, 0.18], le: [-1, 0.2, 0.5], re: [1, 0.2, 0.5],
      lf: [-0.17, 0.06, 0.52], rf: [0.17, 0.06, 0.52], lk: [-0.35, -0.3, -1], rk: [0.35, -0.3, -1],
    },
    bottom: {
      p: [0, 0.13, 0], pu: [0, 0.1, -1], pf: [0, 1, 0.1],
      cu: [0, 0.22, -1], cf: [0, 1, 0.22], hu: [0, 0.5, -1], hf: [0, 1, 0.5],
      lh: [0.2, 0.4, 0.05], rh: [-0.2, 0.4, 0.05], le: [1, -0.4, 0], re: [-1, -0.4, 0],
      lf: [0.34, 0.07, 0.5], rf: [-0.34, 0.07, 0.5], lk: [0.7, 1, 0], rk: [-0.7, 1, 0],
    },
  },

  stack: {
    label: 'Stacked',
    via: true,
    // What this should look like:
    about: "Stack pass. Bottom fighter folded: hips lifted off the mat, knees driven toward the face, weight on the shoulders. Top fighter up on the toes driving forward and down, chest against the back of the bottom fighter's thighs, arms wrapped around the legs or hips.",
    top: {
      p: [0, 0.74, 0.11], pu: [0, -0.3, -0.95], pf: [0, -0.95, 0.3],
      cu: [0, -0.5, -0.87], cf: [0, -0.87, 0.5], hu: [0.3, -0.3, -0.9], hf: [0.2, -0.9, 0.3],
      lh: [-0.32, 0.3, -0.22], rh: [0.32, 0.3, -0.22], le: [-1, 0, 0.3], re: [1, 0, 0.3],
      lf: [-0.26, 0.08, 0.42], rf: [0.26, 0.08, 0.42], lk: [-0.3, 0.2, -1], rk: [0.3, 0.2, -1],
    },
    bottom: {
      p: [0, 0.405, -0.145], pu: [0, -0.75, -0.66], pf: [0, 0.66, -0.75],
      cu: [0, -0.47, -0.88], cf: [0, 0.88, -0.47], hu: [0, 0.3, -1], hf: [0, 1, 0.3],
      lh: [0.36, 0.3, -0.3], rh: [-0.36, 0.3, -0.3], le: [1, -0.3, 0], re: [-1, -0.3, 0],
      lf: [0.3, 0.55, -0.8], rf: [-0.3, 0.55, -0.8], lk: [0.5, -1, -0.3], rk: [-0.5, -1, -0.3],
    },
  },

  scissor: {
    label: 'Scissor',
    via: true,
    // What this should look like:
    about: "Scissor sweep. Bottom fighter turned onto one hip facing the top fighter, top shin across the top fighter's belly with the knee pointing out, bottom leg flat on the mat against the top fighter's knee, gripping collar and sleeve and pulling. Top fighter kneeling, being tipped over toward the side of the bottom leg.",
    top: {
      p: [-0.06, 0.42, 0.5], pu: [-0.25, 0.65, -0.75], pf: [0, -0.75, -0.65],
      cu: [-0.45, 0.5, -0.75], cf: [0.1, -0.8, -0.6], hu: [-0.45, 0.65, -0.6], hf: [0.2, -0.65, -0.7],
      lh: [-0.12, 0.36, -0.22], rh: [0.16, 0.3, -0.1], le: [-1, 0.3, 0.3], re: [1, 0.3, 0.4],
      lf: [-0.22, 0.07, 0.66], rf: [0.15, 0.07, 0.68], lk: [-0.3, 0.2, -1], rk: [0.3, 0.2, -1],
    },
    bottom: {
      p: [0.05, 0.15, 0], pu: [0.1, 0.15, -1], pf: [-0.75, 0.65, 0],
      cu: [0.15, 0.6, -1], cf: [-0.6, 0.7, 0.35], hu: [0.1, 0.7, -0.9], hf: [-0.4, 0.7, 0.6],
      lh: [-0.08, 0.6, 0.05], rh: [-0.17, 0.42, -0.16], le: [1, 0.2, 0.3], re: [-1, -0.3, 0.2],
      lf: [-0.2, 0.4, 0.3], rf: [-0.5, 0.08, 0.5], lk: [1, 0.5, 0.5], rk: [-1, 0, -0.5],
    },
  },

  guardDrag: {
    label: 'Climbing to the back',
    via: true,
    // What this should look like:
    about: "Arm drag from guard to the back. Bottom fighter has sat up on one hip beside the top fighter, the top fighter's arm pulled across, bottom's arm reaching around the top fighter's back, one leg still over the hips. Top fighter pulled forward onto the hands.",
    top: {
      p: [-0.05, 0.32, 0.42], pu: [0, 0.45, -1], pf: [0, -1, -0.45],
      cu: [0.05, 0.2, -1], cf: [0, -1, -0.2], hu: [0.1, 0.35, -1], hf: [0, -1, -0.1],
      lh: [-0.3, 0.05, -0.35], rh: [-0.15, 0.06, -0.3], le: [-1, 0.3, 0.3], re: [0.3, -0.2, -1],
      lf: [-0.22, 0.06, 0.54], rf: [0.12, 0.06, 0.54], lk: [-0.35, -0.3, -1], rk: [0.35, -0.3, -1],
    },
    bottom: {
      p: [0.52, 0.15, 0.2], pu: [-0.3, 0.85, -0.4], pf: [-0.85, -0.2, 0.2],
      cu: [-0.35, 0.85, -0.4], cf: [-1, -0.35, 0.1], hu: [-0.6, 0.8, 0], hf: [-0.7, -0.5, -0.3],
      lh: [-0.15, 0.47, 0.12], rh: [0.14, 0.32, -0.2], le: [0, 1, 0.3], re: [0.5, -0.3, -0.5],
      lf: [0.5, 0.07, 0.75], rf: [-0.05, 0.52, 0.47], lk: [1, 0.4, 0.2], rk: [0.3, 1, 0],
    },
  },

  torreando: {
    label: 'Torreando',
    via: true,
    // What this should look like:
    about: "Torreando pass. Top fighter standing off to one side of the bottom fighter's legs, both hands pinning the knees to the mat on the far side, hips back. Bottom fighter on the back with both legs pushed over to one side, shoulders turning.",
    top: {
      p: [0.6, 0.72, 0.4], pu: [-1, 0.05, -0.1], pf: [-0.05, -1, 0],
      cu: [-1, -0.15, -0.1], cf: [0.15, -1, 0], hu: [-0.9, 0.4, 0], hf: [-0.4, -0.9, 0],
      lh: [-0.24, 0.33, 0.5], rh: [-0.22, 0.42, 0.2], le: [0.3, 0.3, 1], re: [0.3, 0.3, -1],
      lf: [0.78, 0.08, 0.78], rf: [0.9, 0.08, 0.12], lk: [-1, 0, 0.2], rk: [-1, 0, -0.2],
    },
    bottom: {
      p: [0, 0.14, 0], pu: [0, 0.1, -1], pf: [-0.7, 0.7, 0],
      cu: [0, 0.3, -1], cf: [-0.25, 1, 0.3], hu: [0.3, 0.5, -1], hf: [0.3, 1, 0.5],
      lh: [0.3, 0.4, 0.05], rh: [0.1, 0.45, -0.05], le: [1, -0.4, 0], re: [-1, 0.2, 0],
      lf: [-0.2, 0.2, 0.63], rf: [-0.3, 0.08, 0.65], lk: [-1, 0.5, 0], rk: [-1, 0, 0],
    },
  },

  butterflyLift: {
    label: 'Butterfly lift',
    via: true,
    // What this should look like:
    about: "Butterfly sweep in flight. Bottom fighter has fallen onto one hip/shoulder, one hook lifting high under the top fighter's thigh, underhook pulling. Top fighter lifted and tipping over sideways, one hand reaching for the mat.",
    top: {
      p: [0.02, 0.55, 0.45], pu: [-0.85, -0.1, -0.4], pf: [0.3, -0.3, -0.9],
      cu: [-0.87, -0.36, -0.1], cf: [0.3, -0.6, -0.75], hu: [-0.9, -0.2, 0.2], hf: [0.2, -0.8, -0.5],
      lh: [-0.72, 0.05, 0.55], rh: [-0.48, 0.38, -0.12], le: [0, 0.5, 1], re: [0, 1, -0.2],
      lf: [0.4, 0.07, 0.9], rf: [0.45, 0.75, 0.72], lk: [0.5, -1, 0], rk: [0.5, 0.2, -1],
    },
    bottom: {
      p: [-0.05, 0.15, 0.06], pu: [-0.85, 0.3, 0.15], pf: [0.15, 0.55, 0.8],
      cu: [-0.9, 0.2, 0.2], cf: [0.1, 0.6, 0.8], hu: [-0.85, 0.4, -0.1], hf: [0.2, 0.5, 0.8],
      lh: [-0.3, 0.66, 0.22], rh: [-0.5, 0.22, 0.45], le: [1, 0, -0.5], re: [-1, -0.3, 0.3],
      lf: [0.2, 0.58, 0.36], rf: [0.08, 0.08, 0.58], lk: [1, 0, -0.2], rk: [-1, 0, 0.3],
    },
  },

  hipBump: {
    label: 'Hip bump',
    via: true,
    // What this should look like:
    about: "Hip bump / kimura sweep. Bottom fighter sat all the way up, hips raised off the mat and driven into the top fighter, posting on one hand behind, the other arm over the top fighter's shoulder. Top fighter kneeling, tipping back and to the side over the trapped arm.",
    top: {
      p: [0, 0.3, 0.58], pu: [0.35, 0.85, 0.4], pf: [0, 0.4, -1],
      cu: [0.45, 0.7, 0.6], cf: [-0.15, 0.7, -0.7], hu: [-0.3, 0.85, 0.4], hf: [0.1, 0.5, -0.85],
      lh: [-0.12, 0.45, 0.42], rh: [0.22, 0.4, 0.48], le: [-1, -0.2, 0.3], re: [1, -0.3, 0.3],
      lf: [-0.17, 0.06, 0.68], rf: [0.19, 0.06, 0.68], lk: [-0.35, -0.3, -1], rk: [0.35, -0.3, -1],
    },
    bottom: {
      p: [0.05, 0.33, 0.3], pu: [0.55, 0.72, 0.25], pf: [-0.1, -0.2, 1],
      cu: [0.5, 0.75, 0.4], cf: [0.35, -0.55, 0.75], hu: [0.3, 0.9, 0.3], hf: [-0.2, -0.2, 1],
      lh: [0.55, 0.05, 0.2], rh: [0.27, 0.56, 0.92], le: [0.5, 0, -1], re: [0.6, 1, 0],
      lf: [0.52, 0.07, 0.4], rf: [-0.38, 0.07, 0.42], lk: [0.5, 1, 0], rk: [-0.5, 1, 0.3],
    },
  },

  tripodSweep: {
    label: 'Tripod sweep',
    via: true,
    // What this should look like:
    about: "Tripod sweep. The bottom fighter has one foot on the top fighter's hip pushing, the other foot hooked behind the opposite ankle, and a hand pulling the near ankle or sleeve. The top fighter, who was standing, is falling backwards onto the seat with legs in front. The bottom fighter is starting to sit up to follow.",
    top: {
      p: [0, 0.36, 1.02], pu: [0, 0.85, 0.5], pf: [0, 0.5, -0.85],
      cu: [0, 1, 0.25], cf: [0, 0.25, -1], hu: [0, 1, -0.1], hf: [0, -0.1, -1],
      lh: [-0.3, 0.08, 1.3], rh: [0.3, 0.08, 1.3], le: [-1, 0.2, 0.3], re: [1, 0.2, 0.3],
      lf: [-0.2, 0.1, 0.42], rf: [0.2, 0.3, 0.5], lk: [-0.4, 1, 0], rk: [0.4, 1, 0],
    },
    bottom: {
      p: [0, 0.14, 0.02], pu: [0, 0.5, -1], pf: [0, 1, 0.5],
      cu: [0, 0.9, -0.8], cf: [0, 0.8, 0.9], hu: [0, 1, -0.4], hf: [0, 0.4, 1],
      lh: [0.22, 0.2, 0.36], rh: [-0.2, 0.5, 0.2], le: [1, 0.2, -0.3], re: [-1, -0.2, 0],
      lf: [-0.16, 0.5, 0.74], rf: [-0.24, 0.1, 0.5], lk: [0.6, 1, 0], rk: [-1, 0.3, 0.3],
    },
  },
};

// Pins, back control and turtle, and the movements between them.
// Format and conventions are described in ../poses.js.

export default {
  sideControl: {
    label: 'Side Control',
    // What this should look like:
    about: "Bottom fighter flat on the back. Top fighter lies across the chest at right angles (bodies form a T), chest on chest, hips low and off to the side, one arm under the head (crossface), the other across to the far hip, legs sprawled back. Bottom frames on the neck and hip.",
    top: {
      p: [0.5, 0.23, -0.3], pu: [-1, 0.38, 0], pf: [0, -1, 0],
      cu: [-1, 0.22, 0], cf: [0, -1, 0], hu: [-1, -0.25, -0.2], hf: [0, -1, 0],
      lh: [-0.28, 0.06, -0.05], rh: [-0.25, 0.06, -0.62], le: [0.2, -0.3, 1], re: [0.2, -0.3, -1],
      lf: [1.22, 0.07, 0.08], rf: [1.24, 0.07, -0.68], lk: [0, -1, 0.15], rk: [0, -1, -0.15],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [-0.3, 0.2, -1], hf: [-0.3, 1, 0.2],
      lh: [0.36, 0.3, -0.12], rh: [-0.1, 0.3, -0.47], le: [1, -0.2, 0.2], re: [-1, -0.3, 0.2],
      lf: [0.18, 0.07, 0.55], rf: [-0.2, 0.07, 0.6], lk: [0.1, 1, 0], rk: [-0.1, 1, 0],
    },
  },

  northSouth: {
    label: 'North-South',
    // What this should look like:
    about: "Bottom fighter flat on the back. Top fighter lies chest on chest facing the opposite way: head over the bottom fighter's belly, hips beyond the bottom fighter's head, arms hugging the torso under the armpits, legs sprawled back.",
    top: {
      p: [0, 0.34, -0.86], pu: [0, 0.25, 1], pf: [0, -1, 0.25],
      cu: [0, -0.08, 1], cf: [0, -1, -0.08], hu: [0.25, -0.2, 1], hf: [0.3, -1, 0],
      lh: [0.22, 0.09, -0.06], rh: [-0.22, 0.09, -0.06], le: [1, 0, -0.8], re: [-1, 0, -0.8],
      lf: [0.3, 0.07, -1.66], rf: [-0.3, 0.07, -1.66], lk: [0.2, -1, 0], rk: [-0.2, -1, 0],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [0.3, 0.2, -1], hf: [0.3, 1, 0.2],
      lh: [0.2, 0.3, -0.78], rh: [-0.2, 0.3, -0.78], le: [1, 0, 0], re: [-1, 0, 0],
      lf: [0.18, 0.07, 0.56], rf: [-0.18, 0.07, 0.56], lk: [0.15, 1, 0], rk: [-0.15, 1, 0],
    },
  },

  kneeOnBelly: {
    label: 'Knee on Belly',
    // What this should look like:
    about: "Bottom fighter flat on the back. Top fighter has one knee and shin across the belly with that foot hooked at the hip, the other leg posted out wide with the foot flat, torso upright, one hand on the collar and one on the knee or belt.",
    top: {
      p: [0.37, 0.47, -0.06], pu: [-0.3, 1, -0.22], pf: [-0.8, -0.3, -0.6],
      cu: [-0.64, 0.6, -0.48], cf: [-0.48, -0.8, -0.36], hu: [-0.4, 1, -0.3], hf: [-0.7, -0.6, -0.5],
      lh: [0.15, 0.5, 0.3], rh: [0.08, 0.3, -0.42], le: [0.6, -0.3, 0.3], re: [0.6, 0.2, -0.6],
      lf: [0.34, 0.13, -0.03], rf: [1.05, 0.07, -0.45], lk: [-1, 0.1, -0.45], rk: [0.3, 1, -0.2],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [0.2, 0.25, -1], hf: [0.2, 1, 0.25],
      lh: [0.08, 0.4, -0.27], rh: [-0.14, 0.33, -0.22], le: [1, -0.3, 0.2], re: [-1, -0.2, 0.3],
      lf: [0.2, 0.07, 0.55], rf: [-0.2, 0.07, 0.6], lk: [0.1, 1, 0], rk: [-0.1, 1, 0],
    },
  },

  mount: {
    label: 'Mount',
    // What this should look like:
    about: "Bottom fighter flat on the back. Top fighter sits astride the torso, knees on the mat tight to the ribs, feet tucked beside the hips, torso upright or leaning forward with hands on the chest or collar. Bottom fighter's elbows are tight with hands on the top fighter's hips.",
    top: {
      p: [0, 0.36, -0.08], pu: [0, 1, -0.3], pf: [0, 0.3, -1],
      cu: [0, 0.85, -0.55], cf: [0, -0.55, -0.85], hu: [0, 1, -0.4], hf: [0, -0.4, -1],
      lh: [-0.1, 0.27, -0.4], rh: [0.1, 0.27, -0.4], le: [-1, 0.2, 0.4], re: [1, 0.2, 0.4],
      lf: [-0.27, 0.07, 0.08], rf: [0.27, 0.07, 0.08], lk: [-0.24, -0.25, -0.27], rk: [0.24, -0.25, -0.27],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [0, 0.2, -1], hf: [0, 1, 0.2],
      lh: [0.2, 0.4, -0.16], rh: [-0.2, 0.4, -0.16], le: [1, 0.2, -0.2], re: [-1, 0.2, -0.2],
      lf: [0.18, 0.07, 0.56], rf: [-0.18, 0.07, 0.56], lk: [0.15, 1, 0], rk: [-0.15, 1, 0],
    },
  },

  backControl: {
    label: 'Back Control',
    // What this should look like:
    about: "Both seated, attacker behind. Attacker's chest on the defender's back, both legs hooked inside the defender's thighs, seatbelt grip: one arm over the shoulder, the other under the armpit, hands clasped on the chest. Defender's hands are up defending the neck.",
    top: {
      p: [0, 0.12, -0.26], pu: [0, 1, -0.12], pf: [0, 0.12, 1],
      cu: [0, 1, 0.04], cf: [0, -0.04, 1], hu: [0.6, 1, 0.3], hf: [-0.1, -0.2, 1],
      lh: [0.07, 0.44, 0.14], rh: [-0.06, 0.53, 0.11], le: [1, -0.8, 0.3], re: [-0.3, 1, 0.6],
      lf: [0.07, 0.12, 0.36], rf: [-0.07, 0.12, 0.36], lk: [0.5, 0.85, 0], rk: [-0.5, 0.85, 0],
    },
    bottom: {
      p: [0, 0.12, 0.12], pu: [0, 1, -0.5], pf: [0, 0.5, 1],
      cu: [0, 1, -0.2], cf: [0, 0.2, 1], hu: [-0.1, 1, 0.15], hf: [0, -0.15, 1],
      lh: [0.04, 0.64, 0.2], rh: [-0.13, 0.66, 0.19], le: [1, 0.25, 0.3], re: [-1, -1, 0.3],
      lf: [0.42, 0.07, 0.84], rf: [-0.42, 0.07, 0.84], lk: [0.5, 1, 0], rk: [-0.5, 1, 0],
    },
  },

  turtle: {
    label: 'Turtle',
    // What this should look like:
    about: "Bottom fighter on knees and elbows, back rounded, head tucked, elbows near the knees. Top fighter beside them with chest on the back, one arm over the back and one around the head or arm, knees on the mat, hips low.",
    top: {
      p: [0.42, 0.34, 0.19], pu: [-0.17, 0.12, -0.09], pf: [-0.4, -0.9, -0.2],
      cu: [-0.26, 0.13, -0.15], cf: [-0.2, -1, -0.1], hu: [-1, -0.25, -0.4], hf: [-0.2, -1, 0],
      lh: [-0.19, 0.24, 0.08], rh: [-0.22, 0.33, -0.36], le: [-0.3, 0.3, 1], re: [0.2, 0.3, -1],
      lf: [0.92, 0.07, 0.76], rf: [1.07, 0.07, -0.07], lk: [0.11, -0.25, 0.34], rk: [0.2, -0.25, -0.3],
    },
    bottom: {
      p: [0, 0.3, 0.16], pu: [0, 0.12, -1], pf: [0, -1, -0.12],
      cu: [0, -0.4, -1], cf: [0, -1, 0.4], hu: [0, -0.7, -1], hf: [0, -1, 0.7],
      lh: [-0.07, 0.05, -0.37], rh: [0.07, 0.05, -0.37], le: [0.3, -0.5, 1], re: [-0.3, -0.5, 1],
      lf: [-0.18, 0.07, 0.25], rf: [0.18, 0.07, 0.25], lk: [-0.45, -0.5, -1], rk: [0.45, -0.5, -1],
    },
  },

  shrimp: {
    label: 'Shrimping',
    via: true,
    // What this should look like:
    about: "Hip escape from under side control. Bottom fighter turned onto the side facing the top fighter, both arms framing on the hip and shoulder, hips scooted away, knee coming in toward the elbow. Top fighter still across the chest but pushed back slightly.",
    top: {
      p: [0.6, 0.31, -0.32], pu: [-1, 0.38, 0], pf: [0, -1, 0],
      cu: [-1, 0.22, 0], cf: [0, -1, 0], hu: [-1, -0.2, -0.2], hf: [0, -1, 0],
      lh: [-0.2, 0.38, 0.1], rh: [-0.15, 0.07, -0.64], le: [0.2, 0.3, 1], re: [0.2, -0.3, -1],
      lf: [1.32, 0.07, 0.06], rf: [1.34, 0.07, -0.7], lk: [0, -1, 0.15], rk: [0, -1, -0.15],
    },
    bottom: {
      p: [-0.22, 0.15, 0.08], pu: [0.3, 0, -1], pf: [0.85, 0.5, 0],
      cu: [0.35, 0.1, -1], cf: [0.85, 0.5, 0.2], hu: [0.35, 0.3, -1], hf: [0.8, 0.5, 0.3],
      lh: [0.42, 0.2, -0.22], rh: [0, 0.33, -0.47], le: [0, -1, 0.3], re: [-0.5, 0.5, -0.7],
      lf: [-0.05, 0.08, 0.24], rf: [-0.1, 0.07, 0.52], lk: [0.37, 0.02, -0.21], rk: [0.4, 1, 0],
    },
  },

  sMount: {
    label: 'S-mount',
    via: true,
    // What this should look like:
    about: "S-mount on the way to an armbar. Top fighter has turned to sit across the chest facing sideways, hugging one of the bottom fighter's arms to the chest, one knee near the head with that leg about to step over it, the other knee by the ribs. Bottom fighter flat on the back.",
    top: {
      p: [0.33, 0.31, -0.42], pu: [-0.25, 1, 0], pf: [-1, -0.25, 0],
      cu: [-0.45, 1, 0], cf: [-1, -0.45, 0], hu: [-0.3, 1, 0], hf: [-1, -0.4, 0],
      lh: [0.02, 0.5, -0.4], rh: [0.02, 0.56, -0.5], le: [0.3, -0.6, 1], re: [0.3, -0.6, -1],
      lf: [0.66, 0.07, -0.16], rf: [0.1, 0.07, -0.95], lk: [-0.04, -0.2, 0.36], rk: [-0.3, 1, -0.2],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [0, 0.2, -1], hf: [0, 1, 0.2],
      lh: [0.06, 0.58, -0.44], rh: [0, 0.46, -0.46], le: [0, 0, 1], re: [-1, 0.2, 0.3],
      lf: [0.18, 0.07, 0.56], rf: [-0.18, 0.07, 0.56], lk: [0.15, 1, 0], rk: [-0.15, 1, 0],
    },
  },

  turnAway: {
    label: 'Turning away',
    via: true,
    // What this should look like:
    about: "Giving up the back from mount. Bottom fighter has turned onto the side facing away, arms tucked defending the neck, knees bent. Top fighter behind, chest on the back, arms around in a seatbelt, one knee each side.",
    top: {
      p: [0.2, 0.42, 0.05], pu: [0.07, -0.09, -0.21], pf: [-0.7, -0.7, 0],
      cu: [-0.02, -0.05, -0.29], cf: [-0.8, -0.6, 0], hu: [-0.4, 0.1, -1], hf: [-0.8, -0.6, 0],
      lh: [-0.17, 0.25, -0.5], rh: [-0.18, 0.2, -0.3], le: [-0.3, 1, 0.3], re: [0, 1, 0.3],
      lf: [-0.28, 0.07, 0], rf: [0.55, 0.07, 0.16], lk: [-0.7, 0.7, -0.1], rk: [0.06, -0.27, -0.3],
    },
    bottom: {
      p: [0, 0.16, 0], pu: [0, 0.03, -1], pf: [-1, 0.25, 0],
      cu: [-0.05, 0.05, -1], cf: [-1, 0.25, 0], hu: [-0.2, 0.15, -1], hf: [-1, 0.2, 0],
      lh: [-0.2, 0.24, -0.45], rh: [-0.2, 0.12, -0.42], le: [-0.3, 0.2, 1], re: [-0.5, -0.3, 1],
      lf: [-0.14, 0.15, 0.66], rf: [-0.06, 0.07, 0.66], lk: [-1, 0.1, 0.3], rk: [-1, 0, 0.4],
    },
  },

  bridge: {
    label: 'Bridge',
    via: true,
    // What this should look like:
    about: "Upa. Bottom fighter bridging with hips driven high, weight on the shoulders and feet, one of the top fighter's arms trapped. Top fighter pitched forward and to one side over a shoulder, the free hand posting on the mat.",
    top: {
      p: [-0.08, 0.64, -0.24], pu: [-0.31, -0.33, -0.88], pf: [0.7, -0.7, 0.2],
      cu: [-0.31, -0.33, -0.88], cf: [0.7, -0.7, 0.2], hu: [-0.3, -0.3, -0.9], hf: [0.6, -0.8, 0.3],
      lh: [-0.2, 0.25, -0.3], rh: [-0.02, 0.05, -0.9], le: [-1, 0, 0.3], re: [1, 0.3, 0.2],
      lf: [-0.3, 0.14, 0.08], rf: [0.27, 0.25, 0.2], lk: [-0.3, -0.3, -0.1], rk: [0.34, -0.2, 0.14],
    },
    bottom: {
      p: [0, 0.44, -0.1], pu: [0, -0.6, -0.8], pf: [-0.4, 0.75, -0.55],
      cu: [0, -0.62, -0.78], cf: [-0.45, 0.72, -0.55], hu: [-0.2, -0.1, -1], hf: [-0.4, 1, -0.1],
      lh: [0.24, 0.5, -0.04], rh: [-0.24, 0.31, -0.38], le: [1, -0.3, 0], re: [-1, 0.2, 0.3],
      lf: [0.2, 0.07, 0.38], rf: [-0.36, 0.07, 0.36], lk: [0.1, 1, 0.5], rk: [-0.1, 1, 0.5],
    },
  },

  stepOver: {
    label: 'Stepping over',
    via: true,
    // What this should look like:
    about: "Stepping from side control into mount. Top fighter upright over the bottom fighter's hips with one leg swung across the belly to the far side, the other knee still on the near side, hands pinning the chest. Bottom fighter flat on the back.",
    top: {
      p: [0.22, 0.5, -0.05], pu: [-0.25, 1, -0.3], pf: [-0.6, -0.3, -0.8],
      cu: [-0.55, 0.5, -0.7], cf: [-0.4, -0.85, -0.5], hu: [-0.4, 0.9, -0.5], hf: [-0.5, -0.5, -0.8],
      lh: [-0.08, 0.31, -0.32], rh: [0.1, 0.31, -0.42], le: [-1, 0.3, 0.3], re: [1, 0.3, 0.2],
      lf: [0.2, 0.3, 0], rf: [0.72, 0.07, 0], lk: [-0.34, -0.16, -0.17], rk: [0.12, -0.39, -0.19],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [0, 0.2, -1], hf: [0, 1, 0.2],
      lh: [0.3, 0.36, -0.2], rh: [-0.1, 0.4, -0.3], le: [1, -0.2, 0.2], re: [-1, -0.2, 0],
      lf: [0.18, 0.07, 0.56], rf: [-0.18, 0.07, 0.56], lk: [0.15, 1, 0], rk: [-0.15, 1, 0],
    },
  },

  backSlide: {
    label: 'Sliding out',
    via: true,
    // What this should look like:
    about: "Escaping back control. Defender has slid down and to one side so the shoulders are on the mat beside the attacker, turning to face them. Attacker still seated behind with one hook losing contact.",
    top: {
      p: [0, 0.12, -0.26], pu: [0, 1, -0.12], pf: [0, 0.12, 1],
      cu: [0.35, 1, 0.15], cf: [0.2, -0.15, 1], hu: [0.5, 1, 0.2], hf: [0.5, -0.4, 1],
      lh: [0.38, 0.3, 0], rh: [0.24, 0.34, -0.22], le: [1, 0, -0.3], re: [-0.3, 0.6, 1],
      lf: [0.06, 0.07, 0.55], rf: [0.3, 0.32, 0.38], lk: [-0.2, 1, 0], rk: [-0.3, 1, 0],
    },
    bottom: {
      p: [0.28, 0.13, 0.31], pu: [0.23, 0, -1], pf: [-0.5, 0.85, 0],
      cu: [0.1, 0, -1], cf: [-0.5, 0.85, 0], hu: [-0.2, 0.3, -1], hf: [-0.6, 0.8, 0.2],
      lh: [0.3, 0.34, 0], rh: [0.2, 0.46, -0.2], le: [1, 0.2, 0.3], re: [-0.2, 0.3, 1],
      lf: [0.52, 0.07, 0.85], rf: [0.18, 0.07, 0.88], lk: [0.3, 1, 0], rk: [-0.1, 1, 0.2],
    },
  },

  elbowKnee: {
    label: 'Elbow escape',
    via: true,
    // What this should look like:
    about: "Elbow escape from mount. Bottom fighter turned onto one hip, forearms framing on the top fighter's hip, one knee slipping inside the top fighter's leg. Top fighter still astride but raised and off balance.",
    top: {
      p: [0, 0.42, -0.1], pu: [0.1, 0.6, -0.8], pf: [0, -0.8, -0.6],
      cu: [0.1, 0, -1], cf: [0, -1, 0], hu: [0.1, 0.4, -1], hf: [0, -1, -0.3],
      lh: [-0.3, 0.05, -0.7], rh: [0.35, 0.05, -0.72], le: [-1, 0.3, 0.3], re: [1, 0.3, 0.3],
      lf: [-0.27, 0.07, 0.1], rf: [0.33, 0.28, 0.2], lk: [-0.24, -0.31, -0.25], rk: [0.37, -0.2, -0.09],
    },
    bottom: {
      p: [-0.08, 0.14, 0.08], pu: [0.15, 0, -1], pf: [0.75, 0.65, 0],
      cu: [0.2, 0.1, -1], cf: [0.7, 0.7, 0.1], hu: [0.2, 0.25, -1], hf: [0.7, 0.7, 0.2],
      lh: [0.26, 0.3, -0.2], rh: [0.12, 0.4, -0.24], le: [0.6, -0.6, 0.5], re: [0, 0.8, -0.5],
      lf: [0.25, 0.08, 0.3], rf: [-0.2, 0.07, 0.55], lk: [0.35, 0.02, -0.21], rk: [0.3, 1, 0],
    },
  },
};

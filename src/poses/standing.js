// Standing and takedown entries.
// Format and conventions are described in ../poses.js.

export default {
  standing: {
    label: 'Standing',
    // What this should look like:
    about: "Collar-and-sleeve tie-up. Both upright in a staggered athletic stance, knees bent, hips back, heads level and close. Each has one hand on the other's collar and the other on a sleeve or elbow.",
    top: {
      p: [0, 0.8, 0.5], pu: [0, 1, -0.2], pf: [0, 0, -1],
      cu: [0, 1, -0.55], cf: [0, -0.4, -1], hu: [0, 1, -0.15], hf: [0, -0.1, -1],
      lh: [-0.21, 1.13, -0.05], rh: [0.06, 1.2, -0.2], le: [-0.6, -1, 0.3], re: [0.6, -1, 0.2],
      lf: [-0.22, 0.08, 0.68], rf: [0.2, 0.08, 0.38], lk: [-0.3, 0, -1], rk: [0.3, 0, -1],
    },
    bottom: {
      p: [0, 0.8, -0.5], pu: [0, 1, 0.2], pf: [0, 0, 1],
      cu: [0, 1, 0.55], cf: [0, -0.4, 1], hu: [0, 1, 0.15], hf: [0, -0.1, 1],
      lh: [0.21, 1.13, 0.05], rh: [-0.06, 1.2, 0.2], le: [0.6, -1, -0.3], re: [-0.6, -1, -0.2],
      lf: [0.22, 0.08, -0.68], rf: [-0.2, 0.08, -0.38], lk: [0.3, 0, 1], rk: [-0.3, 0, 1],
    },
  },

  shot: {
    label: 'Shot',
    via: true,
    // What this should look like:
    about: "Double-leg entry. Attacker has changed levels: lead knee on or near the mat between the defender's feet, back straight, head up and tight to the outside of the defender's hip, both arms wrapped behind the defender's knees. Defender bends over the attacker's back with hands on the shoulders, hips starting to go backwards.",
    top: {
      p: [-0.07, 0.42, -0.22], pu: [-0.1, 0.72, -0.7], pf: [0, -0.7, -0.72],
      cu: [-0.1, 0.62, -0.78], cf: [0, -0.78, -0.62], hu: [-0.75, 0.6, -0.25], hf: [0.2, -0.3, -0.9],
      lh: [-0.1, 0.48, -0.7], rh: [0.08, 0.5, -0.7], le: [-1, -0.6, -0.3], re: [1, -0.5, -0.3],
      lf: [-0.32, 0.08, 0.5], rf: [0.05, 0.07, -0.1], lk: [-0.4, 0.3, -1], rk: [0.1, -0.6, -1],
    },
    bottom: {
      p: [0, 0.82, -0.77], pu: [0, 1, 0.4], pf: [0, -0.4, 1],
      cu: [0, 0.5, 0.85], cf: [0, -0.85, 0.5], hu: [0, 0.7, 0.7], hf: [0, -0.7, 0.7],
      lh: [0.06, 0.8, -0.32], rh: [-0.24, 0.78, -0.32], le: [1, 0.2, 0], re: [-1, 0.2, 0],
      lf: [0.2, 0.08, -0.7], rf: [-0.2, 0.08, -0.62], lk: [0.15, 0, 1], rk: [-0.15, 0, 1],
    },
  },

  reap: {
    label: 'Reap',
    via: true,
    // What this should look like:
    about: "Osoto gari at the moment of the reap. Attacker chest to chest at the defender's side, plant foot beside the defender's foot, reaping leg swung through behind the defender's near leg and sweeping it backwards, upper body driving the defender back and down. Defender is off balance backwards over the reaped leg.",
    top: {
      p: [-0.33, 0.86, -0.56], pu: [0.2, 1, -0.5], pf: [0.15, 0, -1],
      cu: [0.3, 0.8, -0.85], cf: [0.2, -0.7, -1], hu: [-0.25, 1, -0.6], hf: [0.3, -0.5, -1],
      lh: [-0.35, 0.98, -0.8], rh: [0.12, 1.2, -0.8], le: [-0.8, -1, 0.3], re: [0.2, -0.4, 1],
      lf: [-0.5, 0.08, -0.64], rf: [-0.09, 0.17, -0.06], lk: [-0.2, 0, -1], rk: [0.2, 0.2, -1],
    },
    bottom: {
      p: [0.02, 0.78, -0.62], pu: [0.05, 1, -0.5], pf: [0, 0.5, 1],
      cu: [0.05, 0.8, -0.8], cf: [0, 0.8, 0.8], hu: [0.15, 0.9, -0.55], hf: [0.1, 0.6, 0.9],
      lh: [-0.06, 1.3, -0.72], rh: [-0.4, 1.05, -0.64], le: [1, -0.3, 0.5], re: [-0.8, -1, 0],
      lf: [0.2, 0.08, -0.5], rf: [-0.14, 0.38, 0.12], lk: [0.3, 0, 1], rk: [-0.1, 0.6, 1],
    },
  },

  standBack: {
    label: 'Rear body lock',
    via: true,
    // What this should look like:
    about: "Standing rear body lock. Attacker directly behind the defender, chest on the back, arms locked around the waist, head to one side of the spine. Defender upright, hands fighting the grip at the belly. Both face the same way.",
    top: {
      p: [0.06, 0.74, -0.73], pu: [0, 1, 0.2], pf: [0, -0.2, 1],
      cu: [0, 1, 0.4], cf: [0, -0.4, 1], hu: [0.5, 1, 0.25], hf: [0.25, -0.2, 1],
      lh: [0.08, 0.92, -0.24], rh: [-0.08, 0.9, -0.24], le: [1, 0, 0.2], re: [-1, 0, 0.2],
      lf: [0.27, 0.08, -0.72], rf: [-0.2, 0.08, -0.95], lk: [0.3, 0, 1], rk: [-0.3, 0, 1],
    },
    bottom: {
      p: [0, 0.82, -0.42], pu: [0, 1, 0.15], pf: [0, -0.15, 1],
      cu: [0, 1, 0.3], cf: [0, -0.3, 1], hu: [0, 1, 0.1], hf: [0, -0.1, 1],
      lh: [0.12, 0.9, -0.18], rh: [-0.12, 0.9, -0.18], le: [1, -0.3, -0.3], re: [-1, -0.3, -0.3],
      lf: [0.2, 0.08, -0.4], rf: [-0.2, 0.08, -0.5], lk: [0.3, 0, 1], rk: [-0.3, 0, 1],
    },
  },

  sitGuard: {
    label: 'Sitting to guard',
    via: true,
    // What this should look like:
    about: "Guard pull. Attacker sitting down to the mat still holding collar and sleeve, feet on the defender's hips, back rounded. Defender bent forward at the waist, being pulled down, feet still planted.",
    top: {
      p: [0, 0.15, 0.16], pu: [0, 0.85, 0.5], pf: [0, 0.5, -0.85],
      cu: [0, 1, -0.15], cf: [0, -0.15, -1], hu: [0, 1, -0.2], hf: [0, 0.3, -1],
      lh: [-0.22, 0.6, 0.1], rh: [0.05, 0.95, -0.1], le: [-1, -0.5, 0.5], re: [1, -0.6, 0],
      lf: [-0.13, 0.7, -0.31], rf: [0.13, 0.7, -0.31], lk: [-1, 0.6, 0], rk: [1, 0.6, 0],
    },
    bottom: {
      p: [0, 0.8, -0.52], pu: [0, 0.75, 0.65], pf: [0, -0.65, 0.75],
      cu: [0, 0.3, 1], cf: [0, -1, 0.3], hu: [0, 0.55, 0.85], hf: [0, -0.85, 0.55],
      lh: [0.32, 0.62, 0.0], rh: [-0.25, 0.63, 0.03], le: [1, 0.3, -0.3], re: [-1, 0.3, -0.3],
      lf: [0.22, 0.08, -0.42], rf: [-0.22, 0.08, -0.56], lk: [0.3, 0, 1], rk: [-0.3, 0, 1],
    },
  },

  snapDown: {
    label: 'Snap down',
    via: true,
    // What this should look like:
    about: "Snap down. Defender bent double with hands on the mat and head low. Attacker sprawled above, chest on the defender's upper back, hands on the back of the head and an arm, hips and legs back.",
    top: {
      p: [0, 0.55, 0.4], pu: [0, 0.6, -0.8], pf: [0, -0.8, -0.6],
      cu: [0, 0.15, -1], cf: [0, -1, -0.15], hu: [0, 0.6, -0.8], hf: [0, -0.8, -0.6],
      lh: [-0.3, 0.32, 0.02], rh: [0.06, 0.52, 0.16], le: [-1, 0.2, 0.4], re: [1, 0.3, 0.5],
      lf: [-0.3, 0.08, 1.12], rf: [0.3, 0.08, 1.12], lk: [-0.2, -1, -0.3], rk: [0.2, -1, -0.3],
    },
    bottom: {
      p: [0, 0.62, -0.55], pu: [0, -0.15, 1], pf: [0, -1, -0.15],
      cu: [0, -0.45, 1], cf: [0, -1, -0.45], hu: [0, -0.5, 1], hf: [0, -1, -0.5],
      lh: [0.22, 0.05, 0.12], rh: [-0.22, 0.05, 0.12], le: [1, 0.2, -0.3], re: [-1, 0.2, -0.3],
      lf: [0.22, 0.08, -0.75], rf: [-0.22, 0.08, -0.68], lk: [0.3, 0, 1], rk: [-0.3, 0, 1],
    },
  },

  dragSide: {
    label: 'Arm dragged',
    via: true,
    // What this should look like:
    about: "Arm drag, halfway. The attacker has pulled the defender's arm across the defender's body and stepped out to that side, shoulder behind the defender's shoulder, one hand still on the dragged arm and the other reaching around the back to the far hip. The defender is turned slightly away, arm stretched across.",
    top: {
      p: [-0.44, 0.8, -0.46], pu: [0.15, 1, 0], pf: [1, 0, -0.15],
      cu: [0.3, 1, 0], cf: [1, -0.3, -0.15], hu: [0.15, 1, 0], hf: [1, -0.1, -0.2],
      lh: [0.04, 0.92, -0.66], rh: [-0.08, 1.05, -0.26], le: [-0.3, -0.5, -1], re: [-0.3, -1, 0.5],
      lf: [-0.52, 0.08, -0.74], rf: [-0.46, 0.08, -0.28], lk: [1, 0, -0.2], rk: [1, 0, 0.2],
    },
    bottom: {
      p: [0, 0.82, -0.45], pu: [0, 1, 0.15], pf: [0.3, -0.15, 1],
      cu: [0.1, 1, 0.3], cf: [0.4, -0.3, 1], hu: [0.1, 1, 0.1], hf: [0.3, -0.1, 1],
      lh: [0.3, 0.95, -0.25], rh: [0.14, 1.02, -0.18], le: [0.6, -1, -0.2], re: [0, -1, 0.4],
      lf: [0.2, 0.08, -0.4], rf: [-0.2, 0.08, -0.5], lk: [0.3, 0, 1], rk: [-0.3, 0, 1],
    },
  },
};

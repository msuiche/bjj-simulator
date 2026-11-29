// Half guard, kimura grip and octopus guard.
// Format and conventions are described in ../poses.js.

export default {
  halfGuard: {
    label: 'Half Guard',
    // What this should look like:
    about: "Bottom fighter on the back or one side with both legs clamped around ONE of the top fighter's legs, an underhook or frame on the top fighter. Top fighter chest down on the bottom fighter's torso, one leg trapped, the other knee on the mat outside the hips, arms in a crossface and underhook.",
    top: {
      p: [0.15, 0.32, 0], pu: [-0.45, 0.3, -1], pf: [0, -1, -0.3],
      cu: [-0.5, 0.05, -1], cf: [0, -1, -0.05], hu: [-0.7, -0.3, -1], hf: [0, -1, 0.3],
      lh: [-0.36, 0.06, -0.55], rh: [0.02, 0.06, -0.83], le: [-1, 0.3, 0.3], re: [1, -0.6, -0.3],
      lf: [-0.06, 0.07, 0.85], rf: [0.45, 0.07, 0.63], lk: [0, -1, -0.3], rk: [1, -0.5, 0.2],
    },
    bottom: {
      p: [0, 0.12, 0], pu: [0, 0, -1], pf: [0.3, 1, 0],
      cu: [0, 0.06, -1], cf: [0.5, 1, 0], hu: [0.05, 0.25, -1], hf: [0.4, 1, 0.2],
      lh: [0.14, 0.24, -0.3], rh: [-0.02, 0.57, -0.26], le: [1, -0.1, 0.3], re: [-1, 0.8, 0.2],
      lf: [-0.1, 0.2, 0.56], rf: [0.05, 0.2, 0.72], lk: [1, 0.1, 0.3], rk: [-1, 0.8, 0],
    },
  },

  kimuraGrip: {
    label: 'Kimura Grip',
    // What this should look like:
    about: "Kimura grip from guard. Bottom fighter sat up on one hip, torso turned toward one of the top fighter's arms, which is posted on the mat. Bottom's near hand grips that wrist; the other arm reaches over that shoulder and upper arm and grabs their own wrist (figure-four). Top fighter kneeling, leaning on the posted hand.",
    top: {
      p: [0.02, 0.34, 0.565], pu: [0, 0.4, -0.92], pf: [0, -0.92, -0.4],
      cu: [0, 0.25, -0.97], cf: [-0.36, -0.9, -0.23], hu: [-0.25, 0.35, -0.9], hf: [-0.2, -0.9, -0.3],
      lh: [-0.2, 0.05, -0.05], rh: [0.36, 0.05, -0.06], le: [-1, 0.2, 0.6], re: [1, 0.4, 0.6],
      lf: [-0.22, 0.07, 0.68], rf: [0.2, 0.07, 0.68], lk: [-0.3, -0.4, -1], rk: [0.3, -0.4, -1],
    },
    bottom: {
      p: [0.06, 0.14, 0], pu: [0.5, 0.85, -0.15], pf: [0.55, -0.35, 0.75],
      cu: [0.62, 0.74, -0.18], cf: [0.77, -0.48, 0.35], hu: [0.5, 0.8, -0.1], hf: [0.7, -0.6, 0.4],
      lh: [0.35, 0.13, -0.17], rh: [0.33, 0.16, -0.03], le: [0.5, 0.1, -1], re: [0.3, -0.4, 1],
      lf: [0.5, 0.07, 0.66], rf: [-0.02, 0.52, 0.56], lk: [1, 0.3, 0.2], rk: [-1, 0.2, 0.5],
    },
  },

  octopusGuard: {
    label: 'Octopus Guard',
    // What this should look like:
    about: "Octopus guard. Bottom fighter sits up beside the top fighter at the hip, one arm reaching over the top fighter's back to the far lat, head behind the near armpit, the other hand posted on the mat; one leg still tangled with the top fighter's leg. Top fighter on knees and hands, pulled sideways.",
    top: {
      p: [0.07, 0.44, 0.18], pu: [-0.05, -0.2, -1], pf: [0.15, -1, 0.15],
      cu: [-0.1, -0.15, -1], cf: [0.3, -1, 0.1], hu: [-0.1, 0.1, -1], hf: [0.2, -1, -0.1],
      lh: [-0.3, 0.05, -0.5], rh: [0.37, 0.05, -0.44], le: [-1, 0.3, 0.5], re: [1, 0.3, 0.3],
      lf: [-0.09, 0.07, 0.38], rf: [0.27, 0.07, 0.45], lk: [-0.15, -0.5, -1], rk: [0.3, -0.5, -1],
    },
    bottom: {
      p: [-0.31, 0.14, 0.18], pu: [0.3, 0.92, -0.25], pf: [1, -0.3, 0.1],
      cu: [0.41, 0.79, -0.42], cf: [0.66, -0.57, -0.43], hu: [0.15, 0, -1], hf: [0.5, -0.85, 0],
      lh: [-0.5, 0.05, -0.08], rh: [0.24, 0.33, -0.06], le: [-1, 0.3, 0.3], re: [0.6, 1, -0.35],
      lf: [0.1, 0.1, -0.07], rf: [0.03, 0.1, 0.3], lk: [-0.27, 0, -1], rk: [-0.3, 1, 0.6],
    },
  },

  kneeSlice: {
    label: 'Knee slicing',
    via: true,
    // What this should look like:
    about: "Knee slice pass. Top fighter postured over the half guard, one knee cutting diagonally across the bottom fighter's thigh toward the mat, underhook on the far side, head low over the far shoulder. Bottom fighter on the back or side framing against the hip and shoulder.",
    top: {
      p: [0.16, 0.5, 0.22], pu: [-0.3, -0.1, -1], pf: [0, -1, 0.1],
      cu: [-0.4, -0.3, -1], cf: [0, -1, 0.3], hu: [-0.4, -0.2, -1], hf: [0, -1, 0.2],
      lh: [-0.24, 0.06, -0.5], rh: [0.2, 0.06, -0.68], le: [-0.5, -0.3, 1], re: [1, 0.3, 0.3],
      lf: [0.04, 0.28, 0.38], rf: [0.66, 0.07, 0.45], lk: [1, -0.7, -0.85], rk: [0.6, 1, 0.1],
    },
    bottom: {
      p: [0, 0.12, 0], pu: [0, 0, -1], pf: [0.4, 1, 0],
      cu: [0, 0.06, -1], cf: [0.5, 1, 0], hu: [0.05, 0.25, -1], hf: [0.4, 1, 0.2],
      lh: [0.26, 0.26, -0.02], rh: [-0.22, 0.52, -0.2], le: [1, 0.2, -0.3], re: [-1, 0.5, 0.2],
      lf: [0.08, 0.08, 0.85], rf: [0.15, 0.3, 0.55], lk: [1, 0.2, 0], rk: [-0.6, 1, 0],
    },
  },

  dogfight: {
    label: 'Dogfight',
    via: true,
    // What this should look like:
    about: "Dogfight. The half-guard player has come up to the knees beside the top fighter with a deep underhook around the back, shoulder to shoulder. The other fighter is on hands and knees with an overhook (whizzer), both facing the same direction.",
    top: {
      p: [0.08, 0.42, 0.3], pu: [0, 0.35, -1], pf: [0, -1, -0.35],
      cu: [0.05, 0.2, -1], cf: [-0.3, -1, -0.2], hu: [0, 0.3, -1], hf: [0, -1, -0.3],
      lh: [-0.13, 0.41, 0.11], rh: [0.35, 0.05, -0.35], le: [-1, 0.85, 0.6], re: [1, 0.3, 0.3],
      lf: [-0.07, 0.07, 0.46], rf: [0.27, 0.07, 0.46], lk: [-0.1, -0.5, -1], rk: [0.2, -0.5, -1],
    },
    bottom: {
      p: [-0.35, 0.4, 0.3], pu: [0.08, 0.25, -1], pf: [0, -1, -0.25],
      cu: [0.1, 0.2, -1], cf: [0, -1, -0.2], hu: [0, 0.3, -1], hf: [0, -1, -0.3],
      lh: [-0.52, 0.05, -0.4], rh: [0.17, 0.58, 0.3], le: [-1, 0.3, 0.3], re: [-1, 0.5, 0.8],
      lf: [-0.48, 0.07, 0.45], rf: [-0.1, 0.21, 0.36], lk: [-0.2, -0.5, -1], rk: [0.1, -0.5, -1],
    },
  },
};

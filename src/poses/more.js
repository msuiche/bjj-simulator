// Knee shield half guard, scarf hold, the armbar from guard and the pendulum sweep.
// Format and conventions are described in ../poses.js.

export default {
  kneeShield: {
    label: "Knee Shield",
    // What this should look like:
    about: "Knee shield half guard (Z guard). The bottom fighter is on one SIDE facing the top fighter, not flat. The lower leg is hooked over the calf of the top fighter's trapped leg. The upper leg's knee and shin are wedged diagonally across the top fighter's chest and hip as a shield, that foot hooked on the top fighter's far hip. The bottom fighter's upper hand frames on the top fighter's collar or shoulder; the lower elbow is tucked in beside the shield knee. The top fighter kneels on the trapped leg, held away by the shin, leaning into it with one hand on the shield knee and the other on the collar.",
    top: {
      p: [0.27, 0.46, 0.56], pu: [-0.22, 0.66, -0.72], pf: [-0.25, -0.7, -0.66],
      cu: [-0.32, 0.4, -0.86], cf: [-0.2, -0.9, -0.38], hu: [-0.3, 0.45, -0.85], hf: [-0.1, -0.8, -0.5],
      lh: [-0.09, 0.56, 0.27], rh: [0.14, 0.38, -0.25], le: [-1, 0, 1], re: [1, 0.2, 0.2],
      lf: [0, 0.07, 0.8], rf: [0.68, 0.07, 0.8], lk: [-0.1, -1, -0.6], rk: [0.3, -1, -0.5],
    },
    bottom: {
      p: [0, 0.17, 0], pu: [0.08, 0.2, -1], pf: [1, 0.4, 0],
      cu: [0.25, 0.7, -1], cf: [0.9, 0.45, 0.3], hu: [0.25, 0.8, -1], hf: [0.6, 0.5, 0.6],
      lh: [0.17, 0.4, 0.02], rh: [0.08, 0.64, 0.08], le: [0.6, -0.8, 0.5], re: [-1, 0.5, 0.2],
      lf: [0, 0.2, 0.62], rf: [0.45, 0.36, 0.3], lk: [1, 0, 0.3], rk: [-0.5, 1, 0.2],
    },
  },

  kesaGatame: {
    label: "Scarf Hold",
    // What this should look like:
    about: "Scarf hold (kesa gatame). The bottom fighter is flat on the back. The top fighter sits on one hip beside the bottom fighter's chest, facing the bottom fighter's head, legs split wide for base: the front leg stretched forward toward the head, the rear leg bent behind. The top fighter's ribs press on the bottom fighter's chest. The near arm is wrapped around the back of the bottom fighter's neck in a headlock; the other arm clamps the bottom fighter's near arm across the top fighter's stomach, hand on the triceps. The top fighter's head is low.",
    top: {
      p: [0.36, 0.19, -0.25], pu: [-0.5, 0.7, -0.5], pf: [0.45, -0.25, -0.85],
      cu: [-0.75, 0.3, -0.6], cf: [0.3, -0.45, -0.85], hu: [-0.5, 0.3, -0.8], hf: [0.2, -0.7, -0.6],
      lh: [0.02, 0.07, -0.72], rh: [0.3, 0.3, -0.66], le: [-1, -0.4, -0.7], re: [1, -0.2, 0],
      lf: [0.42, 0.07, -1.05], rf: [0.62, 0.07, 0.4], lk: [1, 0.4, 0.2], rk: [1, -0.2, -0.3],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0.05, 0.2, -1], cf: [0, 1, 0], hu: [0, 0.6, -1], hf: [-0.2, 1, 0.4],
      lh: [0.6, 0.3, -0.5], rh: [0.12, 0.42, -0.32], le: [0, 1, -0.5], re: [-1, 0.5, 0.3],
      lf: [0.18, 0.07, 0.55], rf: [-0.2, 0.07, 0.6], lk: [0.1, 1, 0], rk: [-0.1, 1, 0],
    },
  },

  armbarGuard: {
    label: "Armbar from Guard",
    // What this should look like:
    about: "Armbar from guard. The attacker (bottom slot) is on the back, turned perpendicular to the defender, who is on the knees and pulled forward with broken posture. Both of the attacker's legs lie across the defender's upper body: one calf across the back of the neck pushing the head down, the other leg across the back under the far armpit. One of the defender's arms is straight between the attacker's thighs, the wrist held to the attacker's chest with both hands, and the attacker's hips are lifted off the mat against the elbow. The defender's free hand is posted on the mat.",
    top: {
      p: [-0.14, 0.42, 0.56], pu: [0.1, 0.15, -1], pf: [0, -1, -0.15],
      cu: [0.15, -0.1, -1], cf: [-0.05, -1, 0], hu: [0.1, -0.5, -1], hf: [-0.2, -1, 0.4],
      lh: [-0.32, 0.05, -0.15], rh: [0.67, 0.36, -0.06], le: [-1, 0.2, 0.5], re: [0, -1, 0.3],
      lf: [-0.36, 0.07, 0.71], rf: [0.1, 0.07, 0.74], lk: [-0.1, -0.5, -1], rk: [0.1, -0.5, -1],
    },
    bottom: {
      p: [0.26, 0.26, 0.06], pu: [0.93, -0.25, -0.28], pf: [0.25, 1, 0],
      cu: [1, -0.3, -0.3], cf: [0.3, 1, 0], hu: [1, 0.35, -0.2], hf: [-0.3, 1, 0.1],
      lh: [0.63, 0.39, 0.02], rh: [0.7, 0.39, -0.13], le: [0, -0.3, 1], re: [0, -0.3, -1],
      lf: [-0.45, 0.55, 0.2], rf: [-0.4, 0.36, 0], lk: [-0.3, 1, 0.2], rk: [-0.3, 1, -0.1],
    },
  },

  pendulum: {
    label: "Pendulum sweep",
    via: true,
    // What this should look like:
    about: "Pendulum (flower) sweep, halfway. The bottom fighter has opened the guard and turned perpendicular. One hand is hooked under the top fighter's leg at the knee; the other holds the opposite sleeve across the body. One of the bottom fighter's legs is swung wide and high like a pendulum; the other chops across the top fighter's side at the armpit. The top fighter is tipping over sideways toward the trapped arm, with one knee off the mat.",
    top: {
      p: [0, 0.45, 0.48], pu: [0.5, 0.8, -0.3], pf: [-0.45, -0.05, -0.89],
      cu: [0.6, 0.6, -0.5], cf: [-0.2, -0.5, -0.85], hu: [0.5, 0.8, -0.3], hf: [-0.3, -0.2, -0.9],
      lh: [-0.15, 0.62, -0.05], rh: [0.04, 0.38, 0.03], le: [-1, 0.3, 0.3], re: [1, -0.3, 0.3],
      lf: [-0.45, 0.18, 0.76], rf: [0.2, 0.07, 0.68], lk: [-0.5, -0.2, -1], rk: [0.4, -0.5, -1],
    },
    bottom: {
      p: [0.05, 0.16, 0.05], pu: [-0.85, 0.1, -0.5], pf: [0.15, 1, 0.1],
      cu: [-0.8, 0.2, -0.55], cf: [0.1, 1, 0.2], hu: [-0.8, 0.45, -0.4], hf: [0.3, 0.8, 0.5],
      lh: [0.01, 0.39, 0.07], rh: [-0.37, 0.2, 0.36], le: [0.3, -0.5, -1], re: [-1, -0.3, 0.3],
      lf: [0.55, 0.75, -0.2], rf: [0, 0.75, 0.55], lk: [0.2, 1, 0.5], rk: [-1, 0.3, 0],
    },
  },
};

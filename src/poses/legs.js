// Leg entanglements, de la Riva guard and the single leg.
// Format and conventions are described in ../poses.js.

export default {
  ashiGarami: {
    label: "Ashi Garami",
    // What this should look like:
    about: "Ashi garami, the leg entanglement that single leg X becomes on the mat. The bottom fighter (the one attacking) lies on the back and one hip with both legs wrapped around ONE of the top fighter's legs: the outside foot planted on the top fighter's hip on the trapped side, the inside leg threaded between the top fighter's legs with its foot hooked around the outside of the same hip, knees pinched together above the trapped knee. The trapped ankle sits under the bottom fighter's armpit with the forearm under the Achilles; the other hand is on the knee. The top fighter (whose leg is trapped) sits on the backside, leaning back on one hand, free leg bent with the foot on the mat, other hand pushing on the bottom fighter's knee.",
    top: {
      p: [0.12, 0.14, 0.5], pu: [0, 0.85, 0.5], pf: [0, 0.5, -0.85],
      cu: [0, 1, 0.35], cf: [0, 0.35, -1], hu: [0, 1, 0], hf: [0, -0.2, -1],
      lh: [0.07, 0.54, 0.43], rh: [0.37, 0.05, 0.85], le: [-1, 0.2, 0.3], re: [1, 0.2, 0.5],
      lf: [-0.24, 0.28, -0.26], rf: [0.46, 0.07, 0.12], lk: [0.5, 1, 0], rk: [0.5, 1, 0],
    },
    bottom: {
      p: [-0.04, 0.14, 0], pu: [0.15, 0.3, -1], pf: [-0.35, 1, 0.3],
      cu: [0.05, 0.85, -1], cf: [-0.3, 1, 0.85], hu: [0, 1, -0.3], hf: [-0.1, 0.3, 1],
      lh: [-0.06, 0.46, 0.02], rh: [-0.18, 0.17, -0.2], le: [1, 0.3, 0.3], re: [-1, 0.2, 0.3],
      lf: [-0.2, 0.2, 0.52], rf: [-0.1, 0.36, 0.36], lk: [0.6, 1, 0.2], rk: [-0.6, 1, -0.3],
    },
  },

  heelHook: {
    label: "Heel Hook",
    // What this should look like:
    about: "Heel hook from ashi garami. The same leg entanglement, but the attacker (bottom slot) has rolled onto the hip toward the trapped leg. The defender's toes are tucked behind the attacker's armpit and the heel is caught in the crook of the attacker's elbow, both hands clasped together tight to the chest, twisting the heel across the body. The attacker's knees are pinched above the defender's knee. The defender (top slot) has fallen onto one side with the trapped knee turned inward, reaching for the attacker's hands.",
    top: {
      p: [0.14, 0.15, 0.5], pu: [0.25, 0.5, 0.85], pf: [0.75, 0.4, -0.5],
      cu: [0.3, 0.45, 0.85], cf: [0.7, 0.4, -0.55], hu: [0.2, 0.8, 0.5], hf: [0.3, -0.1, -1],
      lh: [-0.05, 0.5, 0.35], rh: [0.45, 0.05, 0.65], le: [-0.5, 1, 0.3], re: [0.5, -1, 0.5],
      lf: [-0.26, 0.22, -0.28], rf: [0.5, 0.07, 0.15], lk: [0.8, 1, 0], rk: [1, 0.3, -0.2],
    },
    bottom: {
      p: [-0.04, 0.14, 0], pu: [0.15, 0.12, -1], pf: [-0.75, 0.65, 0],
      cu: [0.05, 0.4, -1], cf: [-0.7, 0.7, 0.3], hu: [-0.1, 0.6, -0.8], hf: [-0.5, 0.6, 0.6],
      lh: [-0.13, 0.36, -0.2], rh: [-0.18, 0.3, -0.2], le: [0.3, 1, 0.3], re: [-1, -0.3, -0.2],
      lf: [-0.2, 0.2, 0.52], rf: [-0.1, 0.36, 0.36], lk: [0.3, 1, 0.2], rk: [-0.8, 0.6, -0.3],
    },
  },

  deLaRiva: {
    label: "De La Riva Guard",
    // What this should look like:
    about: "De la Riva guard. The bottom fighter is on the back, shoulders slightly off the mat. The top fighter stands over them in a staggered stance, bent forward, the lead foot beside the bottom fighter's hip, hands gripping the bottom fighter's knees. One of the bottom fighter's legs wraps around the OUTSIDE of the top fighter's lead leg from behind, the instep hooked inside that thigh (the de la Riva hook). The bottom fighter's other foot pushes on the top fighter's far hip. The bottom fighter's hand on the hook side grips the lead ankle; the other hand reaches up to grip a sleeve or the collar.",
    top: {
      p: [-0.04, 0.64, 0.62], pu: [0, 1, -0.35], pf: [0, 0.35, -1],
      cu: [-0.08, 0.47, -0.88], cf: [0, -0.87, -0.5], hu: [0, 0.8, -0.6], hf: [0, -0.6, -0.8],
      lh: [-0.4, 0.42, 0.32], rh: [0.36, 0.6, 0.24], le: [-1, -0.2, 0.3], re: [1, -0.2, 0.3],
      lf: [-0.29, 0.08, 0.02], rf: [0.25, 0.08, 1.0], lk: [-0.2, 0, -1], rk: [1, 0.3, -0.5],
    },
    bottom: {
      p: [0, 0.14, 0.05], pu: [-0.1, 0.15, -1], pf: [-0.25, 1, 0.15],
      cu: [-0.2, 0.6, -1], cf: [-0.2, 1, 0.6], hu: [-0.1, 0.7, -0.8], hf: [-0.1, 0.8, 0.7],
      lh: [0.28, 0.66, 0.12], rh: [-0.3, 0.14, -0.07], le: [1, -0.4, 0], re: [-1, -0.2, -0.3],
      lf: [0.08, 0.6, 0.47], rf: [-0.03, 0.42, 0.52], lk: [1, 0.5, -0.2], rk: [-1, 0.4, 0.2],
    },
  },

  singleLeg: {
    label: "Single leg",
    via: true,
    // What this should look like:
    about: "Single leg, halfway. The attacker has shot in and stood up holding ONE of the defender's legs: the leg is lifted off the mat and trapped high between the attacker's thighs, both arms wrapped around it behind the knee, the attacker's head on the inside against the defender's ribs, back straight, feet staggered. The defender hops on the other foot with the hips back, pushing down on the attacker's head and shoulder.",
    top: {
      p: [-0.22, 0.74, 0.22], pu: [0, 0.8, -0.6], pf: [0, -0.6, -0.8],
      cu: [0.2, 0.6, -0.8], cf: [0, -0.8, -0.6], hu: [0.5, 0.5, -0.75], hf: [-0.3, -0.5, -0.8],
      lh: [-0.17, 0.62, -0.27], rh: [-0.07, 0.62, -0.25], le: [-1, -0.3, 0.3], re: [1, -0.3, 0.3],
      lf: [-0.46, 0.08, 0.45], rf: [0, 0.08, -0.02], lk: [-0.4, 0, -1], rk: [0.3, 0, -1],
    },
    bottom: {
      p: [0.08, 0.84, -0.62], pu: [0, 1, 0.3], pf: [0, -0.3, 1],
      cu: [0, 0.8, 0.6], cf: [0, -0.6, 0.8], hu: [0, 1, 0.3], hf: [0, -0.3, 1],
      lh: [-0.04, 1.34, -0.27], rh: [-0.36, 1.22, -0.1], le: [0.8, 0.5, 0.2], re: [-0.8, 0.5, -0.2],
      lf: [0.17, 0.08, -0.72], rf: [-0.2, 0.52, 0.15], lk: [0.2, 0, 1], rk: [0, 1, 0.3],
    },
  },

  bolo: {
    label: "Berimbolo",
    via: true,
    // What this should look like:
    about: "Berimbolo, halfway. The top fighter has been sat down onto the backside by the de la Riva hook, knees bent, leaning forward with one hand posted on the mat behind. The bottom fighter is INVERTED beside them: upside down on the shoulders and upper back, hips in the air above the head, spinning under the top fighter's near leg toward their back. The de la Riva leg is still hooked around that near leg; the other leg reaches over toward the top fighter's far hip. One hand grips the belt at the top fighter's back, the other holds the near ankle.",
    top: {
      p: [0.15, 0.14, 0.28], pu: [0, 1, -0.25], pf: [0, 0.25, -1],
      cu: [0, 1, -0.45], cf: [0, -0.45, -1], hu: [-0.15, 1, -0.2], hf: [-0.5, -0.3, -0.8],
      lh: [-0.24, 0.46, 0.02], rh: [0.44, 0.05, 0.34], le: [-1, 0.3, 0.3], re: [1, 0.2, 0.5],
      lf: [-0.14, 0.07, -0.2], rf: [0.38, 0.07, -0.3], lk: [-0.2, 1, 0], rk: [0.4, 1, 0],
    },
    bottom: {
      p: [-0.22, 0.64, 0.42], pu: [-0.45, -0.9, 0.05], pf: [0.9, -0.45, 0],
      cu: [0, -1, 0], cf: [1, 0, 0], hu: [1, 0.1, 0], hf: [0, 1, 0],
      lh: [0.02, 0.28, 0.5], rh: [-0.2, 0.12, -0.22], le: [-1, 0.3, 0.5], re: [-1, 0.3, -0.3],
      lf: [0.32, 0.3, 0.5], rf: [0, 0.22, 0], lk: [0.2, 1, 0.3], rk: [-0.6, -0.4, -1],
    },
  },
};

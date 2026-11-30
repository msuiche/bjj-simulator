// Front headlock, the D'Arce, and the crucifix.
// Format and conventions are described in ../poses.js.

export default {
  frontHeadlock: {
    label: "Front Headlock",
    // What this should look like:
    about: "Front headlock. The bottom fighter is on hands and knees. The top fighter is in FRONT of them, facing the opposite way, sprawled with the hips low and the legs back on the balls of the feet, chest heavy on the back of the bottom fighter's shoulders and neck. One of the top fighter's arms wraps under the chin with the hand cupping it (a chin strap); the other hand controls the bottom fighter's far elbow or triceps. The bottom fighter's head is tucked under the top fighter's chest, beside the ribs.",
    top: {
      p: [0.23, 0.27, -0.68], pu: [-0.2, 0.7, 0.7], pf: [0, -0.7, 0.7],
      cu: [-0.2, 0.38, 1], cf: [0, -1, 0.38], hu: [-0.2, 0.5, 1], hf: [0, -1, 0.5],
      lh: [0.36, 0.29, -0.08], rh: [0.09, 0.15, -0.22], le: [1, 0.3, -0.5], re: [-1, -0.2, -0.3],
      lf: [0.62, 0.12, -1.47], rf: [-0.02, 0.12, -1.53], lk: [0.3, -1, 0], rk: [-0.3, -1, 0],
    },
    bottom: {
      p: [0, 0.42, 0.3], pu: [0, -0.05, -1], pf: [0, -1, 0.05],
      cu: [0, -0.3, -1], cf: [0, -1, 0.3], hu: [-0.25, -0.3, -1], hf: [0, -1, 0.3],
      lh: [-0.33, 0.05, -0.38], rh: [0.33, 0.05, -0.36], le: [-1, 0.3, 0.6], re: [1, 0.3, 0.6],
      lf: [-0.2, 0.07, 0.44], rf: [0.2, 0.07, 0.44], lk: [-0.2, -0.6, -1], rk: [0.2, -0.6, -1],
    },
  },

  darce: {
    label: "D'Arce Choke",
    // What this should look like:
    about: "D'Arce choke. The defender (bottom slot) lies on one side, facing the attacker, with the lower arm reaching forward. The attacker (top slot) is chest down beside them, roughly perpendicular as in side control, with one arm threaded under the defender's near armpit, across the front of the throat and out behind the neck, where the hand locks onto the biceps of the attacker's other arm; that other hand rests on the defender's back. The attacker's head is low against the defender's shoulder and the hips are sprawled out to the side, squeezing the head and the trapped arm together.",
    top: {
      p: [0.62, 0.26, -0.4], pu: [-0.73, 0.62, -0.27], pf: [-0.6, -0.75, 0],
      cu: [-0.954, 0.301, 0], cf: [-0.25, -0.7, -0.7], hu: [-1, 0.2, -0.2], hf: [0, -1, -0.3],
      lh: [-0.09, 0.16, -0.63], rh: [-0.2, 0.3, -0.52], le: [0.6, -1, -0.5], re: [-0.6, 0.4, -1],
      lf: [1.36, 0.1, 0.02], rf: [1.45, 0.1, -0.72], lk: [0, -1, 0.2], rk: [0, -1, -0.2],
    },
    bottom: {
      p: [0, 0.16, 0.05], pu: [0, 0.25, -1], pf: [1, 0.1, 0],
      cu: [0, 0.28, -1], cf: [1, 0.1, 0.03], hu: [0.15, 0.2, -1], hf: [1, 0, 0.15],
      lh: [0.45, 0.06, -0.28], rh: [0.45, 0.58, -0.38], le: [0, -0.2, 1], re: [0.2, 1, 0.6],
      lf: [0.2, 0.07, 0.8], rf: [0.42, 0.07, 0.7], lk: [1, 0, -0.3], rk: [1, 0.3, -0.5],
    },
  },

  crucifix: {
    label: "Crucifix",
    // What this should look like:
    about: "Crucifix on a turtled opponent. The bottom fighter is on elbows and knees. The top fighter is beside the bottom fighter's shoulders, perpendicular to them, chest across the upper back. The bottom fighter's NEAR arm is pulled out and trapped between the top fighter's legs, which are scissored around it above the elbow. The top fighter's arms reach over the back and under the FAR armpit to control the far arm. Both of the bottom fighter's arms are spread, so they cannot defend the neck.",
    top: {
      p: [0.55, 0.43, -0.32], pu: [-1, 0.2, 0], pf: [-0.2, -1, 0],
      cu: [-1, 0.1, 0.12], cf: [-0.1, -1, 0], hu: [-1, 0.1, 0.2], hf: [-0.1, -1, 0],
      lh: [-0.35, 0.17, -0.22], rh: [-0.34, 0.16, -0.4], le: [-1, 0.5, 0.3], re: [-1, 0.5, -0.5],
      lf: [0.67, 0.07, -0.3], rf: [0.69, 0.07, -0.46], lk: [-1, -0.4, 0.3], rk: [-1, -0.4, -0.3],
    },
    bottom: {
      p: [0, 0.3, 0.16], pu: [0, 0.12, -1], pf: [-0.06, -1, -0.12],
      cu: [0, -0.4, -1], cf: [-0.25, -1, 0.4], hu: [0, -0.7, -1], hf: [-0.25, -1, 0.7],
      lh: [-0.62, 0.1, -0.4], rh: [0.72, 0.22, -0.31], le: [0, 1, 0.3], re: [0, -1, 0.3],
      lf: [-0.18, 0.07, 0.25], rf: [0.18, 0.07, 0.25], lk: [-0.45, -0.5, -1], rk: [0.45, -0.5, -1],
    },
  },

  crucifixChoke: {
    label: "Crucifix Choke",
    // What this should look like:
    about: "Choke from the crucifix after rolling belly up. The attacker (top slot) lies on the back and one shoulder. The defender (bottom slot) lies face up across the attacker's chest, perpendicular. One of the defender's arms is trapped between the attacker's legs; the other is hooked back by the attacker's arm under the armpit. The attacker's free arm wraps around the defender's unprotected neck from behind, forearm across the throat. The defender's arms are spread wide like a cross and the heels dig into the mat.",
    top: {
      p: [-0.06, 0.14, -0.28], pu: [1, 0.25, 0], pf: [-0.25, 1, 0],
      cu: [1, 0.3, -0.2], cf: [-0.3, 1, 0.1], hu: [1, 0.4, -0.3], hf: [-0.4, 1, 0.2],
      lh: [0.42, 0.62, -0.22], rh: [0.06, 0.57, -0.4], le: [0, 0.3, 1], re: [1, 0.65, 0],
      lf: [-0.3, 0.46, -0.5], rf: [-0.55, 0.07, -0.46], lk: [-0.5, 1, 0.6], rk: [-0.2, 1, -0.3],
    },
    bottom: {
      p: [0.18, 0.3, 0.2], pu: [0, 0.35, -1], pf: [-0.35, 1, 0.35],
      cu: [0, 0.28, -1], cf: [-0.35, 1, 0.28], hu: [0, -0.45, -1], hf: [-0.35, 1, -0.45],
      lh: [0.85, 0.36, -0.12], rh: [-0.5, 0.38, -0.3], le: [0, -1, 0.3], re: [0, -1, 0.2],
      lf: [0.38, 0.07, 0.85], rf: [0.02, 0.07, 0.9], lk: [0.2, 1, 0], rk: [-0.2, 1, 0],
    },
  },
};

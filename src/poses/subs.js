// Submissions.
// Format and conventions are described in ../poses.js.

export default {
  rnc: {
    label: 'Rear Naked Choke',
    // What this should look like:
    about: "Rear naked choke. Both seated leaning back, attacker behind with hooks in. One arm wrapped around the neck with the elbow under the chin, that hand on the other biceps, the other hand behind the defender's head. Defender pulling at the choking arm with both hands.",
    top: {
      p: [-0.05, 0.12, -0.14], pu: [0, 1, -0.5], pf: [0, 0.5, 1],
      cu: [0, 1, -0.35], cf: [1, 0.35, 1], hu: [-0.85, 0.5, 0.15], hf: [0.3, 0, 1],
      lh: [0.04, 0.76, -0.26], rh: [0.21, 0.63, -0.04], le: [1, 0.2, 0.4], re: [-0.35, 0.25, 1],
      lf: [0.07, 0.2, 0.54], rf: [-0.1, 0.2, 0.54], lk: [1, 0.7, 0], rk: [-1, 0.7, 0],
    },
    bottom: {
      p: [0, 0.125, 0.28], pu: [0, 1, -1.2], pf: [0, 1.2, 1],
      cu: [0, 1, -0.58], cf: [0, 0.58, 1], hu: [-0.1, 1, -0.5], hf: [0, 0.5, 1],
      lh: [0.14, 0.5, 0.1], rh: [-0.07, 0.51, 0.14], le: [0.6, -1, 0.3], re: [-0.6, -1, 0.3],
      lf: [0.32, 0.07, 0.97], rf: [-0.3, 0.07, 0.88], lk: [0.5, 1, 0], rk: [-0.5, 1, 0],
    },
  },

  armbar: {
    label: 'Armbar',
    // What this should look like:
    about: "Armbar from the top. Attacker lying back at right angles to the defender, hips tight to the shoulder, both legs across the defender's chest and face with knees pinched, hugging the defender's straight arm against the chest, thumb up. Defender flat on the back.",
    top: {
      p: [0.36, 0.14, -0.42], pu: [1, 0.1, 0], pf: [0, 1, 0],
      cu: [1, 0.2, 0], cf: [-0.2, 1, 0], hu: [1, 0.6, 0], hf: [-0.6, 1, 0],
      lh: [0.63, 0.36, -0.35], rh: [0.72, 0.36, -0.53], le: [-0.3, 0.4, 1], re: [-0.3, 0.4, -1],
      lf: [-0.32, 0.13, -0.3], rf: [-0.32, 0.16, -0.66], lk: [0, 1, -0.15], rk: [0, 1, 0.2],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0.15, 1, 0], hu: [0, 0.1, -1], hf: [0.15, 1, 0.1],
      lh: [0.7, 0.34, -0.44], rh: [-0.05, 0.45, -0.3], le: [0, 1, 0], re: [-1, 0, 0.3],
      lf: [0.2, 0.07, 0.55], rf: [-0.2, 0.07, 0.55], lk: [0.15, 1, 0], rk: [-0.15, 1, 0],
    },
  },

  americana: {
    label: 'Americana',
    // What this should look like:
    about: "Americana from mount. Attacker leaning forward and to one side, pinning the defender's wrist to the mat beside the head with the elbow bent upwards (like a stop sign), the other arm threaded under the upper arm in a figure-four. Defender flat on the back.",
    top: {
      p: [0.04, 0.35, -0.1], pu: [0.6, 0.35, -0.75], pf: [0, -0.9, -0.4],
      cu: [0.27, -0.42, -0.96], cf: [0.25, -1, 0.5], hu: [-0.3, 0.2, -1], hf: [0, -1, 0.1],
      lh: [0.33, 0.08, -0.55], rh: [0.33, 0.19, -0.68], le: [0.5, -1, 1], re: [-1, -0.3, -0.3],
      lf: [-0.24, 0.07, 0.18], rf: [0.26, 0.07, 0.18], lk: [-0.5, -0.4, -1], rk: [0.5, -0.4, -1],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [-0.2, 0.15, -1], hf: [-0.2, 1, 0.15],
      lh: [0.36, 0.06, -0.7], rh: [-0.05, 0.33, -0.38], le: [1, 0.6, 0.2], re: [-1, -0.2, 0],
      lf: [0.18, 0.07, 0.56], rf: [-0.18, 0.07, 0.56], lk: [0.15, 1, 0], rk: [-0.15, 1, 0],
    },
  },

  kimura: {
    label: 'Kimura',
    // What this should look like:
    about: "Kimura from side control. Attacker across the chest, figure-four on the far arm: the defender's hand is bent down toward the hip and behind the back, elbow at a right angle. Defender flat on the back, turned slightly.",
    top: {
      p: [0.36, 0.27, -0.38], pu: [-1, 0.38, 0], pf: [0, -1, 0],
      cu: [-1, 0.12, 0.1], cf: [0, -1, 0.2], hu: [-1, 0.45, 0.25], hf: [0.3, -1, 0.2],
      lh: [-0.27, 0.17, -0.22], rh: [-0.26, 0.15, -0.32], le: [-0.3, 0.4, 1], re: [-0.6, -0.7, -0.8],
      lf: [1.1, 0.07, 0.02], rf: [1.1, 0.07, -0.74], lk: [0, -1, 0.15], rk: [0, -1, -0.15],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0.35, 1, 0], hu: [-0.3, 0.2, -1], hf: [-0.3, 1, 0.2],
      lh: [0.36, 0.2, -0.12], rh: [-0.35, 0.13, -0.27], le: [1, 0, 0.3], re: [-1, 1, -0.3],
      lf: [0.18, 0.07, 0.55], rf: [-0.2, 0.07, 0.6], lk: [0.1, 1, 0], rk: [-0.1, 1, 0],
    },
  },

  triangle: {
    label: 'Triangle Choke',
    // What this should look like:
    about: "Triangle choke. Attacker on the back with one leg across the back of the defender's neck and the other leg locked over that ankle, the defender's head and one arm trapped between the thighs; attacker pulls the head down. Defender posture broken, on the knees, one arm inside and one outside.",
    top: {
      p: [0, 0.44, 0.6], pu: [0, 0.25, -1], pf: [0, -1, -0.25],
      cu: [0, 0.1, -1], cf: [0, -1, -0.1], hu: [0, -0.4, -1], hf: [0, -1, 0.4],
      lh: [-0.4, 0.05, 0.05], rh: [-0.12, 0.36, -0.25], le: [-1, 0.3, 0.5], re: [1, -0.5, -0.3],
      lf: [-0.25, 0.07, 0.93], rf: [0.25, 0.07, 0.93], lk: [-0.45, -0.6, -1], rk: [0.45, -0.6, -1],
    },
    bottom: {
      p: [0.1, 0.26, 0.02], pu: [-0.3, -0.45, -1], pf: [0, 1, -0.45],
      cu: [0, -0.1, -1], cf: [0, 1, -0.1], hu: [0, 0.3, -1], hf: [0, 1, 0.3],
      lh: [0.08, 0.58, -0.16], rh: [-0.08, 0.58, -0.16], le: [1, 0.2, 0.3], re: [-1, 0.2, 0.3],
      lf: [0.12, 0.72, 0.42], rf: [0.2, 0.68, 0.08], lk: [1, 0.75, -0.45], rk: [-1, 0.55, -0.5],
    },
  },

  guillotine: {
    label: 'Guillotine',
    // What this should look like:
    about: "Guillotine from closed guard. Defender's head is down beside the attacker's ribs under the armpit. Attacker's arm is wrapped around the neck, hands clasped in front of the throat, legs closed around the waist, back arching. Defender kneeling with hands on the mat.",
    top: {
      p: [0, 0.31, 0.42], pu: [-0.25, 0.4, -1], pf: [0, -1, -0.4],
      cu: [-0.65, -0.35, -1], cf: [0, -1, 0.35], hu: [-0.6, -0.4, -1], hf: [0.2, -1, 0.3],
      lh: [-0.5, 0.05, -0.05], rh: [0.22, 0.05, -0.3], le: [-1, 0.3, 0.5], re: [1, 0.3, 0.3],
      lf: [-0.17, 0.06, 0.52], rf: [0.17, 0.06, 0.52], lk: [-0.35, -0.3, -1], rk: [0.35, -0.3, -1],
    },
    bottom: {
      p: [0, 0.13, 0], pu: [-0.1, 0.1, -1], pf: [0, 1, 0.1],
      cu: [-0.15, 1, -0.35], cf: [0.6, 0.35, 1], hu: [0, 1, -0.1], hf: [-0.2, 0.1, 1],
      lh: [-0.1, 0.27, -0.03], rh: [-0.21, 0.09, -0.06], le: [1, 0.3, 0.6], re: [-1, -0.2, 0.3],
      lf: [-0.05, 0.44, 0.62], rf: [0.05, 0.4, 0.6], lk: [1, 0.4, 0], rk: [-1, 0.4, 0],
    },
  },

  nsChoke: {
    label: 'North-South Choke',
    // What this should look like:
    about: "North-south choke. Attacker chest-down in north-south, shifted to one side, one arm wrapped around the defender's neck with the defender's head tucked under the armpit/ribs, hips sprawled low. Defender flat on the back, hands on the attacker's hips.",
    top: {
      p: [0.2, 0.2, -0.9], pu: [0, 0.3, 1], pf: [0, -1, 0.3],
      cu: [-0.05, 0.1, 1], cf: [0.35, -1, 0.1], hu: [-0.2, -0.2, 1], hf: [0, -1, -0.2],
      lh: [0.12, 0.09, -0.72], rh: [0.03, 0.07, -0.7], le: [1, 0.3, -0.5], re: [-1, -0.15, 0],
      lf: [0.48, 0.07, -1.66], rf: [-0.08, 0.07, -1.7], lk: [0.2, -1, 0], rk: [-0.2, -1, 0],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [0, 1, -0.9], hf: [0, 0.9, 1],
      lh: [0.32, 0.2, -0.8], rh: [-0.05, 0.28, -0.85], le: [1, 0.2, 0], re: [-1, 0.3, 0],
      lf: [0.22, 0.07, 0.5], rf: [-0.14, 0.07, 0.6], lk: [0.15, 1, 0], rk: [-0.15, 1, 0],
    },
  },

  armTriangle: {
    label: 'Arm Triangle',
    // What this should look like:
    about: "Arm triangle. Attacker off to the side of the defender, chest down, head pressed to the mat beside the defender's head, one arm around the back of the neck; the defender's own arm is trapped across the face between the two heads. Attacker's legs sprawled. Defender flat on the back.",
    top: {
      p: [0.46, 0.18, -0.02], pu: [-0.6, 0.1, -0.8], pf: [0, -1, -0.1],
      cu: [-0.33, -0.07, -0.9], cf: [0, -1, 0.08], hu: [-0.4, 0.2, -1], hf: [-0.3, -1, 0],
      lh: [-0.2, 0.1, -0.66], rh: [-0.1, 0.07, -0.72], le: [-1, 0.5, 0.3], re: [0, -1, -0.3],
      lf: [0.8, 0.07, 0.72], rf: [1.2, 0.07, 0.33], lk: [0, -1, 0.2], rk: [0, -1, -0.2],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [-0.3, 0.8, -1], hf: [-0.3, 1, 0.8],
      lh: [-0.22, 0.25, -0.56], rh: [-0.3, 0.2, -0.2], le: [0, 1, -0.3], re: [-1, -0.2, 0.2],
      lf: [0.2, 0.07, 0.55], rf: [-0.2, 0.07, 0.55], lk: [0.15, 1, 0], rk: [-0.15, 1, 0],
    },
  },

  bowAndArrow: {
    label: 'Bow and Arrow Choke',
    // What this should look like:
    about: "Bow and arrow choke. Attacker behind and angled across the defender, one hand gripping the far collar across the throat, the other hand holding the defender's near trouser leg, a leg over the defender's shoulder, leaning back so the defender is stretched like a bow.",
    top: {
      p: [0.12, 0.12, -0.2], pu: [-0.69, 0.57, -0.45], pf: [0.4, 0.6, 0.7],
      cu: [0, 0.72, -0.69], cf: [0.7, 0.74, 0.76], hu: [-0.85, 0.52, -0.08], hf: [0.3, 0.42, 0.9],
      lh: [0.33, 0.42, -0.04], rh: [0.23, 0.615, -0.25], le: [1, 0.2, 0.2], re: [-0.35, 0.65, 0.8],
      lf: [0.32, 0.07, 0.3], rf: [-0.3, 0.56, 0.25], lk: [1, 0.8, 0], rk: [-1, 0.4, -1],
    },
    bottom: {
      p: [0, 0.2, 0.18], pu: [0, 0.74, -0.69], pf: [0, 0.69, 0.74],
      cu: [0, 0.59, -0.81], cf: [0, 0.81, 0.59], hu: [-0.1, 0.6, -0.72], hf: [0, 0.72, 0.6],
      lh: [0.14, 0.572, -0.076], rh: [-0.07, 0.598, -0.045], le: [0.6, -1, 0.3], re: [-0.6, -1, 0.3],
      lf: [0.38, 0.33, 0.38], rf: [-0.25, 0.07, 0.85], lk: [0.2, 1, -0.5], rk: [-0.3, 1, 0],
    },
  },

  collarChoke: {
    label: 'Cross Collar Choke',
    // What this should look like:
    about: "Cross collar choke from mount. Attacker astride, leaning forward low with both hands crossed deep in the collar either side of the neck, elbows flared then dropped, head down beside the defender's. Defender flat on the back pulling at the wrists.",
    top: {
      p: [0, 0.36, -0.12], pu: [0, 0.6, -0.8], pf: [0, -0.8, -0.6],
      cu: [0, 0.03, -1], cf: [0, -1, -0.03], hu: [0.7, -0.55, -0.5], hf: [0, -1, 0.3],
      lh: [0.08, 0.29, -0.53], rh: [-0.08, 0.33, -0.5], le: [-0.3, -0.6, 1], re: [0.3, -0.6, 1],
      lf: [-0.24, 0.07, 0.18], rf: [0.24, 0.07, 0.18], lk: [-0.5, -0.4, -1], rk: [0.5, -0.4, -1],
    },
    bottom: {
      p: [0, 0.11, 0], pu: [0, 0, -1], pf: [0, 1, 0],
      cu: [0, 0.05, -1], cf: [0, 1, 0], hu: [0, 0.3, -1], hf: [0, 1, 0.3],
      lh: [0.26, 0.33, -0.42], rh: [-0.26, 0.33, -0.42], le: [1, -0.3, 0.3], re: [-1, -0.3, 0.3],
      lf: [0.18, 0.07, 0.56], rf: [-0.18, 0.07, 0.56], lk: [0.15, 1, 0], rk: [-0.15, 1, 0],
    },
  },

  ankleLock: {
    label: 'Straight Ankle Lock',
    // What this should look like:
    about: "Straight ankle lock. Both on the mat facing each other. Attacker lying back with the defender's foot trapped under the armpit, forearm under the Achilles, hands clasped, one foot on the defender's hip and knees pinched around the leg, arching back. Defender sitting up, reaching for the attacker.",
    top: {
      p: [0.1, 0.14, 0.5], pu: [0, 0.35, 1], pf: [0, 1, -0.35],
      cu: [0, 0.25, 1], cf: [0, 1, -0.25], hu: [0, 0.6, 1], hf: [0, 1, -0.6],
      lh: [0.2, 0.33, 0.68], rh: [0.25, 0.13, 0.7], le: [-1, 0.5, 0], re: [1, -0.2, -0.3],
      lf: [-0.02, 0.07, 0.2], rf: [0.2, 0.28, 0.12], lk: [-0.2, 1, 0], rk: [0.7, 1, 0],
    },
    bottom: {
      p: [0, 0.13, 0], pu: [0, 0.8, -0.6], pf: [0, 0.6, 0.8],
      cu: [0, 1, 0.1], cf: [0, -0.1, 1], hu: [0, 1, 0.2], hf: [0, -0.2, 1],
      lh: [0.3, 0.05, -0.3], rh: [-0.12, 0.5, 0.15], le: [1, 0.3, -0.5], re: [-1, -0.3, 0],
      lf: [0.3, 0.27, 0.86], rf: [-0.25, 0.07, 0.5], lk: [0.2, 1, 0], rk: [-0.3, 1, 0],
    },
  },

  omoplata: {
    label: 'Omoplata',
    // What this should look like:
    about: "Omoplata. Defender face down. Attacker sitting up beside the defender's shoulder facing the same way as the defender's head, legs over the defender's shoulder and trapped arm, which is bent behind the back; attacker leans forward with an arm over the defender's back.",
    top: {
      p: [0, 0.2, 0.45], pu: [0, -0.05, -1], pf: [0, -1, 0.05],
      cu: [0.1, -0.15, -1], cf: [0, -1, 0.15], hu: [-0.3, -0.2, -1], hf: [0, -1, 0.2],
      lh: [-0.3, 0.05, -0.4], rh: [0.55, 0.3, 0.12], le: [-1, 0.2, 0.3], re: [-0.5, 0.6, 1],
      lf: [-0.2, 0.07, 0.95], rf: [0.2, 0.07, 0.95], lk: [-0.2, -1, -0.5], rk: [0.2, -1, -0.5],
    },
    bottom: {
      p: [0.38, 0.14, -0.05], pu: [-0.25, 1, -0.3], pf: [0, 0.3, -1],
      cu: [-0.4, 0.9, -0.5], cf: [-0.1, -0.5, -1], hu: [-0.3, 1, -0.3], hf: [0, -0.3, -1],
      lh: [-0.15, 0.35, 0.35], rh: [0.6, 0.05, -0.1], le: [-0.3, 0.6, 0.6], re: [1, 0.2, 0.5],
      lf: [-0.4, 0.1, -0.3], rf: [0.32, 0.07, -0.75], lk: [0, 1, 0], rk: [0.3, 1, 0],
    },
  },

  kimuraGuard: {
    label: 'Kimura from Guard',
    // What this should look like:
    about: "Kimura finished from guard. Attacker on the back, hips turned out to the side, a leg over the defender's back to stop the roll, figure-four on the arm with the defender's hand pushed up behind the back toward the shoulder blades. Defender flattened forward, face down.",
    top: {
      p: [0.12, 0.32, 0.34], pu: [0.2, 0, -1], pf: [0, -1, 0],
      cu: [0.3, -0.08, -1], cf: [-0.15, -1, 0.05], hu: [0.9, -0.5, -1], hf: [0.3, -1, -0.3],
      lh: [-0.12, 0.3, 0.1], rh: [0.27, 0.5, -0.04], le: [-1, 0.3, -0.3], re: [0.3, 1, 0.6],
      lf: [-0.16, 0.07, 0.88], rf: [0.42, 0.07, 0.88], lk: [-0.8, -0.37, -0.44], rk: [0.8, -0.37, -0.44],
    },
    bottom: {
      p: [-0.12, 0.14, 0.02], pu: [0.55, 0.15, -1], pf: [0.6, 1, 0.3],
      cu: [0.55, 0.7, -1], cf: [0.9, 0.8, 0.6], hu: [0.5, 0.9, -0.8], hf: [0.8, 0.2, 0.8],
      lh: [0.31, 0.47, -0.12], rh: [0.14, 0.51, -0.08], le: [-0.2, 1, -0.3], re: [-1, 0.6, 0.2],
      lf: [0.12, 0.07, 0.8], rf: [0.38, 0.48, 0.4], lk: [0.3, 0.3, 0], rk: [-0.2, 1, 0.5],
    },
  },
};

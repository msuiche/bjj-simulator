// Technique graph. `role` is who can use it from `from` (top / bottom / any),
// `ends` is the slot the attacker occupies in the destination pose.
// `base` is the success chance between evenly matched, equally fresh fighters.
export const TECHS = [
  // Standing
  { id: 'double_leg', name: 'Double Leg Takedown', from: 'standing', role: 'any', to: 'halfGuard', ends: 'top', base: 0.5, cost: 14, kind: 'takedown' },
  { id: 'osoto', name: 'Osoto Gari', from: 'standing', role: 'any', to: 'sideControl', ends: 'top', base: 0.36, cost: 14, kind: 'takedown' },
  { id: 'arm_drag', name: 'Arm Drag to the Back', from: 'standing', role: 'any', to: 'backControl', ends: 'top', base: 0.24, cost: 13, kind: 'advance' },
  { id: 'pull_guard', name: 'Pull Guard', from: 'standing', role: 'any', to: 'closedGuard', ends: 'bottom', base: 0.9, cost: 6, kind: 'neutral' },

  // Closed guard
  { id: 'open_guard', name: 'Open the Guard', from: 'closedGuard', role: 'top', to: 'openGuard', ends: 'top', base: 0.6, cost: 8, kind: 'neutral' },
  { id: 'stack_pass', name: 'Stack Pass', from: 'closedGuard', role: 'top', to: 'sideControl', ends: 'top', base: 0.32, cost: 16, kind: 'pass' },
  { id: 'stand_up', name: 'Stand Up and Disengage', from: 'closedGuard', role: 'top', to: 'standing', ends: 'top', base: 0.6, cost: 8, kind: 'neutral' },
  { id: 'scissor', name: 'Scissor Sweep', from: 'closedGuard', role: 'bottom', to: 'mount', ends: 'top', base: 0.34, cost: 15, kind: 'sweep' },
  { id: 'guard_back', name: 'Arm Drag to the Back', from: 'closedGuard', role: 'bottom', to: 'backControl', ends: 'top', base: 0.27, cost: 14, kind: 'advance' },
  { id: 'triangle', name: 'Triangle Choke', from: 'closedGuard', role: 'bottom', to: 'triangle', ends: 'bottom', base: 0.3, cost: 16, kind: 'sub' },
  { id: 'guillotine', name: 'Guillotine', from: 'closedGuard', role: 'bottom', to: 'guillotine', ends: 'bottom', base: 0.26, cost: 14, kind: 'sub' },

  // Half guard
  { id: 'knee_slice', name: 'Knee Slice Pass', from: 'halfGuard', role: 'top', to: 'sideControl', ends: 'top', base: 0.48, cost: 12, kind: 'pass' },
  { id: 'half_mount', name: 'Pass Straight to Mount', from: 'halfGuard', role: 'top', to: 'mount', ends: 'top', base: 0.25, cost: 16, kind: 'pass' },
  { id: 'half_recover', name: 'Recover Closed Guard', from: 'halfGuard', role: 'bottom', to: 'closedGuard', ends: 'bottom', base: 0.55, cost: 9, kind: 'escape' },
  { id: 'old_school', name: 'Old School Sweep', from: 'halfGuard', role: 'bottom', to: 'halfGuard', ends: 'top', base: 0.36, cost: 14, kind: 'sweep' },
  { id: 'half_back', name: 'Take the Back', from: 'halfGuard', role: 'bottom', to: 'backControl', ends: 'top', base: 0.24, cost: 15, kind: 'advance' },

  // Side control
  { id: 'kob', name: 'Knee on Belly', from: 'sideControl', role: 'top', to: 'kneeOnBelly', ends: 'top', base: 0.65, cost: 8, kind: 'advance' },
  { id: 'side_mount', name: 'Step Over to Mount', from: 'sideControl', role: 'top', to: 'mount', ends: 'top', base: 0.42, cost: 12, kind: 'advance' },
  { id: 'kimura', name: 'Kimura', from: 'sideControl', role: 'top', to: 'kimura', ends: 'top', base: 0.3, cost: 14, kind: 'sub' },
  { id: 'side_half', name: 'Shrimp to Half Guard', from: 'sideControl', role: 'bottom', to: 'halfGuard', ends: 'bottom', base: 0.5, cost: 10, kind: 'escape' },
  { id: 'side_guard', name: 'Recover Full Guard', from: 'sideControl', role: 'bottom', to: 'closedGuard', ends: 'bottom', base: 0.33, cost: 13, kind: 'escape' },

  // Knee on belly
  { id: 'kob_mount', name: 'Slide to Mount', from: 'kneeOnBelly', role: 'top', to: 'mount', ends: 'top', base: 0.5, cost: 10, kind: 'advance' },
  { id: 'kob_armbar', name: 'Spinning Armbar', from: 'kneeOnBelly', role: 'top', to: 'armbar', ends: 'top', base: 0.28, cost: 15, kind: 'sub' },
  { id: 'kob_side', name: 'Settle to Side Control', from: 'kneeOnBelly', role: 'top', to: 'sideControl', ends: 'top', base: 0.92, cost: 3, kind: 'neutral' },
  { id: 'kob_half', name: 'Shrimp to Half Guard', from: 'kneeOnBelly', role: 'bottom', to: 'halfGuard', ends: 'bottom', base: 0.5, cost: 10, kind: 'escape' },
  { id: 'kob_guard', name: 'Recover Full Guard', from: 'kneeOnBelly', role: 'bottom', to: 'closedGuard', ends: 'bottom', base: 0.36, cost: 12, kind: 'escape' },

  // Mount
  { id: 'mount_armbar', name: 'Armbar', from: 'mount', role: 'top', to: 'armbar', ends: 'top', base: 0.33, cost: 15, kind: 'sub' },
  { id: 'americana', name: 'Americana', from: 'mount', role: 'top', to: 'americana', ends: 'top', base: 0.3, cost: 12, kind: 'sub' },
  { id: 'mount_back', name: 'Take the Back', from: 'mount', role: 'top', to: 'backControl', ends: 'top', base: 0.4, cost: 10, kind: 'advance' },
  { id: 'upa', name: 'Upa (Bridge and Roll)', from: 'mount', role: 'bottom', to: 'closedGuard', ends: 'top', base: 0.33, cost: 14, kind: 'escape', keepFacing: true },
  { id: 'elbow_escape', name: 'Elbow Escape to Half Guard', from: 'mount', role: 'bottom', to: 'halfGuard', ends: 'bottom', base: 0.45, cost: 11, kind: 'escape' },

  // Back control (top = the fighter holding the back)
  { id: 'rnc', name: 'Rear Naked Choke', from: 'backControl', role: 'top', to: 'rnc', ends: 'top', base: 0.36, cost: 14, kind: 'sub' },
  { id: 'back_mount', name: 'Roll Through to Mount', from: 'backControl', role: 'top', to: 'mount', ends: 'top', base: 0.55, cost: 8, kind: 'advance' },
  { id: 'back_escape', name: 'Turn In to Guard', from: 'backControl', role: 'bottom', to: 'closedGuard', ends: 'top', base: 0.35, cost: 13, kind: 'escape' },

  // ----- more options from the original positions -----
  { id: 'snap_down', name: 'Snap Down', from: 'standing', role: 'any', to: 'turtle', ends: 'top', base: 0.42, cost: 11, kind: 'advance' },
  { id: 'hip_bump', name: 'Hip Bump Sweep', from: 'closedGuard', role: 'bottom', to: 'mount', ends: 'top', base: 0.3, cost: 13, kind: 'sweep' },
  { id: 'omoplata', name: 'Omoplata', from: 'closedGuard', role: 'bottom', to: 'omoplata', ends: 'bottom', base: 0.24, cost: 15, kind: 'sub' },
  { id: 'cg_butterfly', name: 'Open to Butterfly Guard', from: 'closedGuard', role: 'bottom', to: 'butterflyGuard', ends: 'bottom', base: 0.85, cost: 4, kind: 'neutral' },
  { id: 'sc_ns', name: 'Walk Around to North-South', from: 'sideControl', role: 'top', to: 'northSouth', ends: 'top', base: 0.72, cost: 6, kind: 'advance' },
  { id: 'arm_triangle', name: 'Arm Triangle', from: 'sideControl', role: 'top', to: 'armTriangle', ends: 'top', base: 0.28, cost: 14, kind: 'sub' },
  { id: 'sc_turtle', name: 'Turn to Turtle', from: 'sideControl', role: 'bottom', to: 'turtle', ends: 'bottom', base: 0.6, cost: 8, kind: 'escape' },
  { id: 'collar_choke', name: 'Cross Collar Choke', from: 'mount', role: 'top', to: 'collarChoke', ends: 'top', base: 0.3, cost: 13, kind: 'sub' },
  { id: 'mount_triangle', name: 'Arm Triangle', from: 'mount', role: 'top', to: 'armTriangle', ends: 'top', base: 0.26, cost: 14, kind: 'sub' },
  { id: 'bow_arrow', name: 'Bow and Arrow Choke', from: 'backControl', role: 'top', to: 'bowAndArrow', ends: 'top', base: 0.32, cost: 15, kind: 'sub' },

  // ----- open guard -----
  { id: 'torreando', name: 'Torreando Pass', from: 'openGuard', role: 'top', to: 'sideControl', ends: 'top', base: 0.42, cost: 12, kind: 'pass' },
  { id: 'og_knee_cut', name: 'Knee Cut to Half Guard', from: 'openGuard', role: 'top', to: 'halfGuard', ends: 'top', base: 0.6, cost: 9, kind: 'advance' },
  { id: 'leg_drag', name: 'Leg Drag to Knee on Belly', from: 'openGuard', role: 'top', to: 'kneeOnBelly', ends: 'top', base: 0.3, cost: 14, kind: 'pass' },
  { id: 'ankle_lock', name: 'Straight Ankle Lock', from: 'openGuard', role: 'top', to: 'ankleLock', ends: 'top', base: 0.26, cost: 13, kind: 'sub' },
  { id: 'og_back_away', name: 'Back Away to the Feet', from: 'openGuard', role: 'top', to: 'standing', ends: 'top', base: 0.85, cost: 4, kind: 'neutral' },
  { id: 'tripod', name: 'Tripod Sweep', from: 'openGuard', role: 'bottom', to: 'openGuard', ends: 'top', base: 0.36, cost: 12, kind: 'sweep' },
  { id: 'og_triangle', name: 'Triangle Choke', from: 'openGuard', role: 'bottom', to: 'triangle', ends: 'bottom', base: 0.26, cost: 16, kind: 'sub' },
  { id: 'og_close', name: 'Close the Guard', from: 'openGuard', role: 'bottom', to: 'closedGuard', ends: 'bottom', base: 0.62, cost: 6, kind: 'neutral' },
  { id: 'og_butterfly', name: 'Sit Up to Butterfly', from: 'openGuard', role: 'bottom', to: 'butterflyGuard', ends: 'bottom', base: 0.7, cost: 6, kind: 'neutral' },
  { id: 'tech_standup', name: 'Technical Stand-Up', from: 'openGuard', role: 'bottom', to: 'standing', ends: 'top', base: 0.6, cost: 8, kind: 'neutral' },

  // ----- butterfly guard -----
  { id: 'bf_smash', name: 'Smash Pass to Half Guard', from: 'butterflyGuard', role: 'top', to: 'halfGuard', ends: 'top', base: 0.5, cost: 10, kind: 'advance' },
  { id: 'body_lock', name: 'Body Lock Pass', from: 'butterflyGuard', role: 'top', to: 'sideControl', ends: 'top', base: 0.36, cost: 14, kind: 'pass' },
  { id: 'bf_back_away', name: 'Back Away to the Feet', from: 'butterflyGuard', role: 'top', to: 'standing', ends: 'top', base: 0.85, cost: 4, kind: 'neutral' },
  { id: 'butterfly_sweep', name: 'Butterfly Sweep', from: 'butterflyGuard', role: 'bottom', to: 'mount', ends: 'top', base: 0.36, cost: 14, kind: 'sweep' },
  { id: 'bf_drag', name: 'Arm Drag to the Back', from: 'butterflyGuard', role: 'bottom', to: 'backControl', ends: 'top', base: 0.3, cost: 13, kind: 'advance' },
  { id: 'bf_guillotine', name: 'Guillotine', from: 'butterflyGuard', role: 'bottom', to: 'guillotine', ends: 'bottom', base: 0.24, cost: 14, kind: 'sub' },
  { id: 'bf_close', name: 'Pull to Closed Guard', from: 'butterflyGuard', role: 'bottom', to: 'closedGuard', ends: 'bottom', base: 0.7, cost: 5, kind: 'neutral' },

  // ----- north-south -----
  { id: 'ns_choke', name: 'North-South Choke', from: 'northSouth', role: 'top', to: 'nsChoke', ends: 'top', base: 0.3, cost: 14, kind: 'sub' },
  { id: 'ns_kimura', name: 'Kimura', from: 'northSouth', role: 'top', to: 'kimura', ends: 'top', base: 0.28, cost: 14, kind: 'sub' },
  { id: 'ns_side', name: 'Return to Side Control', from: 'northSouth', role: 'top', to: 'sideControl', ends: 'top', base: 0.92, cost: 3, kind: 'neutral' },
  { id: 'ns_guard', name: 'Spin Under to Guard', from: 'northSouth', role: 'bottom', to: 'openGuard', ends: 'bottom', base: 0.36, cost: 12, kind: 'escape' },
  { id: 'ns_turtle', name: 'Roll to Turtle', from: 'northSouth', role: 'bottom', to: 'turtle', ends: 'bottom', base: 0.5, cost: 9, kind: 'escape' },

  // ----- turtle (top = the fighter attacking the turtle) -----
  { id: 'turtle_back', name: 'Hooks In, Take the Back', from: 'turtle', role: 'top', to: 'backControl', ends: 'top', base: 0.5, cost: 10, kind: 'advance' },
  { id: 'turtle_side', name: 'Flatten to Side Control', from: 'turtle', role: 'top', to: 'sideControl', ends: 'top', base: 0.5, cost: 9, kind: 'advance' },
  { id: 'turtle_guard', name: 'Sit Through to Guard', from: 'turtle', role: 'bottom', to: 'openGuard', ends: 'bottom', base: 0.5, cost: 9, kind: 'escape' },
  { id: 'turtle_stand', name: 'Stand Up', from: 'turtle', role: 'bottom', to: 'standing', ends: 'top', base: 0.4, cost: 10, kind: 'escape' },
  { id: 'sit_out', name: 'Sit-Out Reversal', from: 'turtle', role: 'bottom', to: 'turtle', ends: 'top', base: 0.28, cost: 13, kind: 'escape' },

  // ----- kimura grip: the figure-four held from guard, and everything it opens up -----
  { id: 'kimura_grip', name: 'Kimura Grip', from: 'closedGuard', role: 'bottom', to: 'kimuraGrip', ends: 'bottom', base: 0.5, cost: 8, kind: 'advance' },
  { id: 'hg_kimura_grip', name: 'Kimura Grip', from: 'halfGuard', role: 'bottom', to: 'kimuraGrip', ends: 'bottom', base: 0.42, cost: 9, kind: 'advance' },
  { id: 'bf_kimura_grip', name: 'Kimura Grip', from: 'butterflyGuard', role: 'bottom', to: 'kimuraGrip', ends: 'bottom', base: 0.46, cost: 8, kind: 'advance' },
  { id: 'kimura_finish', name: 'Finish the Kimura', from: 'kimuraGrip', role: 'bottom', to: 'kimuraGuard', ends: 'bottom', base: 0.36, cost: 12, kind: 'sub' },
  { id: 'kimura_sweep', name: 'Kimura Sweep', from: 'kimuraGrip', role: 'bottom', to: 'mount', ends: 'top', base: 0.42, cost: 12, kind: 'sweep' },
  { id: 'kimura_back', name: 'Kimura to the Back', from: 'kimuraGrip', role: 'bottom', to: 'backControl', ends: 'top', base: 0.34, cost: 13, kind: 'advance' },
  { id: 'kimura_guillotine', name: 'Switch to Guillotine', from: 'kimuraGrip', role: 'bottom', to: 'guillotine', ends: 'bottom', base: 0.32, cost: 12, kind: 'sub' },
  { id: 'kimura_triangle', name: 'Switch to Triangle', from: 'kimuraGrip', role: 'bottom', to: 'triangle', ends: 'bottom', base: 0.3, cost: 14, kind: 'sub' },
  { id: 'kimura_release', name: 'Let Go and Close the Guard', from: 'kimuraGrip', role: 'bottom', to: 'closedGuard', ends: 'bottom', base: 0.92, cost: 2, kind: 'neutral' },
  { id: 'kg_strip', name: 'Posture and Strip the Grip', from: 'kimuraGrip', role: 'top', to: 'closedGuard', ends: 'top', base: 0.5, cost: 9, kind: 'escape' },
  { id: 'kg_pass', name: 'Drive Through and Pass', from: 'kimuraGrip', role: 'top', to: 'sideControl', ends: 'top', base: 0.22, cost: 14, kind: 'pass' },

  // ----- octopus guard -----
  { id: 'hg_octopus', name: 'Sit Up to Octopus Guard', from: 'halfGuard', role: 'bottom', to: 'octopusGuard', ends: 'bottom', base: 0.5, cost: 9, kind: 'advance' },
  { id: 'bf_octopus', name: 'Scoot to Octopus Guard', from: 'butterflyGuard', role: 'bottom', to: 'octopusGuard', ends: 'bottom', base: 0.5, cost: 8, kind: 'advance' },
  { id: 'oct_sweep', name: 'Octopus Sweep', from: 'octopusGuard', role: 'bottom', to: 'sideControl', ends: 'top', base: 0.4, cost: 12, kind: 'sweep' },
  { id: 'oct_back', name: 'Climb to the Back', from: 'octopusGuard', role: 'bottom', to: 'backControl', ends: 'top', base: 0.36, cost: 13, kind: 'advance' },
  { id: 'oct_kimura', name: 'Kimura Grip', from: 'octopusGuard', role: 'bottom', to: 'kimuraGrip', ends: 'bottom', base: 0.46, cost: 8, kind: 'advance' },
  { id: 'oct_half', name: 'Lie Back to Half Guard', from: 'octopusGuard', role: 'bottom', to: 'halfGuard', ends: 'bottom', base: 0.92, cost: 2, kind: 'neutral' },
  { id: 'oct_flatten', name: 'Whizzer and Flatten', from: 'octopusGuard', role: 'top', to: 'halfGuard', ends: 'top', base: 0.5, cost: 9, kind: 'escape' },
  { id: 'oct_pass', name: 'Backstep Pass', from: 'octopusGuard', role: 'top', to: 'sideControl', ends: 'top', base: 0.3, cost: 13, kind: 'pass' },

  // ----- more from butterfly -----
  { id: 'bf_hook_back', name: 'Hook Sweep to the Back', from: 'butterflyGuard', role: 'bottom', to: 'backControl', ends: 'top', base: 0.26, cost: 14, kind: 'advance' },
  { id: 'bf_open', name: 'Lie Back to Open Guard', from: 'butterflyGuard', role: 'bottom', to: 'openGuard', ends: 'bottom', base: 0.9, cost: 3, kind: 'neutral' },
];

// Where a failed submission ends up. `prev` returns to the position it was
// launched from; otherwise the named position with the given fighter on top.
export const SUBS = {
  armbar: { escape: { to: 'closedGuard', top: 'defender' } },
  americana: { escape: 'prev' },
  kimura: { escape: 'prev' },
  rnc: { escape: 'prev' },
  triangle: { escape: 'prev' },
  guillotine: { escape: 'prev' },
  armTriangle: { escape: 'prev' },
  bowAndArrow: { escape: 'prev' },
  collarChoke: { escape: 'prev' },
  ankleLock: { escape: 'prev' },
  omoplata: { escape: 'prev' },
  nsChoke: { escape: 'prev' },
  kimuraGuard: { escape: { to: 'closedGuard', top: 'defender' } },
};

export const GUARDS = ['closedGuard', 'halfGuard', 'openGuard', 'butterflyGuard', 'kimuraGrip', 'octopusGuard'];
// Guards where the bottom fighter is the one on the attack.
export const BOTTOM_HELD = ['kimuraGrip', 'octopusGuard'];
export const DOMINANT = ['sideControl', 'kneeOnBelly', 'mount', 'backControl', 'northSouth', 'turtle'];
// Positions that count as having passed the guard.
export const PASSED = ['sideControl', 'kneeOnBelly', 'mount', 'northSouth'];
export const REST = { id: 'rest', name: 'Breathe and Base', cost: 0, kind: 'rest' };

// How each technique unfolds: three captions (set-up, key movement, finish)
// and the in-between key poses it passes through. `from` poses are laid out
// in the starting position's frame, `to` poses in the destination's.
const via = (id, extra = {}) => ({ id, frame: 'from', ...extra });
const FLOW = {
  double_leg: { say: ['Change levels', 'Shoot in on the legs', 'Drive them to the mat'], via: [via('shot')] },
  osoto: { say: ['Break their balance', 'Reap the leg', 'Follow them down'], via: [via('reap')] },
  arm_drag: { say: ['Drag the arm across', 'Step behind', 'Sit them down, hooks in'], via: [via('dragSide', { say: 0 }), via('standBack')] },
  pull_guard: { say: ['Take grips', 'Sit and pull', 'Close the guard'], via: [via('sitGuard')] },

  open_guard: { say: ['Posture up', 'Break the ankles open', 'Stand up in their open guard'], via: [via('guardOpen')] },
  stack_pass: { say: ['Posture up', 'Stack the hips', 'Clear the legs'], via: [via('guardOpen', { say: 0 }), via('stack')] },
  stand_up: { say: ['Posture up', 'Break the guard', 'Back to the feet'], via: [via('guardOpen')] },
  scissor: { say: ['Break their posture', 'Scissor the legs', 'Come up into mount'], via: [via('scissor')] },
  guard_back: { say: ['Drag the arm across', 'Hip out and climb', 'Take the back'], via: [via('guardDrag')] },
  triangle: { say: ['Control one arm', 'Shoot the leg over the shoulder', 'Lock the triangle'] },
  guillotine: { say: ['Snap the head down', 'Wrap the neck', 'Close the guard and squeeze'] },

  knee_slice: { say: ['Win the underhook', 'Slice the knee across', 'Free the foot'], via: [via('kneeSlice')] },
  half_mount: { say: ['Flatten them out', 'Slide the knee over', 'Free the foot into mount'], via: [via('kneeSlice')] },
  half_recover: { say: ['Frame on the shoulder', 'Shrimp the hips out', 'Close the guard'] },
  old_school: { say: ['Dig the underhook', 'Come up to the knees', 'Drive them over'], via: [via('dogfight')] },
  half_back: { say: ['Dig the underhook', 'Duck out the back door', 'Hooks in'], via: [via('dogfight')] },

  kob: { say: ['Post on the chest', 'Pop up', 'Knee on the belly'] },
  side_mount: { say: ['Pin the hips', 'Step the leg over', 'Settle the mount'], via: [via('stepOver')] },
  kimura: { say: ['Isolate the far arm', 'Figure-four grip', 'Crank it behind the back'] },
  side_half: { say: ['Frame on the neck and hip', 'Shrimp the hips out', 'Catch a leg'], via: [via('shrimp')] },
  side_guard: { say: ['Frame on the neck and hip', 'Shrimp the hips out', 'Square up and close'], via: [via('shrimp')] },

  kob_mount: { say: ['Grip the collar', 'Slide the knee across', 'Settle the mount'], via: [via('stepOver')] },
  kob_armbar: { say: ['Pull the near arm', 'Spin over the head', 'Sit back and extend'] },
  kob_side: { say: ['Lower the hips', 'Drop the weight', 'Chest to chest'] },
  kob_half: { say: ['Push the knee', 'Shrimp the hips out', 'Catch a leg'] },
  kob_guard: { say: ['Push the knee', 'Shrimp the hips out', 'Square up and close'] },

  mount_armbar: { say: ['Pin the arm to the chest', 'Step over the head', 'Sit back and extend'], via: [via('sMount')] },
  americana: { say: ['Pin the wrist to the mat', 'Thread the figure-four', 'Paint the mat'] },
  mount_back: { say: ['Make them turn', 'Chest to their back', 'Hooks in'], via: [via('turnAway')] },
  upa: { say: ['Trap an arm and a foot', 'Bridge hard', 'Roll up on top'], via: [via('bridge')] },
  elbow_escape: { say: ['Frame on the hips', 'Shrimp and free a knee', 'Catch half guard'], via: [via('elbowKnee')] },

  rnc: { say: ['Win the hand fight', 'Slide under the chin', 'Lock it and squeeze'] },
  back_mount: { say: ['Follow the turn', 'Step over', 'Settle the mount'] },
  snap_down: { say: ['Collar tie', 'Snap the head down', 'Sprawl on top'], via: [via('snapDown')] },
  hip_bump: { say: ['Sit up into them', 'Bump the hips through', 'Roll up into mount'], via: [via('hipBump')] },
  omoplata: { say: ['Overhook the arm', 'Swing the leg over the shoulder', 'Sit up and lean forward'] },
  cg_butterfly: { say: ['Open the ankles', 'Sit up', 'Hooks inside the thighs'] },
  sc_ns: { say: ['Keep the chest heavy', 'Walk around the head', 'Settle north-south'] },
  arm_triangle: { say: ['Push the arm across the face', 'Drop the head beside theirs', 'Squeeze and walk to the side'] },
  sc_turtle: { say: ['Frame and bridge', 'Turn to the knees', 'Tuck the elbows'] },
  collar_choke: { say: ['First hand deep in the collar', 'Cross the second hand', 'Drop the elbows and squeeze'] },
  mount_triangle: { say: ['Push the arm across the face', 'Drop the head beside theirs', 'Dismount and squeeze'] },
  bow_arrow: { say: ['Grip the far collar', 'Catch the leg', 'Lean back and pull'] },
  torreando: { say: ['Grip both knees', 'Throw the legs aside', 'Drop the chest to side control'], via: [via('torreando')] },
  og_knee_cut: { say: ['Step between the legs', 'Cut the knee across', 'Settle in half guard'] },
  leg_drag: { say: ['Grip the ankle', 'Drag the leg across', 'Knee on the belly'], via: [via('torreando')] },
  ankle_lock: { say: ['Trap the foot under the armpit', 'Sit back', 'Arch and extend'] },
  og_back_away: { say: ['Clear the grips', 'Step back', 'Reset on the feet'] },
  tripod: { say: ['Hook an ankle, foot on the hip', 'Push and pull', 'Come up on top'], via: [via('tripodSweep')] },
  og_triangle: { say: ['Control one arm', 'Shoot the leg over the shoulder', 'Lock the triangle'] },
  og_close: { say: ['Pull them in', 'Wrap the legs', 'Lock the ankles'] },
  og_butterfly: { say: ['Sit up', 'Scoot in', 'Hooks inside the thighs'] },
  tech_standup: { say: ['Post a hand and a foot', 'Swing the leg under', 'Stand up in base'] },
  bf_smash: { say: ['Drive the knees together', 'Smash to one side', 'Settle in half guard'] },
  body_lock: { say: ['Lock the hands around the waist', 'Flatten them out', 'Walk around the legs'] },
  bf_back_away: { say: ['Clear the hooks', 'Step back', 'Reset on the feet'] },
  butterfly_sweep: { say: ['Underhook and overhook', 'Fall to the hip and lift', 'Follow up into mount'], via: [via('butterflyLift')] },
  bf_drag: { say: ['Drag the arm across', 'Scoot behind', 'Take the back'], via: [via('guardDrag')] },
  bf_guillotine: { say: ['Snap the head down', 'Wrap the neck', 'Fall back and squeeze'] },
  bf_close: { say: ['Pull them in', 'Wrap the legs', 'Lock the ankles'] },
  ns_choke: { say: ['Slide the arm under the neck', 'Drop the shoulder', 'Sprawl and squeeze'] },
  ns_kimura: { say: ['Isolate the far arm', 'Figure-four grip', 'Step over the head and crank'] },
  ns_side: { say: ['Stay heavy', 'Walk back around', 'Chest to chest'] },
  ns_guard: { say: ['Frame on the hips', 'Swing the legs under', 'Recover guard'] },
  ns_turtle: { say: ['Bridge and turn', 'Roll to the knees', 'Tuck the elbows'] },
  turtle_back: { say: ['Seatbelt grip', 'Roll them over a shoulder', 'Hooks in'] },
  turtle_side: { say: ['Block the far arm', 'Drive them flat', 'Settle side control'] },
  turtle_guard: { say: ['Post a hand', 'Sit through', 'Face them in guard'] },
  turtle_stand: { say: ['Peel the grip', 'Step a foot up', 'Stand and turn'] },
  sit_out: { say: ['Trap the arm', 'Sit out and turn', 'Come up behind them'] },
  back_escape: { say: ['Fight the hands', 'Slide the shoulders to the mat', 'Turn in to guard'], via: [via('backSlide')] },
  kimura_grip: { say: ['Control the wrist', 'Sit up over the shoulder', 'Lock the figure-four'] },
  hg_kimura_grip: { say: ['Control the wrist', 'Sit up over the shoulder', 'Lock the figure-four'] },
  bf_kimura_grip: { say: ['Control the wrist', 'Reach over the shoulder', 'Lock the figure-four'] },
  kimura_finish: { say: ['Hip out to the side', 'Throw a leg over the back', 'Crank the arm behind them'] },
  kimura_sweep: { say: ['Keep the grip', 'Bump the hips into them', 'Roll up into mount'], via: [via('hipBump')] },
  kimura_back: { say: ['Pull the arm across', 'Hip out and climb', 'Take the back'], via: [via('guardDrag')] },
  kimura_guillotine: { say: ['They pull the arm free', 'Wrap the exposed neck', 'Fall back and squeeze'] },
  kimura_triangle: { say: ['They posture to defend', 'Shoot the leg over the shoulder', 'Lock the triangle'] },
  kimura_release: { say: ['Release the grip', 'Lie back', 'Lock the ankles'] },
  kg_strip: { say: ['Grab your own belt', 'Posture up', 'Pull the arm free'] },
  kg_pass: { say: ['Clasp the hands', 'Drive the weight forward', 'Step around the legs'] },
  hg_octopus: { say: ['Frame and sit up', 'Reach over their back', 'Head behind the armpit'] },
  bf_octopus: { say: ['Scoot to the side', 'Reach over their back', 'Head behind the armpit'] },
  oct_sweep: { say: ['Grip the far lat', 'Drive into them', 'Come up on top'], via: [via('dogfight')] },
  oct_back: { say: ['Grip the far lat', 'Swing behind them', 'Hooks in'], via: [via('dogfight')] },
  oct_kimura: { say: ['Trap the near arm', 'Reach over the shoulder', 'Lock the figure-four'] },
  oct_half: { say: ['Release the back', 'Lie back', 'Lock the half guard'] },
  oct_flatten: { say: ['Whizzer the arm', 'Drive the shoulder down', 'Flatten them to half guard'] },
  oct_pass: { say: ['Whizzer the arm', 'Backstep over the legs', 'Settle side control'], via: [via('kneeSlice')] },
  bf_hook_back: { say: ['Lift with the hook', 'Turn them as they post', 'Slide to the back'], via: [via('butterflyLift')] },
  bf_open: { say: ['Release the underhooks', 'Lie back', 'Feet on the hips'] },
};
for (const t of TECHS) Object.assign(t, { say: ['Set up', 'Move', 'Finish'], via: [] }, FLOW[t.id]);

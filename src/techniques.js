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
  { id: 'open_guard', name: 'Open the Guard', from: 'closedGuard', role: 'top', to: 'halfGuard', ends: 'top', base: 0.55, cost: 10, kind: 'advance' },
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
  { id: 'upa', name: 'Upa (Bridge and Roll)', from: 'mount', role: 'bottom', to: 'closedGuard', ends: 'top', base: 0.33, cost: 14, kind: 'escape' },
  { id: 'elbow_escape', name: 'Elbow Escape to Half Guard', from: 'mount', role: 'bottom', to: 'halfGuard', ends: 'bottom', base: 0.45, cost: 11, kind: 'escape' },

  // Back control (top = the fighter holding the back)
  { id: 'rnc', name: 'Rear Naked Choke', from: 'backControl', role: 'top', to: 'rnc', ends: 'top', base: 0.36, cost: 14, kind: 'sub' },
  { id: 'back_mount', name: 'Roll Through to Mount', from: 'backControl', role: 'top', to: 'mount', ends: 'top', base: 0.55, cost: 8, kind: 'advance' },
  { id: 'back_escape', name: 'Turn In to Guard', from: 'backControl', role: 'bottom', to: 'closedGuard', ends: 'top', base: 0.35, cost: 13, kind: 'escape' },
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
};

export const GUARDS = ['closedGuard', 'halfGuard'];
export const DOMINANT = ['sideControl', 'kneeOnBelly', 'mount', 'backControl'];
export const REST = { id: 'rest', name: 'Breathe and Base', cost: 0, kind: 'rest' };

// How each technique unfolds: three captions (set-up, key movement, finish)
// and the in-between key poses it passes through. `from` poses are laid out
// in the starting position's frame, `to` poses in the destination's.
const via = (id, extra = {}) => ({ id, frame: 'from', ...extra });
const FLOW = {
  double_leg: { say: ['Change levels', 'Shoot in on the legs', 'Drive them to the mat'], via: [via('shot')] },
  osoto: { say: ['Break their balance', 'Reap the leg', 'Follow them down'], via: [via('reap')] },
  arm_drag: { say: ['Drag the arm across', 'Step behind', 'Sit them down, hooks in'], via: [via('standBack')] },
  pull_guard: { say: ['Take grips', 'Sit and pull', 'Close the guard'], via: [via('sitGuard')] },

  open_guard: { say: ['Posture up', 'Break the ankles open', 'Settle into half guard'], via: [via('guardOpen')] },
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
  side_mount: { say: ['Pin the hips', 'Step the leg over', 'Settle the mount'] },
  kimura: { say: ['Isolate the far arm', 'Figure-four grip', 'Crank it behind the back'] },
  side_half: { say: ['Frame on the neck and hip', 'Shrimp the hips out', 'Catch a leg'], via: [via('shrimp')] },
  side_guard: { say: ['Frame on the neck and hip', 'Shrimp the hips out', 'Square up and close'], via: [via('shrimp')] },

  kob_mount: { say: ['Grip the collar', 'Slide the knee across', 'Settle the mount'] },
  kob_armbar: { say: ['Pull the near arm', 'Spin over the head', 'Sit back and extend'] },
  kob_side: { say: ['Lower the hips', 'Drop the weight', 'Chest to chest'] },
  kob_half: { say: ['Push the knee', 'Shrimp the hips out', 'Catch a leg'] },
  kob_guard: { say: ['Push the knee', 'Shrimp the hips out', 'Square up and close'] },

  mount_armbar: { say: ['Pin the arm to the chest', 'Step over the head', 'Sit back and extend'], via: [via('sMount')] },
  americana: { say: ['Pin the wrist to the mat', 'Thread the figure-four', 'Paint the mat'] },
  mount_back: { say: ['Make them turn', 'Chest to their back', 'Hooks in'], via: [via('turnAway')] },
  upa: { say: ['Trap an arm and a foot', 'Bridge hard', 'Roll up on top'], via: [via('bridge')] },
  elbow_escape: { say: ['Frame on the hips', 'Shrimp and free a knee', 'Catch half guard'] },

  rnc: { say: ['Win the hand fight', 'Slide under the chin', 'Lock it and squeeze'] },
  back_mount: { say: ['Follow the turn', 'Step over', 'Settle the mount'] },
  back_escape: { say: ['Fight the hands', 'Slide the shoulders to the mat', 'Turn in to guard'] },
};
for (const t of TECHS) Object.assign(t, { say: ['Set up', 'Move', 'Finish'], via: [] }, FLOW[t.id]);

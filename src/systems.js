import { TECHS } from './techniques.js';

// The techniques grouped into systems: a goal, and the stages that lead to it.
//
// How the systems are organised (what the stages are, which techniques belong
// together, what to do when a step fails) follows the way instructional courses
// lay the material out: it was drawn up after surveying the chapter lists of
// about 1,500 courses in the BJJ Fanatics catalogue. The wording here is
// original, and nothing from those courses is reproduced. `study` points to
// the catalogue section where each topic is taught in depth.
const shop = (handle) => `https://bjjfanatics.com/collections/${handle}`;

export const SYSTEMS = [
  {
    id: 'takedowns',
    name: 'Feet to floor',
    idea: 'Every match starts standing, and whoever chooses how it goes to the mat starts ahead. Attack the legs, attack the head, or get behind them; each one sets up the others.',
    study: shop('takedowns'),
    stages: [
      { name: 'Attack the legs', techs: ['single_leg', 'double_leg'] },
      { name: 'Attack the upper body', techs: ['osoto', 'snap_down'] },
      { name: 'Get behind them', techs: ['arm_drag'] },
      { name: 'Choose the bottom', techs: ['pull_guard'] },
    ],
  },
  {
    id: 'frontHeadlock',
    name: 'Front headlock',
    idea: 'Whenever their head drops below yours, wrap it. From there you threaten a strangle and a trip behind them at once: defending the neck gives up the back, and defending the back exposes the neck.',
    study: shop('submissions'),
    stages: [
      { name: 'Get the head', techs: ['snap_down', 'turtle_fhl', 'bf_heist'] },
      { name: 'Strangle', techs: ['fhl_guillotine', 'fhl_darce'] },
      { name: 'Or go behind', techs: ['fhl_go_behind', 'fhl_turtle'] },
      { name: 'When you are the one caught', techs: ['fhl_guard', 'fhl_stand', 'fhl_single'] },
    ],
  },
  {
    id: 'closedGuard',
    name: 'Closed guard',
    idea: 'Break their posture first; nothing works against an upright opponent. Then get an angle. Sweeps, arm attacks and strangles all start from the same broken posture, so each defence opens the next attack.',
    study: shop('guard'),
    stages: [
      { name: 'Sweep', techs: ['scissor', 'hip_bump', 'flower'] },
      { name: 'Attack an arm', techs: ['cg_armbar', 'kimura_grip', 'omoplata'] },
      { name: 'Attack the neck', techs: ['triangle', 'guillotine'] },
      { name: 'Get behind them', techs: ['guard_back'] },
      { name: 'Change guards', techs: ['cg_butterfly'] },
    ],
  },
  {
    id: 'kimura',
    name: 'Kimura',
    idea: 'The figure-four grip is a handle, not just a shoulder lock. Holding it you can finish, sweep or take the back, and every way they defend the lock hands you another attack.',
    study: shop('submissions'),
    stages: [
      { name: 'Get the grip', techs: ['kimura_grip', 'hg_kimura_grip', 'ks_kimura', 'bf_kimura_grip', 'oct_kimura'] },
      { name: 'Use the grip', techs: ['kimura_finish', 'kimura_sweep', 'kimura_back'] },
      { name: 'When they defend', techs: ['kimura_armbar', 'kimura_triangle', 'kimura_guillotine'] },
      { name: 'From the top', techs: ['kimura', 'ns_kimura', 'hg_kimura'] },
      { name: 'When you are the one caught', techs: ['kg_strip', 'kg_pass'] },
    ],
  },
  {
    id: 'triangles',
    name: 'Triangles',
    idea: 'One arm in, one arm out. Any time their arms are split by your legs, a triangle is there, from underneath or from on top, and the armbar and omoplata are one hip movement away.',
    study: shop('submissions'),
    stages: [
      { name: 'From guard', techs: ['triangle', 'og_triangle', 'kimura_triangle'] },
      { name: 'From on top', techs: ['mount_sankaku'] },
      { name: 'Its neighbours', techs: ['cg_armbar', 'omoplata'] },
    ],
  },
  {
    id: 'armbars',
    name: 'Armbars',
    idea: 'The same lock from every position: control the arm above the elbow, get perpendicular, get your hips under the elbow. Only the entry changes.',
    study: shop('submissions'),
    stages: [
      { name: 'From guard', techs: ['cg_armbar', 'kimura_armbar'] },
      { name: 'From the pins', techs: ['mount_armbar', 'sc_armbar', 'kob_armbar'] },
      { name: 'From the back', techs: ['back_armbar'] },
    ],
  },
  {
    id: 'butterfly',
    name: 'Butterfly guard',
    idea: 'Sit up, get your hooks inside their thighs and stay chest to chest. Lift them one way to sweep; when they base against the lift, drag an arm and get behind them, or slide under into their legs.',
    study: shop('guard'),
    stages: [
      { name: 'Get there', techs: ['cg_butterfly', 'og_butterfly', 'ks_butterfly'] },
      { name: 'Lift and sweep', techs: ['butterfly_sweep', 'bf_hook_back'] },
      { name: 'Drag and heist', techs: ['bf_drag', 'bf_heist'] },
      { name: 'Into other systems', techs: ['bf_ashi', 'bf_kimura_grip', 'bf_octopus', 'bf_guillotine'] },
      { name: 'Passing it', techs: ['bf_smash', 'body_lock'] },
    ],
  },
  {
    id: 'halfGuard',
    name: 'Half guard',
    idea: 'Never lie flat. Build a knee shield to make space, then go one of three ways: under them with an underhook, over their back, or down into their legs.',
    study: shop('guard'),
    stages: [
      { name: 'Make space', techs: ['hg_knee_shield'] },
      { name: 'Underhook and come up', techs: ['ks_sweep', 'old_school', 'half_back', 'ks_back'] },
      { name: 'Over the back', techs: ['hg_octopus', 'oct_sweep', 'oct_back'] },
      { name: 'Into the legs', techs: ['ks_ashi', 'hg_ashi'] },
      { name: 'Attack the arm', techs: ['ks_kimura', 'hg_kimura_grip'] },
      { name: 'Recover a full guard', techs: ['half_recover', 'ks_butterfly'] },
    ],
  },
  {
    id: 'openGuard',
    name: 'Open guard and de la Riva',
    idea: 'Against a standing opponent, connect your feet to their hips and legs before they connect to you. Hook a leg to break their balance, then sweep, spin behind them or enter their legs.',
    study: shop('guard'),
    stages: [
      { name: 'Hook the leg', techs: ['og_dlr'] },
      { name: 'Sweep', techs: ['tripod', 'dlr_sweep'] },
      { name: 'Spin to the back', techs: ['berimbolo'] },
      { name: 'Into the legs', techs: ['og_ashi', 'dlr_ashi'] },
      { name: 'Other options', techs: ['og_triangle', 'og_butterfly', 'tech_standup'] },
    ],
  },
  {
    id: 'legLocks',
    name: 'Leg locks',
    idea: 'Control the leg before you attack the foot: knees pinched above their knee, their hip pinned by your feet. From that entanglement the ankle lock and heel hook work as a pair, and a failed lock still gives you a sweep.',
    study: shop('submissions'),
    stages: [
      { name: 'Enter from guard', techs: ['og_ashi', 'dlr_ashi', 'bf_ashi', 'ks_ashi', 'hg_ashi'] },
      { name: 'Enter from elsewhere', techs: ['kip_escape', 'sc_ashi', 'ankle_lock'] },
      { name: 'Break', techs: ['ashi_ankle', 'ashi_heel'] },
      { name: 'When the lock is not there', techs: ['ashi_sweep', 'ashi_back'] },
      { name: 'When your leg is the one caught', techs: ['ashi_clear', 'ashi_stand', 'ashi_counter'] },
    ],
  },
  {
    id: 'passing',
    name: 'Guard passing',
    idea: 'Two ways past the legs. Loose passing goes around them at speed; tight passing goes through them with pressure, usually by way of half guard. Use one to set up the other.',
    study: shop('guard-passing'),
    stages: [
      { name: 'Open the closed guard', techs: ['open_guard', 'stack_pass'] },
      { name: 'Loose: around the legs', techs: ['torreando', 'leg_drag', 'dlr_leg_drag'] },
      { name: 'Tight: get to half guard', techs: ['og_knee_cut', 'dlr_knee_cut', 'ks_smash', 'bf_smash'] },
      { name: 'Tight: finish the pass', techs: ['knee_slice', 'ks_knee_cut', 'half_mount', 'body_lock'] },
      { name: 'Attack while passing', techs: ['hg_darce', 'ks_darce', 'hg_kimura'] },
      { name: 'Shut down the octopus guard', techs: ['oct_flatten', 'oct_pass'] },
    ],
  },
  {
    id: 'sidePins',
    name: 'Side control attacks',
    idea: 'Side control is a staging post. Keep moving between pins so they cannot settle into an escape; go to mount when they guard their arms, and attack the arms and neck when they block the mount.',
    study: shop('side-control-attacks'),
    stages: [
      { name: 'Move between pins', techs: ['sc_kesa', 'sc_ns', 'kob'] },
      { name: 'Go to mount', techs: ['side_mount', 'kob_mount', 'kesa_mount'] },
      { name: 'Attack the arms', techs: ['kimura', 'sc_armbar', 'ns_kimura', 'kob_armbar'] },
      { name: 'Attack the neck', techs: ['arm_triangle', 'kesa_arm_triangle', 'sc_darce', 'ns_choke'] },
      { name: 'When they turn away', techs: ['kesa_back'] },
      { name: 'When they push you off', techs: ['sc_ashi'] },
    ],
  },
  {
    id: 'mount',
    name: 'Mount attacks',
    idea: 'Climb high, get their elbows above their shoulders, and they have nothing left to push with. Then four finishes cover every reaction: arm triangle, armbar, triangle, and the back when they turn.',
    study: shop('mount-attacks'),
    stages: [
      { name: 'Get mounted', techs: ['side_mount', 'kob_mount', 'half_mount', 'kesa_mount', 'back_mount'] },
      { name: 'Finish', techs: ['mount_triangle', 'mount_armbar', 'mount_sankaku', 'americana', 'collar_choke'] },
      { name: 'When they turn', techs: ['mount_back'] },
      { name: 'When they are about to escape', techs: ['mount_side'] },
    ],
  },
  {
    id: 'back',
    name: 'Back attacks',
    idea: 'Behind them, they cannot see or reach you. Win the hand fight one hand at a time until the neck is open. If they keep both hands on the neck, their arms are there for the crucifix and the armbar.',
    study: shop('back-attacks'),
    stages: [
      { name: 'Get there from top', techs: ['turtle_back', 'mount_back', 'fhl_go_behind', 'kesa_back'] },
      { name: 'Get there from guard', techs: ['guard_back', 'bf_drag', 'half_back', 'kimura_back', 'oct_back', 'berimbolo'] },
      { name: 'Get there from the feet', techs: ['arm_drag'] },
      { name: 'Strangle', techs: ['rnc', 'bow_arrow'] },
      { name: 'Attack the arms', techs: ['back_armbar', 'back_crucifix', 'crucifix_choke', 'crucifix_back'] },
      { name: 'When they are slipping out', techs: ['back_mount'] },
    ],
  },
  {
    id: 'turtle',
    name: 'Turtle',
    idea: 'A turtled opponent is defending, not safe. Break them to a hip for the pin, get a hook in for the back, trap an arm for the crucifix, or circle to the head. Underneath, do not wait: sit through, stand, or reverse.',
    study: shop('turtle'),
    stages: [
      { name: 'Attack it', techs: ['turtle_back', 'turtle_crucifix', 'turtle_fhl', 'turtle_side'] },
      { name: 'Get out of it', techs: ['turtle_guard', 'turtle_stand', 'sit_out'] },
    ],
  },
  {
    id: 'escapes',
    name: 'Pin escapes',
    idea: 'Get your elbows and knees back between you and them. Frame, make space with the hips, and put a leg in; if they follow, turn to your knees. Escape as they move between pins, not after they settle.',
    study: shop('escapes'),
    stages: [
      { name: 'Side control', techs: ['side_half', 'side_guard', 'sc_octopus', 'sc_turtle'] },
      { name: 'Scarf hold', techs: ['kesa_half', 'kesa_bridge', 'kesa_backdoor'] },
      { name: 'Knee on belly', techs: ['kob_half', 'kob_guard'] },
      { name: 'North-south', techs: ['ns_guard', 'ns_turtle'] },
      { name: 'Mount', techs: ['elbow_escape', 'upa', 'kip_escape'] },
      { name: 'The back', techs: ['back_escape', 'back_turtle'] },
      { name: 'Crucifix', techs: ['crucifix_free', 'crucifix_roll'] },
    ],
  },
];

const BY_ID = Object.fromEntries(TECHS.map((t) => [t.id, t]));
export const techById = (id) => BY_ID[id];

// Which systems each technique belongs to.
export const SYSTEMS_OF = {};
for (const s of SYSTEMS) for (const st of s.stages) for (const id of st.techs) (SYSTEMS_OF[id] = SYSTEMS_OF[id] || []).push(s);

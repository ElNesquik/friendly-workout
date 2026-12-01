import type {Badge, Cardio, DayId, DayInfo, EquipId, Exercise, Goal, GoalId, MuscleId, Stretch} from './types';

// All workout content lives here. Edit freely: add exercises, change cues, tweak plans.

export const MUSCLES: Record<MuscleId, string> = {
  chest: 'Chest', frontDelts: 'Front delts', sideDelts: 'Side delts', rearDelts: 'Rear delts',
  biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms / grip', abs: 'Abs / deep core',
  obliques: 'Obliques', lats: 'Lats', traps: 'Traps', upperBack: 'Upper back (rhomboids)',
  lowerBack: 'Lower back', glutes: 'Glutes', quads: 'Quads', hamstrings: 'Hamstrings', calves: 'Calves',
};

export const EQUIP: Record<EquipId, {label: string; desc: string}> = {
  home:    { label: 'Home',          desc: 'Bench, barbell, dumbbells, pull-up bar' },
  free:    { label: 'Gym · Free weights', desc: 'Barbells, dumbbells, benches, racks' },
  machine: { label: 'Gym · Machines', desc: 'Cables and selectorized machines' },
};

// Sets / reps / rest (seconds) per goal. "compound" = big multi-joint lifts, "isolation" = single-joint.
export const GOALS: Record<GoalId, Goal> = {
  strength: {
    label: 'Strength', desc: 'Heavy, low reps, long rest. Builds raw force for lifting and transferring patients.',
    compound:  { sets: 4, reps: '4–6',   rest: 150 },
    isolation: { sets: 3, reps: '8–12',  rest: 90 },
  },
  hypertrophy: {
    label: 'Muscle', desc: 'Moderate weight, moderate reps. Your original 3×8–15 plan. Builds size and strength together.',
    compound:  { sets: 3, reps: '8–15',  rest: 90 },
    isolation: { sets: 3, reps: '10–15', rest: 60 },
  },
  endurance: {
    label: 'Endurance', desc: 'Lighter, high reps, short rest. Builds stamina for 12-hour shifts.',
    compound:  { sets: 3, reps: '15–20', rest: 45 },
    isolation: { sets: 3, reps: '15–20', rest: 45 },
  },
};

export const DAYS: Record<DayId, DayInfo> = {
  push:   { name: 'Push',   icon: '🫸', sub: 'Chest · Shoulders · Triceps', focus: 'Pushing power and shoulder stability.' },
  pull:   { name: 'Pull',   icon: '🪝', sub: 'Back · Biceps · Rear delts',  focus: 'Posture and patient-pulling strength.' },
  legs:   { name: 'Legs',   icon: '🦵', sub: 'Quads · Hamstrings · Glutes', focus: 'Foundation and lower-back protection.' },
  // Three kettlebell days to rotate: strong and lean, not bulky (moderate volume, heavy compound grinds + ballistic conditioning).
  kb:     { name: 'KB Push', icon: '🔔', sub: 'Press · Swing · Squat', focus: 'Pressing strength and athletic shoulders, plus swings for conditioning.' },
  kb2:    { name: 'KB Pull', icon: '🔔', sub: 'Row · Deadlift · Get-up', focus: 'A strong back and posture: the V-shape that makes clothes fit well.' },
  kb3:    { name: 'KB Legs', icon: '🔔', sub: 'Clean · Lunge · Carry', focus: 'Lean, strong legs and a braced core, finished with full-body conditioning.' },
  cardio: { name: 'Cardio', icon: '❤️', sub: 'Kettlebells · Stairs · Bike · Run', focus: 'Heart, lungs and shift stamina.' },
};

// addon: true  -> optional "Shift Armor" nurse-specific extra (toggle in settings)
// core: true   -> counts toward Core stat
// fixed        -> scheme that does not change with goal
// unit: 'sec'  -> timed instead of reps;  bw: true -> bodyweight (no weight box);  perSide -> each side/leg
export const EXERCISES: Exercise[] = [
  // ---------------- PUSH ----------------
  {
    id: 'floorFly', day: 'push', name: 'Dumbbell Floor Fly', kind: 'isolation',
    muscles: { primary: ['chest'], secondary: ['frontDelts'] },
    nurse: 'Chest strength for pushing beds, carts and wheelchairs. The floor stops your arms before the shoulder is overstretched.',
    steps: [
      'Lie on your back on the floor, knees bent, feet flat. Hold dumbbells over your chest, palms facing each other.',
      'Keep a soft bend in your elbows and lock that angle for the whole set.',
      'Open your arms out wide in an arc until your upper arms lightly touch the floor.',
      'Squeeze your chest to bring the weights back up as if hugging a big barrel.',
    ],
    mistakes: ['Straightening the arms (puts stress on the elbows)', 'Bouncing elbows off the floor', 'Going too heavy and turning it into a press'],
    variants: {
      home:    { name: 'Dumbbell Floor Fly', tip: 'Exactly as written. Floor limits the range so it is shoulder-safe.' },
      free:    { name: 'Flat Bench Dumbbell Fly', tip: 'On a bench, stop when elbows reach chest level. Do not drop lower.' },
      machine: { name: 'Pec Deck or Cable Fly', tip: 'Seat so handles line up with mid-chest. Constant tension the whole way.' },
    },
  },
  {
    id: 'inclinePress', day: 'push', name: 'Incline Dumbbell Press', kind: 'compound',
    muscles: { primary: ['chest', 'frontDelts'], secondary: ['triceps'] },
    nurse: 'Upper-chest and shoulder pressing for pushing upward and forward, like repositioning patients up in bed.',
    steps: [
      'Set the bench to about 30°. Sit back with dumbbells on your thighs, then kick them up as you lie back.',
      'Start with weights at upper-chest level, elbows about 45° from your body (not flared straight out).',
      'Press up and slightly in until arms are straight over your upper chest.',
      'Lower slowly (about 2 seconds) to the start.',
    ],
    mistakes: ['Bench too steep (turns it into a shoulder press)', 'Elbows flared to 90°', 'Arching off the bench'],
    variants: {
      home:    { name: 'Incline DB Press / Feet-Elevated Push-Up', tip: 'Adjustable bench: 30°. Flat-only bench: do push-ups with feet on the bench instead.' },
      free:    { name: 'Incline Dumbbell Press', tip: 'Use an adjustable bench at 30°.' },
      machine: { name: 'Incline Chest Press Machine', tip: 'Or a Smith machine incline press. Handles start at upper-chest height.' },
    },
  },
  {
    id: 'bench', day: 'push', name: 'Bench Press', kind: 'compound',
    muscles: { primary: ['chest'], secondary: ['triceps', 'frontDelts'] },
    nurse: 'Your main pushing strength builder for beds, stretchers and doors.',
    steps: [
      'Lie with eyes under the bar, feet planted, shoulder blades pinched together and down.',
      'Grip slightly wider than shoulders. Unrack and hold the bar over your shoulders.',
      'Lower with control to your lower chest, elbows about 45–60° from your body.',
      'Press back up and slightly toward your face, finishing over your shoulders.',
    ],
    mistakes: ['Bouncing the bar off your chest', 'Butt lifting off the bench', 'Benching heavy alone without safeties'],
    variants: {
      home:    { name: 'Barbell or Dumbbell Bench Press', tip: 'Training alone: use safety arms if you have a rack, skip collars so you can tip plates off, and stop 1–2 reps before failure. Dumbbells are safest solo.' },
      free:    { name: 'Barbell Bench Press', tip: 'Set safety pins just below chest height.' },
      machine: { name: 'Seated Chest Press Machine', tip: 'Handles at mid-chest. Safe to push close to failure.' },
    },
  },
  {
    id: 'ohp', day: 'push', name: 'Military Overhead Press', kind: 'compound',
    muscles: { primary: ['frontDelts', 'sideDelts'], secondary: ['triceps', 'traps', 'abs'] },
    nurse: 'Overhead strength for IV bags, high shelves and supply stocking. Standing also trains your core.',
    steps: [
      'Stand feet hip-width, bar on front of shoulders, grip just outside shoulders.',
      'Squeeze glutes and brace abs like bracing for a punch.',
      'Press straight up, moving your head back slightly so the bar passes your face, then push your head "through" at the top.',
      'Lower under control back to your shoulders.',
    ],
    mistakes: ['Leaning back and arching the lower back', 'Pressing the bar out in front instead of straight up', 'Loose core'],
    variants: {
      home:    { name: 'Standing Barbell or DB Press', tip: 'No rack? Clean the bar from the floor to your shoulders, or use dumbbells seated on the bench.' },
      free:    { name: 'Barbell Military Press', tip: 'Standing (more core) or seated with back support (more shoulder isolation).' },
      machine: { name: 'Shoulder Press Machine', tip: 'Handles start at chin height.' },
    },
  },
  {
    id: 'lateral', day: 'push', name: 'Dumbbell Lateral Raise', kind: 'isolation',
    muscles: { primary: ['sideDelts'], secondary: ['traps'] },
    nurse: 'Builds the side of the shoulder for stable, injury-resistant shoulders when reaching and lifting out to the side.',
    steps: [
      'Stand tall with light dumbbells at your sides, slight bend in the elbows.',
      'Raise your arms out to the sides until they reach shoulder height. Lead with the elbows.',
      'Pause briefly, then lower slowly.',
    ],
    mistakes: ['Swinging the body to lift', 'Shrugging the shoulders up to your ears', 'Going above shoulder height'],
    variants: {
      home:    { name: 'Dumbbell Lateral Raise', tip: 'Light weight. Strict form beats heavy weight here.' },
      free:    { name: 'Dumbbell Lateral Raise', tip: 'Try seated to remove momentum.' },
      machine: { name: 'Cable or Machine Lateral Raise', tip: 'Cable from low pulley, across the body. Tension stays on at the bottom.' },
    },
  },
  {
    id: 'ohExt', day: 'push', name: 'Dumbbell Overhead Extension', kind: 'isolation',
    muscles: { primary: ['triceps'], secondary: [] },
    nurse: 'Triceps lock out your arms during CPR compressions and every push.',
    steps: [
      'Sit on the bench, holding one dumbbell with both hands overhead (hands cupping the top plate).',
      'Keeping elbows pointing forward and close to your head, lower the weight behind your head.',
      'Go until you feel a deep stretch, then straighten your arms back up.',
    ],
    mistakes: ['Elbows flaring out wide', 'Arching the lower back', 'Cutting the range short'],
    variants: {
      home:    { name: 'Seated DB Overhead Extension', tip: 'Sit on the bench with your back upright for support.' },
      free:    { name: 'DB or EZ-Bar Overhead Extension', tip: 'EZ-bar is easier on the wrists.' },
      machine: { name: 'Cable Rope Overhead Extension', tip: 'Face away from a high pulley, rope behind your head.' },
    },
  },
  {
    id: 'plankTaps', day: 'push', name: 'Plank Shoulder Taps', kind: 'isolation', addon: true, core: true, bw: true, perSide: true,
    fixed: { sets: 3, reps: '10', rest: 45 },
    muscles: { primary: ['abs', 'obliques'], secondary: ['frontDelts', 'triceps'] },
    nurse: 'Teaches your trunk to stay still while one arm moves, like reaching across a bed while bracing with the other hand.',
    steps: [
      'Get into a high push-up position, feet a bit wider than hips.',
      'Lift one hand and tap the opposite shoulder without letting your hips rock.',
      'Alternate sides slowly.',
    ],
    mistakes: ['Hips swaying side to side', 'Rushing', 'Sagging lower back'],
    variants: {
      home:    { name: 'Plank Shoulder Taps', tip: 'Widen your feet to make it easier.' },
      free:    { name: 'Plank Shoulder Taps', tip: 'Feet closer together = harder.' },
      machine: { name: 'Cable Pallof Press', tip: 'Alternative: stand sideways to a cable at chest height, press the handle out and resist the rotation.' },
    },
  },

  // ---------------- PULL ----------------
  {
    id: 'pullover', day: 'pull', name: 'Dumbbell Pullover', kind: 'isolation',
    muscles: { primary: ['lats', 'chest'], secondary: ['triceps', 'abs'] },
    nurse: 'Lat strength for pulling patients toward you and overhead reaching.',
    steps: [
      'Lie across or along the bench holding one dumbbell over your chest with both hands.',
      'Keep a slight elbow bend and lower the weight back behind your head in an arc.',
      'Stop when you feel a stretch in your lats and chest (arms roughly in line with your body).',
      'Pull it back over your chest using your lats.',
    ],
    mistakes: ['Bending the elbows a lot (turns it into a triceps move)', 'Ribs flaring and lower back arching', 'Going too heavy'],
    variants: {
      home:    { name: 'Dumbbell Pullover', tip: 'Lie lengthwise on the bench so your lower back stays supported.' },
      free:    { name: 'Dumbbell Pullover', tip: 'Cross-bench (shoulders on bench, hips low) for more stretch.' },
      machine: { name: 'Cable Straight-Arm Pulldown', tip: 'High pulley, arms straight, sweep the bar down to your thighs.' },
    },
  },
  {
    id: 'row', day: 'pull', name: 'Bent-Over Row', kind: 'compound',
    muscles: { primary: ['lats', 'upperBack'], secondary: ['rearDelts', 'biceps', 'lowerBack', 'forearms'] },
    nurse: 'The patient-pulling lift: boosting up in bed and draw-sheet pulls. Also fixes rounded "charting posture".',
    steps: [
      'Hinge forward at the hips with a flat back, knees soft, torso about 45° or lower.',
      'Let the weight hang at arm\'s length.',
      'Pull your elbows back toward your hips, squeezing shoulder blades together.',
      'Lower with control. Keep the back flat the entire time.',
    ],
    mistakes: ['Rounding the lower back', 'Jerking the torso up to move the weight', 'Pulling to the chest instead of the belly'],
    variants: {
      home:    { name: 'Barbell or DB Bent-Over Row', tip: 'Or one-arm DB row with one hand and knee on the bench for back support.' },
      free:    { name: 'Barbell Bent-Over Row', tip: 'Chest-supported DB row on an incline bench takes the lower back out.' },
      machine: { name: 'Seated Cable Row', tip: 'Or a chest-supported row machine. Sit tall, pull to the belly.' },
    },
  },
  {
    id: 'rearFly', day: 'pull', name: 'Dumbbell Rear Delt Fly', kind: 'isolation',
    override: { hypertrophy: { reps: '12–15' } },
    muscles: { primary: ['rearDelts', 'upperBack'], secondary: ['traps'] },
    nurse: 'Pulls shoulders back to balance all the forward reaching nurses do. Fewer neck and shoulder aches.',
    steps: [
      'Hinge forward with a flat back (or lie chest-down on an incline bench), light dumbbells hanging.',
      'With a slight elbow bend, raise the weights out to the sides, leading with the pinkies.',
      'Squeeze the back of the shoulders at the top, then lower slowly.',
    ],
    mistakes: ['Using too much weight and swinging', 'Shrugging', 'Squeezing the shoulder blades too hard (keep it on the rear delts)'],
    variants: {
      home:    { name: 'Bent-Over Rear Delt Fly', tip: 'Rest your forehead on the bench end for stability.' },
      free:    { name: 'Chest-Supported Rear Delt Fly', tip: 'Lie face-down on an incline bench.' },
      machine: { name: 'Reverse Pec Deck or Face Pull', tip: 'Face pull: rope at face height, pull to your forehead, elbows high.' },
    },
  },
  {
    id: 'hammer', day: 'pull', name: 'Hammer Curl', kind: 'isolation',
    muscles: { primary: ['biceps', 'forearms'], secondary: [] },
    nurse: 'Grip and forearm strength for carrying, holding limbs, and long procedures.',
    steps: [
      'Stand with dumbbells at your sides, palms facing in (like holding hammers).',
      'Curl up keeping palms facing in and elbows pinned at your sides.',
      'Lower slowly.',
    ],
    mistakes: ['Swinging the body', 'Elbows drifting forward'],
    variants: {
      home:    { name: 'Dumbbell Hammer Curl', tip: 'Alternate arms or do both together.' },
      free:    { name: 'Dumbbell Hammer Curl', tip: 'Cross-body version hits the forearm more.' },
      machine: { name: 'Cable Rope Hammer Curl', tip: 'Low pulley, rope attachment.' },
    },
  },
  {
    id: 'curl', day: 'pull', name: 'Biceps Curl', kind: 'isolation',
    muscles: { primary: ['biceps'], secondary: ['forearms'] },
    nurse: 'Arm strength for lifting and supporting patients\' limbs.',
    steps: [
      'Stand tall, palms facing forward, elbows at your sides.',
      'Curl the weight up by bending only at the elbow.',
      'Squeeze at the top, then lower slowly (about 2 seconds).',
    ],
    mistakes: ['Swinging with the hips', 'Half reps', 'Elbows moving forward'],
    variants: {
      home:    { name: 'Barbell or Dumbbell Curl', tip: 'Barbell lets you go heavier; dumbbells fix left/right imbalances.' },
      free:    { name: 'EZ-Bar or DB Curl', tip: 'Incline DB curl for a bigger stretch.' },
      machine: { name: 'Cable or Preacher Machine Curl', tip: 'Constant tension through the whole rep.' },
    },
  },
  {
    id: 'deadBug', day: 'pull', name: 'Dead Bug', kind: 'isolation', core: true, bw: true, perSide: true,
    fixed: { sets: 3, reps: '10', rest: 45 },
    muscles: { primary: ['abs'], secondary: ['obliques'] },
    nurse: 'Teaches you to brace your core while your arms and legs move. This is exactly what protects your back when lifting a patient.',
    steps: [
      'Lie on your back, arms straight up, hips and knees bent at 90°.',
      'Press your lower back flat into the floor and keep it there.',
      'Slowly extend the opposite arm and leg toward the floor. Exhale as you go.',
      'Return and switch sides. That is 1 rep per side.',
    ],
    mistakes: ['Lower back lifting off the floor', 'Moving fast', 'Holding your breath'],
    variants: {
      home:    { name: 'Dead Bug', tip: 'Hold a light dumbbell in your hands to make it harder.' },
      free:    { name: 'Dead Bug', tip: 'Add a light weight in the hands.' },
      machine: { name: 'Dead Bug', tip: 'Same move. A mat is all you need.' },
    },
  },
  {
    id: 'pullup', day: 'pull', name: 'Pull-Up', kind: 'compound', addon: true, bw: true,
    muscles: { primary: ['lats', 'upperBack'], secondary: ['biceps', 'forearms', 'abs'] },
    nurse: 'Pulls your own bodyweight. Huge carryover to pulling patients and grip endurance. You have a bar, so use it.',
    steps: [
      'Hang from the bar, hands just outside shoulders, palms facing away.',
      'Pull your shoulder blades down, then pull until your chin is over the bar.',
      'Lower all the way down with control.',
      'Can\'t do one yet? Jump to the top and lower yourself over 3–5 seconds (negatives).',
    ],
    mistakes: ['Kipping and swinging', 'Half reps', 'Shrugging at the top'],
    variants: {
      home:    { name: 'Pull-Up or Negatives', tip: 'Use your pull-up bar. Negatives count as reps.' },
      free:    { name: 'Pull-Up', tip: 'Add a band under your knee for assistance if needed.' },
      machine: { name: 'Lat Pulldown or Assisted Pull-Up', tip: 'Pull the bar to your upper chest, lean back slightly.' },
    },
  },
  {
    id: 'deadHang', day: 'pull', name: 'Dead Hang', kind: 'isolation', addon: true, bw: true, unit: 'sec',
    fixed: { sets: 3, reps: '20–45', rest: 60 },
    muscles: { primary: ['forearms'], secondary: ['lats', 'traps'] },
    nurse: 'Builds the grip endurance for carrying, holding, and gripping draw sheets. Also decompresses your spine after a shift.',
    steps: ['Grab the pull-up bar with both hands and hang with arms straight.', 'Keep shoulders slightly engaged (not fully loose).', 'Hold for the target time.'],
    mistakes: ['Letting shoulders go completely limp if they feel achy', 'Swinging'],
    variants: {
      home:    { name: 'Dead Hang', tip: 'Pull-up bar.' },
      free:    { name: 'Dead Hang', tip: 'Any pull-up bar.' },
      machine: { name: 'Dead Hang', tip: 'Pull-up station on the assisted machine.' },
    },
  },

  // ---------------- LEGS ----------------
  {
    id: 'squat', day: 'legs', name: 'Squat', kind: 'compound',
    muscles: { primary: ['quads', 'glutes'], secondary: ['hamstrings', 'lowerBack', 'abs'] },
    nurse: 'Lifting with your legs, not your back. Also builds the strength to get up from low positions all shift.',
    steps: [
      'Feet shoulder-width, toes turned out slightly. Brace your core.',
      'Sit your hips back and down, knees tracking over your toes.',
      'Go as low as you can with a flat back (thighs parallel or lower).',
      'Drive up through your whole foot.',
    ],
    mistakes: ['Knees caving inward', 'Heels lifting', 'Rounding the lower back at the bottom'],
    variants: {
      home:    { name: 'Goblet Squat or Barbell Squat', tip: 'Have a rack? Barbell back squat. No rack? Hold your heaviest dumbbell at your chest (goblet squat).' },
      free:    { name: 'Barbell Back Squat', tip: 'Set safety pins just below your bottom position.' },
      machine: { name: 'Leg Press or Hack Squat', tip: 'Feet shoulder-width, lower until knees reach about 90°, don\'t lock the knees.' },
    },
  },
  {
    id: 'rdl', day: 'legs', name: 'Dumbbell Romanian Deadlift', kind: 'compound',
    muscles: { primary: ['hamstrings', 'glutes'], secondary: ['lowerBack', 'forearms'] },
    nurse: 'THE most important lift for nurses. It teaches the hip hinge, the safe way to lift anything from low.',
    steps: [
      'Stand holding dumbbells in front of your thighs, knees soft.',
      'Push your hips back like closing a car door with your butt. Weights slide down your legs.',
      'Keep your back flat. Stop when you feel a strong hamstring stretch (usually mid-shin).',
      'Squeeze your glutes to stand back up.',
    ],
    mistakes: ['Rounding the back', 'Squatting it (bending the knees too much)', 'Weights drifting away from the legs'],
    variants: {
      home:    { name: 'DB or Barbell RDL', tip: 'Barbell lets you load heavier as you get stronger.' },
      free:    { name: 'Barbell RDL', tip: 'Same hinge pattern, heavier load.' },
      machine: { name: 'Smith Machine RDL or 45° Back Extension', tip: 'Back extension: hinge at the hips, not the spine.' },
    },
  },
  {
    id: 'lunge', day: 'legs', name: 'Dumbbell Lunges / Split Squats', kind: 'compound', perSide: true,
    override: { hypertrophy: { reps: '10' } },
    muscles: { primary: ['quads', 'glutes'], secondary: ['hamstrings', 'abs'] },
    nurse: 'Single-leg strength and balance for kneeling, stepping, and staying stable when a patient shifts their weight.',
    steps: [
      'Hold dumbbells at your sides. Take a long stance, one foot forward.',
      'Lower straight down until your back knee nearly touches the floor.',
      'Front knee stays over the mid-foot, torso tall.',
      'Push through the front heel to come up. Finish all reps, then switch legs.',
    ],
    mistakes: ['Front knee caving in', 'Stance too short', 'Leaning way forward'],
    variants: {
      home:    { name: 'Bulgarian Split Squat', tip: 'Rear foot on your bench. Harder, so start with bodyweight.' },
      free:    { name: 'Dumbbell Walking Lunge or Split Squat', tip: 'Walking lunges if you have room.' },
      machine: { name: 'Smith Machine Split Squat', tip: 'The bar guides the path so you can focus on the legs.' },
    },
  },
  {
    id: 'legCurl', day: 'legs', name: 'Leg Curls', kind: 'isolation',
    muscles: { primary: ['hamstrings'], secondary: ['calves'] },
    nurse: 'Strong hamstrings protect the knees and support the lower back.',
    steps: [
      'Lie face down (machine or bench).',
      'Curl your heels toward your glutes, keeping hips pressed down.',
      'Squeeze at the top, then lower slowly.',
    ],
    mistakes: ['Hips lifting up', 'Dropping the weight fast'],
    variants: {
      home:    { name: 'Dumbbell Leg Curl or Towel Slide Curl', tip: 'No machine: lie face-down on the bench with a DB between your feet. Or lie on your back on a smooth floor, heels on a towel, lift hips and slide heels in.' },
      free:    { name: 'Dumbbell Lying Leg Curl or Nordic Curl', tip: 'Nordics are very hard. Start with slow negatives only.' },
      machine: { name: 'Lying or Seated Leg Curl Machine', tip: 'Pad just above the heels.' },
    },
  },
  {
    id: 'calf', day: 'legs', name: 'Calf Raises', kind: 'isolation',
    fixed: { sets: 3, reps: '15–20', rest: 45 },
    muscles: { primary: ['calves'], secondary: [] },
    nurse: 'Your calves pump blood back up from your legs. Strong calves mean less fatigue and swelling after 12 hours on your feet.',
    steps: [
      'Stand on a step with your heels hanging off.',
      'Lower your heels for a full stretch, pause 1 second.',
      'Rise as high as you can onto your toes and pause 1 second.',
    ],
    mistakes: ['Bouncing', 'Short range of motion'],
    variants: {
      home:    { name: 'Single-Leg DB Calf Raise', tip: 'On a stair, holding a dumbbell and the railing.' },
      free:    { name: 'Standing DB Calf Raise', tip: 'On a plate or step for full range.' },
      machine: { name: 'Standing Calf Machine or Leg Press Calf Raise', tip: 'Full stretch at the bottom.' },
    },
  },
  {
    id: 'suitcase', day: 'legs', name: 'Suitcase Carry', kind: 'isolation', addon: true, core: true, unit: 'sec', perSide: true,
    fixed: { sets: 3, reps: '30–45', rest: 60 },
    muscles: { primary: ['obliques', 'forearms'], secondary: ['traps', 'abs', 'glutes'] },
    nurse: 'Carrying heavy loads in one hand without leaning: supply bins, equipment, a patient\'s leg. Trains the side core that protects your spine.',
    steps: ['Hold one heavy dumbbell at your side.', 'Walk slowly, standing perfectly tall. Do not lean toward or away from the weight.', 'Switch hands each set or each round.'],
    mistakes: ['Leaning to one side', 'Shrugging the loaded shoulder'],
    variants: {
      home:    { name: 'Dumbbell Suitcase Carry', tip: 'Walk laps around the room or march in place.' },
      free:    { name: 'Dumbbell or Kettlebell Suitcase Carry', tip: 'Go heavy. Grip is part of the point.' },
      machine: { name: 'Trap Bar or DB Suitcase Carry', tip: 'Machines can\'t really replace this. Grab a dumbbell.' },
    },
  },
  {
    id: 'sidePlank', day: 'legs', name: 'Side Plank', kind: 'isolation', addon: true, core: true, bw: true, unit: 'sec', perSide: true,
    fixed: { sets: 3, reps: '20–40', rest: 45 },
    muscles: { primary: ['obliques'], secondary: ['abs', 'glutes'] },
    nurse: 'Lateral core stability for side-lying turns and log rolls.',
    steps: ['Lie on your side, elbow under your shoulder.', 'Lift your hips so your body forms a straight line.', 'Hold, breathing normally.'],
    mistakes: ['Hips sagging', 'Rolling forward'],
    variants: {
      home:    { name: 'Side Plank', tip: 'Knees bent to make it easier.' },
      free:    { name: 'Side Plank', tip: 'Top leg raised to make it harder.' },
      machine: { name: 'Side Plank', tip: 'A mat is all you need.' },
    },
  },

  // ---------------- KETTLEBELL ----------------
  {
    id: 'kbSwing', day: 'kb', name: 'Kettlebell Swing', kind: 'compound', stat: 'legs',
    fixed: { sets: 4, reps: '15', rest: 60 },
    muscles: { primary: ['glutes', 'hamstrings'], secondary: ['lowerBack', 'abs', 'forearms', 'upperBack'] },
    nurse: 'Explosive hip hinge: the same pattern as boosting a patient, trained for power and stamina.',
    steps: [
      'Feet a bit wider than hips, bell a foot in front of you. Hinge and grab the handle with both hands.',
      'Hike the bell back high between your legs like a football snap.',
      'Snap your hips forward and squeeze your glutes so the bell floats to chest height. Arms are just ropes.',
      'Let it fall back, hinge as it passes between your legs, and repeat.',
    ],
    mistakes: ['Squatting instead of hinging', 'Lifting the bell with the arms', 'Rounding the back at the bottom', 'Leaning back at the top'],
    variants: {
      home:    { name: 'Kettlebell Swing', tip: 'No bell? Hold a dumbbell vertically by one end.' },
      free:    { name: 'Kettlebell Swing', tip: 'Go heavier once the hinge feels automatic.' },
      machine: { name: 'Cable Pull-Through', tip: 'Low pulley, rope between your legs, face away and hinge.' },
    },
  },
  {
    id: 'kbRotSwing', day: 'kb', name: 'Rotational Swing to Chest', kind: 'compound', core: true, perSide: true,
    fixed: { sets: 3, reps: '8', rest: 60 },
    muscles: { primary: ['obliques', 'glutes', 'chest'], secondary: ['hamstrings', 'abs', 'frontDelts'] },
    nurse: 'Power that travels from the hips through a rotating trunk, like turning a patient toward you.',
    steps: [
      'Start like a two-hand swing: hinge and hike the bell between your legs.',
      'Drive your hips forward and guide the bell up toward your chest.',
      'As it rises, rotate your torso to one side, pivoting the back foot, and squeeze your chest to pull the bell in.',
      'Let it swing back through the middle and rotate to the other side next rep.',
    ],
    mistakes: ['Twisting from the lower back instead of pivoting the feet and hips', 'Arms doing the lifting', 'Going heavy before the pattern is smooth'],
    variants: {
      home:    { name: 'Rotational KB Swing', tip: 'Start lighter than your normal swing bell.' },
      free:    { name: 'Rotational KB Swing', tip: 'Med ball rotational throw against a wall works too.' },
      machine: { name: 'Cable Woodchop', tip: 'Low-to-high chop, pivot the back foot, arms stay long.' },
    },
  },
  {
    id: 'kbHalo', day: 'kb', name: 'Kettlebell Halo', kind: 'isolation', core: true, perSide: true,
    fixed: { sets: 3, reps: '6', rest: 45 },
    muscles: { primary: ['frontDelts', 'sideDelts'], secondary: ['triceps', 'abs', 'traps'] },
    nurse: 'Shoulder mobility and control in every direction, plus a core that stays still while your arms move.',
    steps: [
      'Hold the bell upside down by the horns at chest height.',
      'Circle it around your head, keeping it close, elbows passing near your ears.',
      'Squeeze glutes and abs so your ribs do not flare. Reverse direction each rep or set.',
    ],
    mistakes: ['Moving the head instead of the bell', 'Arching the lower back', 'Making the circle too wide'],
    variants: {
      home:    { name: 'Kettlebell Halo', tip: 'A light bell or a dumbbell held by one end.' },
      free:    { name: 'Kettlebell or Plate Halo', tip: 'A weight plate works the same.' },
      machine: { name: 'Plate Halo', tip: 'Grab a light plate.' },
    },
  },
  {
    id: 'kbPress', day: 'kb', name: 'Standing Kettlebell Press', kind: 'compound', stat: 'push',
    muscles: { primary: ['frontDelts', 'chest'], secondary: ['triceps', 'abs', 'sideDelts'] },
    nurse: 'Pressing strength with a braced, standing core: pushing equipment, reaching up to shelves and IV poles.',
    steps: [
      'Stand tall, holding the bell at your chest by the horns (or one-arm in the rack position).',
      'Squeeze glutes and brace your abs.',
      'Press the bell up and away until your arms are straight, like a bench press done standing.',
      'Lower under control back to your chest.',
    ],
    mistakes: ['Leaning back and arching to finish the press', 'Elbows flaring straight out', 'Loose core'],
    variants: {
      home:    { name: 'Standing KB Press', tip: 'Two hands on the horns, or one-arm for more core work.' },
      free:    { name: 'KB or DB Press', tip: 'One-arm presses expose left/right imbalances.' },
      machine: { name: 'Standing Cable Chest Press', tip: 'Cables at chest height, step forward, press out and up.' },
    },
  },
  {
    id: 'kbGoblet', day: 'kb', name: 'Goblet Squat', kind: 'compound', stat: 'legs',
    muscles: { primary: ['quads', 'glutes'], secondary: ['hamstrings', 'abs', 'upperBack'] },
    nurse: 'Lifting with your legs, not your back. The bell in front keeps your torso upright.',
    steps: [
      'Hold the bell by the horns against your chest, elbows pointing down.',
      'Feet shoulder-width, toes slightly out. Sit down between your heels.',
      'Elbows brush the insides of your knees at the bottom. Chest stays up.',
      'Drive up through your whole foot.',
    ],
    mistakes: ['Knees caving in', 'Heels lifting', 'Bell drifting away from the chest'],
    variants: {
      home:    { name: 'Goblet Squat', tip: 'Kettlebell or a dumbbell held vertically.' },
      free:    { name: 'Goblet Squat', tip: 'Pause 2 seconds at the bottom to make a light bell harder.' },
      machine: { name: 'Goblet Squat', tip: 'Grab a kettlebell or dumbbell. It beats any machine for this.' },
    },
  },
  {
    id: 'kbFloorPress', day: 'kb', name: 'Kettlebell Floor Press', kind: 'compound', stat: 'push', perSide: true,
    muscles: { primary: ['chest', 'triceps'], secondary: ['frontDelts', 'abs'] },
    nurse: 'Chest and triceps for pushing beds and doing CPR. The floor protects your shoulders at the bottom.',
    steps: [
      'Lie on your back, knees bent. Hold one bell by the handle, upper arm on the floor at about 45° from your body.',
      'The bell rests on the back of your forearm, wrist straight.',
      'Press straight up until your arm is locked out over your shoulder.',
      'Lower slowly until your upper arm touches the floor, pause, press again. Finish one side, then switch.',
    ],
    mistakes: ['Bent-back wrist', 'Bouncing the elbow off the floor', 'Elbow flared straight out to 90°'],
    variants: {
      home:    { name: 'KB Floor Press', tip: 'Roll onto your side to pick up and put down the bell safely.' },
      free:    { name: 'KB or DB Floor Press', tip: 'Two bells at once once one feels easy.' },
      machine: { name: 'Seated Chest Press Machine', tip: 'Single-arm if the machine allows.' },
    },
  },

  // ---- KB PULL ----
  {
    id: 'kbDeadlift', day: 'kb2', name: 'Kettlebell Deadlift', kind: 'compound', stat: 'legs',
    muscles: { primary: ['glutes', 'hamstrings'], secondary: ['lowerBack', 'forearms', 'quads', 'traps'] },
    nurse: 'The safe-lifting pattern: picking anything up from the floor with your hips, not your back.',
    steps: [
      'Stand with the bell between your feet, in line with your ankles.',
      'Push your hips back and bend your knees until you can grip the handle with both hands. Back flat, chest proud.',
      'Pull your shoulders down ("bend the handle") and stand up by driving the floor away.',
      'Squeeze your glutes at the top, then hinge back down the same way.',
    ],
    mistakes: ['Rounding the back to reach the bell', 'Bell too far in front of you', 'Leaning back at the top'],
    variants: {
      home:    { name: 'KB Deadlift', tip: 'Heaviest bell you own. Too light? Do single-leg or pause 2s at the bottom.' },
      free:    { name: 'KB Sumo Deadlift', tip: 'Two bells, or one heavy bell with a wide stance.' },
      machine: { name: 'Trap Bar Deadlift', tip: 'Same pattern, heavier load.' },
    },
  },
  {
    id: 'kbRow', day: 'kb2', name: 'One-Arm Kettlebell Row', kind: 'compound', stat: 'pull', perSide: true,
    muscles: { primary: ['lats', 'upperBack'], secondary: ['rearDelts', 'biceps', 'forearms'] },
    nurse: 'Back strength for boosting patients up in bed, and it pulls your shoulders back from charting posture.',
    steps: [
      'Hand and knee on a bench (or staggered stance, free hand on your thigh), back flat.',
      'Let the bell hang under your shoulder.',
      'Row it to your hip, elbow close to your side, and squeeze your shoulder blade back.',
      'Lower slowly. Finish one side, then switch.',
    ],
    mistakes: ['Twisting the torso to lift', 'Pulling to the chest instead of the hip', 'Shrugging'],
    variants: {
      home:    { name: 'One-Arm KB Row', tip: 'Use the bench for support.' },
      free:    { name: 'KB Gorilla Row', tip: 'Two bells on the floor, wide stance, alternate rows.' },
      machine: { name: 'Single-Arm Cable Row', tip: 'Pull to the hip, not the chest.' },
    },
  },
  {
    id: 'kbSingleSwing', day: 'kb2', name: 'Single-Arm Swing', kind: 'compound', stat: 'legs', perSide: true,
    fixed: { sets: 4, reps: '10', rest: 60 },
    muscles: { primary: ['glutes', 'hamstrings', 'obliques'], secondary: ['forearms', 'lats', 'upperBack'] },
    nurse: 'Builds the grip and anti-twist strength for lifting with one hand while the other steadies a patient.',
    steps: [
      'Set up like a two-hand swing, gripping the handle with one hand. Free arm out to the side or by your hip.',
      'Hike the bell back, snap your hips, let it float to chest height.',
      'Keep your shoulders square to the front. Do not let the bell twist your body.',
      'Do all reps on one side, then switch. Hand-to-hand switches are a fun progression.',
    ],
    mistakes: ['Rotating toward the bell', 'Shoulder shrugging up at the top', 'Lifting with the arm'],
    variants: {
      home:    { name: 'Single-Arm KB Swing', tip: 'Slightly lighter than your two-hand bell.' },
      free:    { name: 'Single-Arm KB Swing', tip: 'Try hand-to-hand switches at the top.' },
      machine: { name: 'Single-Arm Cable Pull-Through', tip: 'Low pulley, one handle.' },
    },
  },
  {
    id: 'kbHighPull', day: 'kb2', name: 'Kettlebell High Pull', kind: 'compound', stat: 'pull', perSide: true,
    fixed: { sets: 3, reps: '8', rest: 60 },
    muscles: { primary: ['upperBack', 'rearDelts', 'traps'], secondary: ['glutes', 'hamstrings', 'biceps'] },
    nurse: 'Explosive upper-back power. Shapes the back of the shoulders so posture looks sharp.',
    steps: [
      'Start like a single-arm swing.',
      'As the bell floats up, pull your elbow back and high, like starting a lawnmower, so the bell comes to your chest.',
      'Punch it back out and let it swing down between your legs.',
      'Finish all reps, then switch sides.',
    ],
    mistakes: ['Pulling with the arm before the hips snap', 'Elbow dropping low', 'Bell banging the forearm'],
    variants: {
      home:    { name: 'KB High Pull', tip: 'Learn the single-arm swing first.' },
      free:    { name: 'KB High Pull', tip: 'Good bridge toward the snatch later.' },
      machine: { name: 'Face Pull', tip: 'Rope at face height, elbows high.' },
    },
  },
  {
    id: 'kbCurl', day: 'kb2', name: 'Kettlebell Bottoms-Up Curl', kind: 'isolation', stat: 'pull',
    muscles: { primary: ['biceps', 'forearms'], secondary: [] },
    nurse: 'Arms that look trained, plus the grip for carrying and holding limbs.',
    steps: [
      'Hold the bell by the horns with both hands, bell hanging below the handle (or by the handle, bottom up, for one arm).',
      'Elbows pinned to your sides, curl it up to your chest.',
      'Squeeze, then lower slowly over 2–3 seconds.',
    ],
    mistakes: ['Swinging the hips', 'Elbows drifting forward', 'Dropping the bell fast'],
    variants: {
      home:    { name: 'KB Horn Curl', tip: 'Both hands on the horns. Bottoms-up one-arm is harder.' },
      free:    { name: 'KB or DB Curl', tip: 'Hammer grip works the forearms more.' },
      machine: { name: 'Cable Curl', tip: 'Slow lowering beats heavy weight.' },
    },
  },
  {
    id: 'kbGetUp', day: 'kb2', name: 'Turkish Get-Up', kind: 'isolation', core: true, perSide: true,
    fixed: { sets: 3, reps: '1–2', rest: 60 },
    muscles: { primary: ['abs', 'obliques', 'frontDelts'], secondary: ['glutes', 'triceps', 'upperBack'] },
    nurse: 'Floor to standing under control: exactly what you need to get up and down from the floor with a patient.',
    steps: [
      'Lie on your back, bell pressed straight up in your right hand, right knee bent, left arm and leg out at 45°.',
      'Eyes on the bell. Roll onto your left elbow, then your left hand.',
      'Lift your hips into a bridge, sweep your left leg under you to a kneel.',
      'Stand up out of the lunge. Reverse every step slowly to lie back down. Switch sides.',
    ],
    mistakes: ['Taking your eyes off the bell', 'Bent arm under the bell', 'Rushing the steps'],
    variants: {
      home:    { name: 'Turkish Get-Up', tip: 'Learn it first with a shoe balanced on your fist instead of a bell.' },
      free:    { name: 'Turkish Get-Up', tip: 'Go slow. Quality over load.' },
      machine: { name: 'Half Get-Up', tip: 'Just to the tall-sit position if space is tight.' },
    },
  },

  // ---- KB LEGS ----
  {
    id: 'kbClean', day: 'kb3', name: 'Kettlebell Clean', kind: 'compound', stat: 'legs', perSide: true,
    fixed: { sets: 4, reps: '6', rest: 60 },
    muscles: { primary: ['glutes', 'hamstrings'], secondary: ['upperBack', 'forearms', 'biceps', 'abs'] },
    nurse: 'Gets the bell from the floor to your shoulder with your hips, the same smart lifting that saves your back.',
    steps: [
      'Start like a single-arm swing.',
      'Snap your hips, keep the bell close, and "zip up a jacket" so it travels up your body.',
      'Let your hand slide around the handle so the bell lands softly in the rack: on your forearm, wrist straight, elbow tucked.',
      'Drop it back between your legs and repeat. Finish one side, then switch.',
    ],
    mistakes: ['Bell flipping over and banging your wrist (keep it closer)', 'Curling it with the arm', 'Elbow flared out in the rack'],
    variants: {
      home:    { name: 'KB Clean', tip: 'Wear a long sleeve while learning.' },
      free:    { name: 'Double KB Clean', tip: 'Two bells once one side feels smooth.' },
      machine: { name: 'Dumbbell Hang Clean', tip: 'Same hip snap with a dumbbell.' },
    },
  },
  {
    id: 'kbRackLunge', day: 'kb3', name: 'Front-Rack Reverse Lunge', kind: 'compound', stat: 'legs', perSide: true,
    muscles: { primary: ['quads', 'glutes'], secondary: ['hamstrings', 'abs', 'upperBack'] },
    nurse: 'Single-leg strength for kneeling and stepping, with the bell in the rack making your core work too.',
    steps: [
      'Clean the bell to the rack position on one side.',
      'Step that same-side leg back and lower until the back knee nearly touches the floor.',
      'Front shin stays fairly vertical, torso tall.',
      'Drive through the front heel to stand. Finish one side, then switch the bell and leg.',
    ],
    mistakes: ['Leaning toward the bell', 'Front knee caving in', 'Short, choppy steps'],
    variants: {
      home:    { name: 'Front-Rack Reverse Lunge', tip: 'Goblet hold is easier if the rack feels shaky.' },
      free:    { name: 'Double Front-Rack Reverse Lunge', tip: 'Two bells for more load.' },
      machine: { name: 'Smith Machine Reverse Lunge', tip: 'Bar guides the path.' },
    },
  },
  {
    id: 'kbSLDL', day: 'kb3', name: 'Single-Leg Romanian Deadlift', kind: 'compound', stat: 'legs', perSide: true,
    muscles: { primary: ['hamstrings', 'glutes'], secondary: ['lowerBack', 'abs', 'calves'] },
    nurse: 'Balance plus hamstring strength. Great for ankles, knees and hips that take a beating on shifts.',
    steps: [
      'Hold the bell in the hand opposite your standing leg.',
      'Soft knee, hinge forward as the free leg reaches straight back. Hips stay square to the floor.',
      'Lower until you feel a strong hamstring stretch, bell near the floor.',
      'Drive your hip forward to stand. Finish one side, then switch.',
    ],
    mistakes: ['Hips opening up toward the ceiling', 'Rounding the back', 'Rushing (balance comes from going slow)'],
    variants: {
      home:    { name: 'Single-Leg KB RDL', tip: 'Lightly touch a wall with the free hand at first.' },
      free:    { name: 'Single-Leg KB RDL', tip: 'Bell in both hands is easier to balance.' },
      machine: { name: 'Single-Leg Cable RDL', tip: 'Low pulley, opposite hand.' },
    },
  },
  {
    id: 'kbThruster', day: 'kb3', name: 'Kettlebell Thruster', kind: 'compound', stat: 'legs',
    fixed: { sets: 3, reps: '10', rest: 60 },
    muscles: { primary: ['quads', 'glutes', 'frontDelts'], secondary: ['triceps', 'abs', 'upperBack'] },
    nurse: 'Full-body conditioning: legs drive the bell overhead. Big calorie burn in very little time.',
    steps: [
      'Hold the bell by the horns at your chest, like a goblet squat.',
      'Squat down with your chest up.',
      'Drive up hard and use that momentum to press the bell overhead in one smooth motion.',
      'Bring it back to your chest as you sink into the next squat.',
    ],
    mistakes: ['Pausing between squat and press (it should flow)', 'Arching the lower back overhead', 'Half squats'],
    variants: {
      home:    { name: 'Goblet Thruster', tip: 'Lighter bell than your goblet squat.' },
      free:    { name: 'Double KB Thruster', tip: 'Two bells in the rack position.' },
      machine: { name: 'Dumbbell Thruster', tip: 'One or two dumbbells.' },
    },
  },
  {
    id: 'kbRackCarry', day: 'kb3', name: 'Front-Rack Carry', kind: 'isolation', core: true, unit: 'sec', perSide: true,
    fixed: { sets: 3, reps: '30–40', rest: 45 },
    muscles: { primary: ['abs', 'obliques'], secondary: ['upperBack', 'frontDelts', 'forearms', 'glutes'] },
    nurse: 'Carrying something heavy against your body without leaning: equipment, supplies, a child.',
    steps: ['Clean the bell to the rack on one side.', 'Walk slowly, standing perfectly tall, ribs down, breathing normally.', 'Switch sides each set.'],
    mistakes: ['Leaning away from the bell', 'Holding your breath', 'Elbow drifting out'],
    variants: {
      home:    { name: 'Front-Rack Carry', tip: 'March in place if space is tight.' },
      free:    { name: 'Front-Rack or Suitcase Carry', tip: 'Mix the two for variety.' },
      machine: { name: 'Dumbbell Rack Carry', tip: 'Hold a dumbbell at your shoulder.' },
    },
  },
  {
    id: 'kbPullThrough', day: 'kb3', name: 'Plank Pull-Through', kind: 'isolation', core: true, perSide: true,
    fixed: { sets: 3, reps: '8', rest: 45 },
    muscles: { primary: ['abs', 'obliques'], secondary: ['frontDelts', 'lats', 'triceps'] },
    nurse: 'A flat, braced core while one arm works, like reaching across a bed while you stabilize.',
    steps: [
      'High plank, feet a bit wider than hips, bell just outside your left hand.',
      'Reach under with your right hand and drag the bell to the right side.',
      'Keep your hips still and level the whole time.',
      'Switch hands and drag it back. That is 1 rep per side.',
    ],
    mistakes: ['Hips rocking or rising', 'Feet too close together', 'Rushing the drag'],
    variants: {
      home:    { name: 'Plank Pull-Through', tip: 'Drop to your knees to make it easier.' },
      free:    { name: 'Plank Pull-Through', tip: 'Heavier bell or feet closer = harder.' },
      machine: { name: 'Cable Pallof Press', tip: 'Anti-rotation alternative.' },
    },
  },
];

export const CARDIO: Cardio[] = [
  {
    id: 'kettlebell', name: 'Kettlebell Circuit', icon: '🔔',
    muscles: { primary: ['glutes', 'hamstrings', 'abs'], secondary: ['forearms', 'upperBack', 'quads', 'frontDelts'] },
    nurse: 'Explosive hip hinging plus grip. The same pattern as boosting a patient, trained for power and conditioning.',
    steps: [
      'Circuit, one round = 10 swings → 8 goblet squats → 8/side one-arm rows → 30s farmer carry → 5/side halos.',
      'Swing: hinge (like an RDL), hike the bell back between your legs, then snap your hips forward to float it to chest height. Arms are just ropes.',
      'Rest 60–90 seconds between rounds.',
    ],
    mistakes: ['Squatting the swing instead of hinging', 'Lifting the bell with the arms', 'Rounding the back at the bottom'],
    plans: { steady: '4–6 rounds at a pace where you can still talk, about 20–25 min.', intervals: 'EMOM 20 min: odd minutes 15 swings, even minutes 8 goblet squats + 20s carry.' },
    equip: 'No kettlebell at home? Hold a dumbbell vertically by one end.',
  },
  {
    id: 'stairs', name: 'Stairmaster', icon: '🪜',
    muscles: { primary: ['glutes', 'quads'], secondary: ['calves', 'hamstrings'] },
    nurse: 'Stairs are everywhere in a hospital. Builds leg endurance and the lungs to take them at a jog when there is a code.',
    steps: ['Stand tall, hands lightly on rails for balance only.', 'Take full steps, pressing through your whole foot.', 'Do not lean on the rails. If you must, lower the speed.'],
    mistakes: ['Hanging on the handrails', 'Tiny steps on the toes', 'Hunching forward'],
    plans: { steady: '25–35 min at a pace where you can talk in sentences (Zone 2).', intervals: '5 min warm-up, then 8 × (1 min fast / 1 min easy), 5 min cool-down.' },
    equip: 'At home: walk your stairs or do step-ups on a sturdy step.',
  },
  {
    id: 'cycling', name: 'Cycling', icon: '🚴',
    muscles: { primary: ['quads', 'glutes'], secondary: ['hamstrings', 'calves'] },
    nurse: 'Zero-impact, so it is great after a long shift when your feet and knees are beat up.',
    steps: ['Seat height: slight knee bend when the pedal is at the bottom.', 'Keep a steady cadence (80–95 RPM).', 'Relax your shoulders and grip.'],
    mistakes: ['Seat too low (knee pain)', 'Bouncing in the saddle at high RPM'],
    plans: { steady: '30–45 min easy Zone 2. Ideal on post-shift days.', intervals: '10 min warm-up, then 6 × (30s hard / 90s easy), 10 min cool-down.' },
    equip: 'Gym bike, spin bike, or outdoors.',
  },
  {
    id: 'running', name: 'Running', icon: '🏃',
    muscles: { primary: ['quads', 'calves', 'glutes'], secondary: ['hamstrings', 'abs'] },
    nurse: 'General heart and lung fitness for rapid responses. Keep volume moderate on days you work.',
    steps: ['Short, quick steps, landing under your hips.', 'Tall posture, relaxed arms swinging forward and back.', 'Start with run/walk intervals if you are new.'],
    mistakes: ['Overstriding (heel slamming far in front)', 'Doing every run fast'],
    plans: { steady: '20–40 min easy, conversational pace.', intervals: '10 min warm-up, then 6 × (1 min fast / 2 min walk), 5 min cool-down.' },
    equip: 'Outside or treadmill (1% incline mimics outdoors).',
  },
  {
    id: 'incline', name: 'Incline Walk', icon: '⛰️',
    muscles: { primary: ['glutes', 'hamstrings', 'calves'], secondary: ['quads'] },
    nurse: 'Low-impact fat-burning cardio that won\'t wreck your legs before a shift.',
    steps: ['Treadmill at 10–12% incline, about 3 mph.', 'Walk tall without holding the rails.'],
    mistakes: ['Holding the handrails (cuts the work in half)'],
    plans: { steady: '30–45 min at 10–12% incline.', intervals: '10 rounds of 2 min at 15% / 1 min at 5%.' },
    equip: 'Treadmill, or hills outside.',
  },
  {
    id: 'rower', name: 'Rowing Machine', icon: '🚣',
    muscles: { primary: ['lats', 'upperBack', 'quads'], secondary: ['glutes', 'hamstrings', 'biceps', 'abs'] },
    nurse: 'Full-body cardio that reinforces good pulling posture.',
    steps: ['Order: legs push, then lean back slightly, then arms pull to the lower ribs.', 'Return in reverse: arms, body, legs.', 'About 60% legs, 20% body, 20% arms.'],
    mistakes: ['Pulling with the arms first', 'Rounding the back'],
    plans: { steady: '20–30 min at 20–24 strokes per minute.', intervals: '8 × (250 m hard / 1 min easy).' },
    equip: 'Gym rower.',
  },
];

// phase: 'warmup' (moving, before lifting) or 'cooldown' (held, after).  days: which workout days it shows up on.
export const STRETCHES: Stretch[] = [
  // ---------- warm-ups ----------
  {
    id: 'catCow', name: 'Cat-Cow', phase: 'warmup', dose: '8 slow reps', days: ['push', 'pull', 'legs', 'kb', 'kb2', 'kb3'],
    muscles: { primary: ['lowerBack', 'upperBack'], secondary: ['abs'] },
    nurse: 'Wakes up a spine that has been bent over beds and charts all day.',
    steps: ['On hands and knees, hands under shoulders, knees under hips.', 'Inhale: drop your belly, lift your chest and tailbone (cow).', 'Exhale: round your back up toward the ceiling, tuck your chin (cat).', 'Move slowly, one vertebra at a time.'],
    mistakes: ['Rushing', 'Only moving the neck'],
  },
  {
    id: 'armCircles', name: 'Arm Circles', phase: 'warmup', dose: '10 each direction', days: ['push', 'pull', 'kb', 'kb2', 'kb3'],
    muscles: { primary: ['frontDelts', 'sideDelts', 'rearDelts'], secondary: ['traps'] },
    nurse: 'Gets blood into the shoulders before pressing and pulling.',
    steps: ['Stand tall, arms straight out to the sides.', 'Make small circles, gradually getting bigger.', 'Reverse direction.'],
    mistakes: ['Shrugging the shoulders up', 'Huge fast swings right away'],
  },
  {
    id: 'openBook', name: 'Open Book', phase: 'warmup', dose: '8 / side', days: ['push', 'pull'],
    muscles: { primary: ['upperBack', 'chest'], secondary: ['obliques'] },
    nurse: 'Rotates the upper back. This undoes the hunched charting posture.',
    steps: ['Lie on your side, knees bent to 90° and stacked, arms straight out in front together.', 'Keep knees together and sweep the top arm up and over to the other side, following it with your eyes.', 'Let your chest open toward the ceiling, pause, then return.'],
    mistakes: ['Knees separating', 'Forcing the arm to the floor'],
  },
  {
    id: 'worldsGreatest', name: "World's Greatest Stretch", phase: 'warmup', dose: '5 / side', days: ['legs', 'kb', 'kb2', 'kb3', 'cardio'],
    muscles: { primary: ['glutes', 'quads', 'hamstrings'], secondary: ['upperBack', 'obliques'] },
    nurse: 'Opens the hips, hamstrings and upper back in one move.',
    steps: ['Step into a long lunge, right foot forward. Put your left hand on the floor.', 'Drop your right elbow toward the inside of your right foot.', 'Rotate and reach your right arm up to the ceiling.', 'Put the hand down, straighten the front leg to stretch the hamstring, then switch sides.'],
    mistakes: ['Back knee locked and hips too high', 'Rushing the rotation'],
  },
  {
    id: 'legSwings', name: 'Leg Swings', phase: 'warmup', dose: '10 / side, each direction', days: ['legs', 'cardio'],
    muscles: { primary: ['hamstrings', 'glutes'], secondary: ['quads'] },
    nurse: 'Loosens the hips before squats and runs.',
    steps: ['Hold a wall or rack for balance.', 'Swing one leg forward and back, gradually higher.', 'Then face the wall and swing side to side across your body.'],
    mistakes: ['Arching the lower back to get height', 'Swinging wildly from the first rep'],
  },
  {
    id: 'bwSquat', name: 'Bodyweight Squats', phase: 'warmup', dose: '10 slow reps', days: ['legs'],
    muscles: { primary: ['quads', 'glutes'], secondary: ['hamstrings'] },
    nurse: 'Grooves the squat pattern before you load it.',
    steps: ['Feet shoulder-width. Arms out in front for balance.', 'Sit down slowly, pause 2 seconds at the bottom, stand up.'],
    mistakes: ['Knees caving in', 'Heels lifting'],
  },

  // ---------- cool-downs ----------
  {
    id: 'doorwayPec', name: 'Doorway Chest Stretch', phase: 'cooldown', dose: '30s / side', days: ['push', 'kb', 'kb2', 'kb3'],
    muscles: { primary: ['chest'], secondary: ['frontDelts'] },
    nurse: 'Tight chest muscles pull your shoulders forward. This brings them back.',
    steps: ['Put your forearm on a door frame, elbow at shoulder height.', 'Step through with the same-side foot until you feel a chest stretch.', 'Breathe and hold.'],
    mistakes: ['Stretching into shoulder pain', 'Elbow above shoulder height'],
  },
  {
    id: 'ohTriceps', name: 'Overhead Triceps Stretch', phase: 'cooldown', dose: '30s / side', days: ['push'],
    muscles: { primary: ['triceps'], secondary: ['lats'] },
    nurse: 'Eases the backs of the arms after pressing.',
    steps: ['Reach one arm overhead and bend the elbow so your hand drops behind your head.', 'Use the other hand to gently push the elbow back.'],
    mistakes: ['Arching the lower back'],
  },
  {
    id: 'crossBody', name: 'Cross-Body Shoulder Stretch', phase: 'cooldown', dose: '30s / side', days: ['push', 'pull'],
    muscles: { primary: ['rearDelts'], secondary: ['sideDelts', 'upperBack'] },
    nurse: 'Relieves the back of the shoulder.',
    steps: ['Bring one straight arm across your chest.', 'Use the other arm to hug it closer, just above the elbow.', 'Keep the shoulder down, away from your ear.'],
    mistakes: ['Pulling on the elbow joint itself', 'Shrugging'],
  },
  {
    id: 'childPose', name: "Child's Pose (side reach)", phase: 'cooldown', dose: '45s total', days: ['pull', 'kb2'],
    muscles: { primary: ['lats', 'lowerBack'], secondary: ['glutes'] },
    nurse: 'Decompresses the lower back after a long shift or heavy rows.',
    steps: ['Kneel, big toes together, knees wide. Sit back on your heels.', 'Walk your hands forward and rest your forehead down.', 'Walk both hands to the right for 15s, then to the left to stretch each lat.'],
    mistakes: ['Holding your breath'],
  },
  {
    id: 'neck', name: 'Upper Trap / Neck Stretch', phase: 'cooldown', dose: '30s / side', days: ['pull'],
    muscles: { primary: ['traps'], secondary: [] },
    nurse: 'Where shift stress lives. Releases tension from leaning over beds.',
    steps: ['Sit tall and hold the seat edge with your right hand.', 'Tilt your left ear toward your left shoulder.', 'Optionally rest your left hand on your head. No pulling, just the weight of the hand.'],
    mistakes: ['Yanking the head', 'Letting the held shoulder rise'],
  },
  {
    id: 'forearm', name: 'Wrist & Forearm Stretch', phase: 'cooldown', dose: '20s each way / side', days: ['pull', 'kb2'],
    muscles: { primary: ['forearms'], secondary: [] },
    nurse: 'For forearms worn out by gripping, typing and med passes.',
    steps: ['Arm straight in front, palm up. Gently pull the fingers down and back with the other hand.', 'Then palm down and gently press the back of the hand toward you.'],
    mistakes: ['Bending the elbow', 'Pushing into tingling or pain'],
  },
  {
    id: 'hipFlexor', name: 'Half-Kneeling Hip Flexor Stretch', phase: 'cooldown', dose: '30–45s / side', days: ['legs', 'kb', 'kb2', 'kb3', 'cardio'],
    muscles: { primary: ['quads'], secondary: ['glutes', 'abs'] },
    nurse: 'Tight hip flexors from standing and charting pull on the lower back. This is one of the best stretches for nurse back pain.',
    steps: ['Kneel on one knee (use a pad), other foot forward.', 'Squeeze the glute of the kneeling leg and tuck your tailbone under.', 'Shift forward slightly until you feel it in the front of the hip. Reach the same-side arm up for more.'],
    mistakes: ['Arching the lower back instead of tucking', 'Lunging too far forward'],
  },
  {
    id: 'hamstringStretch', name: 'Lying Hamstring Stretch', phase: 'cooldown', dose: '30s / side', days: ['legs', 'kb', 'kb2', 'kb3', 'cardio'],
    muscles: { primary: ['hamstrings'], secondary: ['calves'] },
    nurse: 'Loose hamstrings let you hinge without rounding your back.',
    steps: ['Lie on your back. Loop a towel or strap around one foot.', 'Raise the straight leg until you feel a stretch. Keep the other leg flat.', 'Relax and breathe.'],
    mistakes: ['Lifting the hips', 'Bending the knee a lot'],
  },
  {
    id: 'figure4', name: 'Figure-4 Glute Stretch', phase: 'cooldown', dose: '30s / side', days: ['legs', 'kb3'],
    muscles: { primary: ['glutes'], secondary: ['lowerBack'] },
    nurse: 'Relieves hip and lower back tightness. Can help sciatic-type aches.',
    steps: ['Lie on your back, knees bent.', 'Cross your right ankle over your left knee.', 'Pull the left thigh toward your chest until you feel the right glute stretch.'],
    mistakes: ['Head and shoulders lifting off the floor'],
  },
  {
    id: 'calfWall', name: 'Wall Calf Stretch', phase: 'cooldown', dose: '30s / side', days: ['legs', 'cardio'],
    muscles: { primary: ['calves'], secondary: [] },
    nurse: 'Calves take a beating on 12-hour shifts. This keeps your feet and Achilles happy.',
    steps: ['Hands on a wall, one foot back with the heel flat and the knee straight.', 'Lean in until you feel the calf stretch.', 'Then bend the back knee slightly to hit the lower calf.'],
    mistakes: ['Back heel lifting', 'Back foot turned out'],
  },
  {
    id: 'legsUpWall', name: 'Legs Up the Wall', phase: 'cooldown', dose: '3–5 min', days: [],
    muscles: { primary: ['hamstrings', 'calves'], secondary: ['lowerBack'] },
    nurse: 'Lets fluid drain from tired, swollen feet after a long shift, and calms you down for sleep.',
    steps: ['Sit sideways next to a wall, then swing your legs up as you lie back.', 'Scoot your butt close to the wall, arms relaxed.', 'Breathe slowly and stay 3–5 minutes.'],
    mistakes: ['Forcing the legs straight if hamstrings are tight (scoot back a little)'],
  },
];

// A recovery routine for after a shift, not tied to a workout day.
export const POST_SHIFT: string[] = ['catCow', 'childPose', 'hipFlexor', 'figure4', 'calfWall', 'neck', 'forearm', 'legsUpWall'];

export const BADGES: Badge[] = [
  { id: 'first',    icon: '🩺', name: 'First Shift',    desc: 'Finish your first workout' },
  { id: 'rotation', icon: '🔄', name: 'Full Rotation',  desc: 'Complete Push, Pull, Legs and Cardio' },
  { id: 'streak3',  icon: '🔥', name: 'Back-to-Back',   desc: '3-workout streak' },
  { id: 'streak10', icon: '⚡', name: 'Double Shift',   desc: '10-workout streak' },
  { id: 'pr',       icon: '🏆', name: 'Record Breaker', desc: 'Beat a personal record' },
  { id: 'pr10',     icon: '👑', name: 'PR Machine',     desc: 'Beat 10 personal records' },
  { id: 'sets100',  icon: '💯', name: 'Centurion',      desc: 'Log 100 sets' },
  { id: 'core50',   icon: '🛡️', name: 'Steel Core',     desc: 'Log 50 core sets' },
  { id: 'cardio300',icon: '🫁', name: 'Iron Lungs',     desc: '300 cardio minutes' },
  { id: 'bendy',    icon: '🧘', name: 'Bendy',          desc: 'Do 25 stretches' },
  { id: 'recovery', icon: '🛌', name: 'Self-Care Shift', desc: 'Do 5 post-shift stretch routines' },
  { id: 'night',    icon: '🌙', name: 'Night Shifter',  desc: 'Finish a workout after 9 PM' },
  { id: 'lvl5',     icon: '📋', name: 'Charge Nurse',   desc: 'Reach level 5' },
  { id: 'lvl12',    icon: '🦸', name: 'ICU Titan',      desc: 'Reach level 12' },
];

export const TITLES: [number, string][] = [[1, 'Float Pool Rookie'], [3, 'Floor Nurse'], [5, 'Charge Nurse'], [8, 'Rapid Response'], [12, 'ICU Titan'], [16, 'Code Blue Legend']];

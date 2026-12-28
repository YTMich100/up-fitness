/**
 * Single canonical muscle-group list and gym exercise template library for UP!
 * Shared across Add Exercise autocomplete/autofill, Split Builder muscle detection,
 * and Split Builder combined autocomplete.
 */
export const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Forearms',
  'Legs',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Calves',
  'Abs',
  'Core',
  'Cardio',
];

export const EXERCISE_TEMPLATES = [
  // Chest
  { name: 'Barbell Bench Press', muscleGroup: 'Chest', icon: 'chest', aliases: ['bb bench', 'bench', 'flat bench'] },
  { name: 'Incline Barbell Bench Press', muscleGroup: 'Chest', icon: 'chest', aliases: ['incline bench', 'incline bb'] },
  { name: 'Dumbbell Bench Press', muscleGroup: 'Chest', icon: 'chest', aliases: ['db bench', 'flat db'] },
  { name: 'Incline Dumbbell Press', muscleGroup: 'Chest', icon: 'chest', aliases: ['incline db', 'incline dumbbell'] },
  { name: 'Decline Bench Press', muscleGroup: 'Chest', icon: 'chest', aliases: ['decline press'] },
  { name: 'Wide Chest Press', muscleGroup: 'Chest', icon: 'chest', aliases: ['wide press', 'wide grip machine'] },
  { name: 'Machine Chest Press', muscleGroup: 'Chest', icon: 'chest', aliases: ['chest press', 'seated chest press'] },
  { name: 'Pectoral Fly', muscleGroup: 'Chest', icon: 'chest', aliases: ['pec deck', 'pectoral', 'pectoral sitting', 'chest fly machine', 'butterfly'] },
  { name: 'Cable Chest Fly', muscleGroup: 'Chest', icon: 'rope', aliases: ['cable fly', 'crossover'] },
  { name: 'Push-Ups', muscleGroup: 'Chest', icon: 'full', aliases: ['pushups', 'push up'] },
  { name: 'Chest Dips', muscleGroup: 'Chest', icon: 'down', aliases: ['weighted dips', 'dips'] },

  // Back
  { name: 'Lat Pulldown', muscleGroup: 'Back', icon: 'down', aliases: ['pulldown', 'wide lat'] },
  { name: 'Low Row', muscleGroup: 'Back', icon: 'weight', aliases: ['low cable row', 'machine low row'] },
  { name: 'Seated Row', muscleGroup: 'Back', icon: 'rope', aliases: ['row', 'cable row', 'seated cable row'] },
  { name: 'Reverse Fly', muscleGroup: 'Back', icon: 'weight', aliases: ['rear delt fly', 'reverse pec deck'] },
  { name: 'Pull-Ups', muscleGroup: 'Back', icon: 'up', aliases: ['pullups', 'pull up'] },
  { name: 'Chin-Ups', muscleGroup: 'Back', icon: 'up', aliases: ['chinups', 'chin up'] },
  { name: 'Barbell Row', muscleGroup: 'Back', icon: 'weight', aliases: ['bb row', 'bent over row', 'pendlay'] },
  { name: 'Dumbbell Row', muscleGroup: 'Back', icon: 'weight', aliases: ['db row', 'single arm row'] },
  { name: 'T-Bar Row', muscleGroup: 'Back', icon: 'weight_plate', aliases: ['tbar', 'chest supported row'] },
  { name: 'Straight-Arm Pulldown', muscleGroup: 'Back', icon: 'rope', aliases: ['lat pullover', 'cable pullover'] },
  { name: 'Deadlift', muscleGroup: 'Back', icon: 'weight', aliases: ['dl', 'conventional deadlift'] },

  // Shoulders
  { name: 'Shoulder Press', muscleGroup: 'Shoulders', icon: 'shoulders', aliases: ['ohp', 'overhead press', 'military press', 'bb ohp'] },
  { name: 'Delts Machine', muscleGroup: 'Shoulders', icon: 'shoulders', aliases: ['lateral raise machine', 'rear delt', 'delt machine'] },
  { name: 'Dumbbell Shoulder Press', muscleGroup: 'Shoulders', icon: 'shoulders', aliases: ['db ohp', 'seated db press'] },
  { name: 'Arnold Press', muscleGroup: 'Shoulders', icon: 'shoulders', aliases: ['arnold'] },
  { name: 'Lateral Raise', muscleGroup: 'Shoulders', icon: 'shoulders', aliases: ['side raise', 'lat raise', 'db lateral'] },
  { name: 'Cable Lateral Raise', muscleGroup: 'Shoulders', icon: 'rope', aliases: ['cable side raise'] },
  { name: 'Face Pull', muscleGroup: 'Shoulders', icon: 'rope', aliases: ['rear delt pull'] },
  { name: 'Barbell Shrugs', muscleGroup: 'Shoulders', icon: 'shoulders', aliases: ['shrugs', 'traps'] },

  // Biceps
  { name: 'Barbell Curl', muscleGroup: 'Biceps', icon: 'bicep', aliases: ['bb curl', 'ez bar curl'] },
  { name: 'Dumbbell Curl', muscleGroup: 'Biceps', icon: 'bicep', aliases: ['db curl', 'bicep curl'] },
  { name: 'Hammer Curl', muscleGroup: 'Biceps', icon: 'bicep', aliases: ['hammer'] },
  { name: 'Incline Dumbbell Curl', muscleGroup: 'Biceps', icon: 'bicep', aliases: ['incline curl'] },
  { name: 'Preacher Curl', muscleGroup: 'Biceps', icon: 'bicep', aliases: ['scott curl', 'machine curl'] },
  { name: 'Cable Bicep Curl', muscleGroup: 'Biceps', icon: 'rope', aliases: ['cable curl'] },
  { name: 'Concentration Curl', muscleGroup: 'Biceps', icon: 'bicep', aliases: ['conc curl'] },

  // Triceps
  { name: 'Triceps Press', muscleGroup: 'Triceps', icon: 'down', aliases: ['tricep press', 'dip machine'] },
  { name: 'Triceps Cable Pushdown', muscleGroup: 'Triceps', icon: 'rope', aliases: ['triceps cable', 'cable pushdown', 'tricep pushdown', 'rope pushdown'] },
  { name: 'Arm Extension', muscleGroup: 'Triceps', icon: 'weight', aliases: ['triceps extension machine', 'tricep extension'] },
  { name: 'Overhead Tricep Extension', muscleGroup: 'Triceps', icon: 'rope', aliases: ['overhead extension', 'katana'] },
  { name: 'Skull Crushers', muscleGroup: 'Triceps', icon: 'weight', aliases: ['lying tricep extension', 'ez skull'] },
  { name: 'Close-Grip Bench Press', muscleGroup: 'Triceps', icon: 'chest', aliases: ['cgbp', 'close grip bench'] },
  { name: 'Tricep Dips', muscleGroup: 'Triceps', icon: 'down', aliases: ['bench dips'] },
  { name: 'Dumbbell Kickback', muscleGroup: 'Triceps', icon: 'weight', aliases: ['tricep kickback'] },

  // Forearms
  { name: 'Wrist Curl', muscleGroup: 'Forearms', icon: 'weight', aliases: ['forearm curl'] },
  { name: 'Reverse Wrist Curl', muscleGroup: 'Forearms', icon: 'weight', aliases: ['wrist extension'] },
  { name: 'Reverse Barbell Curl', muscleGroup: 'Forearms', icon: 'bicep', aliases: ['reverse curl'] },
  { name: 'Farmer Carry', muscleGroup: 'Forearms', icon: 'kettlebell', aliases: ['farmers walk', 'carry'] },
  { name: 'Dead Hang', muscleGroup: 'Forearms', icon: 'up', aliases: ['bar hang', 'grip hang'] },

  // Legs
  { name: 'Back Squat', muscleGroup: 'Legs', icon: 'leg', aliases: ['squat', 'bb squat', 'barbell squat'] },
  { name: 'Front Squat', muscleGroup: 'Legs', icon: 'leg', aliases: ['fs'] },
  { name: 'Leg Press', muscleGroup: 'Legs', icon: 'leg', aliases: ['45 leg press'] },
  { name: 'Bulgarian Split Squat', muscleGroup: 'Legs', icon: 'leg', aliases: ['bss', 'split squat'] },
  { name: 'Walking Lunges', muscleGroup: 'Legs', icon: 'leg', aliases: ['lunges', 'db lunge'] },
  { name: 'Goblet Squat', muscleGroup: 'Legs', icon: 'kettlebell', aliases: ['kb squat'] },

  // Quads
  { name: 'Leg Extension', muscleGroup: 'Quads', icon: 'leg', aliases: ['quad extension'] },
  { name: 'Hack Squat', muscleGroup: 'Quads', icon: 'leg', aliases: ['hack'] },
  { name: 'Pendulum Squat', muscleGroup: 'Quads', icon: 'leg', aliases: ['pendulum'] },
  { name: 'Sissy Squat', muscleGroup: 'Quads', icon: 'leg', aliases: ['sissy'] },

  // Hamstrings
  { name: 'Romanian Deadlift', muscleGroup: 'Hamstrings', icon: 'weight', aliases: ['rdl', 'db rdl', 'bb rdl'] },
  { name: 'Seated Leg Curl', muscleGroup: 'Hamstrings', icon: 'leg', aliases: ['leg curl', 'seated curl'] },
  { name: 'Prone Leg Curl', muscleGroup: 'Hamstrings', icon: 'leg', aliases: ['lying leg curl', 'hamstring curl'] },
  { name: 'Nordic Curl', muscleGroup: 'Hamstrings', icon: 'leg', aliases: ['nordic'] },

  // Glutes
  { name: 'Hip Thrust', muscleGroup: 'Glutes', icon: 'weight_plate', aliases: ['barbell hip thrust', 'glute bridge'] },
  { name: 'Hip Abduction Machine', muscleGroup: 'Glutes', icon: 'leg', aliases: ['abductor', 'glute abduction'] },
  { name: 'Cable Kickback', muscleGroup: 'Glutes', icon: 'rope', aliases: ['glute kickback'] },
  { name: 'Step-Ups', muscleGroup: 'Glutes', icon: 'up', aliases: ['weighted step up'] },

  // Calves
  { name: 'Standing Calf Raise', muscleGroup: 'Calves', icon: 'leg', aliases: ['standing calf', 'calf raise', 'standing calves'] },
  { name: 'Seated Calf Raise', muscleGroup: 'Calves', icon: 'leg', aliases: ['seated calves'] },
  { name: 'Leg Press Calf Raise', muscleGroup: 'Calves', icon: 'leg', aliases: ['donkey calf'] },

  // Abs
  { name: 'Total Abdominal', muscleGroup: 'Abs', icon: 'abs', aliases: ['ab crunch machine', 'abdominal', 'crunch machine', 'weighted crunch'] },
  { name: 'Hanging Leg Raise', muscleGroup: 'Abs', icon: 'abs', aliases: ['leg raise', 'hlr'] },
  { name: 'Cable Crunch', muscleGroup: 'Abs', icon: 'rope', aliases: ['rope crunch', 'kneeling crunch'] },
  { name: 'Ab Wheel Rollout', muscleGroup: 'Abs', icon: 'abs', aliases: ['ab wheel', 'rollout'] },
  { name: 'Decline Sit-Up', muscleGroup: 'Abs', icon: 'abs', aliases: ['situp', 'sit up'] },

  // Core
  { name: 'Rotary Torso', muscleGroup: 'Core', icon: 'abs', aliases: ['torso rotation', 'oblique machine'] },
  { name: 'Reverse Plank', muscleGroup: 'Core', icon: 'abs', aliases: ['posterior plank'] },
  { name: 'Plank', muscleGroup: 'Core', icon: 'abs', aliases: ['weighted plank', 'forearm plank'] },
  { name: 'Russian Twist', muscleGroup: 'Core', icon: 'weight_plate', aliases: ['twist', 'obliques'] },
  { name: 'Pallof Press', muscleGroup: 'Core', icon: 'rope', aliases: ['anti rotation'] },
  { name: 'Sandbag Carry', muscleGroup: 'Core', icon: 'sandbag', aliases: ['sandbag hold', 'sandbag'] },

  // Cardio
  { name: 'Treadmill Run', muscleGroup: 'Cardio', icon: 'running_belt', aliases: ['running', 'jog', 'incline walk'] },
  { name: 'Battle Ropes', muscleGroup: 'Cardio', icon: 'rope', aliases: ['ropes', 'wave ropes'] },
  { name: 'Jump Rope', muscleGroup: 'Cardio', icon: 'rope', aliases: ['skipping'] },
  { name: 'Rowing Machine', muscleGroup: 'Cardio', icon: 'wave', aliases: ['erg', 'rower'] },
  { name: 'Stairmaster', muscleGroup: 'Cardio', icon: 'up', aliases: ['stairs', 'stair climber'] },
  { name: 'Kettlebell Swing', muscleGroup: 'Cardio', icon: 'kettlebell', aliases: ['kb swing', 'swing'] },
  { name: 'Assault Bike', muscleGroup: 'Cardio', icon: 'fire', aliases: ['air bike', 'echo bike'] },
];

/**
 * Case-insensitive search across template name, muscleGroup, and shorthand aliases.
 */
export function searchExerciseTemplates(query, limit = 24) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];

  const buckets = [[], [], [], []];
  for (const tpl of EXERCISE_TEMPLATES) {
    const name = tpl.name.toLowerCase();
    const muscle = tpl.muscleGroup.toLowerCase();
    const aliases = tpl.aliases || [];

    if (name.startsWith(q)) {
      buckets[0].push(tpl);
    } else if (aliases.some((a) => a.toLowerCase().startsWith(q))) {
      buckets[1].push(tpl);
    } else if (name.includes(q) || aliases.some((a) => a.toLowerCase().includes(q))) {
      buckets[2].push(tpl);
    } else if (muscle.includes(q)) {
      buckets[3].push(tpl);
    }
  }

  return buckets.flat().slice(0, limit);
}

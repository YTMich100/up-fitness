import { GYM_INSIGHTS_DA } from './gymInsightsDa.js';

/**
 * 112 niche, science-backed hypertrophy, biomechanics, strength/CNS,
 * recovery/sleep, and nutrition/physiology notes (strictly 1-2 short lines each).
 */
export const GYM_INSIGHTS = [
  // Hypertrophy & Biomechanics (36)
  'Lengthened partials in the bottom half of a rep often match or beat full ROM for hypertrophy.',
  'Mechanical tension at long muscle lengths triggers strong stretch-mediated growth signaling.',
  'Seated leg curls outperform lying curls for distal hamstrings because hip flexion pre-stretches them.',
  'Overhead triceps extensions bias the long head more than pushdowns via shoulder flexion stretch.',
  'Incline curls place the biceps long head into greater shoulder extension before elbow flexion begins.',
  'Using straps on heavy rows and pulldowns removes grip bottlenecks so your lats reach true failure.',
  'Pressing slightly inside the scapular plane (~30° tuck) aligns humeral travel and spares the front capsule.',
  'Cables keep tension near peak at the top or bottom; free weights peak only where gravity maximizes the moment arm.',
  'Most hypertrophy occurs within 0–3 reps in reserve, where high-threshold motor units stay fully recruited.',
  'Beyond ~8–10 hard sets per muscle in one session, additional sets yield steep diminishing returns.',
  'Rest 2–3 minutes between heavy compounds so local acidosis and neural fatigue stop capping tension.',
  'Isolations still recover faster in 60–90 seconds, though 2 minutes lets you hold more total load across sets.',
  'Internal cues ("squeeze the pec") bias isolation activation; external cues ("push the floor") raise compound output.',
  'A 1-second pause at the bottom strips elastic stretch-reflex assistance and forces pure contractile tension.',
  'Chest-supported rows remove lower-back isometric limits, shifting almost all fatigue directly into the upper back.',
  'Driving elbows close to the torso biases the lats; flaring elbows near 60° shifts load onto the mid-traps and rhomboids.',
  'Elevating heels on squats frees ankle dorsiflexion, keeping the torso upright and lengthening quad moment arms.',
  'Calves show disproportionate growth from a 2-second dead pause in full stretch, where the Achilles tendon unloads.',
  'Unilateral presses and rows trade a little total load for symmetry and lower bilateral neural inhibition.',
  'Slowing the eccentric to 2–3 seconds prevents momentum leaks without wasting energy on 6-second tempos.',
  'Lateral raises peak harder at the bottom when performed from a wrist-height cable rather than dumbbells.',
  'Leg extensions with the seat leaned slightly back pre-stretch the rectus femoris across the hip joint.',
  'Preacher curls overload the shortest moment arm near the bottom; standing curls peak around 90° elbow flexion.',
  'High-rep sets (15–30) can build similar muscle to 6–12 reps only when pushed genuinely close to failure.',
  'Slight kyphotic rounding on a chest-supported mid-back row lets scapulae protract fully for a deeper stretch.',
  'Keeping shoulders depressed during cable crossovers reduces upper-trap takeover in the pec contraction.',
  'Neutral-grip pull-ups distribute elbow-flexor torque heavily to the brachioradialis alongside the lats.',
  'Rotating wrists from neutral to supinated through a dumbbell curl recruits biceps supination alongside flexion.',
  'A wider squat stance shifts torque from quads toward adductors and glutes, especially near the hole.',
  'Romanian deadlifts stall glute and hamstring stretch once the pelvis stops hinging—stop before the spine flexes.',
  'Rear-delt flyes lose rear-delt bias the moment your shoulder blades pinch together early in the rep.',
  'Dumbbell bench press allows natural convergence at the top, taking the pecs deeper into horizontal adduction.',
  'High-tension drop sets save time, though straight sets with full rest preserve higher average mechanical tension.',
  'Weighted spinal-flexion crunches beat static planks for rectus abdominis hypertrophy because they load dynamic ROM.',
  'Front-loaded split squats bias quads with knee travel; a forward torso lean shifts leverage back to the glutes.',
  'Matching your grip width to shoulder width plus a hand keeps wrist torque neutral on horizontal presses.',

  // Strength & CNS (26)
  'Heavy axial loads (squats, deadlifts) generate far higher CNS fatigue than leg presses at equal effort.',
  'Pushing the concentric with maximal intent recruits high-threshold fibers faster, even when the bar moves slowly.',
  'A 360° abdominal brace into a belt creates intra-abdominal pressure that turns the torso into a rigid column.',
  'The Valsalva maneuver sharply stabilizes the spine under heavy loads—reset air briefly at the top between reps.',
  'Ramp-up sets should climb in weight with low reps (1–3) so you prime the CNS without pre-fatiguing work sets.',
  'One heavy top set followed by 2–3 back-off sets at −10% load builds strength while limiting junk fatigue.',
  'Cluster sets (e.g., 4×2 with 20s intra-rest) maintain bar speed and crisp technique under near-maximal loads.',
  'Dead-stop reps on the floor or pins remove bounce, forging starting strength out of your weakest position.',
  'Isometric pushes against pins for 3–5 seconds specifically raise force at your sticking-point joint angle.',
  'Crushing the bar hard triggers irradiation, involuntarily stiffening the rotator cuff and upper back.',
  'Double progression—adding reps inside a range before adding weight—prevents micro-fatigue spikes on isolations.',
  'Micro-loading with 0.5–1.25 kg increments keeps overhead presses and curls progressing months after linear jumps stall.',
  'Grip fatigue on double-overhand pulls down-regulates neural drive to the back before your spine ever tires.',
  'True 1RM strength requires 1–3 weeks of tapered volume so accumulated fatigue stops masking neural readiness.',
  'Fast warm-up singles 10–15% above your work weight briefly potentiate firing rate via post-activation potentiation.',
  'Touching the chest softly without sinking keeps shoulder stability crisp and competition-style force honest.',
  'Hook grip locks a deadlift bar symmetrically without the supinated-arm torque risk of mixed grip.',
  'High-frequency low-fatigue skill singles sharpen squat and press motor patterns faster than one brutal weekly session.',
  'Stalling mid-shin on a deadlift usually reflects wedge/quad drive off the floor; stalling above knees signals hip lock.',
  'Taking a 3-second walkout pause settles bar oscillation and prevents losing back tightness before rep one.',
  'Alternating heavy-light days on the same lift spares connective tissue while keeping motor patterns grooved.',
  'CNS fatigue shows up first as slower bar speed on identical warm-up weights, well before muscles feel sore.',
  'Unilateral grip tension drops sharply when wrists extend backward—stack knuckles vertically over the forearms.',
  'Pulling slack out of the barbell before initiating leg drive stops the hips from shooting up first.',
  'A narrow foot press position raises knee-extension torque; placing feet high and wide biases hip extensors.',
  'Wave loading (e.g., 5–3–2, then heavier 5–3–2) lets the nervous system handle more load on the second wave.',

  // Recovery & Sleep (24)
  'Cold plunges within 4–6 hours after lifting blunt mTOR and satellite-cell signaling tied to hypertrophy.',
  'Caffeine has a 5–7 hour half-life—an afternoon espresso still occupies ~25% of receptors at midnight.',
  'Cutting caffeine 9–10 hours before bed preserves slow-wave deep sleep, where peak GH pulses occur.',
  'Local muscle soreness reflects eccentric damage and novelty, not how effectively a set stimulated growth.',
  'The repeated bout effect makes your second exposure to an exercise far less sore without reducing stimulus.',
  'Proactive deloads cut working volume 40–50% while keeping load high, shedding fatigue without losing strength.',
  'Two nights of ~5 hours sleep noticeably lower maximal output and shift calorie deficits toward lean-mass loss.',
  'Zone 2 cardio (2–3× weekly) enlarges stroke volume and speeds phosphocreatine recovery between heavy sets.',
  'A 10-minute drop in core body temperature before bed—via a warm shower 60 minutes prior—accelerates sleep onset.',
  'Tendons adapt slower than muscle belly; hold connective-tissue jumps modest during rapid strength surges.',
  '15 g of gelatin or collagen plus 50 mg vitamin C ~45 minutes before light tendon work supports collagen synthesis.',
  'Systematic fatigue accumulates across sessions; when two consecutive lifts drop reps, drop volume before changing splits.',
  'NSAIDs taken routinely post-workout can interfere with early prostaglandin signaling linked to muscle adaptation.',
  'Alcohol near bedtime fragments REM sleep and suppresses overnight muscle protein synthesis even at moderate doses.',
  'Foam rolling transiently expands ROM via stretch tolerance without permanently remodeling fascia length.',
  'Static stretching held >60s right before maximal lifting slightly blunts peak force—save long holds for post-session.',
  'Dynamic warm-ups targeting the joints you will load raise muscle temperature and viscous compliance faster than jogging.',
  'Bright outdoor morning light anchors cortisol rhythm so melatonin reliably rises 14–16 hours later.',
  'Systemic stress from work or travel draws from the same recovery pool as an extra hard leg session.',
  'Passive rest beats active flushing for acutely overworked joints, while light walking clears lower-body stiffness.',
  'Splitting heavy lower-body volume across two sessions lowers per-day soreness and raises quality reps per set.',
  'Elevated resting heart rate alongside sluggish warm-up reps signals autonomic debt before obvious exhaustion.',
  'Heat exposure (sauna post-lift) boosts plasma volume and heat-shock proteins without blunting hypertrophy like ice baths.',
  'Isometric tendon holds (3×30–45s at ~70% MVC) can calm patellar or elbow irritation while preserving strength.',

  // Nutrition & Physiology (26)
  'Pairing 500–1000 mg sodium with fast carbs pre-workout expands plasma volume, sharpening pump and neural drive.',
  'Most meals need ~2.5–3 g of leucine (roughly 25–40 g complete protein) to maximally trigger MPS.',
  'Muscle protein synthesis enters a ~3–5 hour refractory window after a full bolus—spacing beats grazing.',
  '30–40 g of slow-digesting protein (casein or skyr) before sleep supports positive overnight nitrogen balance.',
  'Creatine works via chronic muscle saturation—3–5 g daily matters far more than exact pre- or post-workout timing.',
  'Taking creatine alongside carbs and protein slightly speeds uptake into skeletal muscle via insulin signaling.',
  'Keeping fiber and heavy fats low 60–90 minutes pre-lift speeds gastric emptying and prevents sluggish sets.',
  'Glycogen depletion hits high-rep volume work hard before it affects low-rep maximal singles.',
  'A high-carb refeed after brutal lower-body volume restores intramuscular glycogen and spares cortisol spikes.',
  'Potassium balances intracellular sodium across muscle membranes; low intake shows up as early cramping under volume.',
  'Pure L-citrulline (6–8 g) raises nitric oxide more reliably than under-dosed citrulline malate blends.',
  'Beta-alanine buffers H⁺ via muscle carnosine, mainly helping hard efforts lasting 60–240 seconds.',
  'Nitrates from beets peak plasma nitrite ~2–3 hours post-intake and slightly cut oxygen cost on high-rep work.',
  'Dietary fat dropping below ~0.6 g/kg/day over months can suppress endogenous testosterone and mood.',
  'A brief maintenance phase at equilibrium calories resensitizes leptin, thyroid output, and training drive.',
  'Whey digests rapidly for post-lift convenience; whole mixed meals match net daily protein accretion equally well.',
  'Liquid intra-workout carbs (20–40 g) only pay off during demanding sessions pushing past 75–90 minutes.',
  'Mild electrolyte loss (1–2% bodyweight in sweat) trims peak force and slows motor-unit firing rate.',
  'Plant proteins reach equal MPS potency when dosed ~20–30% higher or blended (e.g., pea + rice) for leucine.',
  'Large protein meals eaten late never "waste" amino acids—slower gut transit simply extends oxidation protection.',
  'Aggressive deficits past ~0.7–1.0% bodyweight per week sharply raise lean-mass loss risk on lean lifters.',
  'Carbonated drinks right before heavy bracing add gastric gas and reduce comfortable intra-abdominal pressure.',
  'Iron and B12 deficiencies mimic overtraining through quiet drops in oxygen transport and set-to-set stamina.',
  'Vitamin D levels below sufficiency correlate with weaker Type II fiber recruitment and slower recovery.',
  'Post-workout carbs replenish muscle glycogen fastest within two hours, mainly when training the same muscle again soon.',
  'Bicarbonate loading buffers high-acid sets, though small staged doses avoid GI distress compared to one bolus.',
];

function getSeason(month) {
  if (month === 11 || month === 0 || month === 1) return 'winter';
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  return 'autumn';
}

function getTimeBucket(hour) {
  if (hour >= 4 && hour <= 6) return 'early';
  if (hour >= 7 && hour <= 11) return 'morning';
  if (hour >= 12 && hour <= 16) return 'afternoon';
  if (hour >= 17 && hour <= 20) return 'evening';
  return 'late';
}

const SEASONAL_GREETINGS = {
  winter: {
    early: ['Quiet winter dawn', 'Crisp early morning'],
    morning: ['Crisp winter morning', 'Bright winter morning'],
    afternoon: ['Cold winter afternoon', 'Clear winter afternoon'],
    evening: ['Crisp winter evening', 'Still winter evening'],
    late: ['Late winter night', 'Quiet late night'],
  },
  spring: {
    early: ['Fresh spring dawn', 'Early spring morning'],
    morning: ['Bright spring morning', 'Clear spring morning'],
    afternoon: ['Mild spring afternoon', 'Open spring afternoon'],
    evening: ['Soft spring evening', 'Calm spring evening'],
    late: ['Quiet spring night', 'Late night session'],
  },
  summer: {
    early: ['Early summer dawn', 'Cool summer morning'],
    morning: ['Bright summer morning', 'Warm summer morning'],
    afternoon: ['Warm summer afternoon', 'High summer afternoon'],
    evening: ['Long summer evening', 'Warm summer evening'],
    late: ['Warm late night', 'Late summer night'],
  },
  autumn: {
    early: ['Cool autumn dawn', 'Crisp early morning'],
    morning: ['Crisp autumn morning', 'Clear autumn morning'],
    afternoon: ['Cool autumn afternoon', 'Amber autumn afternoon'],
    evening: ['Golden autumn evening', 'Cool autumn evening'],
    late: ['Quiet autumn night', 'Late night session'],
  },
};

const SEASONAL_GREETINGS_DA = {
  winter: {
    early: ['Stille vintermorgen', 'Frisk tidlig morgen'],
    morning: ['Frisk vintermorgen', 'Klar vintermorgen'],
    afternoon: ['Kold vintereftermiddag', 'Klar vintereftermiddag'],
    evening: ['Frisk vinteraften', 'Stille vinteraften'],
    late: ['Sen aften-session', 'Stille vinternat'],
  },
  spring: {
    early: ['Frisk forårsmorgen', 'Tidlig forårsmorgen'],
    morning: ['Lys forårsmorgen', 'Klar forårsmorgen'],
    afternoon: ['Mild forårseftermiddag', 'Frisk forårseftermiddag'],
    evening: ['Rolig forårsaften', 'Mild forårsaften'],
    late: ['Sen aften-session', 'Stille forårsnat'],
  },
  summer: {
    early: ['Tidlig sommermorgen', 'Kølig sommermorgen'],
    morning: ['Lys sommermorgen', 'Varm sommermorgen'],
    afternoon: ['Varm sommereftermiddag', 'Lys sommereftermiddag'],
    evening: ['Lang sommeraften', 'Varm sommeraften'],
    late: ['Varm sen aften', 'Sen aften-session'],
  },
  autumn: {
    early: ['Kølig efterårsmorgen', 'Frisk tidlig morgen'],
    morning: ['Frisk efterårsmorgen', 'Klar efterårsmorgen'],
    afternoon: ['Kølig efterårseftermiddag', 'Klar efterårseftermiddag'],
    evening: ['Gylden efterårsaften', 'Kølig efterårsaften'],
    late: ['Sen aften-session', 'Stille efterårsnat'],
  },
};

export function getInsightsForLanguage(lang = 'en') {
  return lang === 'da' ? GYM_INSIGHTS_DA : GYM_INSIGHTS;
}

export function getDailyInsightIndex(now = new Date()) {
  const seed = now.getFullYear() * 372 + (now.getMonth() + 1) * 31 + now.getDate();
  return Math.abs(seed) % GYM_INSIGHTS.length;
}

export function getSeasonalGreeting(displayName = '', now = new Date(), lang = 'en') {
  const month = now.getMonth();
  const date = now.getDate();
  const day = now.getDay();
  const hour = now.getHours();
  const bucket = getTimeBucket(hour);
  const season = getSeason(month);
  const cleanName = String(displayName || '').trim();
  const isDa = lang === 'da';

  let base;
  if (month === 0 && date <= 3) {
    if (isDa) {
      base = bucket === 'late' ? 'Stille nytårsnat' : bucket === 'afternoon' ? 'God nytårseftermiddag' : bucket === 'evening' ? 'God nytårsaften' : 'Frisk nytårsmorgen';
    } else {
      base = bucket === 'late' ? 'Quiet New Year night' : 'Fresh New Year morning';
      if (bucket === 'afternoon') base = 'Fresh New Year afternoon';
      if (bucket === 'evening') base = 'Fresh New Year evening';
    }
  } else if (month === 11 && date === 31) {
    base = isDa
      ? bucket === 'late' ? 'Årets sidste aften' : 'Sidste dag på året'
      : bucket === 'late' ? 'Year-end late night' : 'Last day of the year';
  } else if (month === 11 && date >= 24 && date <= 26) {
    const labelDa = bucket === 'early' || bucket === 'morning' ? 'morgen' : bucket === 'afternoon' ? 'eftermiddag' : bucket === 'evening' ? 'aften' : 'nat';
    base = isDa
      ? `Rolig jule${labelDa}`
      : bucket === 'late' ? 'Quiet holiday night' : `Calm holiday ${bucket === 'early' ? 'morning' : bucket}`;
  } else if ((day === 0 || day === 6) && bucket === 'morning') {
    base = isDa
      ? 'God weekendtræning'
      : day === 0 ? 'Easy Sunday morning' : 'Sharp Saturday morning';
  } else if (bucket === 'late' && date % 2 === 0) {
    base = isDa ? 'Sen aften-session' : 'Late night session';
  } else {
    const table = isDa ? SEASONAL_GREETINGS_DA : SEASONAL_GREETINGS;
    const pool = table[season]?.[bucket] || (isDa ? ['Klar til træning'] : ['Ready to lift']);
    base = pool[(now.getFullYear() + date) % pool.length];
  }

  return cleanName ? `${base}, ${cleanName}.` : `${base}.`;
}

export function mapFrictionMultipliers(inputs) {
  const interruptionMap = { 1: 1.05, 2: 1.12, 3: 1.22, 4: 1.35, 5: 1.55 };
  const reworkMap = { 1: 1.0, 2: 1.08, 3: 1.16, 4: 1.28, 5: 1.42 };
  const mentalMap = { 1: 1.0, 2: 1.07, 3: 1.15, 4: 1.28, 5: 1.45 };
  const familiarityMap = {
    familiar: 1.0,
    somewhat_new: 1.15,
    new: 1.32,
  };

  return {
    interruption: interruptionMap[inputs.interruptionLevel],
    rework: reworkMap[inputs.reworkFrequency],
    mental: mentalMap[inputs.mentalDifficulty],
    familiarity: familiarityMap[inputs.familiarity],
  };
}

export function combineFriction(multipliers) {
  const values = Object.values(multipliers);
  // Multiply to keep individual effects explicit; cap to avoid runaway outputs.
  const product = values.reduce((acc, val) => acc * val, 1);
  return Math.min(product, 6);
}

export function buildDrivers(multipliers) {
  const labels = {
    interruption: "Interruption level",
    rework: "Rework frequency",
    mental: "Mental difficulty",
    familiarity: "Task familiarity",
  };

  const sorted = Object.entries(multipliers)
    .filter(([, value]) => value > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  if (!sorted.length) return "Inputs are calm; schedule should align closely to the ideal hours.";

  return sorted
    .map(([key, value]) => {
      const percent = Math.round((value - 1) * 100);
      return `${labels[key]} adds ~${percent}%`;
    })
    .join("; ");
}

export function estimateRealityTime(inputs) {
  const { idealHours, hoursPerDay, daysPerWeek, interruptionLevel, familiarity, reworkFrequency, mentalDifficulty } =
    inputs;

  if (idealHours <= 0 || hoursPerDay <= 0 || daysPerWeek <= 0) {
    throw new Error("Ideal hours, hours per day, and days per week must be greater than zero.");
  }

  const weeklyHours = hoursPerDay * daysPerWeek;
  const multipliers = mapFrictionMultipliers({
    interruptionLevel,
    familiarity,
    reworkFrequency,
    mentalDifficulty,
  });

  const frictionMultiplier = combineFriction(multipliers);
  const adjustedHours = idealHours * frictionMultiplier;

  // Provide a range to communicate uncertainty.
  const lowHours = adjustedHours * 0.9;
  const highHours = adjustedHours * 1.25;

  const weeks = adjustedHours / weeklyHours;
  const days = weeks * 7;

  return {
    frictionMultiplier,
    adjustedHours,
    lowHours,
    highHours,
    weeks,
    days,
    weeklyHours,
    drivers: buildDrivers(multipliers),
  };
}

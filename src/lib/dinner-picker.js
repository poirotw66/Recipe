/** Cycle only through recipes that fit the full prep + cook time budget. */
export function pickNextDinner(recipes, maxMinutes, currentSlug) {
  const eligible = recipes.filter((recipe) => recipe.totalTime <= maxMinutes);
  if (!eligible.length) return undefined;
  const currentIndex = eligible.findIndex((recipe) => recipe.slug === currentSlug);
  // Make a changed budget offer a different cooking option when one is available.
  if (currentIndex < 0) {
    return eligible.find((recipe) => recipe.totalTime > maxMinutes - 10) ?? eligible[0];
  }
  return eligible[(currentIndex + 1) % eligible.length];
}

export const dinnerSelectionStorageKey = "bloom-dinner-picker";
export const calorieLimits = [400, 450, 500];
export const costLimits = [40, 60, 80];

export function filterDinners(recipes, budget, calories = 0, cost = 0) {
  return recipes.filter(recipe => recipe.totalTime <= budget
    && (!calories || recipe.calories <= calories)
    && (!cost || recipe.cost <= cost));
}

/** Restore only a supported budget and an eligible recipe in this locale's candidates. */
export function restoreDinnerSelection(serialized, recipes) {
  if (typeof serialized !== "string") return undefined;
  try {
    const value = JSON.parse(serialized);
    if (!value || Array.isArray(value) || typeof value !== "object"
      || ![10, 20, 30].includes(value.budget) || typeof value.slug !== "string") {
      return undefined;
    }
    const { budget, calories = 0, cost = 0, slug } = value;
    if (![0, ...calorieLimits].includes(calories) || ![0, ...costLimits].includes(cost)) return undefined;
    const eligible = filterDinners(recipes, budget, calories, cost);
    return eligible.some(item => item.slug === slug)
      ? { budget, slug, ...(calories && { calories }), ...(cost && { cost }) }
      : undefined;
  } catch {
    return undefined;
  }
}

/** Draw uniformly from eligible alternatives without changing the thumbnail order. */
export function drawDinner(recipes, maxMinutes, currentSlug, random = Math.random) {
  const alternatives = recipes.filter(item => item.totalTime <= maxMinutes && item.slug !== currentSlug);
  return alternatives[Math.floor(random() * alternatives.length)] ?? pickNextDinner(recipes, maxMinutes);
}

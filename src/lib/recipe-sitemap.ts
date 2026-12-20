import { getCollection } from "astro:content";
import { localePath, type Locale } from "./i18n";
import {
  getRecipeIndexEligibility,
  indexableRecipeLocales,
  type RecipeIndexTier
} from "./recipe-index-eligibility";
import type { LocalizedRecipeEntry } from "./recipe-locale";
import type { SitemapEntry } from "./sitemap";

export type RecipeSitemapGroup = "core" | "other-zh" | "en" | "ja-ko-pilot";

type LocalizedEntry = { locale: Locale; recipe: LocalizedRecipeEntry };

function belongsToGroup(
  group: RecipeSitemapGroup,
  locale: Locale,
  tier: RecipeIndexTier
): boolean {
  if (group === "core") return tier === "core";
  if (group === "other-zh") return locale === "zh-TW" && tier === "other";
  if (group === "en") return locale === "en" && tier === "other";
  return (locale === "ja" || locale === "ko") && tier === "pilot";
}

async function localizedEntries(): Promise<LocalizedEntry[]> {
  const [zh, en, ja, ko] = await Promise.all([
    getCollection("recipes"),
    getCollection("recipes-en"),
    getCollection("recipes-ja"),
    getCollection("recipes-ko")
  ]);

  return [
    ...zh.map((recipe) => ({ locale: "zh-TW" as const, recipe })),
    ...en.map((recipe) => ({ locale: "en" as const, recipe })),
    ...ja.map((recipe) => ({ locale: "ja" as const, recipe })),
    ...ko.map((recipe) => ({ locale: "ko" as const, recipe }))
  ];
}

export async function buildRecipeSitemapEntries(
  group: RecipeSitemapGroup
): Promise<SitemapEntry[]> {
  const all = await localizedEntries();
  const originals = new Map(all.filter(row => row.locale === "zh-TW")
    .map(({ recipe }) => [recipe.slug, recipe.data] as const));
  const availableBySlug = new Map<string, Locale[]>();

  for (const { locale, recipe } of all) {
    const locales = availableBySlug.get(recipe.slug) ?? [];
    locales.push(locale);
    availableBySlug.set(recipe.slug, locales);
  }

  return all.flatMap(({ locale, recipe }) => {
    const eligibility = getRecipeIndexEligibility(recipe.slug, locale);
    if (!eligibility.indexable || !belongsToGroup(group, locale, eligibility.tier)) {
      return [];
    }

    // Reject a broken translation before publishing a new sitemap. Do not
    // silently drop a previously submitted URL or change its robots policy.
    if (locale !== "zh-TW") {
      const source = originals.get(recipe.slug);
      const data = recipe.data;
      if (!source || data.title === source.title || data.description === source.description ||
          data.steps.some(step => source.steps.includes(step)) ||
          data.steps.length !== source.steps.length || data.totalTime !== source.totalTime ||
          data.servings !== source.servings || data.coverImage !== source.coverImage) {
        throw new Error(`Review translation before submission: ${locale}/${recipe.slug}`);
      }
    }

    const alternates = indexableRecipeLocales(
      recipe.slug,
      availableBySlug.get(recipe.slug) ?? [locale]
    ).map((alternateLocale) => ({
      locale: alternateLocale,
      path: localePath(alternateLocale, `/recipes/${recipe.slug}`)
    }));

    return [{
      path: localePath(locale, `/recipes/${recipe.slug}`),
      image: recipe.data.coverImage,
      lastmod: recipe.data.updatedAt.toISOString().slice(0, 10),
      alternates
    }];
  });
}

export async function buildSubmittedRecipeSitemapEntries(): Promise<SitemapEntry[]> {
  const groups: RecipeSitemapGroup[] = ["core", "other-zh", "en", "ja-ko-pilot"];
  const entries = (await Promise.all(groups.map(buildRecipeSitemapEntries))).flat();
  return [...new Map(entries.map((entry) => [entry.path, entry])).values()];
}

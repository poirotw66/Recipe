import type { APIRoute } from "astro";
import { recipeData } from "../lib/recipe-data";

export const GET: APIRoute = async () => Response.json(await recipeData());

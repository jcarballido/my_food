import { ApiError } from "./api.js";
import { addDays, daysInMonth, toIsoDate } from "../utils/date.js";
import type {
  CalendarRecipe,
  Ingredient,
  Recipe,
  RecipeCreateInput,
  RecipeIconName,
  RecipeUpdateInput,
  RecipeWithScheduleInput,
  Schedule,
  ScheduleCook,
} from "../types/api.js";

const DEMO_USER_ID = "00000000-0000-4000-8000-000000000000";
const DEMO_USER_EMAIL = "guest@dnnr.demo";

type DemoRecipe = CalendarRecipe;

let recipes: DemoRecipe[] = buildSeedRecipes();
let generatedId = 0;

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  generatedId += 1;
  return `demo-${Date.now()}-${generatedId}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function cloneIngredient(ingredient: Ingredient): Ingredient {
  return { ...ingredient };
}

function cloneSchedule(schedule: Schedule): Schedule {
  return { ...schedule };
}

function toRecipe(record: DemoRecipe): Recipe {
  return {
    id: record.id,
    name: record.name,
    notes: record.notes,
    url: record.url,
    icon: record.icon,
    created_by: record.created_by,
    updated_by: record.updated_by,
    created_at: record.created_at,
    updated_at: record.updated_at,
    ingredients: record.ingredients.map(cloneIngredient),
  };
}

function toCalendarRecipe(record: DemoRecipe): CalendarRecipe {
  return {
    ...toRecipe(record),
    schedules: record.schedules.map(cloneSchedule),
  };
}

function findRecipe(recipeId: string): DemoRecipe {
  const recipe = recipes.find((item) => item.id === recipeId);
  if (!recipe) throw new ApiError(404, "not_found", "Recipe not found");
  return recipe;
}

function assertUniqueName(name: string, exceptRecipeId?: string): void {
  const duplicate = recipes.some(
    (recipe) => recipe.id !== exceptRecipeId && recipe.name === name,
  );
  if (duplicate) {
    throw new ApiError(409, "conflict", "A recipe with this name already exists.");
  }
}

function buildRecipe(
  input: RecipeCreateInput,
): DemoRecipe {
  const name = input.name.trim();
  if (name.length === 0) {
    throw new ApiError(400, "bad_request", "A recipe name is required.");
  }
  assertUniqueName(name);

  const timestamp = nowIso();
  const id = makeId();

  return {
    id,
    name,
    notes: input.notes ?? null,
    url: input.url ?? null,
    icon: input.icon ?? "utensils",
    created_by: DEMO_USER_ID,
    updated_by: DEMO_USER_ID,
    created_at: timestamp,
    updated_at: timestamp,
    ingredients: (input.ingredients ?? []).map((ingredient) => ({
      id: makeId(),
      recipe_id: id,
      name: ingredient.name.trim(),
      quantity: ingredient.quantity ?? null,
    })),
    schedules: [],
  };
}

function buildSchedule(
  recipeId: string,
  input: { start_date: string; end_date: string; cook?: ScheduleCook | null },
): Schedule {
  if (input.end_date < input.start_date) {
    throw new ApiError(400, "bad_request", "The end date cannot precede the start date.");
  }
  const timestamp = nowIso();
  return {
    id: makeId(),
    recipe_id: recipeId,
    start_date: input.start_date,
    end_date: input.end_date,
    cook: input.cook ?? null,
    created_at: timestamp,
    updated_at: timestamp,
  };
}

function buildSeedRecipes(): DemoRecipe[] {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const firstOfMonth = toIsoDate(year, month, 1);
  const at = (day: number) => addDays(firstOfMonth, day - 1);
  const timestamp = nowIso();
  let sequence = 0;

  const ingredient = (recipeId: string, name: string, quantity: string | null): Ingredient => ({
    id: `00000000-0000-4000-8000-${String(++sequence).padStart(12, "0")}`,
    recipe_id: recipeId,
    name,
    quantity,
  });

  const schedule = (
    recipeId: string,
    startDate: string,
    endDate: string,
    cook: ScheduleCook | null = null,
  ): Schedule => ({
    id: `00000000-0000-4000-8001-${String(++sequence).padStart(12, "0")}`,
    recipe_id: recipeId,
    start_date: startDate,
    end_date: endDate,
    cook,
    created_at: timestamp,
    updated_at: timestamp,
  });

  const makeRecipe = (
    id: string,
    name: string,
    icon: RecipeIconName,
    notes: string | null,
    url: string | null,
    ingredients: Array<[string, string | null]>,
    schedules: Schedule[],
  ): DemoRecipe => ({
    id,
    name,
    notes,
    url,
    icon,
    created_by: DEMO_USER_ID,
    updated_by: DEMO_USER_ID,
    created_at: timestamp,
    updated_at: timestamp,
    ingredients: ingredients.map(([ingredientName, quantity]) =>
      ingredient(id, ingredientName, quantity),
    ),
    schedules,
  });

  const misoSalmon = "00000000-0000-4000-8002-000000000001";
  const chicken = "00000000-0000-4000-8002-000000000002";
  const pancakes = "00000000-0000-4000-8002-000000000003";
  const pasta = "00000000-0000-4000-8002-000000000004";
  const shakshuka = "00000000-0000-4000-8002-000000000005";
  const salad = "00000000-0000-4000-8002-000000000006";

  return [
    makeRecipe(
      misoSalmon,
      "Miso Salmon",
      "fish",
      "A sweet-savoury weeknight favourite. Serve with steamed rice.",
      "https://example.com/miso-salmon",
      [
        ["Salmon fillets", "2"],
        ["White miso", "2 tbsp"],
        ["Honey", "1 tbsp"],
        ["Sesame seeds", "1 tsp"],
      ],
      [
        schedule(misoSalmon, at(4), at(5), "J"),
        schedule(misoSalmon, at(18), at(19)),
      ],
    ),
    makeRecipe(
      chicken,
      "Lemon Herb Chicken",
      "beef",
      "Roast with potatoes and finish with plenty of lemon.",
      null,
      [
        ["Chicken thighs", "6"],
        ["Lemon", "2"],
        ["Rosemary", "2 sprigs"],
        ["Garlic", "3 cloves"],
      ],
      [schedule(chicken, at(9), at(11), "H")],
    ),
    makeRecipe(
      pancakes,
      "Weekend Pancakes",
      "egg",
      "A lazy Sunday breakfast. Add blueberries if you have them.",
      "https://example.com/pancakes",
      [
        ["Flour", "2 cups"],
        ["Milk", "1½ cups"],
        ["Eggs", "2"],
        ["Maple syrup", null],
      ],
      [schedule(pancakes, at(13), at(14))],
    ),
    makeRecipe(
      pasta,
      "Roasted Tomato Pasta",
      "utensils",
      "Blister the tomatoes until they collapse, then toss with pasta.",
      null,
      [
        ["Pasta", "400 g"],
        ["Cherry tomatoes", "500 g"],
        ["Garlic", "4 cloves"],
        ["Olive oil", "3 tbsp"],
      ],
      [schedule(pasta, at(21), at(23), "J")],
    ),
    makeRecipe(
      shakshuka,
      "Shakshuka",
      "egg",
      "A spiced tomato skillet with eggs baked right in.",
      null,
      [
        ["Eggs", "4"],
        ["Tomato passata", "400 g"],
        ["Red pepper", "1"],
        ["Cumin", "1 tsp"],
      ],
      [schedule(shakshuka, at(27), addDays(at(27), 4))],
    ),
    makeRecipe(
      salad,
      "Green Goddess Salad",
      "utensils",
      "Keep this one in the collection for a fresh side dish.",
      null,
      [
        ["Little gem lettuce", "2"],
        ["Cucumber", "1"],
        ["Herbs", "1 handful"],
        ["Yoghurt", "3 tbsp"],
      ],
      [],
    ),
  ];
}

/** Restores the bundled sample data and discards all demo changes. */
export function resetDemoData(): void {
  recipes = buildSeedRecipes();
  generatedId = 0;
}

export const demoRecipeService = {
  async list(): Promise<Recipe[]> {
    return recipes
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(toRecipe);
  },

  async getById(id: string): Promise<Recipe> {
    return toRecipe(findRecipe(id));
  },

  async create(input: RecipeCreateInput): Promise<Recipe> {
    const recipe = buildRecipe(input);
    recipes = [...recipes, recipe];
    return toRecipe(recipe);
  },

  async createWithSchedule(
    input: RecipeWithScheduleInput,
  ): Promise<{ recipe: Recipe; schedule: Schedule }> {
    const recipe = buildRecipe({
      ...input.recipe,
      ingredients: input.ingredients,
    });
    const schedule = buildSchedule(recipe.id, input.schedule);
    recipe.schedules = [schedule];
    recipes = [...recipes, recipe];
    return { recipe: toRecipe(recipe), schedule: cloneSchedule(schedule) };
  },

  async update(id: string, input: RecipeUpdateInput): Promise<Recipe> {
    const recipe = findRecipe(id);
    if (input.name !== undefined) {
      const name = input.name.trim();
      if (name.length === 0) {
        throw new ApiError(400, "bad_request", "A recipe name is required.");
      }
      assertUniqueName(name, id);
      recipe.name = name;
    }
    if (input.notes !== undefined) recipe.notes = input.notes;
    if (input.url !== undefined) recipe.url = input.url;
    if (input.icon !== undefined) recipe.icon = input.icon;
    if (input.ingredients !== undefined) {
      recipe.ingredients = input.ingredients.map((ingredient) => ({
        id: makeId(),
        recipe_id: id,
        name: ingredient.name.trim(),
        quantity: ingredient.quantity ?? null,
      }));
    }
    recipe.updated_by = DEMO_USER_ID;
    recipe.updated_at = nowIso();
    return toRecipe(recipe);
  },

  async remove(id: string): Promise<void> {
    findRecipe(id);
    recipes = recipes.filter((recipe) => recipe.id !== id);
  },

  async listIngredients(recipeId: string): Promise<Ingredient[]> {
    return findRecipe(recipeId).ingredients.map(cloneIngredient);
  },

  async createSchedule(
    recipeId: string,
    input: { start_date: string; end_date: string; cook?: ScheduleCook | null },
  ): Promise<Schedule> {
    const recipe = findRecipe(recipeId);
    const schedule = buildSchedule(recipeId, input);
    recipe.schedules = [...recipe.schedules, schedule];
    return cloneSchedule(schedule);
  },

  async updateSchedule(
    recipeId: string,
    scheduleId: string,
    input: {
      start_date?: string;
      end_date?: string;
      cook?: ScheduleCook | null;
    },
  ): Promise<Schedule> {
    const recipe = findRecipe(recipeId);
    const schedule = recipe.schedules.find((item) => item.id === scheduleId);
    if (!schedule) throw new ApiError(404, "not_found", "Schedule not found");

    const nextStart = input.start_date ?? schedule.start_date;
    const nextEnd = input.end_date ?? schedule.end_date;
    if (nextEnd < nextStart) {
      throw new ApiError(400, "bad_request", "The end date cannot precede the start date.");
    }

    if (input.start_date !== undefined) schedule.start_date = input.start_date;
    if (input.end_date !== undefined) schedule.end_date = input.end_date;
    if (input.cook !== undefined) schedule.cook = input.cook;
    schedule.updated_at = nowIso();
    return cloneSchedule(schedule);
  },

  async deleteSchedule(recipeId: string, scheduleId: string): Promise<void> {
    const recipe = findRecipe(recipeId);
    const nextSchedules = recipe.schedules.filter((item) => item.id !== scheduleId);
    if (nextSchedules.length === recipe.schedules.length) {
      throw new ApiError(404, "not_found", "Schedule not found");
    }
    recipe.schedules = nextSchedules;
  },

  async listSchedules(recipeId: string): Promise<Schedule[]> {
    return findRecipe(recipeId).schedules.map(cloneSchedule);
  },
};

export const demoCalendarService = {
  async getMonth(month: number, year: number): Promise<CalendarRecipe[]> {
    const monthStart = toIsoDate(year, month, 1);
    const monthEnd = toIsoDate(year, month, daysInMonth(year, month));

    return recipes
      .filter((recipe) =>
        recipe.schedules.some(
          (schedule) =>
            schedule.start_date <= monthEnd && schedule.end_date >= monthStart,
        ),
      )
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((recipe) => ({
        ...toCalendarRecipe(recipe),
        schedules: recipe.schedules
          .filter(
            (schedule) =>
              schedule.start_date <= monthEnd && schedule.end_date >= monthStart,
          )
          .map(cloneSchedule),
      }));
  },
};

/** Marker used by the header to show who is signed in during a demo. */
export const demoUser = {
  id: DEMO_USER_ID,
  email: DEMO_USER_EMAIL,
};

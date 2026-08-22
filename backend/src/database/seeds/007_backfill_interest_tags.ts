import type { Knex } from "knex";

// First-pass tagging: derives kriolturcv interest tags from the existing
// `category` enum so the feed has something to score against immediately.
// Meant to be refined by hand per place afterwards — this is a starting
// point, not a permanent source of truth.
const CATEGORY_TO_INTERESTS: Record<string, string[]> = {
  praia: ["diving", "kite-surf"],
  montanha: ["trails"],
  natureza: ["trails", "diving"],
  historia: ["family-roots"],
  cultura: ["family-roots", "morna-food"],
};

export async function seed(knex: Knex): Promise<void> {
  for (const [category, tags] of Object.entries(CATEGORY_TO_INTERESTS)) {
    await knex("tourist_places")
      .where({ category })
      .update({ interest_tags: JSON.stringify(tags) });
  }
}

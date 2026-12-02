import { db } from "../../database/connection";
import type { PlaceFilters, TouristPlace } from "./places.types";

/** Port the use cases depend on — never `db()` directly. See ReviewsRepository for the same rationale. */
export interface PlacesRepository {
  placeExists(id: number): Promise<boolean>;
  findById(id: number): Promise<TouristPlace | undefined>;
  findAll(filters: PlaceFilters & { limit: number; offset: number }): Promise<TouristPlace[]>;
  countAll(filters: PlaceFilters): Promise<number>;

  hasLike(userId: number, placeId: number): Promise<boolean>;
  /** Inserts the like (idempotent — a concurrent duplicate is swallowed, not thrown) and increments the counter. Returns the updated like count. */
  like(userId: number, placeId: number): Promise<number>;
  /** Deletes the like (only decrements if a row actually existed, avoiding double-decrement under a race) and returns the updated like count. */
  unlike(userId: number, placeId: number): Promise<number>;

  countFavorites(placeId: number): Promise<number>;
  hasFavorite(userId: number, placeId: number): Promise<boolean>;
  listLikedPlacesByUser(userId: number): Promise<Array<TouristPlace & { liked_at: Date }>>;
  listFavoritedPlacesByUser(userId: number): Promise<Array<TouristPlace & { favorited_at: Date }>>;

  getGlobalAverageRating(): Promise<number>;
  /** Feed candidate pool, ordered by confidence-weighted rating — see GetFeedUseCase. */
  findFeedPool(input: { islands: string[]; limit: number; globalAvg: number; confidenceK: number }): Promise<TouristPlace[]>;
}

function buildFilteredQuery(filters: PlaceFilters) {
  let query = db("tourist_places");
  if (filters.island) {
    query = query.where("island", filters.island);
  }
  if (filters.category) {
    query = query.where("category", filters.category);
  }
  if (filters.search) {
    const search = filters.search;
    query = query.where((builder) => {
      builder.where("name", "like", `%${search}%`).orWhere("description", "like", `%${search}%`).orWhere("island", "like", `%${search}%`);
    });
  }
  return query;
}

export class KnexPlacesRepository implements PlacesRepository {
  async placeExists(id: number): Promise<boolean> {
    const place = await db("tourist_places").where({ id }).first();
    return Boolean(place);
  }

  async findById(id: number): Promise<TouristPlace | undefined> {
    return db<TouristPlace>("tourist_places").where({ id }).first();
  }

  async findAll(filters: PlaceFilters & { limit: number; offset: number }): Promise<TouristPlace[]> {
    const query = buildFilteredQuery(filters);
    return query.clone().select("*").orderBy("rating", "desc").limit(filters.limit).offset(filters.offset);
  }

  async countAll(filters: PlaceFilters): Promise<number> {
    const query = buildFilteredQuery(filters);
    const row = await query.clone().count("* as count").first();
    return Number(row?.count ?? 0);
  }

  async hasLike(userId: number, placeId: number): Promise<boolean> {
    const like = await db("place_likes").where({ user_id: userId, place_id: placeId }).first();
    return Boolean(like);
  }

  async like(userId: number, placeId: number): Promise<number> {
    try {
      await db("place_likes").insert({ user_id: userId, place_id: placeId });
      await db("tourist_places").where({ id: placeId }).increment("likes", 1);
    } catch (insertError: any) {
      if (insertError.code !== "ER_DUP_ENTRY") {
        throw insertError;
      }
    }
    const place = await db("tourist_places").where({ id: placeId }).first();
    return place?.likes || 0;
  }

  async unlike(userId: number, placeId: number): Promise<number> {
    const deletedCount = await db("place_likes").where({ user_id: userId, place_id: placeId }).del();
    if (deletedCount > 0) {
      await db("tourist_places").where({ id: placeId }).decrement("likes", 1);
    }
    const place = await db("tourist_places").where({ id: placeId }).first();
    return place?.likes || 0;
  }

  async countFavorites(placeId: number): Promise<number> {
    const row = await db("favorites").where({ place_id: placeId }).count("* as count").first();
    return Number(row?.count ?? 0);
  }

  async hasFavorite(userId: number, placeId: number): Promise<boolean> {
    const favorite = await db("favorites").where({ user_id: userId, place_id: placeId }).first();
    return Boolean(favorite);
  }

  async listLikedPlacesByUser(userId: number): Promise<Array<TouristPlace & { liked_at: Date }>> {
    return db("place_likes")
      .join("tourist_places", "place_likes.place_id", "tourist_places.id")
      .where("place_likes.user_id", userId)
      .select("tourist_places.*", "place_likes.created_at as liked_at")
      .orderBy("place_likes.created_at", "desc");
  }

  async listFavoritedPlacesByUser(userId: number): Promise<Array<TouristPlace & { favorited_at: Date }>> {
    return db("favorites")
      .join("tourist_places", "favorites.place_id", "tourist_places.id")
      .where("favorites.user_id", userId)
      .select("tourist_places.*", "favorites.created_at as favorited_at")
      .orderBy("favorites.created_at", "desc");
  }

  async getGlobalAverageRating(): Promise<number> {
    const row = await db("tourist_places").avg("rating as avg").first();
    return Number(row?.avg ?? 0);
  }

  async findFeedPool(input: { islands: string[]; limit: number; globalAvg: number; confidenceK: number }): Promise<TouristPlace[]> {
    let query = db<TouristPlace>("tourist_places");
    if (input.islands.length > 0) {
      query = query.whereIn("island", input.islands);
    }
    return query
      .select("*")
      .orderByRaw("(rating * review_count + ? * ?) / (review_count + ?) DESC", [
        input.globalAvg,
        input.confidenceK,
        input.confidenceK,
      ])
      .limit(input.limit);
  }
}

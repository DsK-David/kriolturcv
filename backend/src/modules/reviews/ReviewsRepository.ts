import type { Knex } from "knex";
import { db } from "../../database/connection";
import type { Review, ReviewWithAuthor } from "./reviews.types";

/**
 * Port the use cases depend on — never `db()` directly. Lets tests substitute
 * an in-memory fake without touching business rules, and keeps every knex
 * detail (joins, transactions, FK cascades) behind one seam.
 *
 * Write methods take an explicit `Knex.Transaction` so a use case can insert
 * a review, recompute the place rating, and bump the user's counter as one
 * atomic unit — see `runInTransaction`.
 */
export interface ReviewsRepository {
  placeExists(placeId: number): Promise<boolean>;
  findByUserAndPlace(userId: number, placeId: number): Promise<Review | undefined>;
  listByPlace(placeId: number, limit: number, offset: number): Promise<ReviewWithAuthor[]>;
  countByPlace(placeId: number): Promise<number>;
  insert(trx: Knex.Transaction, input: { userId: number; placeId: number; rating: number; comment: string }): Promise<void>;
  update(trx: Knex.Transaction, reviewId: number, input: { rating: number; comment: string }): Promise<void>;
  delete(trx: Knex.Transaction, reviewId: number): Promise<void>;
  recomputePlaceRating(trx: Knex.Transaction, placeId: number): Promise<void>;
  adjustUserReviewsCount(trx: Knex.Transaction, userId: number, delta: 1 | -1): Promise<void>;
  runInTransaction<T>(fn: (trx: Knex.Transaction) => Promise<T>): Promise<T>;
}

export class KnexReviewsRepository implements ReviewsRepository {
  async placeExists(placeId: number): Promise<boolean> {
    const place = await db("tourist_places").where({ id: placeId }).first();
    return Boolean(place);
  }

  async findByUserAndPlace(userId: number, placeId: number): Promise<Review | undefined> {
    return db<Review>("reviews").where({ user_id: userId, place_id: placeId }).first();
  }

  async listByPlace(placeId: number, limit: number, offset: number): Promise<ReviewWithAuthor[]> {
    return db("reviews")
      .join("users", "reviews.user_id", "users.id")
      .where("reviews.place_id", placeId)
      .select(
        "reviews.id",
        "reviews.user_id",
        "reviews.rating",
        "reviews.comment",
        "reviews.created_at",
        "users.name as userName"
      )
      .orderBy("reviews.created_at", "desc")
      .limit(limit)
      .offset(offset);
  }

  async countByPlace(placeId: number): Promise<number> {
    const row = await db("reviews").where({ place_id: placeId }).count("* as count").first();
    return Number(row?.count ?? 0);
  }

  async insert(
    trx: Knex.Transaction,
    input: { userId: number; placeId: number; rating: number; comment: string }
  ): Promise<void> {
    await trx("reviews").insert({
      user_id: input.userId,
      place_id: input.placeId,
      rating: input.rating,
      comment: input.comment,
    });
  }

  async update(trx: Knex.Transaction, reviewId: number, input: { rating: number; comment: string }): Promise<void> {
    await trx("reviews")
      .where({ id: reviewId })
      .update({ rating: input.rating, comment: input.comment, updated_at: new Date() });
  }

  async delete(trx: Knex.Transaction, reviewId: number): Promise<void> {
    await trx("reviews").where({ id: reviewId }).del();
  }

  async recomputePlaceRating(trx: Knex.Transaction, placeId: number): Promise<void> {
    const stats = await trx("reviews")
      .where({ place_id: placeId })
      .avg("rating as avgRating")
      .count("* as count")
      .first();

    await trx("tourist_places")
      .where({ id: placeId })
      .update({
        rating: stats?.avgRating ?? 0,
        review_count: Number(stats?.count ?? 0),
      });
  }

  async adjustUserReviewsCount(trx: Knex.Transaction, userId: number, delta: 1 | -1): Promise<void> {
    if (delta === 1) {
      await trx("user_profiles").where({ user_id: userId }).increment("reviews_count", 1);
    } else {
      await trx("user_profiles").where({ user_id: userId }).decrement("reviews_count", 1);
    }
  }

  async runInTransaction<T>(fn: (trx: Knex.Transaction) => Promise<T>): Promise<T> {
    return db.transaction(fn);
  }
}

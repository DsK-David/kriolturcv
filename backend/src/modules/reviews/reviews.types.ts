export interface Review {
  id: number;
  user_id: number;
  place_id: number;
  rating: number;
  comment: string;
  created_at: Date;
  updated_at: Date;
}

export interface ReviewWithAuthor extends Review {
  userName: string;
}

export interface SubmitReviewInput {
  placeId: number;
  userId: number;
  rating: number;
  comment: string;
}

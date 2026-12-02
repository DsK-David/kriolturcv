/** The list/feed summary shape — what `/places` and `/feed` return per item. */
export type Place = {
  id: number;
  name: string;
  island: string;
  category: string;
  description: string;
  image_url: string;
  rating: number;
  entry_price: string | null;
};

/** The full shape returned by `/places/:id` — adds fields the summary omits. */
export type PlaceDetail = Place & {
  latitude: number;
  longitude: number;
  likes: number;
  opening_hours: string | null;
};

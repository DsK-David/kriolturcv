/** Lean shape for a map pin — doesn't need opening_hours/entry_price, but does need
 * description + likes for the preview card (mirrors PlaceDetailScreen's card). */
export type MapPin = {
  id: number;
  name: string;
  island: string;
  category: string;
  description: string;
  latitude: number;
  longitude: number;
  rating: number;
  likes: number;
};

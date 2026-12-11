import { Types } from "mongoose";
import { Destination, Review } from "@/models";

/** Saves (or updates) a visitor's rating for a site and refreshes the site's average. Shared by the signed-in reviews page and the one-tap link sent to the visitor's phone. */
export async function saveReview(userId: any, destinationId: any, rating: number, comment?: string) {
  await Review.updateOne({ user: userId, destination: destinationId }, { rating, comment }, { upsert: true });
  const [agg] = await Review.aggregate([{ $match: { destination: new Types.ObjectId(String(destinationId)) } }, { $group: { _id: null, avg: { $avg: "$rating" }, n: { $sum: 1 } } }]);
  if (agg) await Destination.updateOne({ _id: destinationId }, { rating: Math.round(agg.avg * 10) / 10, ratingCount: agg.n });
}

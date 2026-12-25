import type { ChartDataPoint, Review, TopicCloudItem, TopicCluster } from "@/types";

export function buildChartDataFromReviews(reviews: Review[]): ChartDataPoint[] {
  const byMonth = new Map<string, { ratings: number[]; sentiments: number[] }>();

  for (const review of reviews) {
    const month = review.date.slice(0, 7);
    const bucket = byMonth.get(month) || { ratings: [], sentiments: [] };
    bucket.ratings.push(review.rating);
    bucket.sentiments.push(review.sentiment_score);
    byMonth.set(month, bucket);
  }

  return Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([date, { ratings, sentiments }]) => ({
      date,
      rating: Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10,
      sentiment: Math.round(sentiments.reduce((a, b) => a + b, 0) / sentiments.length),
      review_count: ratings.length,
    }));
}

export function buildTopicCloudFromClusters(clusters: TopicCluster[]): TopicCloudItem[] {
  return clusters.map((cluster) => ({
    name: cluster.name,
    count: cluster.review_count,
    sentiment:
      cluster.avg_sentiment >= 60 ? "positive" : cluster.avg_sentiment <= 40 ? "negative" : "neutral",
  }));
}

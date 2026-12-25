import type {
  SessionUser,
  Review,
  TopicCluster,
  ConnectedSource,
  VersionRelease,
  ChartDataPoint,
  TopicCloudItem,
  RoadmapData,
} from "@/types";

export const MOCK_USER: SessionUser = {
  id: "demo-user-reviewiq",
  email: "demo@reviewiq.ai",
  full_name: "Sarah Mitchell",
  company: "FlowApp Inc",
  app_name: "FlowApp",
  email_verified: true,
  subscription_tier: "team",
  subscription_status: "active",
  subscription_expires_at: new Date(Date.now() + 365 * 86400000).toISOString(),
  trial_ends_at: null,
  stripe_customer_id: null,
  is_demo: true,
  created_at: "2026-01-15T08:00:00Z",
  reviews_count: 1247,
};

export const MOCK_SOURCES: ConnectedSource[] = [
  { id: "src-1", user_id: "demo-user-reviewiq", source: "app_store", name: "FlowApp (iOS)", connected: true, review_count: 847, last_sync: "2026-06-21T06:00:00Z", status: "connected" },
  { id: "src-2", user_id: "demo-user-reviewiq", source: "google_play", name: "FlowApp (Android)", connected: true, review_count: 312, last_sync: "2026-06-21T06:00:00Z", status: "connected" },
  { id: "src-3", user_id: "demo-user-reviewiq", source: "trustpilot", name: "FlowApp Business", connected: true, review_count: 88, last_sync: "2026-06-20T18:00:00Z", status: "connected" },
];

export const MOCK_VERSIONS: VersionRelease[] = [
  { version: "v2.0", date: "2026-03-15", platform: "iOS & Android" },
  { version: "v2.1", date: "2026-05-28", platform: "iOS & Android" },
  { version: "v2.1.1", date: "2026-06-10", platform: "iOS" },
];

export const MOCK_REVIEWS: Review[] = [
  { id: "rev-001", user_id: "demo-user-reviewiq", source: "app_store", rating: 1, title: "Onboarding is broken", text: "After the v2.1 update I can't get past the onboarding screen. It keeps crashing when I try to connect my calendar. Used to love this app but now it's unusable.", author: "MikeJ_2024", date: "2026-06-20T14:30:00Z", sentiment: "negative", sentiment_score: 12, topics: ["onboarding", "crash", "calendar"], status: "new", version: "v2.1" },
  { id: "rev-002", user_id: "demo-user-reviewiq", source: "app_store", rating: 2, title: "New UI is confusing", text: "The redesign in v2.1 made everything harder to find. Where did the quick-add button go? Took me 10 minutes to figure out how to create a task.", author: "ProductivityFan", date: "2026-06-19T09:15:00Z", sentiment: "negative", sentiment_score: 25, topics: ["ui/ux", "onboarding", "tasks"], status: "new", version: "v2.1" },
  { id: "rev-003", user_id: "demo-user-reviewiq", source: "google_play", rating: 1, title: "Crashes on startup", text: "App crashes immediately after splash screen since last update. Samsung Galaxy S24. Cleared cache, reinstalled — still broken.", author: "AndroidUser99", date: "2026-06-19T16:45:00Z", sentiment: "negative", sentiment_score: 8, topics: ["crash", "android", "startup"], status: "new", version: "v2.1" },
  { id: "rev-004", user_id: "demo-user-reviewiq", source: "app_store", rating: 5, title: "Best productivity app!", text: "Love the new dark mode and the widget support. Calendar sync is seamless now. Team collaboration features are exactly what we needed.", author: "StartupCEO", date: "2026-06-18T11:00:00Z", sentiment: "positive", sentiment_score: 92, topics: ["dark mode", "widgets", "collaboration"], status: "responded", version: "v2.1" },
  { id: "rev-005", user_id: "demo-user-reviewiq", source: "google_play", rating: 3, title: "Good but needs offline mode", text: "Great app overall but I travel a lot and need offline access to my tasks. Notion and Todoist both have this. Would be 5 stars with offline support.", author: "RemoteWorker", date: "2026-06-17T20:30:00Z", sentiment: "neutral", sentiment_score: 55, topics: ["offline mode", "feature request"], status: "new" },
  { id: "rev-006", user_id: "demo-user-reviewiq", source: "app_store", rating: 2, title: "Onboarding keeps looping", text: "Stuck in onboarding loop. Every time I open the app it asks me to set up again even though I completed it. Very frustrating after the update.", author: "iOSDev22", date: "2026-06-17T08:20:00Z", sentiment: "negative", sentiment_score: 18, topics: ["onboarding", "bug"], status: "ticket_created", version: "v2.1" },
  { id: "rev-007", user_id: "demo-user-reviewiq", source: "trustpilot", rating: 4, title: "Solid for small teams", text: "We switched from Asana and the migration was smooth. Pricing is fair. Would love better reporting dashboards though.", author: "TechStartup Ltd", date: "2026-06-16T14:00:00Z", sentiment: "positive", sentiment_score: 78, topics: ["migration", "pricing", "reporting"], status: "responded" },
  { id: "rev-008", user_id: "demo-user-reviewiq", source: "app_store", rating: 1, title: "Lost all my data", text: "Updated to v2.1 and all my projects disappeared. Support hasn't responded in 3 days. Switching to competitor.", author: "AngryUser42", date: "2026-06-15T22:10:00Z", sentiment: "negative", sentiment_score: 5, topics: ["data loss", "support", "competitor"], status: "new", version: "v2.1" },
  { id: "rev-009", user_id: "demo-user-reviewiq", source: "google_play", rating: 4, title: "Notifications improved", text: "The new notification system is much better. Smart reminders actually work now. Still wish there was a snooze option.", author: "OrganizedLife", date: "2026-06-14T10:45:00Z", sentiment: "positive", sentiment_score: 82, topics: ["notifications", "reminders"], status: "responded", version: "v2.1" },
  { id: "rev-010", user_id: "demo-user-reviewiq", source: "app_store", rating: 3, title: "Slow on older devices", text: "App feels sluggish on iPhone 12 since v2.1. Animations are choppy and scrolling stutters in the task list.", author: "BudgetPhone", date: "2026-06-13T15:30:00Z", sentiment: "negative", sentiment_score: 40, topics: ["performance", "animations"], status: "new", version: "v2.1" },
  { id: "rev-011", user_id: "demo-user-reviewiq", source: "app_store", rating: 5, title: "Widget is perfect", text: "The new home screen widget is exactly what I wanted. Shows today's tasks at a glance. Beautiful design.", author: "DesignLover", date: "2026-06-12T09:00:00Z", sentiment: "positive", sentiment_score: 95, topics: ["widgets", "design"], status: "responded", version: "v2.1" },
  { id: "rev-012", user_id: "demo-user-reviewiq", source: "google_play", rating: 2, title: "Can't login with Google", text: "Google sign-in broken after update. Gets stuck on loading spinner. Email login still works.", author: "GoogleFan", date: "2026-06-11T18:20:00Z", sentiment: "negative", sentiment_score: 22, topics: ["authentication", "google login"], status: "new", version: "v2.1" },
];

export const MOCK_CLUSTERS: TopicCluster[] = [
  { id: "topic-1", user_id: "demo-user-reviewiq", name: "Onboarding Issues", review_count: 47, avg_sentiment: 18, trend: "up", trend_percent: 340, sample_quote: "After the v2.1 update I can't get past the onboarding screen...", sentiment_breakdown: { positive: 2, negative: 42, neutral: 3 }, version_correlation: "v2.1 update (3 weeks ago) correlates with 340% increase in onboarding complaints", reviews: ["rev-001", "rev-002", "rev-006"] },
  { id: "topic-2", user_id: "demo-user-reviewiq", name: "App Crashes", review_count: 31, avg_sentiment: 10, trend: "up", trend_percent: 180, sample_quote: "App crashes immediately after splash screen since last update.", sentiment_breakdown: { positive: 0, negative: 29, neutral: 2 }, version_correlation: "v2.1 update correlates with 180% increase in crash reports", reviews: ["rev-003"] },
  { id: "topic-3", user_id: "demo-user-reviewiq", name: "Offline Mode Request", review_count: 28, avg_sentiment: 55, trend: "stable", trend_percent: 5, sample_quote: "Great app but I need offline access to my tasks.", sentiment_breakdown: { positive: 8, negative: 5, neutral: 15 }, reviews: ["rev-005"] },
  { id: "topic-4", user_id: "demo-user-reviewiq", name: "Widgets & Dark Mode", review_count: 24, avg_sentiment: 88, trend: "up", trend_percent: 45, sample_quote: "Love the new dark mode and widget support!", sentiment_breakdown: { positive: 22, negative: 0, neutral: 2 }, reviews: ["rev-004", "rev-011"] },
  { id: "topic-5", user_id: "demo-user-reviewiq", name: "Performance Issues", review_count: 19, avg_sentiment: 35, trend: "up", trend_percent: 90, sample_quote: "App feels sluggish on iPhone 12 since v2.1.", sentiment_breakdown: { positive: 1, negative: 15, neutral: 3 }, version_correlation: "Performance complaints spiked after v2.1 animation overhaul", reviews: ["rev-010"] },
  { id: "topic-6", user_id: "demo-user-reviewiq", name: "Data Loss", review_count: 8, avg_sentiment: 5, trend: "up", trend_percent: 400, sample_quote: "Updated to v2.1 and all my projects disappeared.", sentiment_breakdown: { positive: 0, negative: 8, neutral: 0 }, version_correlation: "Critical: data loss reports started immediately after v2.1 release", reviews: ["rev-008"] },
];

export const MOCK_CHART_DATA: ChartDataPoint[] = [
  { date: "2025-07", rating: 4.3, sentiment: 72, review_count: 89 },
  { date: "2025-08", rating: 4.4, sentiment: 74, review_count: 95 },
  { date: "2025-09", rating: 4.2, sentiment: 70, review_count: 102 },
  { date: "2025-10", rating: 4.5, sentiment: 76, review_count: 88 },
  { date: "2025-11", rating: 4.4, sentiment: 75, review_count: 91 },
  { date: "2025-12", rating: 4.3, sentiment: 73, review_count: 78 },
  { date: "2026-01", rating: 4.2, sentiment: 71, review_count: 85 },
  { date: "2026-02", rating: 4.1, sentiment: 69, review_count: 92 },
  { date: "2026-03", rating: 4.0, sentiment: 65, review_count: 110 },
  { date: "2026-04", rating: 4.2, sentiment: 70, review_count: 98 },
  { date: "2026-05", rating: 4.3, sentiment: 74, review_count: 105 },
  { date: "2026-06", rating: 4.1, sentiment: 68, review_count: 247 },
];

export const MOCK_TOPIC_CLOUD: TopicCloudItem[] = [
  { name: "Onboarding", count: 47, sentiment: "negative" },
  { name: "Crashes", count: 31, sentiment: "negative" },
  { name: "Offline Mode", count: 28, sentiment: "neutral" },
  { name: "Widgets", count: 24, sentiment: "positive" },
  { name: "Dark Mode", count: 22, sentiment: "positive" },
  { name: "Performance", count: 19, sentiment: "negative" },
  { name: "Notifications", count: 16, sentiment: "positive" },
  { name: "UI/UX", count: 15, sentiment: "negative" },
  { name: "Data Loss", count: 8, sentiment: "negative" },
  { name: "Collaboration", count: 12, sentiment: "positive" },
];

export const MOCK_ROADMAP: RoadmapData = {
  generated_at: "2026-06-21T08:00:00Z",
  top_features: [
    { title: "Offline Mode", type: "feature", review_count: 28, evidence: ["RemoteWorker: 'need offline access to my tasks'", "3 similar requests this month"], priority: "high" },
    { title: "Snooze for Reminders", type: "feature", review_count: 14, evidence: ["OrganizedLife: 'wish there was a snooze option'"], priority: "medium" },
    { title: "Reporting Dashboards", type: "feature", review_count: 11, evidence: ["TechStartup Ltd: 'Would love better reporting dashboards'"], priority: "medium" },
    { title: "Bulk Task Import", type: "feature", review_count: 9, evidence: ["Multiple CSV import requests"], priority: "low" },
    { title: "Custom Themes", type: "feature", review_count: 7, evidence: ["Users requesting color customization"], priority: "low" },
  ],
  top_bugs: [
    { title: "Onboarding Loop/Crash", type: "bug", review_count: 47, evidence: ["47 reviews mention onboarding issues post-v2.1"], version_correlation: "340% increase after v2.1", priority: "high" },
    { title: "App Crashes on Startup", type: "bug", review_count: 31, evidence: ["Crash reports on Samsung, Pixel devices"], version_correlation: "180% increase after v2.1", priority: "high" },
    { title: "Data Loss After Update", type: "bug", review_count: 8, evidence: ["Projects disappeared after v2.1 update"], version_correlation: "Started immediately after v2.1", priority: "high" },
    { title: "Google Sign-in Broken", type: "bug", review_count: 12, evidence: ["Google OAuth stuck on loading"], version_correlation: "v2.1 auth refactor", priority: "medium" },
    { title: "Performance on Older Devices", type: "bug", review_count: 19, evidence: ["Sluggish on iPhone 12, animations choppy"], version_correlation: "v2.1 animation overhaul", priority: "medium" },
  ],
  praise_items: [
    { title: "Home Screen Widgets", type: "praise", review_count: 24, evidence: ["Users love the new widget design"], priority: "high" },
    { title: "Dark Mode", type: "praise", review_count: 22, evidence: ["Consistently praised in 5-star reviews"], priority: "high" },
    { title: "Smart Notifications", type: "praise", review_count: 16, evidence: ["Notification system 'much better'"], priority: "medium" },
  ],
  competitive_mentions: [
    { title: "Notion Comparison", type: "competitive", review_count: 6, evidence: ["Users comparing offline features to Notion"], priority: "medium" },
    { title: "Todoist Comparison", type: "competitive", review_count: 4, evidence: ["Mentioned for offline and snooze features"], priority: "low" },
    { title: "Asana Migration", type: "competitive", review_count: 3, evidence: ["Positive migration experience from Asana"], priority: "low" },
  ],
};

export const MOCK_RESPONSES: Record<string, string> = {
  "rev-001": "Hi Mike, we're sorry about the onboarding crash after v2.1. Our team identified a calendar sync issue affecting some users and a fix (v2.1.2) is rolling out this week. Please update when available, or reach out to support@flowapp.com if issues persist.",
  "rev-003": "Thank you for reporting this, AndroidUser99. We've reproduced the startup crash on Galaxy S24 and released a hotfix in v2.1.1. Please update from the Play Store. If the issue continues, we'll prioritize a direct fix for your device.",
};

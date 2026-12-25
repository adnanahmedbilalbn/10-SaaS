import type {
  SessionUser,
  BusinessContext,
  Review,
  DashboardData,
  ContentSlot,
  RankingTerm,
  Competitor,
  NeighborhoodInsight,
  WeatherTrigger,
  SmsCampaign,
} from "@/types";

export const MOCK_USER: SessionUser = {
  id: "demo-user-localpulse",
  email: "maria@bellasbistro.com",
  full_name: "Maria Santos",
  business_name: "Bella's Bistro",
  business_type: "Italian Restaurant",
  city: "Portland",
  owner_first_name: "Maria",
  is_demo: true,
  subscription_tier: "solo",
  setup_complete: true,
};

export const MOCK_BUSINESS_CONTEXT: BusinessContext = {
  cuisine_or_service: "Italian — handmade pasta, wood-fired pizza",
  price_point: "$$",
  unique_selling_points: [
    "Family-owned since 1987",
    "Only organic ingredients",
    "Female-owned",
  ],
  target_customer: "Families and date-night couples in the neighborhood",
  slowest_days_times: "Tuesday and Wednesday lunch, 2–4pm weekdays",
};

export const MOCK_DASHBOARD: DashboardData = {
  greeting: "Good morning, Maria",
  weather: {
    condition: "Rain expected",
    temp: 58,
    icon: "rain",
    suggestion:
      "Rain expected today. 74% of your rainy-day orders are delivery. Want to post your delivery offer?",
    campaign_ready: true,
  },
  priorities: [
    {
      id: "p1",
      priority: 1,
      title: "2 new reviews need response",
      description: "1 is negative — urgent. Google review mentions slow service on Saturday.",
      urgent: true,
      action_label: "Respond Now",
    },
    {
      id: "p2",
      priority: 2,
      title: 'Post recommended: "Tuesday Lunch Special"',
      description: "Content ready — approve and post to Facebook & Instagram.",
      action_label: "Approve & Post",
    },
    {
      id: "p3",
      priority: 3,
      title: "Competitor alert: Main St. Pizza",
      description: "Added 3 new menu photos last week. Your menu photos are 8 months old.",
      action_label: "View Details",
    },
    {
      id: "p4",
      priority: 4,
      title: 'Google ranking dropped for "Italian restaurant Portland"',
      description: "Dropped from #4 to #6 this week. See action items to improve.",
      action_label: "Improve Ranking",
    },
  ],
  week_metrics: [
    { label: "Reviews received", value: 7, change: "avg 4.1★" },
    { label: "Google profile views", value: 340, change: "↑12%", positive: true },
    { label: "Social reach", value: "1,240", change: "↑8%", positive: true },
    { label: "Calls from Google", value: 34 },
  ],
};

export const MOCK_REVIEWS: Review[] = [
  {
    id: "rev-001",
    platform: "google",
    rating: 2,
    text: "Waited 45 minutes for our table on Saturday even though we had a reservation. Food was good when it finally came but the service was disorganized. Expected better for the price.",
    author: "James K.",
    date: "2026-06-20T19:30:00Z",
    status: "new",
    is_negative: true,
  },
  {
    id: "rev-002",
    platform: "google",
    rating: 5,
    text: "Best lasagna I've had outside of Italy! The tiramisu is incredible. Maria came out to our table and made us feel like family. We'll be back every week.",
    author: "Sarah M.",
    date: "2026-06-19T20:15:00Z",
    status: "new",
  },
  {
    id: "rev-003",
    platform: "yelp",
    rating: 4,
    text: "Great neighborhood spot. Love the organic ingredients — you can taste the difference. Only wish they had more vegan options on the menu.",
    author: "Alex T.",
    date: "2026-06-18T18:00:00Z",
    status: "responded",
    response:
      "Thank you Alex! We're so glad you noticed our commitment to organic ingredients. We're actually adding two new vegan pasta dishes next month — stay tuned!",
  },
  {
    id: "rev-004",
    platform: "yelp",
    rating: 5,
    text: "Hidden gem! The wood-fired margherita is perfection. Cozy atmosphere, perfect for date night. The owner remembers regulars by name.",
    author: "Emily R.",
    date: "2026-06-17T21:30:00Z",
    status: "responded",
    response:
      "Emily, you made our day! That margherita has been on our menu since 1987 — same recipe Maria's grandmother taught her. See you soon!",
  },
  {
    id: "rev-005",
    platform: "google",
    rating: 3,
    text: "Food quality is solid but parking is a nightmare on Friday nights. Consider partnering with the lot next door.",
    author: "Mike D.",
    date: "2026-06-16T22:00:00Z",
    status: "new",
  },
  {
    id: "rev-006",
    platform: "google",
    rating: 5,
    text: "Took my in-laws here and they said it reminded them of their trip to Tuscany. The osso buco was fall-off-the-bone tender. Five stars all around.",
    author: "Patricia L.",
    date: "2026-06-15T19:45:00Z",
    status: "new",
  },
];

export const MOCK_CONTENT_CALENDAR: ContentSlot[] = [
  { id: "c1", day: "Mon", date: "Jun 16", status: "posted", title: "Fresh Week Energy", caption: "New week, new specials! Our chef just picked up organic tomatoes from the farmers market...", platform: "Instagram" },
  { id: "c2", day: "Tue", date: "Jun 17", status: "recommended", title: "Tuesday Lunch Special", caption: "Rainy day? We'll bring Bella's to you! 🍝 Free delivery on orders over $35 today only. Order at bellasbistro.com", hashtags: ["#PortlandEats", "#ItalianFood", "#RainyDayDelivery", "#BellasBistro"], best_time: "11:30 AM", image_prompt: "Overhead shot of steaming pasta dish on rustic wooden table, warm amber lighting, rain visible through window in background" },
  { id: "c3", day: "Wed", date: "Jun 18", status: "empty" },
  { id: "c4", day: "Thu", date: "Jun 19", status: "posted", title: "Customer Spotlight", caption: "Sarah has been coming since 1992! That's what family means at Bella's. ❤️", platform: "Facebook" },
  { id: "c5", day: "Fri", date: "Jun 20", status: "recommended", title: "Weekend Preview", caption: "Weekend plans? We've got your table ready. Reserve now for our Saturday night live jazz & wine pairing.", hashtags: ["#WeekendVibes", "#DateNight", "#PortlandRestaurants"], best_time: "4:00 PM", image_prompt: "Candlelit table setting with wine glasses and fresh bread basket, cozy restaurant ambiance" },
  { id: "c6", day: "Sat", date: "Jun 21", status: "recommended", title: "Farmers Market Tie-in", caption: "The Saturday farmers market is 4 blocks away! Stop by for our market-day special: $5 off any pasta dish with your market receipt.", hashtags: ["#FarmersMarket", "#ShopLocal", "#Portland"], best_time: "9:00 AM", image_prompt: "Fresh organic vegetables on market table next to Bella's Bistro branded tote bag" },
  { id: "c7", day: "Sun", date: "Jun 22", status: "empty" },
];

export const MOCK_RANKINGS: RankingTerm[] = [
  { term: "Italian restaurant Portland", current_rank: 6, previous_rank: 4, trend: "down" },
  { term: "best pasta near me", current_rank: 3, previous_rank: 3, trend: "stable" },
  { term: "family restaurant Portland", current_rank: 2, previous_rank: 5, trend: "up" },
  { term: "organic restaurant Portland", current_rank: 1, previous_rank: 2, trend: "up" },
  { term: "date night restaurant Portland", current_rank: 8, previous_rank: 7, trend: "down" },
  { term: "wood fired pizza Portland", current_rank: 4, previous_rank: 6, trend: "up" },
  { term: "Italian delivery Portland", current_rank: 5, previous_rank: 5, trend: "stable" },
  { term: "restaurants downtown Portland", current_rank: 12, previous_rank: 11, trend: "down" },
  { term: "gluten free pasta Portland", current_rank: 3, previous_rank: 4, trend: "up" },
  { term: "best tiramisu Portland", current_rank: 1, previous_rank: 1, trend: "stable" },
];

export const MOCK_COMPETITORS: Competitor[] = [
  { id: "comp1", name: "Main St. Pizza", distance: "0.3 mi", avg_rating: 4.2, your_rating: 4.4, recent_activity: "Added 3 new menu photos", alert: "They posted 3 new menu photos last week — your photos are 8 months old." },
  { id: "comp2", name: "Trattoria Roma", distance: "0.5 mi", avg_rating: 4.5, your_rating: 4.4, recent_activity: "12 new reviews this month", alert: "Rating now 0.1★ above yours." },
  { id: "comp3", name: "Pasta House", distance: "0.7 mi", avg_rating: 3.9, your_rating: 4.4, recent_activity: "Posted weekend special on Friday" },
  { id: "comp4", name: "Nonna's Kitchen", distance: "0.8 mi", avg_rating: 4.3, your_rating: 4.4, recent_activity: "Updated Google hours" },
  { id: "comp5", name: "Olive Garden (chain)", distance: "1.2 mi", avg_rating: 3.7, your_rating: 4.4, recent_activity: "No recent activity" },
];

export const MOCK_NEIGHBORHOOD: NeighborhoodInsight[] = [
  { type: "demographic", title: "Family-heavy neighborhood", description: "65% of your immediate neighborhood is families with children under 12.", action: "Consider family-focused content — kids menu highlights, early dinner specials" },
  { type: "demographic", title: "Median household income: $78,400", description: "Above city average. Your $$ price point aligns well with local spending power." },
  { type: "event", title: "Farmers Market — Saturday", description: "Portland Saturday Market, 4 blocks away. Expected 500+ shoppers.", action: "Post market-day special Saturday morning to capture foot traffic" },
  { type: "event", title: "Portland Jazz Festival", description: "Next weekend — increased downtown foot traffic expected.", action: "Promote your live jazz nights to festival-goers" },
];

export const MOCK_WEATHER_TRIGGERS: WeatherTrigger[] = [
  { id: "wt1", name: "Rainy Day Delivery", condition: "Rain detected", action: "Auto-post delivery/takeout offer to Facebook & Instagram", enabled: true },
  { id: "wt2", name: "Hot Day Beverages", condition: "Temp above 85°F", action: "Promote cold drinks, gelato, and patio seating", enabled: true },
  { id: "wt3", name: "Snow Day Comfort", condition: "Snow detected", action: "Post comfort food special + extended hours announcement", enabled: false },
  { id: "wt4", name: "Sunny Weekend Push", condition: "Clear skies on Fri/Sat", action: "Boost weekend reservation posts on social", enabled: true },
];

export const MOCK_SMS_CAMPAIGNS: SmsCampaign[] = [
  { id: "sms1", name: "Rainy Day Delivery", message: "Rainy in Portland? Bella's delivers! Free delivery on $35+ orders today. Order: bellasbistro.com/delivery Reply STOP to opt out", sent: 342, delivered: 338, clicked: 47, status: "sent" },
  { id: "sms2", name: "Weekend Reservation", message: "Weekend plans? Reserve your table at Bella's Bistro for live jazz Sat night! bellasbistro.com/reserve Reply STOP to opt out", sent: 0, delivered: 0, clicked: 0, status: "draft" },
];

export const AI_RESPONSE_TEMPLATE = (review: Review, user: SessionUser, context: BusinessContext) =>
  review.rating >= 4
    ? `Thank you so much, ${review.author.split(" ")[0]}! We're thrilled you enjoyed ${review.rating === 5 ? "everything" : "your visit"}. As a family-owned restaurant since 1987, hearing this means the world to us. We can't wait to welcome you back — ask for Maria and I'll make sure you get our chef's special tiramisu on the house next time!\n\n— ${user.owner_first_name}`
    : `Hi ${review.author.split(" ")[0]}, thank you for your honest feedback. I'm sorry your experience didn't meet the standard we've held since 1987. ${review.text.includes("wait") ? "Wait times on busy Saturday nights are something we're actively addressing — we've added two more servers for weekend service." : "We take every review seriously and are looking into this."} I'd love the chance to make it right. Please reach out to me directly at maria@bellasbistro.com.\n\n— ${user.owner_first_name}`;

export const CHART_DATA = [
  { week: "May 5", views: 280, reach: 980, calls: 28 },
  { week: "May 12", views: 295, reach: 1050, calls: 30 },
  { week: "May 19", views: 310, reach: 1100, calls: 31 },
  { week: "May 26", views: 290, reach: 1080, calls: 29 },
  { week: "Jun 2", views: 320, reach: 1150, calls: 32 },
  { week: "Jun 9", views: 305, reach: 1180, calls: 33 },
  { week: "Jun 16", views: 340, reach: 1240, calls: 34 },
];

export const RANKING_HISTORY = [
  { date: "May", rank: 5 },
  { date: "Jun W1", rank: 4 },
  { date: "Jun W2", rank: 4 },
  { date: "Jun W3", rank: 5 },
  { date: "Jun W4", rank: 6 },
];

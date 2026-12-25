import type { SessionUser, Supplier, RiskEvent, BriefingData } from "@/types";

export const MOCK_USER: SessionUser = {
  id: "demo-user-supplymind",
  email: "demo@supplymind.ai",
  full_name: "Alex Chen",
  company: "NovaTech Manufacturing",
  email_verified: true,
  subscription_tier: "growth",
  subscription_status: "active",
  subscription_expires_at: new Date(Date.now() + 365 * 86400000).toISOString(),
  trial_ends_at: null,
  stripe_customer_id: null,
  is_demo: true,
  created_at: "2026-01-15T08:00:00Z",
  suppliers_count: 12,
};

export const MOCK_SUPPLIERS: Supplier[] = [
  {
    id: "sup-001", user_id: "demo-user-supplymind", name: "Shenzhen Precision Electronics",
    country: "China", city: "Shenzhen", category: "PCB Assemblies", spend_percent: 22,
    lead_time_weeks: 6, has_alternative: false, criticality: 5, risk_score: 78,
    risk_level: "high", lat: 22.5431, lng: 114.0579, status: "monitoring",
    created_at: "2026-01-20T10:00:00Z", updated_at: "2026-06-20T14:00:00Z",
  },
  {
    id: "sup-002", user_id: "demo-user-supplymind", name: "Taiwan Semiconductor Partners",
    country: "Taiwan", city: "Hsinchu", category: "Semiconductors", spend_percent: 18,
    lead_time_weeks: 8, has_alternative: true, criticality: 5, risk_score: 72,
    risk_level: "high", lat: 24.8138, lng: 120.9675, status: "monitoring",
    created_at: "2026-01-20T10:00:00Z", updated_at: "2026-06-20T12:00:00Z",
  },
  {
    id: "sup-003", user_id: "demo-user-supplymind", name: "Ho Chi Minh Industrial Co",
    country: "Vietnam", city: "Ho Chi Minh City", category: "Plastic Molding", spend_percent: 12,
    lead_time_weeks: 4, has_alternative: true, criticality: 3, risk_score: 35,
    risk_level: "low", lat: 10.8231, lng: 106.6297, status: "monitoring",
    created_at: "2026-02-01T10:00:00Z", updated_at: "2026-06-19T08:00:00Z",
  },
  {
    id: "sup-004", user_id: "demo-user-supplymind", name: "Mumbai Textile Exports",
    country: "India", city: "Mumbai", category: "Packaging Materials", spend_percent: 8,
    lead_time_weeks: 5, has_alternative: true, criticality: 2, risk_score: 42,
    risk_level: "medium", lat: 19.076, lng: 72.8777, status: "monitoring",
    created_at: "2026-02-15T10:00:00Z", updated_at: "2026-06-18T16:00:00Z",
  },
  {
    id: "sup-005", user_id: "demo-user-supplymind", name: "Rotterdam Logistics Hub",
    country: "Netherlands", city: "Rotterdam", category: "Logistics & Freight", spend_percent: 15,
    lead_time_weeks: 2, has_alternative: true, criticality: 4, risk_score: 28,
    risk_level: "low", lat: 51.9244, lng: 4.4777, status: "monitoring",
    created_at: "2026-03-01T10:00:00Z", updated_at: "2026-06-20T06:00:00Z",
  },
  {
    id: "sup-006", user_id: "demo-user-supplymind", name: "Guangzhou Metal Works",
    country: "China", city: "Guangzhou", category: "Metal Components", spend_percent: 10,
    lead_time_weeks: 5, has_alternative: false, criticality: 4, risk_score: 65,
    risk_level: "medium", lat: 23.1291, lng: 113.2644, status: "monitoring",
    created_at: "2026-03-10T10:00:00Z", updated_at: "2026-06-19T20:00:00Z",
  },
  {
    id: "sup-007", user_id: "demo-user-supplymind", name: "Penang Electronics Sdn Bhd",
    country: "Malaysia", city: "Penang", category: "Electronics", spend_percent: 7,
    lead_time_weeks: 4, has_alternative: true, criticality: 3, risk_score: 30,
    risk_level: "low", lat: 5.4164, lng: 100.3327, status: "monitoring",
    created_at: "2026-04-01T10:00:00Z", updated_at: "2026-06-17T10:00:00Z",
  },
  {
    id: "sup-008", user_id: "demo-user-supplymind", name: "Busan Port Services",
    country: "South Korea", city: "Busan", category: "Shipping & Logistics", spend_percent: 5,
    lead_time_weeks: 3, has_alternative: true, criticality: 3, risk_score: 38,
    risk_level: "medium", lat: 35.1796, lng: 129.0756, status: "monitoring",
    created_at: "2026-04-15T10:00:00Z", updated_at: "2026-06-16T14:00:00Z",
  },
];

export const MOCK_RISK_EVENTS: RiskEvent[] = [
  {
    id: "evt-001", user_id: "demo-user-supplymind", supplier_id: "sup-001",
    supplier_name: "Shenzhen Precision Electronics", type: "port", severity: "medium",
    title: "Port congestion — Shenzhen",
    description: "Yantian port operating at 87% capacity with 3-day average delays",
    timestamp: "2026-06-20T14:32:00Z",
  },
  {
    id: "evt-002", user_id: "demo-user-supplymind", supplier_id: "sup-002",
    supplier_name: "Taiwan Semiconductor Partners", type: "geopolitical", severity: "high",
    title: "Geopolitical tension — Taiwan Strait",
    description: "Increased military activity reported; semiconductor export routes under review",
    timestamp: "2026-06-20T09:15:00Z",
  },
  {
    id: "evt-003", user_id: "demo-user-supplymind", supplier_id: "sup-006",
    supplier_name: "Guangzhou Metal Works", type: "weather", severity: "medium",
    title: "Typhoon warning — South China Sea",
    description: "Tropical storm forecast within 200km; potential 48hr production disruption",
    timestamp: "2026-06-20T07:45:00Z",
  },
  {
    id: "evt-004", user_id: "demo-user-supplymind", supplier_id: "sup-004",
    supplier_name: "Mumbai Textile Exports", type: "logistics", severity: "low",
    title: "Shipping rate increase — India-EU route",
    description: "Flexport rates up 8% on Mumbai-Rotterdam corridor",
    timestamp: "2026-06-19T16:20:00Z",
  },
  {
    id: "evt-005", user_id: "demo-user-supplymind", supplier_id: "sup-001",
    supplier_name: "Shenzhen Precision Electronics", type: "geopolitical", severity: "high",
    title: "Export restriction rumor — rare earth components",
    description: "Perplexity intelligence: potential new export controls on PCB substrate materials",
    timestamp: "2026-06-19T11:00:00Z",
  },
  {
    id: "evt-006", user_id: "demo-user-supplymind", supplier_id: "sup-008",
    supplier_name: "Busan Port Services", type: "port", severity: "medium",
    title: "Dock worker negotiations — Busan",
    description: "Union talks may cause intermittent port slowdowns next week",
    timestamp: "2026-06-18T22:10:00Z",
  },
];

export const MOCK_BRIEFING: BriefingData = {
  date: new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
  executive_summary: `Over the last 24 hours, SupplyMind detected 6 new risk signals across your supplier network. Two suppliers — Shenzhen Precision Electronics and Taiwan Semiconductor Partners — require immediate attention due to elevated geopolitical and port congestion risks. Your overall supply risk score increased from 52 to 58, driven primarily by events in the Taiwan Strait region.\n\nThree suppliers remain in the "all clear" zone with stable risk profiles. We recommend initiating alternative supplier qualification for Shenzhen Precision Electronics given its 22% spend concentration and lack of backup supplier.`,
  critical_alerts: MOCK_RISK_EVENTS.filter((e) => e.severity === "high"),
  changed_risk_levels: [
    { supplier_name: "Shenzhen Precision Electronics", from: "medium", to: "high" },
    { supplier_name: "Guangzhou Metal Works", from: "low", to: "medium" },
    { supplier_name: "Penang Electronics Sdn Bhd", from: "medium", to: "low" },
  ],
  action_items: [
    "Contact Shenzhen Precision Electronics re: port delay contingency plan",
    "Initiate alternative supplier search for PCB Assemblies (Vietnam/Malaysia)",
    "Review safety stock levels for semiconductor components (Taiwan supplier)",
    "Update board risk report with Taiwan Strait escalation summary",
    "Confirm typhoon contingency plan with Guangzhou Metal Works",
  ],
  all_clear: [
    "Ho Chi Minh Industrial Co (Vietnam) — Low risk, stable",
    "Rotterdam Logistics Hub (Netherlands) — Low risk, stable",
    "Penang Electronics Sdn Bhd (Malaysia) — Low risk, improved",
  ],
};

export const COUNTRY_COORDS: Record<string, { lat: number; lng: number }> = {
  China: { lat: 35.8617, lng: 104.1954 },
  Taiwan: { lat: 23.6978, lng: 120.9605 },
  Vietnam: { lat: 14.0583, lng: 108.2772 },
  India: { lat: 20.5937, lng: 78.9629 },
  Netherlands: { lat: 52.1326, lng: 5.2913 },
  Malaysia: { lat: 4.2105, lng: 101.9758 },
  "South Korea": { lat: 35.9078, lng: 127.7669 },
  Thailand: { lat: 15.87, lng: 100.9925 },
  Japan: { lat: 36.2048, lng: 138.2529 },
  Germany: { lat: 51.1657, lng: 10.4515 },
  USA: { lat: 37.0902, lng: -95.7129 },
  Mexico: { lat: 23.6345, lng: -102.5528 },
};

import type { Project, SessionUser } from "@/types";

export const MOCK_USER: SessionUser = {
  id: "demo-user-001",
  email: "demo@flowdiag.ai",
  full_name: "Demo User",
  company: "FlowDiag",
  subscription_tier: "team",
  subscription_status: "active",
  subscription_expires_at: null,
  trial_ends_at: null,
  stripe_customer_id: null,
  is_demo: true,
  created_at: "2026-01-01T00:00:00.000Z",
};

export const MOCK_PROJECTS: Project[] = [
  {
    id: "proj-001",
    user_id: MOCK_USER.id,
    name: "Checkout Redesign",
    fileName: "sprint-planning-mar12.mp3",
    meetingDate: "2026-03-12",
    duration: "47:23",
    status: "spec_ready",
    meetingType: "planning",
    attendees: ["Sarah Chen", "Marcus Webb", "Priya Patel"],
    transcript: [
      { timestamp: "00:00:12", speaker: "Sarah", text: "Let's start with the checkout flow. Users are dropping off at the payment step." },
      { timestamp: "00:01:45", speaker: "Marcus", text: "We need guest checkout as P0. Right now forcing account creation is killing conversion." },
      { timestamp: "00:03:22", speaker: "Priya", text: "For the payment step, we should support Apple Pay and Google Pay. That's a P1." },
      { timestamp: "00:05:10", speaker: "Sarah", text: "Decision: we'll use Stripe for payment processing. No custom payment gateway." },
      { timestamp: "00:07:33", speaker: "Marcus", text: "Open question: do we need address autocomplete for international shipping?" },
    ],
    spec: {
      overview: "Redesign the checkout flow to reduce cart abandonment by enabling guest checkout, streamlining payment, and adding express payment options.",
      functionalRequirements: [
        { id: "REQ-001", priority: "P0", owner: "Marcus", description: "Enable guest checkout without mandatory account creation" },
        { id: "REQ-002", priority: "P0", owner: "Sarah", description: "Integrate Stripe payment processing for card payments" },
        { id: "REQ-003", priority: "P1", owner: "Priya", description: "Add Apple Pay and Google Pay express checkout buttons" },
        { id: "REQ-004", priority: "P1", description: "Show real-time shipping cost estimates before payment" },
        { id: "REQ-005", priority: "P2", description: "Save cart for 30 days for returning visitors" },
      ],
      userStories: [
        {
          id: "US-001",
          story: "As a first-time buyer, I want to checkout without creating an account so that I can complete my purchase quickly",
          acceptanceCriteria: [
            "Guest can enter email and shipping info without signup",
            "Order confirmation sent to guest email",
            "Optional account creation offered post-purchase",
            "Guest session persists for 24 hours",
          ],
        },
        {
          id: "US-002",
          story: "As a mobile user, I want to pay with Apple Pay so that I can checkout in one tap",
          acceptanceCriteria: [
            "Apple Pay button visible on supported devices",
            "Payment completes without leaving checkout page",
            "Order total matches Apple Pay sheet amount",
          ],
        },
      ],
      dataEntities: [
        { name: "orders", fields: ["id", "user_id", "guest_email", "status", "total", "created_at"] },
        { name: "cart_items", fields: ["id", "session_id", "product_id", "quantity", "price"] },
      ],
      apiEndpoints: [
        { method: "POST", path: "/api/checkout/guest", description: "Create guest checkout session" },
        { method: "POST", path: "/api/payments/stripe", description: "Process Stripe payment intent" },
      ],
      openQuestions: [
        "Do we need address autocomplete for international shipping?",
        "What's the refund policy for guest orders?",
      ],
      decisions: [
        "Use Stripe for payment processing — no custom gateway",
        "Guest checkout is P0 for Q2 launch",
      ],
      outOfScope: [
        "Cryptocurrency payments",
        "Buy now pay later (BNPL) integration",
      ],
      diagrams: [
        {
          id: "diag-001",
          title: "Guest Checkout Flow",
          mermaidCode: `flowchart TD
    A[Cart Page] --> B{Logged in?}
    B -->|No| C[Guest Checkout]
    B -->|Yes| D[Saved Address]
    C --> E[Enter Shipping]
    D --> E
    E --> F[Payment Method]
    F --> G{Express Pay?}
    G -->|Apple/Google Pay| H[One-tap Payment]
    G -->|Card| I[Stripe Form]
    H --> J[Order Confirmation]
    I --> J`,
        },
      ],
    },
  },
  {
    id: "proj-002",
    user_id: MOCK_USER.id,
    name: "Auth Service v2",
    fileName: "discovery-call-feb28.m4a",
    meetingDate: "2026-02-28",
    duration: "32:15",
    status: "exported",
    meetingType: "discovery",
    attendees: ["Alex Kim", "Jordan Lee"],
    transcript: [
      { timestamp: "00:00:05", speaker: "Alex", text: "We need to migrate from session-based auth to JWT with refresh tokens." },
      { timestamp: "00:02:30", speaker: "Jordan", text: "OAuth2 with Google and GitHub should be P0 for enterprise customers." },
    ],
    spec: {
      overview: "Migrate authentication to JWT-based system with OAuth2 provider support and refresh token rotation.",
      functionalRequirements: [
        { id: "REQ-001", priority: "P0", owner: "Alex", description: "Implement JWT access tokens with 15-minute expiry" },
        { id: "REQ-002", priority: "P0", owner: "Jordan", description: "Add OAuth2 login via Google and GitHub" },
      ],
      userStories: [
        {
          id: "US-001",
          story: "As an enterprise user, I want to sign in with my Google workspace account so that I don't need a separate password",
          acceptanceCriteria: [
            "Google OAuth button on login page",
            "Auto-provision user on first Google login",
            "Map Google email to existing account if found",
          ],
        },
      ],
      dataEntities: [
        { name: "users", fields: ["id", "email", "oauth_provider", "oauth_id", "created_at"] },
        { name: "refresh_tokens", fields: ["id", "user_id", "token_hash", "expires_at", "revoked"] },
      ],
      apiEndpoints: [
        { method: "POST", path: "/api/auth/login", description: "Email/password login" },
        { method: "POST", path: "/api/auth/oauth/google", description: "Google OAuth callback" },
      ],
      openQuestions: ["Should we support SAML for enterprise tier?"],
      decisions: ["JWT over session cookies for API compatibility"],
      outOfScope: ["Biometric authentication", "Hardware security keys"],
      diagrams: [
        {
          id: "diag-002",
          title: "OAuth Login Flow",
          mermaidCode: `flowchart TD
    A[Login Page] --> B{Auth Method}
    B -->|Email| C[Credentials Form]
    B -->|OAuth| D[Provider Redirect]
    C --> E[Validate]
    D --> F[OAuth Callback]
    E --> G[Issue JWT]
    F --> G
    G --> H[Dashboard]`,
        },
      ],
    },
  },
  {
    id: "proj-003",
    user_id: MOCK_USER.id,
    name: "Analytics Dashboard",
    fileName: "design-review-jan15.wav",
    meetingDate: "2026-01-15",
    duration: "58:42",
    status: "processing",
    meetingType: "design",
    attendees: ["Nina Ortiz", "Tom Baker", "Chris Wu"],
    transcript: [
      { timestamp: "00:00:08", speaker: "Nina", text: "The dashboard needs real-time metrics with drill-down capability." },
    ],
    spec: {
      overview: "Build an analytics dashboard with real-time metrics, custom date ranges, and exportable reports.",
      functionalRequirements: [
        { id: "REQ-001", priority: "P0", description: "Display real-time active users and session count" },
        { id: "REQ-002", priority: "P1", description: "Custom date range picker with presets" },
      ],
      userStories: [
        {
          id: "US-001",
          story: "As a product manager, I want to see real-time user metrics so that I can monitor launch performance",
          acceptanceCriteria: [
            "Metrics update every 30 seconds",
            "Show active users, sessions, and bounce rate",
            "Highlight anomalies with warning indicator",
          ],
        },
      ],
      dataEntities: [{ name: "events", fields: ["id", "user_id", "event_type", "properties", "timestamp"] }],
      apiEndpoints: [{ method: "GET", path: "/api/analytics/realtime", description: "Fetch real-time metrics" }],
      openQuestions: ["Which charting library — Recharts or D3?"],
      decisions: [],
      outOfScope: ["Predictive analytics", "ML-based insights"],
      diagrams: [],
    },
  },
];

export function getDemoProjects(): Project[] {
  return MOCK_PROJECTS;
}

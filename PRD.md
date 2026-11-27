# WedMate — Product Requirements Document (PRD)

**Version:** 1.0.0  
**Project:** Firebase Hybrid AI Hackathon 2026  
**Platform:** Web Application (Chrome Desktop)  
**Development:** Solo Developer  
**Target Deadline:** December 1, 2026, 05:00 WIB  
**Design Direction:** Premium Elegant — Ivory, Champagne, Gold  
**Tagline:** Two Hearts. One Plan. Powered by AI.

---

## 1. Executive Summary

WedMate is a privacy-first AI wedding planning companion designed to help couples plan their wedding collaboratively.

Unlike conventional wedding planning applications, WedMate combines two AI environments:

1. Private AI: Uses Firebase AI Logic with on-device inference to process personal notes, preferences, and private planning information.
2. Shared AI: Uses Firebase AI Logic with cloud inference to analyze information explicitly shared by both partners.

The product allows couples to maintain separate private spaces while collaborating through a shared wedding workspace.

### Core Value Proposition

"Plan your wedding together without giving up your personal privacy."

### Primary Users

- Individuals preparing for marriage.
- Engaged couples.
- Couples planning a wedding within 3–12 months.

### Future Expansion

- Young couples.
- Household budgeting.
- Shared financial planning.
- Family organization.
- Long-term couple planning.

## 2. Problem Statement

Wedding preparation involves numerous decisions, expenses, vendors, schedules, and personal preferences.

Common problems:

- Wedding information is scattered across chat applications, spreadsheets, and documents.
- Couples have different expectations and priorities.
- Wedding budgets are difficult to control.
- Vendor quotations are difficult to compare.
- Personal notes may contain sensitive information.
- Important decisions are often forgotten.

WedMate addresses these problems through a shared workspace and context-aware AI assistance.

## 3. Product Goals

### Primary Goals

1. Create a functional AI wedding planning application.
2. Demonstrate actual Firebase AI Logic hybrid inference.
3. Demonstrate local AI processing for private information.
4. Demonstrate cloud AI processing for shared information.
5. Support two users collaborating in one workspace.
6. Provide an elegant and complete user experience.

### Non-Goals for Hackathon MVP

- Real vendor marketplace.
- Online vendor booking.
- Payment gateway.
- Real-time video calling.
- OCR for arbitrary PDF documents.
- Native Android or iOS applications.
- Automated wedding invitation publishing.
- Production-grade financial services.

## 4. User Personas

### Persona A: Partner A

Needs:
- Manage personal preferences.
- Record private ideas.
- Set personal priorities.
- Share selected information with Partner B.

### Persona B: Partner B

Needs:
- Maintain independent preferences.
- Collaborate on wedding decisions.
- Review shared budget and vendor options.
- Track wedding preparation.

### Shared Workspace

Both partners can:
- Access shared wedding information.
- Review budget.
- Compare vendors.
- Manage tasks.
- Ask Shared AI for recommendations.

## 5. Core Product Architecture

### A. Private Space

Each authenticated user has an independent private workspace.

Private data:
- Personal notes.
- Wedding preferences.
- Personal priorities.
- Private budget considerations.
- Private AI conversation history.

Privacy requirements:
- Private data must never be automatically shared.
- Partner B cannot read Partner A's private data.
- Shared AI cannot access private data.
- A user must explicitly approve information before sharing.
- Private AI inference must use ONLY_ON_DEVICE.
- If local inference is unavailable, show an error rather than silently sending private content to the cloud.

### B. Shared Couple Workspace

A shared workspace belongs to a couple.

Shared data:
- Wedding date.
- Wedding budget.
- Guest target.
- Vendor quotations.
- Budget categories.
- Wedding tasks.
- Shared decisions.
- Approved preferences.

Both partners can read and update shared information according to workspace membership and permissions.

### C. WedMate AI

Two primary AI workflows:

**Private AI**
- Summarize personal notes.
- Extract preferences.
- Organize personal ideas.
- Generate private checklists.
- Prepare shareable preference summaries.

**Shared AI**
- Analyze shared wedding budgets.
- Compare vendor quotations.
- Suggest planning priorities.
- Generate wedding timelines.
- Explain budget trade-offs.

## 6. Functional Requirements

### FR-01 Authentication

- Email/password authentication.
- Sign in.
- Sign up.
- Sign out.
- Protected application routes.
- User profile.

### FR-02 Couple Workspace

- Create workspace.
- Generate invitation code.
- Join workspace using invitation code.
- Maximum two active members in MVP.
- Display partner information.
- Display wedding date and planning progress.

### FR-03 Private Space

- Create personal notes.
- Edit and delete personal notes.
- Save personal preferences.
- Run private AI inference.
- Store private data locally.
- Explicitly share selected information.

### FR-04 Shared Planner

- Display shared wedding information.
- Edit wedding date.
- Set wedding budget.
- Set guest target.
- Track planning tasks.
- Store shared decisions.

### FR-05 Budget Planner

- Create budget categories.
- Set allocated budget.
- Record actual spending.
- Calculate remaining budget.
- Calculate percentage utilization.
- Generate budget summaries.
- Ask AI for budget recommendations.

### FR-06 Vendor Comparison

- Create vendor records.
- Store vendor name, category, price, and package description.
- Compare vendors.
- Display comparison results.
- Generate AI recommendations using shared data only.

### FR-07 Hybrid AI

- Implement Firebase AI Logic.
- Support ONLY_ON_DEVICE for private tasks.
- Support ONLY_IN_CLOUD for shared analysis.
- Support PREFER_ON_DEVICE for non-sensitive tasks where automatic fallback is appropriate.
- Detect actual inference source.
- Display inference source in UI.
- Handle unavailable local model.
- Handle cloud errors.
- Store conversation history according to its privacy scope.

### FR-08 Offline Support

- Cache the application shell.
- Store private notes locally.
- Store pending changes locally.
- Allow private workflows without internet when the local model is ready.
- Synchronize shared changes when connectivity returns.
- Display synchronization status.

## 7. AI Interaction Design

### Private AI Example

Input:

"I want a simple wedding with elegant decoration. I prefer to spend more on catering than decoration."

Expected output:
- Style preference: Elegant.
- Planning preference: Simple.
- Priority: Catering.
- Constraint: Decoration budget should be controlled.

Processing:
- Firebase AI Logic.
- ONLY_ON_DEVICE.
- No cloud fallback.
- Save results locally.

### Shared AI Example

Input:

"We have Rp120 million, 350 expected guests, and three catering quotations. Help us compare the options."

Expected output:
- Budget summary.
- Vendor comparison.
- Cost per guest.
- Potential trade-offs.
- Suggested questions for vendors.
- Next planning actions.

Processing:
- Firebase AI Logic.
- ONLY_IN_CLOUD.
- Shared workspace data only.

### Hybrid Fallback Example

Input:

"Help me organize my non-sensitive wedding planning checklist."

Processing:
- PREFER_ON_DEVICE.
- Use local inference when available.
- Fall back to cloud if local inference is unavailable.
- Show actual inference source.

Never use automatic cloud fallback for private information.

## 8. AI Response Requirements

Use structured JSON responses whenever possible.

Private preference response:

{
  "summary": "Elegant and simple wedding",
  "preferences": [
    "Elegant decoration",
    "Simple wedding concept"
  ],
  "priorities": [
    "Catering"
  ],
  "constraints": [
    "Control decoration expenses"
  ]
}

Shared budget response:

{
  "summary": "Budget analysis",
  "total_budget": 120000000,
  "total_allocated": 100000000,
  "remaining": 20000000,
  "recommendations": [
    {
      "category": "Decoration",
      "action": "Review optional decoration packages"
    }
  ],
  "warnings": [],
  "next_actions": []
}

Validate every response before saving or displaying it as structured data.

AI recommendations are advisory, not financial guarantees.

## 9. User Interface Requirements

Primary navigation:

- Dashboard
- My Private Space
- Our Wedding
- Budget
- Vendors
- WedMate AI
- Settings

Dashboard components:

- Wedding countdown.
- Planning progress.
- Budget overview.
- Upcoming tasks.
- Recent activities.
- AI suggestions.

Private Space components:

- Personal notes.
- Preference cards.
- Private AI chat.
- Share with partner action.

Shared Workspace components:

- Shared wedding information.
- Shared tasks.
- Couple activity.
- Shared AI assistant.

## 10. Non-Functional Requirements

### Performance

- Fast initial application loading.
- Lazy-load secondary screens.
- Avoid unnecessary Firestore listeners.
- Paginate long lists.
- Use optimistic updates where safe.

### Security

- Firebase Authentication.
- Firebase App Check.
- Firestore Security Rules.
- Strict workspace membership validation.
- No private data exposure between users.
- No secrets committed to GitHub.
- Validate all client input.
- Never trust client-side role checks alone.

### Reliability

- Graceful AI error handling.
- Local data persistence.
- Offline indicators.
- Retry synchronization.
- Prevent duplicate writes.
- Avoid losing user input.

### Accessibility

- Keyboard navigation.
- Proper form labels.
- Responsive layout.
- Sufficient text contrast.
- Clear error messages.

## 11. Acceptance Criteria

The MVP is considered complete when:

1. A user can register and sign in.
2. Two users can join the same wedding workspace.
3. Each user has private data inaccessible to the other.
4. Private AI performs actual on-device inference.
5. Private AI never silently falls back to cloud.
6. Shared AI performs actual cloud inference.
7. The application displays the actual inference source.
8. Budget calculations are accurate.
9. Vendors can be compared.
10. Shared data synchronizes through Firestore.
11. Private notes remain accessible offline.
12. App Check is configured.
13. Application is deployed.
14. Public repository includes source code and open-source license.
15. A working demonstration video is available.

## 12. Success Metrics for Hackathon

- At least one successful local inference demonstration.
- At least one successful cloud inference demonstration.
- One complete two-user collaboration scenario.
- One complete budget and vendor comparison scenario.
- One successful offline demonstration.
- Zero critical privacy leaks.
- No blocking errors during the final demo.

## 13. Product Roadmap

### Phase 1 — Hackathon MVP
- Private AI.
- Shared Workspace.
- Wedding Budget.
- Vendor Comparison.
- Wedding Tasks.

### Phase 2 — Wedding Planning Expansion
- Guest management.
- Invitation generator.
- Seating arrangement.
- Wedding day schedule.
- Vendor discovery.

### Phase 3 — Couple Life Platform
- Shared household budget.
- Savings goals.
- Home planning.
- Family calendar.
- Couple life assistant.

## 14. Final Product Statement

WedMate combines privacy-first local AI and collaborative cloud AI to help couples make better wedding planning decisions.

Two individuals retain control over their personal information while working together through one intelligent shared workspace.

WedMate is more than a wedding checklist.

It is an AI companion for planning life together.
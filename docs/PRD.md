# Fraud Monitor - Product Requirements Document

## Vision
Make fraud data in America accessible, understandable, and actionable for everyday people. Empower consumers, journalists, researchers, and policymakers to see the real scope of fraud and protect themselves.

## Problem Statement
Fraud costs Americans over $10 billion annually, yet:
- Fraud data is scattered across government agencies (FTC, FBI, SEC, state AGs)
- Most people don't know how prevalent fraud is in their area
- Victims don't know where to report or find help
- Emerging scams spread faster than awareness

## Target Users
1. **Consumers** - Want to protect themselves and family from scams
2. **Journalists** - Need data for stories on fraud trends
3. **Researchers** - Studying fraud patterns and prevention
4. **Small Business Owners** - Protecting their business from fraud
5. **Elderly & Caregivers** - High-risk population needing simple tools

---

# Short-Term PRD (Next 4-8 Weeks)

## Goal
Transform the current prototype into a usable MVP that people can actually rely on for fraud awareness.

---

## Phase 1: Stability & Core Experience (Weeks 1-2)

### 1.1 Fix Data Reliability
**Problem:** RSS feeds hit rate limits, data is inconsistent
**Solution:**
- [ ] Reduce RSS feeds to top 10-15 most reliable sources
- [ ] Add server-side caching layer (simple Node.js/Express backend or Cloudflare Worker)
- [ ] Implement proper error states in UI ("Some sources unavailable")
- [ ] Add "last updated" timestamp prominently

### 1.2 Mobile Responsiveness
**Problem:** Map and panels don't work well on mobile
**Solution:**
- [ ] Responsive breakpoints for tablet/mobile
- [ ] Collapsible news panel on mobile
- [ ] Touch-friendly map controls
- [ ] Bottom sheet for state details on mobile

### 1.3 Performance
**Problem:** Initial load is slow with all RSS feeds
**Solution:**
- [ ] Lazy load news panel content
- [ ] Show map immediately, load news progressively
- [ ] Add loading skeletons instead of spinners

---

## Phase 2: Core User Value (Weeks 3-4)

### 2.1 "Fraud Near Me" Feature
**Problem:** Users want to know about fraud in their area
**Solution:**
- [ ] Geolocation prompt on first visit
- [ ] Highlight user's state on map
- [ ] "Fraud alerts in [State]" section at top of news panel
- [ ] Local fraud statistics card (reports, $ lost, top scam types)

### 2.2 Scam Type Explorer
**Problem:** Users don't understand different fraud types
**Solution:**
- [ ] Dedicated page/modal for each fraud type:
  - Romance scams
  - Investment fraud
  - Phishing
  - Identity theft
  - Medicare/healthcare fraud
  - Government impersonation
- [ ] Each page includes: description, warning signs, real examples, how to report
- [ ] Link news articles to relevant scam type pages

### 2.3 Search & Filter
**Problem:** Users can't find specific information
**Solution:**
- [ ] Search bar for news articles
- [ ] Filter by: date range, fraud type, state, amount
- [ ] Sort by: newest, highest amount, most relevant

---

## Phase 3: Trust & Engagement (Weeks 5-6)

### 3.1 Source Transparency
**Problem:** Users don't know if data is trustworthy
**Solution:**
- [ ] "About Our Data" page explaining all sources
- [ ] Source badges on every article (official gov vs news)
- [ ] Prioritize official sources (DOJ, FBI, FTC, SEC) visually

### 3.2 Email Alerts
**Problem:** Users visit once and forget
**Solution:**
- [ ] "Get alerts for [State]" email signup
- [ ] Weekly digest of fraud news by state
- [ ] Immediate alerts for major fraud cases ($1M+)
- [ ] Use simple email service (Buttondown, Mailchimp free tier)

### 3.3 Share & Report
**Problem:** No way to spread awareness or contribute
**Solution:**
- [ ] Share buttons on articles (Twitter, Facebook, email)
- [ ] "Report a Scam" button linking to official channels (FTC, IC3)
- [ ] "Was this helpful?" feedback on articles

---

## Phase 4: Polish & Launch (Weeks 7-8)

### 4.1 Landing Experience
- [ ] Clear hero section: "Track Fraud Across America"
- [ ] Quick stats banner (total fraud reported, top state, trending scam)
- [ ] Guided tour for first-time visitors

### 4.2 SEO & Discoverability
- [ ] Individual pages for each state (/state/california)
- [ ] Individual pages for each scam type (/scams/romance-scams)
- [ ] Meta tags, OpenGraph images
- [ ] Schema.org markup for news articles

### 4.3 Analytics
- [ ] Privacy-friendly analytics (Plausible, Fathom, or self-hosted)
- [ ] Track: page views, state clicks, article clicks, search queries
- [ ] Use data to improve content priorities

---

## Short-Term Success Metrics
| Metric | Target |
|--------|--------|
| Page Load Time | < 3 seconds |
| Daily Active Users | 100+ |
| Avg Session Duration | > 2 minutes |
| Email Signups | 50+ first month |
| Mobile Usability Score | > 90 |

---

# Long-Term PRD (6-12 Months)

## Goal
Become the go-to resource for fraud awareness in America - a "Weather.com for fraud."

---

## Phase 5: Real-Time Fraud Intelligence (Months 3-4)

### 5.1 Live Fraud Feed
- Real-time stream of reported scams
- Integration with FTC Consumer Sentinel (if API access possible)
- Verified victim reports with privacy protection
- Breaking alerts for new scam campaigns

### 5.2 Fraud Heatmap
- Time-lapse visualization of fraud spread
- Hotspot detection (unusual activity clusters)
- Compare states/cities side-by-side
- Historical trends (fraud by year, season)

### 5.3 Scam Pattern Detection
- AI-powered analysis of emerging scam patterns
- "Trending Scams" section updated daily
- Early warning system for new fraud campaigns
- Pattern matching with known scam templates

---

## Phase 6: Community & Reporting (Months 4-6)

### 6.1 Victim Story Platform
- Anonymous submission of fraud experiences
- Moderated, verified stories
- "This happened to someone like you" matching
- Healing/support resource links

### 6.2 Community Reports
- "Report suspicious activity" form
- Crowdsourced scam phone numbers
- Crowdsourced phishing email examples
- Verification system (upvotes, moderator review)

### 6.3 Scam Database
- Searchable database of known scams
- Phone number lookup ("Is this number a scam?")
- Email/domain reputation checker (expand Scam Radar)
- Company/business scam history lookup

---

## Phase 7: Education & Prevention (Months 6-8)

### 7.1 Fraud Prevention Academy
- Interactive courses on protecting yourself
- Quizzes: "Can you spot the scam?"
- Age-appropriate content (seniors, teens, etc.)
- Certificates/badges for completion

### 7.2 Family Protection Tools
- "Protect My Parents" toolkit
- Shareable guides for elderly family members
- Family alert network (notify family of local scams)
- Simplified interface mode for seniors

### 7.3 Business Tools
- Small business fraud protection guide
- Employee training materials
- B2B fraud alerts for business owners
- Invoice/payment fraud detection tips

---

## Phase 8: Data & API (Months 8-10)

### 8.1 Public API
- Free API for researchers and journalists
- Endpoints: fraud by state, fraud by type, trending scams
- Rate-limited free tier, paid for heavy usage
- Attribution required

### 8.2 Data Downloads
- Monthly fraud data exports (CSV, JSON)
- Historical datasets for research
- State-level fraud reports (PDF)
- Annual "State of Fraud" report

### 8.3 Embeddable Widgets
- "Fraud in [State]" widget for local news sites
- Scam alert widget for community sites
- Fraud statistics badge for awareness campaigns

---

## Phase 9: Partnerships & Scale (Months 10-12)

### 9.1 Government Partnerships
- Data sharing with state AGs
- Integration with official reporting systems
- AARP partnership for senior outreach
- Law enforcement alert network

### 9.2 Media Partnerships
- Fraud data for news organizations
- Embargoed access for investigative journalists
- Co-branded fraud awareness campaigns
- Expert source for fraud stories

### 9.3 Platform Expansion
- Chrome extension for real-time URL checking
- Mobile app (iOS/Android)
- Browser notifications for local alerts
- Voice assistant integration ("Alexa, what scams are in my area?")

---

## Long-Term Success Metrics
| Metric | Target (12 months) |
|--------|--------|
| Monthly Active Users | 50,000+ |
| Email Subscribers | 10,000+ |
| API Users | 100+ |
| Media Mentions | 20+ |
| States with Active Users | All 50 |
| Scams Reported via Platform | 1,000+ |

---

## Revenue Model (Sustainability)

### Free Forever
- All consumer-facing features
- Basic fraud data and news
- Email alerts
- Scam checking tools

### Potential Revenue Streams
1. **Donations** - Non-profit model with donor support
2. **Grants** - Consumer protection foundations, journalism grants
3. **API Access** - Paid tier for commercial use
4. **Sponsorships** - Financial institutions, cybersecurity companies
5. **Affiliate** - Identity protection services (ethical, clearly disclosed)

---

## Recommended Next Steps (This Week)

1. **Add backend caching** - Solve the RSS rate limit problem
2. **Implement "Fraud Near Me"** - Most compelling user feature
3. **Create state pages** - SEO + shareable content
4. **Set up email signup** - Build audience for launch
5. **Deploy to production** - Vercel/Netlify with custom domain

---

## Technical Decisions Needed

| Decision | Options | Recommendation |
|----------|---------|----------------|
| Backend | None (static) / Cloudflare Worker / Node.js | Cloudflare Worker (free, easy) |
| Database | None / Supabase / Firebase | Supabase (free tier, Postgres) |
| Email | Buttondown / Mailchimp / Resend | Buttondown (simple, free tier) |
| Hosting | GitHub Pages / Vercel / Netlify | Vercel (free, fast, easy deploys) |
| Analytics | Google Analytics / Plausible / None | Plausible (privacy-friendly) |
| Domain | fraudmonitor.org / fraudwatch.us / etc | TBD |

---

*Document created: January 2026*
*Last updated: January 2026*

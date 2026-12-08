# Risk register (probability × impact)
> Figures in this document are SYNTHETIC data for a portfolio case study. Market context is sourced in the README.

Scoring: probability 1-5 × impact 1-5. **Critical ≥ 15, High 10-14, Medium 5-9, Low < 5.** Reviewed every Wednesday.

| ID | Risk | Category | P | I | Score | Level | Owner | Strategy | Response | Trigger | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R01 | Not enough verified technicians to hold the 4-hour SLA in peak shifts | Resource | 4 | 5 | 20 | Critical | Network Lead | Mitigate | Retainer bench of 8 ex-OEM engineers; ITI apprentice pipeline; surge pay for night shift | Utilisation > 85% for 3 days | Open |
| R02 | Factories keep calling their old 'known mechanic' instead of the platform | Adoption | 4 | 4 | 16 | Critical | Ops Lead | Mitigate | Invite trusted local mechanics into the network; first two call-outs free; owner WhatsApp broadcast | < 1 booking / factory / month | Open |
| R03 | Spare part unavailable after diagnosis, job stalls for days | Supply | 3 | 5 | 15 | Critical | Network Lead | Mitigate | Rs 3 lakh fast-moving parts float; 6 dealer MoUs with 2-hour delivery | > 20% jobs waiting on parts | Open |
| R06 | Traffic and broken roads in Peenya push on-site time past SLA | Operations | 4 | 3 | 12 | High | Ops Lead | Mitigate | Two staging hubs (Phase 1-2 and 3-4); two-wheeler technicians; zone-based dispatch | Median travel > 60 min | Open |
| R08 | Technician attrition to OEM / overseas jobs | Resource | 3 | 4 | 12 | High | Network Lead | Mitigate | Guaranteed minimum monthly earnings; skill badges; referral bonus | Monthly attrition > 8% | Open |
| R09 | Dispatch console slips and delays UAT / go-live | Schedule | 4 | 3 | 12 | High | Tech Lead | Mitigate | Cut console to MVP (manual assign + auto-suggest later); add 1 contract developer for 3 weeks | SPI < 0.9 two weeks running | Open |
| R10 | Repeat failures hurt trust (low first-time-fix rate) | Quality | 3 | 4 | 12 | High | Ops Lead | Mitigate | 7-day re-fix warranty; senior technician review of repeat jobs | First-time-fix < 70% | Open |
| R14 | Opportunity: anchor factory asks for an annual maintenance contract | Opportunity | 3 | 4 | 12 | High | Finance | Exploit | Draft AMC template; price as 12-month membership with priority SLA | Two AMC requests | Open |
| R04 | Electrical or hydraulic safety incident on a shop floor | Safety | 2 | 5 | 10 | High | Safety Officer | Avoid | LOTO training before first job; permit-to-work checklist inside job card; group accident cover | Any near-miss report | Open |
| R05 | WhatsApp Business template approvals delay booking flow | Technology | 3 | 3 | 9 | Medium | Tech Lead | Mitigate | Pre-submit templates; missed-call + SMS booking fallback | Template rejected twice | Closed |
| R07 | Payment disputes or late payment by MSME customers | Financial | 3 | 3 | 9 | Medium | Finance | Mitigate | Published rate card; UPI visit-fee pre-pay; photo-proof job card | Receivables > 30 days | Open |
| R12 | Third-party repair voids an OEM machine warranty | Legal | 2 | 4 | 8 | Medium | Network Lead | Avoid | Warranty check step at booking; route in-warranty machines to OEM escalation path | Customer flags warranty issue | Open |
| R13 | Sponsor funding for Phase 3-4 expansion delayed | Financial | 2 | 4 | 8 | Medium | Sponsor | Accept | Phase 3-4 kept as a separate stage gate; scale only on Gate 2 evidence | Funds not released by week 12 | Open |
| R11 | Shop-floor photos and factory data mishandled | Compliance | 2 | 3 | 6 | Medium | Tech Lead | Mitigate | Consent at booking (DPDP Act 2023); 90-day photo retention; role-based access | Any data request / complaint | Open |

### Heatmap (open risks)

| P \ I | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **5** | · | · | · | · | · |
| **4** | · | · | R06, R09 | R02 | R01 |
| **3** | · | · | R07 | R08, R10, R14 | R03 |
| **2** | · | · | R11 | R12, R13 | R04 |
| **1** | · | · | · | · | · |

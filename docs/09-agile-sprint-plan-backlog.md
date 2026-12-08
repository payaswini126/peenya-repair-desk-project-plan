# Agile sprint plan & Jira-style backlog
> Figures in this document are SYNTHETIC data for a portfolio case study. Market context is sourced in the README.

Hybrid delivery: stage gates (waterfall) for funding decisions, 2-week Scrum sprints for the platform and operations work.

## Sprints
| # | Sprint | Start | End | Goal | Committed | Done | State |
|---|---|---|---|---|---|---|---|
| 1 | Kickoff & discovery | 2026-10-05 | 2026-10-16 | Charter signed, interview guide ready, 10 factory interviews done | 21 | 21 | Done |
| 2 | Baseline & blueprint | 2026-10-19 | 2026-10-30 | Wait-time baseline, service blueprint, taxonomy | 26 | 24 | Done |
| 3 | Price it & book it | 2026-11-02 | 2026-11-13 | Rate card + SLA tiers, WhatsApp booking v1, recruiting open | 30 | 28 | Done |
| 4 | Verify & dispatch | 2026-11-16 | 2026-11-27 | Technician verification, dispatch console alpha, dealer MoUs | 32 | 27 | Done |
| 5 | Job card & payments | 2026-11-30 | 2026-12-11 | Digital job card, UPI links, LOTO training (in progress) | 30 | 14 | Active |
| 6 | UAT & soft launch | 2026-12-14 | 2026-12-25 | UAT with 8 factories, go-live Phase 1-2 | 30 | 0 | Planned |
| 7 | Scale & stabilise | 2026-12-28 | 2027-01-08 | Phase 3-4 coverage, war-room SLA dashboard | 28 | 0 | Planned |
| 8 | Evaluate & hand over | 2027-01-11 | 2027-01-22 | KPI evaluation, go/no-go case, SOPs | 24 | 0 | Planned |

Average velocity (sprints 1-4): 25.0 points.

## Backlog
| Key | Summary | Epic | Type | SP | Priority | Sprint | Status | Assignee |
|---|---|---|---|---|---|---|---|---|
| RD-101 | Draft and sign project charter | Programme mgmt | Task | 3 | Highest | 1 | Done | PM |
| RD-102 | Interview guide for factory owners (EN/KN) | Discovery | Task | 3 | High | 1 | Done | Ops Lead |
| RD-103 | Run 10 factory interviews, Phase 1-2 | Discovery | Story | 8 | High | 1 | Done | Ops Lead |
| RD-104 | Stakeholder power/interest map | Programme mgmt | Task | 2 | Medium | 1 | Done | PM |
| RD-105 | As a PM, I see the median wait-to-technician baseline | Discovery | Story | 5 | Highest | 2 | Done | PM |
| RD-106 | Machine-category taxonomy (5 families) | Discovery | Story | 3 | High | 2 | Done | Network Lead |
| RD-107 | Service blueprint: breakdown to closed job | Dispatch platform | Story | 8 | High | 2 | Done | Tech Lead |
| RD-108 | Run 20 more factory interviews, Phase 3-4 | Discovery | Story | 8 | Medium | 2 | Done | Ops Lead |
| RD-109 | Rate card with 4-hour / next-day SLA tiers | Discovery | Story | 5 | Highest | 3 | Done | Finance |
| RD-110 | As a supervisor, I book a technician on WhatsApp in under 60 seconds | Dispatch platform | Story | 13 | Highest | 3 | Done | Tech Lead |
| RD-111 | Post technician openings at 4 ITIs + ex-OEM network | Technician network | Task | 5 | High | 3 | Done | Network Lead |
| RD-112 | Missed-call booking fallback | Dispatch platform | Story | 5 | Medium | 3 | Done | Tech Lead |
| RD-113 | Background + skill test for technicians | Technician network | Story | 8 | Highest | 4 | Done | Network Lead |
| RD-114 | As a dispatcher, I see open jobs and nearest free technician | Dispatch platform | Story | 13 | Highest | 4 | Done | Tech Lead |
| RD-115 | Sign 6 spare-parts dealer MoUs | Spares & partners | Task | 5 | High | 4 | Done | Network Lead |
| RD-116 | Auto-suggest technician by skill + distance | Dispatch platform | Story | 8 | Medium | 4 | In Review | Tech Lead |
| RD-117 | As a technician, I close a job with photo proof + customer OTP | Dispatch platform | Story | 8 | Highest | 5 | In Progress | Tech Lead |
| RD-118 | UPI payment link + GST invoice on job close | Dispatch platform | Story | 8 | High | 5 | In Progress | Tech Lead |
| RD-119 | LOTO safety training for batch 2 (20 technicians) | Technician network | Task | 5 | Highest | 5 | In Progress | Safety Officer |
| RD-120 | Permit-to-work checklist inside job card | Technician network | Story | 3 | High | 5 | Done | Safety Officer |
| RD-121 | Tool kits issued to 40 technicians | Technician network | Task | 3 | High | 5 | Done | Finance |
| RD-122 | Zone rota for two staging hubs | Pilot ops | Story | 3 | Medium | 5 | To Do | Ops Lead |
| RD-123 | Stock fast-moving parts float | Spares & partners | Task | 5 | High | 6 | To Do | Finance |
| RD-124 | UAT scripts and sessions with 8 factories | Pilot ops | Story | 8 | Highest | 6 | To Do | Ops Lead |
| RD-125 | Onboard factories 31-60 | Pilot ops | Story | 8 | High | 6 | To Do | Ops Lead |
| RD-126 | Soft-launch comms pack (EN/KN) | Pilot ops | Task | 3 | Medium | 6 | Backlog | Ops Lead |
| RD-127 | OEM escalation matrix signed | Spares & partners | Task | 3 | Medium | 6 | Backlog | Network Lead |
| RD-128 | As an ops lead, I see live SLA breaches on a dashboard | Pilot ops | Story | 8 | High | 7 | Backlog | Tech Lead |
| RD-129 | Extend coverage to Peenya Phase 3-4 | Pilot ops | Story | 8 | High | 7 | Backlog | Ops Lead |
| RD-130 | 7-day re-fix warranty workflow | Pilot ops | Story | 5 | Medium | 7 | Backlog | Ops Lead |
| RD-131 | AMC membership pricing (opportunity R14) | Evaluation | Spike | 3 | Low | 7 | Backlog | Finance |
| RD-132 | KPI evaluation vs baseline | Evaluation | Story | 5 | Highest | 8 | Backlog | PM |
| RD-133 | Go/no-go business case for city-wide scale | Evaluation | Story | 8 | Highest | 8 | Backlog | Finance |
| RD-134 | SOP pack + handover to business-as-usual team | Evaluation | Task | 5 | High | 8 | Backlog | PM |
| RD-135 | Lessons-learned retrospective | Programme mgmt | Task | 2 | Medium | 8 | Backlog | PM |

**Definition of done:** acceptance criteria met, tested with at least one pilot factory or technician, documented in the SOP wiki, demoed at sprint review.

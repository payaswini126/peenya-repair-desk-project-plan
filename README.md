# Peenya RepairDesk: a 16-week project plan to get factory repairs done in 4 hours

**Role:** Project Manager · **Author:** Payaswini N (Bengaluru) · **Type:** Project management case study + live tracker

![Peenya RepairDesk showcase](docs/screenshots/showcase-desktop.png)

## Live demo
**https://peenya-repair-desk-project-plan.vercel.app** (static site from `site/`, to be imported into Vercel)

- Showcase: `/` (charter, scope, WBS, timeline, RACI, risks, budget/EVM, stakeholders, sprints, status)
- Tracker: `/tracker.html` (Kanban, Gantt, risk heatmap, Jira-style backlog)

## The problem
Razorpay's **Fix My Itch** list of crowdsourced Indian problems includes, under B2B Services, *"Why do factory owners wait days for industrial repair technicians?"* with an **Itch Score of 78.5** ([source page](https://razorpay.com/m/fix-my-itch/)).

Peenya Industrial Area in Bengaluru is a good place to test a fix. It has about **13,000 MSMEs** ([The Hindu, Jun 2025](https://www.thehindu.com/news/cities/bangalore/peenya-industrial-area-notified-as-special-investment-region-industry-bodies-laud-move/article69682390.ece)) and employs **over 1 million people**, and industry leaders there name **skill shortages** as a main problem ([Economic Times, Apr 2025](https://m.economictimes.com/small-biz/sme-sector/from-pin-to-plane-everything-is-manufactured-in-peenya-the-inside-story-of-a-neglected-and-crumbling-industrial-hub/amp_articleshow/120713919.cms)). Broken roads in the cluster also slow vehicles and damage equipment ([NewsFirst Prime, Sep 2025](https://newsfirstprime.com/bengaluru/bengaluru-peenya-industries-raise-alarm-over-crumbling-infrastructure-10482702)). When a CNC spindle, compressor or hydraulic press fails, the owner calls around and waits while the line stands idle.

## Why it matters
Siemens' *True Cost of Downtime 2024* report puts the top-end cost of one hour of unplanned downtime for **SME manufacturers at up to $150,000**. Large plants still lose about **27 hours a month** to it ([Siemens](https://www.siemens.com/global/en/products/services/industrial-services/true-cost-of-downtime.html), [report PDF](https://assets.new.siemens.com/siemens/assets/api/uuid:1b43afb5-2d07-47f7-9eb7-893fe7d0bc59/TCOD-2024_original.pdf)). A small factory that waits a day for a technician loses output and misses delivery dates, and it ends up paying panic prices.

## Approach (what a PM delivers)
A **16-week hybrid pilot** (stage gates for funding decisions, 2-week Scrum sprints for the build and operations work). The goal is a verified, on-call repair network for **60 MSME factories** across Peenya Phases 1-4, with a technician **on site within 4 hours**.

| Deliverable | File |
|---|---|
| Project charter | [docs/01-project-charter.md](docs/01-project-charter.md) |
| Scope statement (in / out, change control) | [docs/02-scope-statement.md](docs/02-scope-statement.md) |
| Work breakdown structure (7 phases, 34 items incl. 4 gates) | [docs/03-wbs.md](docs/03-wbs.md) |
| Schedule, Gantt and critical path | [docs/04-schedule-gantt.md](docs/04-schedule-gantt.md) |
| RACI matrix (8 roles × 12 activities) | [docs/05-raci.md](docs/05-raci.md) |
| Risk register (probability × impact, 14 risks incl. 1 opportunity) | [docs/06-risk-register.md](docs/06-risk-register.md) |
| Budget and earned value (PV, EV, AC, SPI, CPI, EAC) | [docs/07-budget-evm.md](docs/07-budget-evm.md) |
| Stakeholder register and communication plan | [docs/08-stakeholder-comms-plan.md](docs/08-stakeholder-comms-plan.md) |
| Agile sprint plan and Jira-style backlog (8 sprints, 35 stories) | [docs/09-agile-sprint-plan-backlog.md](docs/09-agile-sprint-plan-backlog.md) |
| Weekly status report (week 9 of 16) | [docs/10-status-report-2026-12-04.md](docs/10-status-report-2026-12-04.md) |
| Excel workbook (WBS, RACI, risk register + heatmap, budget/EVM, backlog, stakeholders, comms, sprints) | [exports/peenya-repairdesk-project-plan.xlsx](exports/peenya-repairdesk-project-plan.xlsx) |
| CSV exports | [wbs.csv](exports/wbs.csv) · [raci.csv](exports/raci.csv) · [risk-register.csv](exports/risk-register.csv) · [backlog.csv](exports/backlog.csv) |

All of it comes from a single source of truth, [`scripts/build_data.py`](scripts/build_data.py). The script writes the JSON for the site, the Excel and CSV exports (openpyxl, with conditional formatting and SUM formulas) and the Markdown documents, so the numbers always match.

### Interactive tracker
- **Kanban:** drag cards between columns (or use the per-card "move" select on touch or keyboard), filter by sprint, epic or text, add stories. Changes are saved in your browser (localStorage).
- **Gantt:** 34 rows with planned vs done progress, late tasks outlined, gate diamonds, the status-date line, collapsible phases, a Tasks/Phases toggle and critical-path highlighting.
- **Risk heatmap:** a 5×5 probability × impact grid. Tap a risk and use −/+ to run a what-if; it moves on the grid and updates the critical-risk count.
- **Backlog:** sortable Jira-style table, points by epic, and a sprint-5 burndown.

## Results (status at week 9, synthetic)
- **SPI 0.92 / CPI 0.98.** Slightly behind schedule because the dispatch console and job card slipped (risk R09). The cost is about on plan.
- **EAC Rs 29.0 L vs BAC Rs 28.6 L.** The forecast overrun fits inside the Rs 2.9 L contingency reserve.
- 36 of 40 technicians verified, 6 spare-parts dealer MoUs signed, 27 of 60 factories signed up.
- Dry-run median wait for a technician: **3.6 h**, against a synthetic 31 h interview baseline and a 4 h target.
- Decision asked of the sponsor: release Rs 1.2 L of contingency for a 3-week contract developer to protect the go-live gate.

## Tech stack
- **Planning data and exports:** Python 3, openpyxl (xlsx), csv
- **Site:** plain HTML, CSS and JavaScript with no build step. Data is pre-exported to `site/data/*.json`. [Lenis](https://github.com/darkroomengineering/lenis) (MIT, vendored) handles smooth scrolling.
- **Design:** Space Grotesk, Instrument Serif and JetBrains Mono, with a "Workshop Candy" palette. Features: a canvas gear hero you can drag (sparks follow your cursor and the scroll), draggable stickers, a googly-eyed gear mascot, HUD labels, clip-path heading wipes, fade/rise/blur reveals, View Transitions (tabs and pages), a frosted nav that shrinks, marquees and a sticky sprint section. It respects `prefers-reduced-motion`.
- **Hosting:** Vercel static (`vercel.json` → `outputDirectory: site`)

## How to run
```bash
# regenerate data, Excel/CSV exports and docs
pip install openpyxl
python3 scripts/build_data.py

# preview the site (no build step)
cd site && python3 -m http.server 8080   # open http://localhost:8080
```

### Deploy on Vercel
Import the repo. Use framework preset **Other**, leave the root directory empty, add no environment variables. `vercel.json` already sets an empty build/install command and `outputDirectory: "site"`.

## Screenshots
| Tracker: Gantt | Tracker: Kanban | Mobile |
|---|---|---|
| ![Gantt](docs/screenshots/tracker-gantt.png) | ![Kanban](docs/screenshots/tracker-kanban.png) | ![Mobile](docs/screenshots/showcase-mobile.png) |

## Data honesty
The **problem and market facts are real** and cited below. **All project figures are synthetic**: costs, progress, backlog, velocities, the 31-hour interview baseline and the dry-run results were made up for this case study. The sponsor ("industry-association MSME council") is hypothetical. No real organisation endorsed this plan.

## Sources
1. Razorpay, *Fix My Itch*: "Why do factory owners wait days for industrial repair technicians?" (Itch Score 78.5, B2B Services). https://razorpay.com/m/fix-my-itch/
2. The Hindu (11 Jun 2025), *Peenya Industrial Area notified as special investment region* (about 13,000 MSMEs). https://www.thehindu.com/news/cities/bangalore/peenya-industrial-area-notified-as-special-investment-region-industry-bodies-laud-move/article69682390.ece
3. Economic Times (29 Apr 2025), *'From pin to plane, everything is manufactured in Peenya'* (13,000+ MSMEs, 1M+ employees, skill shortages). https://m.economictimes.com/small-biz/sme-sector/from-pin-to-plane-everything-is-manufactured-in-peenya-the-inside-story-of-a-neglected-and-crumbling-industrial-hub/amp_articleshow/120713919.cms
4. NewsFirst Prime (20 Sep 2025), *Peenya industries raise alarm over crumbling infrastructure*. https://newsfirstprime.com/bengaluru/bengaluru-peenya-industries-raise-alarm-over-crumbling-infrastructure-10482702
5. Siemens (2024), *The True Cost of Downtime 2024*. https://www.siemens.com/global/en/products/services/industrial-services/true-cost-of-downtime.html
6. Digital Personal Data Protection Act, 2023 (referenced in risk R11). https://www.meity.gov.in/data-protection-framework

---
Made by **Payaswini N** · [Portfolio](https://payaswini-portfolio-seven.vercel.app/) · [GitHub](https://github.com/payaswini126)

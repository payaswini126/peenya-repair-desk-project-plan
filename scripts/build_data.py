"""Builds every plan artefact from one source of truth.

Outputs:
  site/data/*.json         -> consumed by the static showcase + tracker (no build step)
  exports/*.xlsx, *.csv    -> Excel/CSV exports (WBS, RACI, risk register, budget, backlog)
  site/downloads/          -> copies of the exports so the live site can serve them
  docs/*.md                -> charter, scope, WBS, schedule, RACI, risks, budget, comms, sprints, status

All project figures (costs, % complete, backlog, velocities, baseline wait times) are SYNTHETIC,
created for this portfolio case study. Market facts are cited in README.md.
Run:  python3 scripts/build_data.py
"""
import csv, json, shutil
from datetime import date, timedelta
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.formatting.rule import CellIsRule

ROOT = Path(__file__).resolve().parents[1]
DATA, EXP, DL, DOCS = ROOT / "site/data", ROOT / "exports", ROOT / "site/downloads", ROOT / "docs"
for p in (DATA, EXP, DL, DOCS):
    p.mkdir(parents=True, exist_ok=True)

START = date(2026, 10, 5)          # Monday, week 1
STATUS_DATE = date(2026, 12, 4)    # Friday of week 9
WEEKS_ELAPSED = 9
TOTAL_WEEKS = 16
SYN = "SYNTHETIC data for a portfolio case study"

def wk_start(w): return START + timedelta(weeks=w)
def wk_end(w, d): return START + timedelta(weeks=w + d) - timedelta(days=3)  # Friday

PHASES = {
    "1": ("Project Management", "#A99BF0"),
    "2": ("Discovery & Demand", "#F9D65C"),
    "3": ("Technician Network", "#BDEFD5"),
    "4": ("Dispatch Platform", "#6FA8F5"),
    "5": ("Spares & Partners", "#F7A8D8"),
    "6": ("Pilot Launch & Ops", "#FF9F68"),
    "7": ("Evaluation & Handover", "#DFFF3A"),
}

# id, name, owner, start_week(0-idx), duration_weeks, pct_complete, budget_inr, actual_cost_factor, depends_on, deliverable
TASKS = [
    ("1.1", "Project charter & kickoff", "PM", 0, 1, 100, 40000, 1.00, "", "Signed charter"),
    ("1.2", "Stakeholder map & comms plan", "PM", 0, 2, 100, 25000, 0.95, "1.1", "Power/interest grid, comms matrix"),
    ("1.3", "Weekly status & steering committee", "PM", 1, 15, 55, 120000, 1.00, "1.1", "16 status reports, 4 steering packs"),
    ("1.4", "Risk, issue & change control", "PM", 1, 15, 55, 60000, 1.00, "1.1", "Live risk register, change log"),
    ("1.5", "Closure report & lessons learned", "PM", 15, 1, 0, 30000, 1.00, "7.2", "Closure report"),
    ("2.1", "Factory interviews (30 MSMEs)", "Ops Lead", 1, 3, 100, 90000, 1.05, "1.2", "Interview synthesis"),
    ("2.2", "Breakdown wait-time baseline study", "PM", 2, 2, 100, 45000, 1.00, "2.1", "Baseline: median wait to technician"),
    ("2.3", "Machine-category taxonomy", "Network Lead", 3, 1, 100, 20000, 1.00, "2.1", "CNC, compressors, hydraulics, motors/VFD, moulding"),
    ("2.4", "Pricing, SLA & membership design", "Finance", 3, 2, 100, 35000, 0.90, "2.2", "Rate card + 4-hour SLA tiers"),
    ("M1", "Milestone: Discovery sign-off", "Sponsor", 4, 0, 100, 0, 1.00, "2.4", "Gate 1 approval"),
    ("3.1", "Recruit via ITIs & ex-OEM engineers", "Network Lead", 4, 4, 100, 180000, 1.04, "2.3", "62 applicants screened"),
    ("3.2", "Background & skill verification", "Network Lead", 5, 4, 90, 140000, 1.06, "3.1", "40 verified technicians"),
    ("3.3", "LOTO safety & soft-skills training", "Safety Officer", 6, 3, 80, 110000, 1.00, "3.2", "Training records"),
    ("3.4", "Tool kits & job insurance", "Finance", 6, 2, 100, 260000, 0.92, "3.2", "40 kits, group policy"),
    ("3.5", "On-call roster & zone rota", "Ops Lead", 8, 2, 30, 30000, 1.00, "3.3", "2-hub rota (Phase 1-2 / 3-4)"),
    ("4.1", "Requirements & service blueprint", "Tech Lead", 2, 2, 100, 60000, 1.00, "2.1", "Service blueprint"),
    ("4.2", "WhatsApp booking flow", "Tech Lead", 4, 3, 100, 150000, 1.08, "4.1", "Booking bot v1"),
    ("4.3", "Dispatch & matching console", "Tech Lead", 5, 4, 85, 220000, 1.10, "4.2", "Ops console alpha"),
    ("4.4", "Digital job card, photo proof & OTP close", "Tech Lead", 6, 3, 70, 120000, 1.05, "4.3", "Job card v1"),
    ("4.5", "UPI payment links & GST invoices", "Tech Lead", 7, 2, 60, 80000, 1.00, "4.4", "Payments live in sandbox"),
    ("4.6", "UAT with 8 pilot factories", "Ops Lead", 9, 1, 0, 40000, 1.00, "4.5", "UAT sign-off"),
    ("M2", "Milestone: Platform go-live", "Sponsor", 10, 0, 0, 0, 1.00, "4.6", "Gate 2 approval"),
    ("5.1", "Spare-parts dealer tie-ups", "Network Lead", 5, 3, 100, 50000, 1.00, "2.3", "6 dealer MoUs"),
    ("5.2", "Fast-moving parts float", "Finance", 8, 2, 40, 300000, 1.00, "5.1", "Belts, bearings, contactors, seals"),
    ("5.3", "OEM escalation agreements", "Network Lead", 7, 4, 50, 40000, 1.00, "5.1", "Escalation matrix"),
    ("6.1", "Onboard 60 pilot factories", "Ops Lead", 7, 5, 45, 120000, 1.00, "2.4", "60 signed members"),
    ("6.2", "Soft launch: Peenya Phase 1-2", "Ops Lead", 10, 3, 0, 150000, 1.00, "M2", "First 150 call-outs"),
    ("M3", "Milestone: Soft launch", "Sponsor", 10, 0, 0, 0, 1.00, "M2", "Launch comms"),
    ("6.3", "Scale to Peenya Phase 3-4", "Ops Lead", 13, 2, 0, 120000, 1.00, "6.2", "All 4 phases covered"),
    ("6.4", "Daily ops war room & SLA monitoring", "Ops Lead", 10, 5, 0, 100000, 1.00, "M2", "SLA dashboard"),
    ("7.1", "KPI evaluation vs baseline", "PM", 14, 1, 0, 40000, 1.00, "6.3", "KPI report"),
    ("7.2", "Go/no-go business case", "Finance", 14, 2, 0, 45000, 1.00, "7.1", "Scale-up business case"),
    ("7.3", "SOPs & handover to BAU", "PM", 15, 1, 0, 35000, 1.00, "7.2", "SOP pack, handover"),
    ("M4", "Milestone: Steering go/no-go", "Sponsor", 16, 0, 0, 0, 1.00, "7.2", "Gate 3 decision"),
]

wbs = []
for (tid, name, owner, sw, dur, pct, cost, acf, dep, deliv) in TASKS:
    ms = tid.startswith("M")
    phase = {"M1": "2", "M2": "4", "M3": "6", "M4": "7"}.get(tid, tid.split(".")[0])
    start = wk_start(sw) if not ms else wk_end(sw - 1, 1) if sw else wk_start(0)
    end = wk_end(sw, dur) if not ms else start
    planned = 100.0 if ms and sw < WEEKS_ELAPSED else (0.0 if ms else max(0.0, min(1.0, (WEEKS_ELAPSED - sw) / dur)) * 100)
    ev = cost * pct / 100
    pv = cost * planned / 100
    ac = round(ev * acf)
    if pct == 100: status = "Done"
    elif pct == 0: status = "Not started"
    elif pct + 0.5 < planned - 5: status = "Behind"
    else: status = "On track"
    wbs.append(dict(id=tid, phase=phase, phase_name=PHASES[phase][0], name=name, owner=owner,
                    start=start.isoformat(), end=end.isoformat(), start_week=sw + 1, duration_weeks=dur,
                    milestone=ms, depends_on=dep, deliverable=deliv, pct_complete=pct,
                    planned_pct=round(planned, 1), budget_inr=cost, earned_value_inr=round(ev),
                    planned_value_inr=round(pv), actual_cost_inr=ac, status=status))

BAC = sum(t["budget_inr"] for t in wbs)
EV = sum(t["earned_value_inr"] for t in wbs)
PV = sum(t["planned_value_inr"] for t in wbs)
AC = sum(t["actual_cost_inr"] for t in wbs)
CONTINGENCY = round(BAC * 0.10, -3)
SPI, CPI = EV / PV, EV / AC
EAC = round(BAC / CPI)

budget = []
for k, (pname, colour) in PHASES.items():
    rows = [t for t in wbs if t["phase"] == k]
    b = sum(t["budget_inr"] for t in rows)
    budget.append(dict(phase=k, name=pname, colour=colour, budget_inr=b,
                       planned_to_date_inr=sum(t["planned_value_inr"] for t in rows),
                       earned_to_date_inr=sum(t["earned_value_inr"] for t in rows),
                       actual_to_date_inr=sum(t["actual_cost_inr"] for t in rows)))
budget.append(dict(phase="R", name="Contingency reserve (10%)", colour="#E9E6F7", budget_inr=CONTINGENCY,
                   planned_to_date_inr=0, earned_to_date_inr=0, actual_to_date_inr=0))

ROLES = ["Sponsor", "PM", "Ops Lead", "Tech Lead", "Network Lead", "Finance", "Safety Officer", "Factory Panel"]
RACI = [
    ("Approve charter, budget & stage gates", "A", "R", "C", "C", "C", "C", "I", "C"),
    ("Factory interviews & baseline study", "I", "A", "R", "I", "C", "I", "I", "C"),
    ("Pricing, SLA & membership model", "A", "C", "C", "I", "C", "R", "I", "C"),
    ("Technician recruitment & verification", "I", "A", "C", "I", "R", "I", "C", "I"),
    ("Safety (LOTO) training & permit-to-work", "I", "C", "C", "I", "C", "I", "A/R", "I"),
    ("WhatsApp booking & dispatch console", "I", "A", "C", "R", "C", "I", "I", "C"),
    ("Payments, invoices & GST", "I", "C", "I", "R", "I", "A", "I", "I"),
    ("Spare-parts dealer & OEM agreements", "C", "A", "I", "I", "R", "C", "I", "I"),
    ("Factory onboarding (60 members)", "I", "A", "R", "C", "I", "C", "I", "C"),
    ("Daily SLA monitoring & escalations", "I", "A", "R", "C", "C", "I", "C", "I"),
    ("Weekly status report & risk review", "I", "A/R", "C", "C", "C", "C", "C", "I"),
    ("Go/no-go business case", "A", "R", "C", "C", "C", "R", "I", "C"),
]
raci = [dict(activity=r[0], **{ROLES[i]: r[i + 1] for i in range(len(ROLES))}) for r in RACI]

# id, title, category, probability(1-5), impact(1-5), owner, strategy, response, trigger, status, trend
RISKS = [
    ("R01", "Not enough verified technicians to hold the 4-hour SLA in peak shifts", "Resource", 4, 5, "Network Lead", "Mitigate", "Retainer bench of 8 ex-OEM engineers; ITI apprentice pipeline; surge pay for night shift", "Utilisation > 85% for 3 days", "Open", "up"),
    ("R02", "Factories keep calling their old 'known mechanic' instead of the platform", "Adoption", 4, 4, "Ops Lead", "Mitigate", "Invite trusted local mechanics into the network; first two call-outs free; owner WhatsApp broadcast", "< 1 booking / factory / month", "Open", "flat"),
    ("R03", "Spare part unavailable after diagnosis, job stalls for days", "Supply", 3, 5, "Network Lead", "Mitigate", "Rs 3 lakh fast-moving parts float; 6 dealer MoUs with 2-hour delivery", "> 20% jobs waiting on parts", "Open", "down"),
    ("R04", "Electrical or hydraulic safety incident on a shop floor", "Safety", 2, 5, "Safety Officer", "Avoid", "LOTO training before first job; permit-to-work checklist inside job card; group accident cover", "Any near-miss report", "Open", "flat"),
    ("R05", "WhatsApp Business template approvals delay booking flow", "Technology", 3, 3, "Tech Lead", "Mitigate", "Pre-submit templates; missed-call + SMS booking fallback", "Template rejected twice", "Closed", "down"),
    ("R06", "Traffic and broken roads in Peenya push on-site time past SLA", "Operations", 4, 3, "Ops Lead", "Mitigate", "Two staging hubs (Phase 1-2 and 3-4); two-wheeler technicians; zone-based dispatch", "Median travel > 60 min", "Open", "flat"),
    ("R07", "Payment disputes or late payment by MSME customers", "Financial", 3, 3, "Finance", "Mitigate", "Published rate card; UPI visit-fee pre-pay; photo-proof job card", "Receivables > 30 days", "Open", "flat"),
    ("R08", "Technician attrition to OEM / overseas jobs", "Resource", 3, 4, "Network Lead", "Mitigate", "Guaranteed minimum monthly earnings; skill badges; referral bonus", "Monthly attrition > 8%", "Open", "up"),
    ("R09", "Dispatch console slips and delays UAT / go-live", "Schedule", 4, 3, "Tech Lead", "Mitigate", "Cut console to MVP (manual assign + auto-suggest later); add 1 contract developer for 3 weeks", "SPI < 0.9 two weeks running", "Open", "up"),
    ("R10", "Repeat failures hurt trust (low first-time-fix rate)", "Quality", 3, 4, "Ops Lead", "Mitigate", "7-day re-fix warranty; senior technician review of repeat jobs", "First-time-fix < 70%", "Open", "flat"),
    ("R11", "Shop-floor photos and factory data mishandled", "Compliance", 2, 3, "Tech Lead", "Mitigate", "Consent at booking (DPDP Act 2023); 90-day photo retention; role-based access", "Any data request / complaint", "Open", "flat"),
    ("R12", "Third-party repair voids an OEM machine warranty", "Legal", 2, 4, "Network Lead", "Avoid", "Warranty check step at booking; route in-warranty machines to OEM escalation path", "Customer flags warranty issue", "Open", "flat"),
    ("R13", "Sponsor funding for Phase 3-4 expansion delayed", "Financial", 2, 4, "Sponsor", "Accept", "Phase 3-4 kept as a separate stage gate; scale only on Gate 2 evidence", "Funds not released by week 12", "Open", "flat"),
    ("R14", "Opportunity: anchor factory asks for an annual maintenance contract", "Opportunity", 3, 4, "Finance", "Exploit", "Draft AMC template; price as 12-month membership with priority SLA", "Two AMC requests", "Open", "up"),
]
def level(s): return "Critical" if s >= 15 else "High" if s >= 10 else "Medium" if s >= 5 else "Low"
risks = [dict(id=r[0], title=r[1], category=r[2], probability=r[3], impact=r[4], score=r[3] * r[4],
              level=level(r[3] * r[4]), owner=r[5], strategy=r[6], response=r[7], trigger=r[8],
              status=r[9], trend=r[10]) for r in RISKS]

STAKEHOLDERS = [
    ("Steering sponsor (industry-association MSME council)", 5, 4, "Funding, stage-gate decisions", "Steering committee + weekly status email", "Monthly / weekly"),
    ("Pilot factory advisory panel (6 owners)", 4, 5, "Faster repairs, fair prices", "Sprint review demo + WhatsApp group", "Fortnightly"),
    ("60 pilot factory owners", 3, 5, "Reliable call-outs, transparent bills", "WhatsApp broadcast (English/Kannada)", "Weekly"),
    ("Plant maintenance supervisors", 2, 5, "Easy booking, job history", "Onboarding session + booking bot", "On onboarding + monthly"),
    ("Verified technicians (40)", 2, 5, "Steady earnings, safety, respect", "Weekly huddle at hub (Kannada/Hindi)", "Weekly"),
    ("Spare-parts dealers", 3, 3, "Volume, quick payment", "Dealer call", "Fortnightly"),
    ("OEM service partners", 4, 2, "Warranty protection, escalations", "Escalation matrix + quarterly call", "Quarterly"),
    ("Peenya SIR / KIADB officials", 4, 1, "Cluster competitiveness", "Briefing note", "At gates"),
    ("Govt ITIs (placement cells)", 2, 3, "Placements for apprentices", "Email + campus visit", "Monthly"),
    ("Insurance partner", 3, 2, "Claims hygiene", "Incident report", "Per incident"),
]
def quadrant(p, i):
    if p >= 4 and i >= 4: return "Manage closely"
    if p >= 3 and i < 4: return "Keep satisfied"
    if i >= 4: return "Keep informed"
    return "Monitor"
stakeholders = [dict(name=s[0], power=s[1], interest=s[2], quadrant=quadrant(s[1], s[2]), needs=s[3],
                     channel=s[4], cadence=s[5]) for s in STAKEHOLDERS]

COMMS = [
    ("Daily ops stand-up", "Core team", "15-min huddle (war room / Meet)", "Daily 9:30 IST", "Ops Lead", "Blockers, SLA misses"),
    ("Weekly status report", "Sponsor, leads, panel", "Email + tracker link", "Fridays 17:00 IST", "PM", "RAG, EVM, risks, decisions"),
    ("Risk & issue review", "PM + leads", "30-min call", "Wednesdays", "PM", "Top-5 risks, new issues"),
    ("Sprint review & demo", "Panel, sponsor (optional)", "Live demo", "Every 2nd Friday", "Tech Lead", "Working increment"),
    ("Sprint retrospective", "Core team", "Workshop", "Every 2nd Friday", "PM", "Start / stop / continue"),
    ("Steering committee", "Sponsor + finance", "Deck + decision log", "Monthly + stage gates", "PM", "Gate decisions, budget"),
    ("Factory broadcast", "60 factory owners", "WhatsApp (English/Kannada)", "Weekly", "Ops Lead", "Launch dates, how to book"),
    ("Technician huddle", "40 technicians", "In person at hub", "Weekly", "Network Lead", "Safety, rota, earnings"),
    ("Sev-1 escalation", "Sponsor, PM, Safety", "Phone + incident form", "Within 2 hours", "Safety Officer", "Incidents, outages"),
]
comms = [dict(event=c[0], audience=c[1], channel=c[2], cadence=c[3], owner=c[4], content=c[5]) for c in COMMS]

SPRINTS = [
    (1, "Kickoff & discovery", "Charter signed, interview guide ready, 10 factory interviews done", 21, 21),
    (2, "Baseline & blueprint", "Wait-time baseline, service blueprint, taxonomy", 26, 24),
    (3, "Price it & book it", "Rate card + SLA tiers, WhatsApp booking v1, recruiting open", 30, 28),
    (4, "Verify & dispatch", "Technician verification, dispatch console alpha, dealer MoUs", 32, 27),
    (5, "Job card & payments", "Digital job card, UPI links, LOTO training (in progress)", 30, 14),
    (6, "UAT & soft launch", "UAT with 8 factories, go-live Phase 1-2", 30, 0),
    (7, "Scale & stabilise", "Phase 3-4 coverage, war-room SLA dashboard", 28, 0),
    (8, "Evaluate & hand over", "KPI evaluation, go/no-go case, SOPs", 24, 0),
]
sprints = []
for n, name, goal, committed, done in SPRINTS:
    s = START + timedelta(weeks=2 * (n - 1))
    state = "Done" if n < 5 else "Active" if n == 5 else "Planned"
    sprints.append(dict(sprint=n, name=name, goal=goal, start=s.isoformat(), end=(s + timedelta(days=11)).isoformat(),
                        committed_points=committed, completed_points=done, state=state))

E = {"PM": "Programme mgmt", "DIS": "Discovery", "NET": "Technician network", "APP": "Dispatch platform",
     "SPR": "Spares & partners", "OPS": "Pilot ops", "EVAL": "Evaluation"}
# key, summary, epic, type, points, priority, sprint, status, assignee
BACKLOG = [
    ("RD-101", "Draft and sign project charter", "PM", "Task", 3, "Highest", 1, "Done", "PM"),
    ("RD-102", "Interview guide for factory owners (EN/KN)", "DIS", "Task", 3, "High", 1, "Done", "Ops Lead"),
    ("RD-103", "Run 10 factory interviews, Phase 1-2", "DIS", "Story", 8, "High", 1, "Done", "Ops Lead"),
    ("RD-104", "Stakeholder power/interest map", "PM", "Task", 2, "Medium", 1, "Done", "PM"),
    ("RD-105", "As a PM, I see the median wait-to-technician baseline", "DIS", "Story", 5, "Highest", 2, "Done", "PM"),
    ("RD-106", "Machine-category taxonomy (5 families)", "DIS", "Story", 3, "High", 2, "Done", "Network Lead"),
    ("RD-107", "Service blueprint: breakdown to closed job", "APP", "Story", 8, "High", 2, "Done", "Tech Lead"),
    ("RD-108", "Run 20 more factory interviews, Phase 3-4", "DIS", "Story", 8, "Medium", 2, "Done", "Ops Lead"),
    ("RD-109", "Rate card with 4-hour / next-day SLA tiers", "DIS", "Story", 5, "Highest", 3, "Done", "Finance"),
    ("RD-110", "As a supervisor, I book a technician on WhatsApp in under 60 seconds", "APP", "Story", 13, "Highest", 3, "Done", "Tech Lead"),
    ("RD-111", "Post technician openings at 4 ITIs + ex-OEM network", "NET", "Task", 5, "High", 3, "Done", "Network Lead"),
    ("RD-112", "Missed-call booking fallback", "APP", "Story", 5, "Medium", 3, "Done", "Tech Lead"),
    ("RD-113", "Background + skill test for technicians", "NET", "Story", 8, "Highest", 4, "Done", "Network Lead"),
    ("RD-114", "As a dispatcher, I see open jobs and nearest free technician", "APP", "Story", 13, "Highest", 4, "Done", "Tech Lead"),
    ("RD-115", "Sign 6 spare-parts dealer MoUs", "SPR", "Task", 5, "High", 4, "Done", "Network Lead"),
    ("RD-116", "Auto-suggest technician by skill + distance", "APP", "Story", 8, "Medium", 4, "In Review", "Tech Lead"),
    ("RD-117", "As a technician, I close a job with photo proof + customer OTP", "APP", "Story", 8, "Highest", 5, "In Progress", "Tech Lead"),
    ("RD-118", "UPI payment link + GST invoice on job close", "APP", "Story", 8, "High", 5, "In Progress", "Tech Lead"),
    ("RD-119", "LOTO safety training for batch 2 (20 technicians)", "NET", "Task", 5, "Highest", 5, "In Progress", "Safety Officer"),
    ("RD-120", "Permit-to-work checklist inside job card", "NET", "Story", 3, "High", 5, "Done", "Safety Officer"),
    ("RD-121", "Tool kits issued to 40 technicians", "NET", "Task", 3, "High", 5, "Done", "Finance"),
    ("RD-122", "Zone rota for two staging hubs", "OPS", "Story", 3, "Medium", 5, "To Do", "Ops Lead"),
    ("RD-123", "Stock fast-moving parts float", "SPR", "Task", 5, "High", 6, "To Do", "Finance"),
    ("RD-124", "UAT scripts and sessions with 8 factories", "OPS", "Story", 8, "Highest", 6, "To Do", "Ops Lead"),
    ("RD-125", "Onboard factories 31-60", "OPS", "Story", 8, "High", 6, "To Do", "Ops Lead"),
    ("RD-126", "Soft-launch comms pack (EN/KN)", "OPS", "Task", 3, "Medium", 6, "Backlog", "Ops Lead"),
    ("RD-127", "OEM escalation matrix signed", "SPR", "Task", 3, "Medium", 6, "Backlog", "Network Lead"),
    ("RD-128", "As an ops lead, I see live SLA breaches on a dashboard", "OPS", "Story", 8, "High", 7, "Backlog", "Tech Lead"),
    ("RD-129", "Extend coverage to Peenya Phase 3-4", "OPS", "Story", 8, "High", 7, "Backlog", "Ops Lead"),
    ("RD-130", "7-day re-fix warranty workflow", "OPS", "Story", 5, "Medium", 7, "Backlog", "Ops Lead"),
    ("RD-131", "AMC membership pricing (opportunity R14)", "EVAL", "Spike", 3, "Low", 7, "Backlog", "Finance"),
    ("RD-132", "KPI evaluation vs baseline", "EVAL", "Story", 5, "Highest", 8, "Backlog", "PM"),
    ("RD-133", "Go/no-go business case for city-wide scale", "EVAL", "Story", 8, "Highest", 8, "Backlog", "Finance"),
    ("RD-134", "SOP pack + handover to business-as-usual team", "EVAL", "Task", 5, "High", 8, "Backlog", "PM"),
    ("RD-135", "Lessons-learned retrospective", "PM", "Task", 2, "Medium", 8, "Backlog", "PM"),
]
backlog = [dict(key=b[0], summary=b[1], epic=b[2], epic_name=E[b[2]], type=b[3], points=b[4], priority=b[5],
                sprint=b[6], status=b[7], assignee=b[8]) for b in BACKLOG]

KPIS = [
    dict(name="Median wait for a technician", baseline="31 h", target="<= 4 h", current="3.6 h (12 dry-run call-outs)", unit="hours"),
    dict(name="First-time-fix rate", baseline="n/a", target=">= 75%", current="78% (dry run)", unit="%"),
    dict(name="Factories onboarded", baseline="0", target="60", current="27", unit="count"),
    dict(name="Verified technicians", baseline="0", target="40", current="36", unit="count"),
    dict(name="Owner NPS", baseline="n/a", target=">= 40", current="measure after launch", unit="score"),
]

status = dict(
    as_of=STATUS_DATE.isoformat(), week=WEEKS_ELAPSED, total_weeks=TOTAL_WEEKS,
    overall="Amber", rag=dict(Schedule="Amber", Budget="Green", Scope="Green", Risk="Amber", Quality="Green"),
    summary="Discovery, pricing and recruiting are done. The dispatch console and job card are about a sprint behind, so UAT moves from week 10 to week 11 unless the contract developer joins by 9 Dec.",
    highlights=["40 technicians shortlisted, 36 verified and 32 safety-trained", "6 spare-parts dealer MoUs signed, 2-hour parts delivery agreed",
                "WhatsApp booking bot live in sandbox; median booking time 48 seconds in tests", "27 of 60 pilot factories signed"],
    lowlights=["Dispatch console at 85% vs 100% planned (R09)", "Job card + UPI links at 60-70% vs 100% planned",
               "Night-shift technician cover thin (R01 trending up)"],
    decisions=["Approve Rs 1.2 lakh from contingency for a 3-week contract developer", "Confirm soft launch on 14 Dec or 21 Dec"],
    next_two_weeks=["Finish job card + payments (RD-117, RD-118)", "UAT with 8 factories", "Train batch 2 on LOTO", "Onboard factories 28-45"],
)

evm = dict(BAC=BAC, PV=round(PV), EV=round(EV), AC=AC, SV=round(EV - PV), CV=round(EV - AC), SPI=round(SPI, 2),
           CPI=round(CPI, 2), EAC=EAC, ETC=EAC - AC, VAC=BAC - EAC, contingency=CONTINGENCY, total_budget=BAC + CONTINGENCY)

charter = dict(
    name="Peenya RepairDesk: 16-week on-call repair pilot",
    problem="Small factories in Peenya often wait a day or more for an industrial repair technician when a CNC machine, compressor or hydraulic press breaks down. Fix My Itch (Razorpay) lists 'Why do factory owners wait days for industrial repair technicians?' with an Itch Score of 78.5.",
    objective="Launch and prove a verified, on-call industrial repair network for 60 MSME factories across Peenya Industrial Area Phases 1-4, with a technician on site within 4 hours.",
    sponsor="Industry-association MSME council (hypothetical sponsor)", pm="Payaswini N",
    start=START.isoformat(), end=wk_end(15, 1).isoformat(),
    success=["Median wait for a technician <= 4 h (baseline 31 h)", "First-time-fix rate >= 75%", "60 factories onboarded, >= 50% book twice",
             "Delivered within total budget incl. 10% contingency", "Zero lost-time safety incidents"],
    in_scope=["Peenya Phases 1-4, MSMEs with < 250 workers", "5 machine families: CNC/VMC, air compressors, hydraulics, motors & VFDs, injection moulding",
              "Technician recruitment, verification, safety training, kits & insurance", "WhatsApp booking, dispatch console, digital job card, UPI payments",
              "Spare-parts dealer tie-ups and a fast-moving parts float", "KPI evaluation and go/no-go business case"],
    out_scope=["Machine sales or rentals", "Predictive-maintenance sensors / IoT", "Other industrial areas (Bommasandra, Jigani) until Gate 3",
               "In-warranty OEM repairs (routed to OEM)", "Native mobile apps (WhatsApp + web only)"],
    assumptions=["Factories will pay a visit fee + hourly rate", "ITIs and ex-OEM engineers supply enough technicians", "WhatsApp Business API approval within 2 weeks"],
    constraints=["16 weeks", "Total budget Rs %.2f lakh incl. contingency" % ((BAC + CONTINGENCY) / 1e5), "Team of 6 + contract developer", "Phase 3-4 gated on Gate 2 evidence"],
    synthetic=SYN,
)

meta = dict(title="Peenya RepairDesk", subtitle="A Project Manager case study", author="Payaswini N", role="Project Manager",
            source_page="https://razorpay.com/m/fix-my-itch/", itch="Why do factory owners wait days for industrial repair technicians?",
            itch_score=78.5, generated=date(2026, 12, 8).isoformat(), synthetic_note=SYN, phases=[dict(id=k, name=v[0], colour=v[1]) for k, v in PHASES.items()])

def dump(name, obj):
    (DATA / name).write_text(json.dumps(obj, indent=1, ensure_ascii=False))
dump("project.json", dict(meta=meta, charter=charter, status=status, evm=evm, kpis=KPIS, budget=budget,
                          stakeholders=stakeholders, comms=comms, sprints=sprints))
dump("wbs.json", wbs); dump("raci.json", dict(roles=ROLES, rows=raci)); dump("risks.json", risks); dump("backlog.json", backlog)

# ---------- CSV ----------
def write_csv(path, rows):
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
write_csv(EXP / "wbs.csv", wbs); write_csv(EXP / "raci.csv", raci); write_csv(EXP / "risk-register.csv", risks)
write_csv(EXP / "backlog.csv", backlog)

# ---------- XLSX ----------
INK = "14121A"
thin = Side(style="thin", color="D9D5E8")
def sheet(wb, title, rows, widths=None, fills=None):
    ws = wb.create_sheet(title)
    ws.append([f"Peenya RepairDesk - {title}  |  {SYN}"]); ws["A1"].font = Font(bold=True, size=12, color=INK)
    hdr = list(rows[0].keys()); ws.append(hdr)
    for c in ws[2]:
        c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor=INK)
        c.alignment = Alignment(vertical="center", wrap_text=True)
    for r in rows:
        ws.append([("Yes" if v is True else "No" if v is False else v) for v in r.values()])
    for row in ws.iter_rows(min_row=3):
        for c in row:
            c.border = Border(top=thin, bottom=thin, left=thin, right=thin); c.alignment = Alignment(vertical="top", wrap_text=True)
    for i, h in enumerate(hdr, 1):
        ws.column_dimensions[get_column_letter(i)].width = (widths or {}).get(h, max(10, min(46, len(h) + 4)))
    ws.freeze_panes = "A3"; ws.auto_filter.ref = f"A2:{get_column_letter(len(hdr))}{len(rows) + 2}"
    return ws, hdr

wb = Workbook(); wb.remove(wb.active)
ws, hdr = sheet(wb, "WBS", wbs, dict(name=40, deliverable=36, phase_name=22, owner=14))
for r in range(3, len(wbs) + 3):
    ph = ws.cell(r, hdr.index("phase") + 1).value
    ws.cell(r, hdr.index("phase_name") + 1).fill = PatternFill("solid", fgColor=PHASES[ph][1].lstrip("#"))
    for col in ("budget_inr", "earned_value_inr", "planned_value_inr", "actual_cost_inr"):
        ws.cell(r, hdr.index(col) + 1).number_format = '"Rs "#,##0'
n = len(wbs) + 3
ws.cell(n, 1, "TOTAL (BAC)").font = Font(bold=True)
for col in ("budget_inr", "earned_value_inr", "planned_value_inr", "actual_cost_inr"):
    L = get_column_letter(hdr.index(col) + 1)
    c = ws.cell(n, hdr.index(col) + 1, f"=SUM({L}3:{L}{n - 1})"); c.font = Font(bold=True); c.number_format = '"Rs "#,##0'

ws, hdr = sheet(wb, "RACI", raci, dict(activity=44))
colours = {"R": "BDEFD5", "A": "F26B5B", "A/R": "F9D65C", "C": "A99BF0", "I": "E9E6F7"}
for row in ws.iter_rows(min_row=3, min_col=2):
    for c in row:
        if c.value in colours:
            c.fill = PatternFill("solid", fgColor=colours[c.value]); c.alignment = Alignment(horizontal="center"); c.font = Font(bold=True)
ws.append([]); ws.append(["Legend: R = Responsible, A = Accountable, C = Consulted, I = Informed"])

ws, hdr = sheet(wb, "Risk Register", risks, dict(title=46, response=52, trigger=28, owner=14))
L = get_column_letter(hdr.index("score") + 1); rng = f"{L}3:{L}{len(risks) + 2}"
ws.conditional_formatting.add(rng, CellIsRule(operator="greaterThanOrEqual", formula=["15"], fill=PatternFill("solid", fgColor="F26B5B")))
ws.conditional_formatting.add(rng, CellIsRule(operator="between", formula=["10", "14"], fill=PatternFill("solid", fgColor="FF9F68")))
ws.conditional_formatting.add(rng, CellIsRule(operator="between", formula=["5", "9"], fill=PatternFill("solid", fgColor="F9D65C")))
ws.conditional_formatting.add(rng, CellIsRule(operator="lessThan", formula=["5"], fill=PatternFill("solid", fgColor="BDEFD5")))
# heatmap block
hm = wb.create_sheet("Risk Heatmap")
hm["A1"] = "Probability (rows) x Impact (columns) - count of open risks  |  " + SYN; hm["A1"].font = Font(bold=True)
for i in range(1, 6):
    hm.cell(2, i + 1, f"Impact {i}").font = Font(bold=True); hm.cell(8 - i, 1, f"Prob {i}").font = Font(bold=True)
    for j in range(1, 6):
        ids = [r["id"] for r in risks if r["probability"] == i and r["impact"] == j and r["status"] == "Open"]
        c = hm.cell(8 - i, j + 1, ", ".join(ids)); s = i * j
        c.fill = PatternFill("solid", fgColor="F26B5B" if s >= 15 else "FF9F68" if s >= 10 else "F9D65C" if s >= 5 else "BDEFD5")
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    hm.column_dimensions[get_column_letter(i + 1)].width = 16
for r in range(3, 8): hm.row_dimensions[r].height = 36
hm.column_dimensions["A"].width = 10

ws, hdr = sheet(wb, "Budget & EVM", budget, dict(name=30))
for r in range(3, len(budget) + 3):
    for col in ("budget_inr", "planned_to_date_inr", "earned_to_date_inr", "actual_to_date_inr"):
        ws.cell(r, hdr.index(col) + 1).number_format = '"Rs "#,##0'
ws.append([]); r0 = ws.max_row + 1
for k, v in evm.items():
    ws.append([k, v]); ws.cell(ws.max_row, 1).font = Font(bold=True)
sheet(wb, "Backlog", backlog, dict(summary=56, epic_name=20))
sheet(wb, "Stakeholders", stakeholders, dict(name=46, needs=32, channel=36))
sheet(wb, "Comms Plan", comms, dict(event=24, audience=24, channel=30, content=30))
sheet(wb, "Sprints", sprints, dict(goal=60))
xlsx = EXP / "peenya-repairdesk-project-plan.xlsx"; wb.save(xlsx)
for f in EXP.iterdir(): shutil.copy(f, DL / f.name)

# ---------- Markdown docs ----------
def inr(v): return "Rs " + f"{v:,.0f}"
def lakh(v): return f"Rs {v / 1e5:.2f} L"
def table(rows, cols, heads=None):
    heads = heads or cols
    out = ["| " + " | ".join(heads) + " |", "|" + "---|" * len(cols)]
    for r in rows: out.append("| " + " | ".join(str(r[c]) for c in cols) + " |")
    return "\n".join(out)
note = f"> Figures in this document are {SYN}. Market context is sourced in the README.\n"

docs = {}
docs["01-project-charter.md"] = f"""# Project charter: {charter['name']}
{note}
| Field | Value |
|---|---|
| Project manager | {charter['pm']} |
| Sponsor | {charter['sponsor']} |
| Dates | {charter['start']} to {charter['end']} (16 weeks, 8 two-week sprints) |
| Budget | {lakh(BAC)} work + {lakh(CONTINGENCY)} contingency = **{lakh(BAC + CONTINGENCY)}** |
| Source of the problem | [Razorpay Fix My Itch]({meta['source_page']}): "{meta['itch']}" (Itch Score {meta['itch_score']}) |

## Problem
{charter['problem']}

## Objective
{charter['objective']}

## Success criteria
""" + "\n".join(f"- {s}" for s in charter["success"]) + "\n\n## Assumptions\n" + "\n".join(f"- {s}" for s in charter["assumptions"]) + \
"\n\n## Constraints\n" + "\n".join(f"- {s}" for s in charter["constraints"]) + \
"\n\n## Milestones / stage gates\n" + table([t for t in wbs if t["milestone"]], ["id", "name", "start", "deliverable"], ["ID", "Milestone", "Date", "Gate output"]) + \
"\n\n## Approval\n| Role | Name | Decision |\n|---|---|---|\n| Sponsor | MSME council chair (hypothetical) | Approved, 2026-10-09 |\n| Project manager | Payaswini N | Prepared |\n"

docs["02-scope-statement.md"] = f"# Scope statement\n{note}\n## In scope\n" + "\n".join(f"- {s}" for s in charter["in_scope"]) + \
"\n\n## Out of scope\n" + "\n".join(f"- {s}" for s in charter["out_scope"]) + \
"\n\n## Key deliverables\n" + "\n".join(f"- **{t['id']} {t['name']}**: {t['deliverable']}" for t in wbs if not t["milestone"]) + \
"\n\n## Change control\nAny change to scope, dates beyond one week, or budget above Rs 50,000 needs a change request logged by the PM, impact-assessed in the weekly risk review and approved by the sponsor (steering committee for anything that touches a stage gate).\n"

wl = []
for k, (pname, _) in PHASES.items():
    rows = [t for t in wbs if t["phase"] == k]
    wl.append(f"\n## {k}. {pname} ({inr(sum(t['budget_inr'] for t in rows))})\n" + table(rows, ["id", "name", "owner", "deliverable", "budget_inr"], ["ID", "Work package", "Owner", "Deliverable", "Budget (Rs)"]))
docs["03-wbs.md"] = "# Work breakdown structure\n" + note + "\n```\nPeenya RepairDesk pilot\n" + \
    "\n".join(f"├── {k} {v[0]}\n" + "\n".join(f"│   ├── {t['id']} {t['name']}" for t in wbs if t["phase"] == k) for k, v in PHASES.items()) + "\n```\n" + "".join(wl) + \
    "\n\nExcel export: [`exports/peenya-repairdesk-project-plan.xlsx`](../exports/peenya-repairdesk-project-plan.xlsx), CSV: [`exports/wbs.csv`](../exports/wbs.csv)\n"

def bar(t):
    cells = ["  "] * TOTAL_WEEKS
    if t["milestone"]:
        cells[min(TOTAL_WEEKS - 1, t["start_week"] - 1)] = "◆ "
    else:
        for w in range(t["start_week"] - 1, t["start_week"] - 1 + t["duration_weeks"]): cells[w] = "██"
    return "".join(cells)
docs["04-schedule-gantt.md"] = "# Schedule & Gantt\n" + note + f"\nWeek 1 starts {START}. Status date {STATUS_DATE} (end of week 9) is marked with `|`.\n\n```\n" + \
    f"{'ID':5} {'Work package':44} " + "".join(f"{w:<2}" for w in range(1, 17)) + "\n" + \
    "\n".join(f"{t['id']:5} {t['name'][:44]:44} {bar(t)}" for t in wbs) + "\n" + " " * 51 + "  " * 9 + "|\n```\n\n" + \
    table(wbs, ["id", "name", "start", "end", "depends_on", "pct_complete", "planned_pct", "status"], ["ID", "Task", "Start", "End", "Depends on", "% done", "% planned", "Status"]) + \
    "\n\n**Critical path:** 4.1 → 4.2 → 4.3 → 4.4 → 4.5 → 4.6 → M2 → 6.2 → 6.3 → 7.1 → 7.2 → M4. The platform chain has no float, which is why R09 is watched weekly.\n"

docs["05-raci.md"] = "# RACI matrix\n" + note + "\n" + table(raci, ["activity"] + ROLES, ["Activity"] + ROLES) + \
    "\n\nR = Responsible, A = Accountable (exactly one per row), C = Consulted, I = Informed.\n"

docs["06-risk-register.md"] = "# Risk register (probability × impact)\n" + note + \
    "\nScoring: probability 1-5 × impact 1-5. **Critical ≥ 15, High 10-14, Medium 5-9, Low < 5.** Reviewed every Wednesday.\n\n" + \
    table(sorted(risks, key=lambda r: -r["score"]), ["id", "title", "category", "probability", "impact", "score", "level", "owner", "strategy", "response", "trigger", "status"],
          ["ID", "Risk", "Category", "P", "I", "Score", "Level", "Owner", "Strategy", "Response", "Trigger", "Status"]) + "\n\n### Heatmap (open risks)\n\n| P \\ I | 1 | 2 | 3 | 4 | 5 |\n|---|---|---|---|---|---|\n" + \
    "\n".join(f"| **{p}** | " + " | ".join(", ".join(r["id"] for r in risks if r["probability"] == p and r["impact"] == i and r["status"] == "Open") or "·" for i in range(1, 6)) + " |" for p in range(5, 0, -1)) + "\n"

docs["07-budget-evm.md"] = "# Budget & earned value\n" + note + "\n" + \
    table([dict(b, budget=inr(b["budget_inr"]), pv=inr(b["planned_to_date_inr"]), ev=inr(b["earned_to_date_inr"]), ac=inr(b["actual_to_date_inr"])) for b in budget],
          ["name", "budget", "pv", "ev", "ac"], ["Phase", "Budget", "Planned value to date", "Earned value", "Actual cost"]) + \
    f"\n\n**Total budget:** {inr(BAC + CONTINGENCY)} ({inr(BAC)} work + {inr(CONTINGENCY)} contingency)\n\n" + \
    "| Metric | Value | Meaning |\n|---|---|---|\n" + \
    f"| PV | {inr(evm['PV'])} | Work that should be done by {STATUS_DATE} |\n| EV | {inr(evm['EV'])} | Work actually done, at budget rates |\n| AC | {inr(evm['AC'])} | What it really cost |\n" + \
    f"| SV | {inr(evm['SV'])} | Behind schedule |\n| CV | {inr(evm['CV'])} | Cost variance |\n| SPI | {evm['SPI']} | < 1 = behind schedule |\n| CPI | {evm['CPI']} | < 1 = over cost |\n| EAC | {inr(evm['EAC'])} | Forecast at completion (BAC / CPI) |\n| VAC | {inr(evm['VAC'])} | Covered by the contingency reserve |\n"

docs["08-stakeholder-comms-plan.md"] = "# Stakeholder register & communication plan\n" + note + "\n## Stakeholders (power / interest 1-5)\n" + \
    table(stakeholders, ["name", "power", "interest", "quadrant", "needs", "channel", "cadence"], ["Stakeholder", "Power", "Interest", "Strategy", "Needs", "Channel", "Cadence"]) + \
    "\n\n## Communication plan\n" + table(comms, ["event", "audience", "channel", "cadence", "owner", "content"], ["Event", "Audience", "Channel", "When", "Owner", "Content"]) + \
    "\n\nLanguage: factory and technician communication goes out in English and Kannada (Hindi on request).\n"

docs["09-agile-sprint-plan-backlog.md"] = "# Agile sprint plan & Jira-style backlog\n" + note + \
    "\nHybrid delivery: stage gates (waterfall) for funding decisions, 2-week Scrum sprints for the platform and operations work.\n\n## Sprints\n" + \
    table(sprints, ["sprint", "name", "start", "end", "goal", "committed_points", "completed_points", "state"], ["#", "Sprint", "Start", "End", "Goal", "Committed", "Done", "State"]) + \
    f"\n\nAverage velocity (sprints 1-4): {sum(s['completed_points'] for s in sprints[:4]) / 4:.1f} points.\n\n## Backlog\n" + \
    table(backlog, ["key", "summary", "epic_name", "type", "points", "priority", "sprint", "status", "assignee"], ["Key", "Summary", "Epic", "Type", "SP", "Priority", "Sprint", "Status", "Assignee"]) + \
    "\n\n**Definition of done:** acceptance criteria met, tested with at least one pilot factory or technician, documented in the SOP wiki, demoed at sprint review.\n"

docs[f"10-status-report-{STATUS_DATE}.md"] = f"# Weekly status report: week {WEEKS_ELAPSED} of {TOTAL_WEEKS} ({STATUS_DATE})\n" + note + \
    f"\n**Overall: {status['overall']}**\n\n| Area | RAG |\n|---|---|\n" + "\n".join(f"| {k} | {v} |" for k, v in status["rag"].items()) + \
    f"\n\n{status['summary']}\n\n## Highlights\n" + "\n".join(f"- {h}" for h in status["highlights"]) + "\n\n## Lowlights\n" + "\n".join(f"- {h}" for h in status["lowlights"]) + \
    f"\n\n## Earned value\nSPI **{evm['SPI']}**, CPI **{evm['CPI']}**, EAC {inr(evm['EAC'])} vs BAC {inr(BAC)}.\n\n## KPIs\n" + \
    table(KPIS, ["name", "baseline", "target", "current"], ["KPI", "Baseline", "Target", "Now"]) + \
    "\n\n## Top risks\n" + "\n".join(f"- **{r['id']}** ({r['score']}) {r['title']}: {r['response']}" for r in sorted([r for r in risks if r['status'] == 'Open'], key=lambda r: -r['score'])[:4]) + \
    "\n\n## Decisions needed from the sponsor\n" + "\n".join(f"- {d}" for d in status["decisions"]) + "\n\n## Next two weeks\n" + "\n".join(f"- {d}" for d in status["next_two_weeks"]) + "\n"

for name, body in docs.items(): (DOCS / name).write_text(body)
print(f"BAC {inr(BAC)} | PV {inr(PV)} EV {inr(EV)} AC {inr(AC)} | SPI {SPI:.2f} CPI {CPI:.2f} | EAC {inr(EAC)}")
print("wrote", len(wbs), "WBS rows,", len(risks), "risks,", len(backlog), "stories")

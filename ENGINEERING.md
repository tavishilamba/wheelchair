# Engineering checkpoint | 0.1.0 prototype candidate

## Assessment and management plan

Main and feature/accessible-transport-prototype initially pointed to efcdb416, containing an MIT licence and a one-line README. Initial issue and PR searches returned no records. The baseline supplied no source, tests, CI, operating procedures or requirements. Release history and branch protection have not been independently assessed. Issue #2 tracks this increment.

The coordinator assigns a morning service, the driver confirms ordered stops, and a family checks one passenger. Engineering owns implementation and evidence. The owner controls release, legal decisions and acceptance. Use issue → acceptance criteria → bounded branch → tests → review → approved merge. Track assigned and unassigned requests, constraint violations and failed checks. A ready task has fixtures, constraints and an observable outcome. Done requires review of the exact tested revision.

|Gate|Entry and deliverable|Exit evidence and current state|
|---|---|---|
|P0 foundation|Baseline inventory and agreement on three workflows|Issue #2, requirements below, ready|
|P1 foundation|P0 and synthetic fixtures|Pure scheduler and bounded inputs, locally tested|
|P2 capability|P1 and role scenarios|Constraint tests and driver/family state tests, locally tested|
|P3 prototype|P2 and bundled UI|Candidate in review; stakeholder acceptance pending|
|P4 scale|Accepted P3 and representative demand|Road-time benchmark and fleet-scale load evidence, backlog|
|P5 release|P4 and deployment proposal|Independent accessibility, safeguarding, privacy, security and operational review, deferred|
|P6 operations|Approved release and assigned service owner|Monitor missed pickups, ETA error, incident recovery and feedback, deferred|

## ADR 001 · Accepted for the prototype

Use one offline browser application, two fixed destination-specific vehicles and three synthetic requests per destination. A pure scheduler explores pickup permutations, maximises served requests and breaks ties on total duration. Each run ends at the common deadline and may start from 07:00. Count standard seats separately from wheelchair spaces. Ride duration includes boarding (five minutes for a wheelchair, two otherwise) through drop-off. The model estimates leg times from fictional coordinates. One route-wide ride limit applies to every rider. These timings require operator and passenger validation before any pilot.

An online map and a shared dispatch backend would enable road routing and cross-device updates but introduce credentials, private journey data and network dependence. The offline decision bounds the search and supports reproducible checks. Exhaustive search grows factorially; retain the three-request fixture bound until a larger scheduling strategy is benchmarked. The prototype cannot dispatch across destinations, authenticate users or measure real vehicle locations.

## Interfaces and trust boundary

`schedule(service, config)` takes an internal destination fixture plus integer bays, seats, arrival minute and maximum ride duration. It returns start/end, duration, ordered pickup indices with time, and waiting indices. Malformed configuration throws before scheduling. An empty manifest is a valid result. The UI persists versioned configuration, delay, completed-stop count and simulated pickup timestamps. Only fixed fixture strings and validated values enter views. Driver progress changes the shared local estimate, then the family view reads that same state. Once progress starts the manifest is locked. A route restart clears progress. Reload validates storage and falls back to initial state on corruption.

## Requirements registry and traceability

All rows belong to issue #2, ADR 001, feature/accessible-transport-prototype and candidate 0.1.0. Release and independent review remain pending.

|ID / priority|Purpose and measurable acceptance|Dependency and implementation|Verification / status|
|---|---|---|---|
|PLAN-01 Must|Reserve compatible places; zero capacity assigns zero passengers and every request is accounted for|Fixtures, planner.js|planner.test.js, locally passed|
|TIME-01 Must|Protect appointment and ride time; allocated pickups meet delay-free deadline, earliest departure and ride cap|PLAN-01, planner.js|270 fixture/configuration combinations, locally passed|
|DRIVE-01 Must|Give drivers an ordered manifest; each confirmation advances to the next stop through drop-off|PLAN-01, ui.js|workflow.test.js, simulated interaction passed|
|FAM-01 Must|Give a family an actionable time; +5 minutes reaches a waiting rider and boarding switches to drop-off|DRIVE-01, ui.js|workflow.test.js, simulated interaction passed|
|REL-01 Must|Recover usable defaults from corrupt storage|Local storage, ui.js|workflow.test.js, locally passed|
|PRIV-01 Must|Avoid collecting identifying or medical data; no free-text rider entry, external service or telemetry|Synthetic fixtures, bundled HTML|Source inspection; cross-device privacy review deferred|
|A11Y-01 Must|Complete all three workflows by keyboard and announce driver updates|Native controls, labels, live status|Manual keyboard and screen-reader acceptance pending|
|OPS-01 Should|Run the offline build with zero package downloads|build.py, Python standard library|Local offline build passed|
|SCALE-01 Later|Establish solve latency and throughput at pilot fleet size|Operator workload, P4|Backlog pending representative data|

## Risk register and operational limits

|Risk / affected requirement|Likelihood, impact|Control and residual risk|Owner / verification|
|---|---|---|---|
|R1 unsafe ETA or unsuitable boarding assumption / TIME-01|High, high|Synthetic journey times, delay reporting; traffic, escorts, transfers and individual support needs unmodelled|Operator, validate journey samples before pilot|
|R2 information disclosure or impersonation / PRIV-01|High on a shared device, high|Fictional data, no accounts or network calls; role switcher and storage provide no access isolation|Owner, require passenger-scoped access and safeguarding review before real use|
|R3 tampering or lost progress / REL-01|Medium, medium|Validate saved state and support restart; local storage can be edited or cleared and concurrent writers may overwrite|Engineering, corruption test; require server-side versioning before multi-user operation|
|R4 missed access need / A11Y-01|Medium, high|Native controls and visible focus; assistive technology and user acceptance pending|Reviewer, keyboard and screen-reader walkthrough|
|R5 excessive solve time / SCALE-01|Low at fixture size, high at fleet scale|Fixed request set; measure larger cases before expanding input|Engineering, P4 benchmark|

Local recovery consists of reopening the offline bundle or restarting a demo route. For rollback, use the reviewed previous revision. Report security concerns privately to the repository owner with synthetic reproduction details. No production deployment, backup, SLA or incident response service is configured.

## Standards alignment

The registry and ADR are tailored against [ISO/IEC/IEEE 29148:2018](https://www.iso.org/standard/72089.html) and [42010:2022](https://www.iso.org/standard/74393.html). Bounded input, version control and verification use [NIST SSDF 1.1](https://csrc.nist.gov/pubs/sp/800/218/final) as a reference. [OWASP ASVS 5.0.0](https://asvs.owasp.org/) informs the future deployed-service review. Alignment is partial. Broader lifecycle, formal assurance, legal applicability, maturity and supply-chain assessments remain open.

## Evidence and next checkpoint

RUN-001, 2 December 2026, Windows, Node 24.14.0, Python 3.11.9. Candidate source files are the ones committed alongside this record. Run `node --test tests/*.test.js` and `python build.py`. Expected six passing cases and a standalone file. Local result: six passed, zero failed, HTML generated. UI integration uses simulated DOM and storage. CI repeats both commands on candidate pushes and pull requests. Exact CI status and reviewer decisions are tracked on GitHub. No production or live-road testing.

RUN-002, same day and candidate, BrowserOS on the standalone local HTML. Opened Driver, added a five-minute delay, opened Family and observed Robin's 08:36 pickup. Confirmed Robin's pickup in Driver and observed a 09:05 estimated drop-off in Family. Restarted the test route. Interactive workflow passed. Screen-reader and cross-device acceptance remain pending.

Next ready task: a reviewer runs the README scenario keyboard-only, repeats it with a screen reader, and records focus, announcements and passenger comprehension against A11Y-01. Follow with operator validation of boarding times and individual rider requirements. Pilot delivery is blocked on access control, lawful processing assessment, dispatch ownership and validated road times.

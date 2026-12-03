# Software engineering management plan and checkpoint

Issue #4 supersedes the shared-ride workflow in #2. The starting main branch was the MIT licence and README at efcdb416. The feature branch b32e9d47 and PR #3 held the offline dispatcher, tests and first checkpoint. Retain that historical evidence in Git. The approved user direction specifies a map with one origin, one destination and four travel modes.

Engineering owns implementation, local verification, evidence and recovery. The repository owner authorises merge, deployment, privacy and policy decisions. Link each change to an issue, trace it to acceptance criteria and verify the candidate. Definition of ready requires an issue, reproducible inputs and an observable result. Definition of done requires evidence, a reviewed PR and a verified resulting baseline. Track passing checks, provider failures and wheelchair data coverage before considering a pilot.

| Gate | Entry | Deliverable and exit evidence |
|---|---|---|
| P0 Foundation | Scope approved | Baseline, issue, requirements, architecture decision and risks |
| P1 Foundation | P0 criteria recorded | Bounded HTTP API, normalised provider interfaces, unit checks |
| P2 Features | P1 accepts fixtures | Map, places and four modes, local and live smoke runs |
| P3 Prototype | P2 checks pass | Review candidate, authorised merge and baseline check |
| P4 Reliability | P3 and representative demand | Provider failure rates, route latency and load tests |
| P5 Release | P4 and proposed hosting | Privacy, provider terms, security, accessibility and operational reviews |
| P6 Operations | Approved release | Incident ownership, rollback, patching and route feedback |

The checkpoint is a local prototype. Independent accessibility, production assurance and geographic coverage assessment are pending. Run checks in README and record exact commands and outcomes under docs/evaluation. Revert a faulty merge through a reviewed PR. The app has no application database or migrations. Make releases explicit and record the revision. Formal supply-chain verification, SBOM and release signing remain pre-release tasks.

The requirements and architecture checkpoints use ISO/IEC/IEEE 29148:2018 and 42010:2022 as references. Secure engineering references NIST SSDF 1.1 and OWASP ASVS 5.0.0. Alignment is partial. The remaining lifecycle, testing, risk, quality, SAMM and SLSA framework editions and applicability require assessment before release.

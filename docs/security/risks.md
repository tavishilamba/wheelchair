# Risk register

| ID | Cause and exposure | Likelihood / impact | Mitigation and residual | Owner and verification |
|---|---|---|---|---|
| R1 | Incomplete access tags or temporary barriers, SAFE-01 | High / high | Distinct wheelchair profile, mapped-data notice. Field validation remains open | Operator, compare a sample with observed conditions |
| R2 | Location disclosure to external infrastructure, SEC-01 | Medium / high | Explicit requests, no application logging, public fixtures for verification. Providers receive place queries or coordinates | Owner, privacy review before hosting |
| R3 | Provider outage, coverage or throttling, OPS-01 | Medium / medium | Bounded call duration, error state, restart recovery. No offline routing | Engineering, controlled failure test |
| R4 | Untrusted upstream text or foreign origins, SEC-01 | Medium / medium | Text insertion, bounded resources, origin check, pinned browser dependency | Engineering, automated verification |
| R5 | Inaccessible controls or map-only details, A11Y-01 | Medium / high | Native radio controls and labelled text fields, directions shown in text. Screen-reader acceptance pending | Reviewer, keyboard and screen-reader walkthrough |

Threat model covers route manipulation, disclosure, upstream tampering and resource exhaustion. Production authentication and rate limits require a separate deployment decision. Report vulnerabilities privately to the repository owner.

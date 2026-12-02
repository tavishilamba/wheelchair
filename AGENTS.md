# Contributor handoff

Read README.md, ENGINEERING.md, the linked issue and the relevant tests before editing. Keep the planner a pure function and browser state in the UI module. Keep inputs synthetic and bounded. Use the standard libraries unless a reviewed requirement justifies adding a dependency.

Work on a focused branch. Link the requirement and issue, record acceptance criteria, run the Node suite and offline build, and update the checkpoint and risk register in the same PR. Record failed checks and their disposition. Reviewer acceptance and a passing candidate check precede merging. Owner approval is required for deployment, real passenger data, external services, licensing or branch policy changes. Never force-push or commit credentials. Hand off the exact remaining test or implementation task.

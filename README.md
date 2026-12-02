# Wayline | Accessible Transport

Plan fictional shared school and clinic journeys, follow ordered pickups, and see the arrival estimate for one passenger.

Open `src/index.html` in a modern browser. For a portable single file, run `python build.py` and open `wayline.html`. Both options run offline.

1. In Planner, open a route's planning constraints. Reduce Willow School to one wheelchair space and replan. Check the unassigned passenger, then restore two spaces.
2. In Driver, choose that vehicle and report a five-minute delay. Confirm the first pickup.
3. In Family, choose that passenger to see the estimated drop-off. Select a passenger still waiting to see the revised pickup time. Complete the driver stops to record arrival.

Progress is saved in the browser when storage is available. Restart a route under its journey details. Local file storage behaviour varies by browser. For same-origin tabs, run `python -m http.server 8000 --bind 127.0.0.1` from the repository and open `http://127.0.0.1:8000/src/`.

## Verification

Run `node --test tests/*.test.js` with Node 24. No package installation or API keys are required. See [engineering checkpoint](ENGINEERING.md) for assumptions, evidence and the next task. The existing MIT licence applies.

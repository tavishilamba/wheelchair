# Wayline directions

Choose a start and destination, then switch between driving, public transport, walking and wheelchair travel. The map displays the route, estimated duration and directions. Public transport shows a leave-now itinerary where available.

Run `python server.py --open` with Python 3.11 or newer. Open http://127.0.0.1:8765/ if the browser does not open automatically. Internet access is needed for address search, directions and map tiles. Try the Trafalgar Square to Covent Garden example, or enter an address or latitude, longitude in each field.

Wheelchair mode uses Valhalla’s dedicated pedestrian profile. Accessibility depends on mapped conditions and current obstructions. Verify kerbs, gradients, surfaces and closures for your journey. This mode plans wheelchair travel on the street network.

Run `python -m unittest discover -s tests -v` and `node --check src/ui.js` to verify the application. See [engineering management and checkpoint](docs/planning/SEMP.md), [architecture](docs/architecture/overview.md), [requirements and traceability](specifications/traceability/requirements.csv) and [roadmap](ROADMAP.md).

# Architecture and ADR 002

Accepted for the local 0.2 prototype. The map-first user workflow supersedes ADR 001 from the shared-ride branch. Keep a responsive Leaflet browser UI, loopback-only Python server and provider adapters. Place names go to Nominatim after explicit submission. Coordinates go to Valhalla for road modes and Transitous for public transport. Tiles load directly from OpenStreetMap. The server normalises route geometry, duration and directions.

The request boundary accepts JSON objects under 2 KiB, validates coordinates and limits upstream reads and time. Host and Origin checks constrain browser API use. UI inserts provider strings as text and aborts stale requests. The app disables request logs and retains up to 100 place lookups in memory until restart. External services receive the queried data.

A hosted Google Maps integration would introduce proprietary billing and would need a separate street-wheelchair route provider. Self-hosted routing would allow tighter data control but requires map imports, feed maintenance and substantial operations. Use public providers only for local low-volume checks within their policies. Leaflet is pinned and checked with subresource integrity. Inspect upstream contracts and re-run each live mode when changing an adapter.

`POST /api/search` accepts `query` and returns named coordinate matches. `POST /api/route` accepts `start`, `end` and `mode`, returning minutes, optional kilometres, polyline coordinate arrays, steps and optional timestamps. Provider or no-route failure produces a message with no stale route.

Provider references are [Valhalla](https://valhalla.github.io/valhalla/api/route/api-reference/), [Transitous usage and attribution](https://transitous.org/api/), [Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/) and [OpenStreetMap tiles](https://operations.osmfoundation.org/policies/tiles/).

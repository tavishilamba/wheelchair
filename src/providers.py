"""Network adapters for explicit place and route requests. No journey logging."""
import json
import math
import time
from functools import lru_cache
from threading import Lock
from urllib.parse import urlencode
from urllib.request import Request, urlopen

CLIENT = "Wayline/0.2 (+https://github.com/tavishilamba/wheelchair)"
geocode_lock = Lock()
last_search = 0.0


def point(values):
    if not isinstance(values, list) or len(values) != 2:
        raise ValueError("Choose two valid map points.")
    for value, limit in zip(values, (90, 180)):
        if type(value) not in (int, float) or not math.isfinite(value) or abs(value) > limit:
            raise ValueError("Coordinates are outside the map.")
    return values


def get_json(url, params, post=False):
    request = Request(url if post else url + "?" + urlencode(params),
                      data=json.dumps(params).encode() if post else None, headers={
        "User-Agent": CLIENT, "Accept": "application/json",
        **({"Content-Type": "application/json", "X-Client-Id": "wayline-wheelchair"} if post else {}),
    })
    with urlopen(request, timeout=15) as response:
        data = response.read(4_000_001)
        if len(data) > 4_000_000:
            raise OSError("Route response too large")
        return json.loads(data)


@lru_cache(maxsize=100)
def search(query):
    global last_search
    with geocode_lock:
        time.sleep(max(0, 1.05 - (time.monotonic() - last_search)))
        last_search = time.monotonic()
        hits = get_json("https://nominatim.openstreetmap.org/search", {
            "q": query, "format": "jsonv2", "limit": 5,
        })
    return [{"name": hit["display_name"], "point": point([float(hit["lat"]), float(hit["lon"])])}
            for hit in hits]


def route(mode, start, end):
    start, end = point(start), point(end)
    if start == end:
        raise ValueError("Choose a different destination.")
    if mode == "transit":
        return transit_route(start, end)
    if mode not in ("car", "walk", "wheelchair"):
        raise ValueError("Choose a supported travel mode.")
    params = {"locations": [dict(lat=p[0], lon=p[1]) for p in (start, end)],
              "costing": "auto" if mode == "car" else "pedestrian",
              "units": "kilometers", "shape_format": "polyline6"}
    if mode == "wheelchair":
        params["costing_options"] = {"pedestrian": {"type": "wheelchair"}}
    data = get_json("https://valhalla1.openstreetmap.de/route", params, post=True)
    trip = data.get("trip")
    if not trip or not trip.get("legs"):
        raise ValueError("No route found for this mode.")
    lines, steps = [], []
    for leg in trip["legs"]:
        lines.append(decode_polyline(leg["shape"], 6))
        steps.extend(m["instruction"] for m in leg["maneuvers"])
    return {"minutes": max(1, round(trip["summary"]["time"] / 60)),
            "km": trip["summary"]["length"], "lines": lines, "steps": steps}


def decode_polyline(encoded, precision):
    """Decode MOTIS geometry; reject truncated or unbounded coordinate chunks."""
    if precision not in (5, 6, 7):
        raise ValueError("Unrecognised transit map precision.")
    coords, offset, totals = [], 0, [0, 0]
    while offset < len(encoded):
        for axis in (0, 1):
            value = shift = 0
            while True:
                if offset >= len(encoded) or shift > 35:
                    raise ValueError("Incomplete transit route geometry.")
                chunk = ord(encoded[offset]) - 63
                offset += 1
                if not 0 <= chunk <= 63:
                    raise ValueError("Invalid route geometry.")
                value |= (chunk & 31) << shift
                if chunk < 32:
                    break
                shift += 5
            totals[axis] += ~(value >> 1) if value & 1 else value >> 1
        coords.append(point([v / 10**precision for v in totals]))
    return coords


def transit_route(start, end):
    params = {"fromPlace": ",".join(map(str, start)), "toPlace": ",".join(map(str, end)),
              "detailedTransfers": "true", "numItineraries": 1}
    result = get_json("https://api.transitous.org/api/v6/plan", params)
    for itinerary in result.get("itineraries", []):
        legs = itinerary["legs"]
        if not any(leg["mode"] != "WALK" for leg in legs):
            continue
        steps, lines = [], []
        for leg in legs:
            vehicle = leg.get("displayName") or leg.get("routeShortName") or leg["mode"].title()
            steps.append(f'{vehicle} · {leg["from"]["name"]} → {leg["to"]["name"]}')
            geometry = leg.get("legGeometry")
            if geometry and geometry.get("points"):
                lines.append(decode_polyline(geometry["points"], geometry.get("precision", 6)))
        return {"minutes": max(1, round(itinerary["duration"] / 60)), "km": None,
                "lines": lines, "steps": steps, "departure": itinerary["startTime"],
                "arrival": itinerary["endTime"]}
    raise ValueError("No public transport itinerary found for departure now.")

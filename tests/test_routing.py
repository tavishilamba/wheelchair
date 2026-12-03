import json
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from unittest.mock import patch
from server import Handler
from src import providers


class RoutingTests(unittest.TestCase):
    def test_distinct_costing_and_normalized_geometry(self):
        trip = {"trip": {"summary": {"time": 120, "length": 0.4}, "legs": [
            {"shape": "????", "maneuvers": [{"instruction": "Continue"}]}
        ]}}
        with patch.object(providers, "get_json", return_value=trip) as fetch:
            for mode, costing in (("car", "auto"), ("walk", "pedestrian"), ("wheelchair", "pedestrian")):
                result = providers.route(mode, [51, -1], [52, -1])
                request = fetch.call_args.args[1]
                self.assertEqual(request["costing"], costing)
                self.assertEqual("costing_options" in request, mode == "wheelchair")
                if mode == "wheelchair":
                    self.assertEqual(request["costing_options"]["pedestrian"]["type"], "wheelchair")
                self.assertEqual(result["minutes"], 2)
                self.assertEqual(result["lines"], [[[0, 0], [0, 0]]])

    def test_transit_rejects_walk_only_itinerary(self):
        with patch.object(providers, "get_json", return_value={"itineraries": [{"legs": [{"mode": "WALK"}]}]}):
            with self.assertRaisesRegex(ValueError, "No public transport"):
                providers.route("transit", [51, -1], [52, -1])

    def test_invalid_coordinates_and_truncated_geometry(self):
        for bad in ([91, 0], [True, 0], [float("nan"), 0], [0]):
            with self.assertRaises(ValueError):
                providers.point(bad)
        with self.assertRaises(ValueError):
            providers.decode_polyline("?", 6)

    def test_local_endpoint_success_and_foreign_origin_rejection(self):
        with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            url = f"http://127.0.0.1:{server.server_port}/api/route"
            payload = json.dumps({"mode": "wheelchair", "start": [51, -1], "end": [52, -1]}).encode()
            try:
                with patch("server.route", return_value={"minutes": 3}):
                    request = Request(url, payload, {"Content-Type": "application/json"})
                    with urlopen(request) as response:
                        self.assertEqual(json.load(response)["minutes"], 3)
                    request.add_header("Origin", "https://example.org")
                    with self.assertRaises(HTTPError) as response:
                        urlopen(request)
                    self.assertEqual(response.exception.code, 403)
            finally:
                server.shutdown()
                thread.join()

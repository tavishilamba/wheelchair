"""Start the local Wayline map with Python 3.11+. Only application assets are served."""
import argparse
import json
import mimetypes
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlsplit
from src.providers import route, search

ROOT = Path(__file__).parent / "src"
ASSETS = {"/": "index.html", "/ui.js": "ui.js", "/style.css": "style.css"}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def reply(self, status, data, mime="application/json"):
        body = data if isinstance(data, bytes) else json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        asset = ASSETS.get(urlsplit(self.path).path)
        if asset:
            self.reply(200, (ROOT / asset).read_bytes(), mimetypes.guess_type(asset)[0] or "text/plain")
        else:
            self.reply(404, {"error": "Unknown page."})

    def do_POST(self):
        host = f"127.0.0.1:{self.server.server_port}"
        if self.headers.get("Host") != host or self.headers.get("Origin", "http://"+host) != "http://"+host:
            return self.reply(403, {"error": "Open the local app address."})
        if self.headers.get_content_type() != "application/json":
            return self.reply(415, {"error": "Expected JSON."})
        try:
            length = int(self.headers.get("Content-Length", 0))
            if not 0 < length <= 2048:
                raise ValueError("Request is too large or empty.")
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError("Expected a request object.")
            if self.path == "/api/search":
                query = data.get("query")
                if not isinstance(query, str) or not 2 <= len(query.strip()) <= 160:
                    raise ValueError("Enter a place name between 2 and 160 characters.")
                result = search(query.strip())
            elif self.path == "/api/route":
                result = route(data.get("mode"), data.get("start"), data.get("end"))
            else:
                return self.reply(404, {"error": "Unknown request."})
            self.reply(200, result)
        except HTTPError as error:
            message = "No matching route found." if error.code in (400, 404) else "Provider unavailable. Please retry."
            self.reply(502, {"error": message})
        except ValueError as error:
            self.reply(400, {"error": str(error)[:180]})
        except (OSError, KeyError, TypeError, IndexError):
            self.reply(502, {"error": "The provider could not return directions or places. Check the connection and retry."})


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--open", action="store_true")
    options = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", options.port), Handler) as app:
        url = f"http://127.0.0.1:{app.server_port}/"
        print(f"Wayline is available at {url}", flush=True)
        if options.open:
            webbrowser.open(url)
        app.serve_forever()

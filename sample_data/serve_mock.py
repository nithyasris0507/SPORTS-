"""
serve_mock.py - Serves the mock unauthorized website on port 9000.
This simulates a website hosting stolen sports media for the crawler to find.
"""
import http.server
import os

PORT = 9000
DIRECTORY = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mock_site")

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

if __name__ == "__main__":
    with http.server.HTTPServer(("", PORT), Handler) as httpd:
        print(f"[MOCK SITE] Running at http://localhost:{PORT}")
        print(f"   Serving files from: {DIRECTORY}")
        print("   Press Ctrl+C to stop.")
        httpd.serve_forever()

"""Local preview server with auto-reload.

Run:  python3 dev-server.py   then open http://localhost:8765/
The page checks /__version every second and reloads itself after `python3 build.py`.
Only used locally; the published site never calls /__version.
"""
import http.server, os, socketserver

PORT = 8765
ROOT = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)
    def do_GET(self):
        if self.path.startswith('/__version'):
            body = str(os.path.getmtime(os.path.join(ROOT, 'index.html'))).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'text/plain')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        return super().do_GET()
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def log_message(self, *a):
        pass

socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('127.0.0.1', PORT), Handler) as httpd:
    print(f'Serving on http://localhost:{PORT}/')
    httpd.serve_forever()

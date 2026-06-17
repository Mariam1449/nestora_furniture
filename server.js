const http = require("http");
const fs = require("fs");
const path = require("path");

const host = "127.0.0.1";
const defaultPort = Number(process.env.PORT) || 3000;
const rootDir = __dirname;

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

function createServer() {
  return http.createServer((request, response) => {
    const requestPath = request.url === "/" ? "/index.html" : request.url;
    const safePath = path.normalize(requestPath).replace(/^(\.\.[/\\])+/, "");
    const filePath = path.join(rootDir, safePath);

    fs.readFile(filePath, (error, data) => {
      if (error) {
        if (error.code === "ENOENT") {
          response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          response.end("404 Not Found");
          return;
        }

        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("500 Internal Server Error");
        return;
      }

      const extension = path.extname(filePath).toLowerCase();
      response.writeHead(200, {
        "Content-Type": contentTypes[extension] || "application/octet-stream"
      });
      response.end(data);
    });
  });
}

function startServer(port) {
  const server = createServer();

  server.once("error", (error) => {
    if (error.code === "EADDRINUSE" && port !== 0 && !process.env.PORT) {
      startServer(0);
      return;
    }

    throw error;
  });

  server.listen(port, host, () => {
    const address = server.address();
    console.log(`Nestora Furniture is running at http://${host}:${address.port}`);
  });
}

startServer(defaultPort);

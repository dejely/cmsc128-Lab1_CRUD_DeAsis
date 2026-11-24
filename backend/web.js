const express = require("express");
const { existsSync } = require("node:fs");
const path = require("node:path");

function serveWeb(api, directory) {
  if (!existsSync(path.join(directory, "index.html"))) {
    throw new Error("WEB_DIST_DIR must point to an exported Expo build");
  }

  const app = express();
  app.disable("x-powered-by");
  app.use("/api", api);
  app.use(express.static(directory, {
    extensions: ["html"],
    setHeaders(response, file) {
      if (file.endsWith(".html")) {
        response.setHeader("Cache-Control", "no-store");
        response.setHeader("Referrer-Policy", "no-referrer");
      }
    },
  }));
  const notFound = path.join(directory, "+not-found.html");
  app.get("/{*path}", (request, response, next) => {
    if (request.headers.accept?.includes("text/html") && existsSync(notFound)) {
      return response.status(404).sendFile(notFound);
    }

    next();
  });
  app.use(api);
  return app;
}

module.exports = { serveWeb };

import { createServer } from "http"
import next from "next"
import { parse } from "url"

import { createSocketServer } from "./socket-handlers"

// Bootstraps Next.js and Socket.io on a single HTTP server.
const dev = process.env.NODE_ENV !== "production"
const host = "localhost"
const port = Number(process.env.PORT ?? 3000)

// Next.js app used to handle all HTTP requests.
const app = next({ dev, hostname: host, port })
const handle = app.getRequestHandler()

app.prepare()
	.then(() => {
		// Forward every HTTP request to Next.js.
		const httpServer = createServer((req, res) => {
			const parsedUrl = parse(req.url ?? "", true)
			handle(req, res, parsedUrl)
		})

		// Attach Socket.io handlers.
		createSocketServer(httpServer)

		httpServer.listen(port, () => {
			// Visible confirmation that the server started.
			console.log(`> Ready on http://${host}:${port}`)
		})
	})
	.catch(error => {
		// Fail fast on startup errors.
		console.error("Server startup error:", error)
		process.exit(1)
	})

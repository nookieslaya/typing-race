import { createServer } from "http"
import next from "next"
import { parse } from "url"

import { createSocketServer } from "./socket-handlers"

const dev = process.env.NODE_ENV !== "production"
const host = "localhost"
const port = Number(process.env.PORT ?? 3000)

const app = next({ dev, hostname: host, port })
const handle = app.getRequestHandler()

app.prepare()
	.then(() => {
		const httpServer = createServer((req, res) => {
			const parsedUrl = parse(req.url ?? "", true)
			handle(req, res, parsedUrl)
		})

		createSocketServer(httpServer)

		httpServer.listen(port, () => {
			console.log(`> Ready on http://${host}:${port}`)
		})
	})
	.catch(error => {
		console.error("Server startup error:", error)
		process.exit(1)
	})

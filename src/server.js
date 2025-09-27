import http from 'node:http'
import { randomUUID } from 'node:crypto'
import { json } from './middlewares/json.js'
import { Database } from './database.js'
import { routes } from './routes.js'
import path from 'node:path'
import { extractQueryParams } from './utils/extract-query-path.js'

const database = new Database()

const server = http.createServer(async (req, res) => {
    const { method, url } = req

    await json(req, res)

    const route = routes.find(route => {
        return route.method === method && route.path.test(url)
    })

    if (route) {
        const routeParams = req.url.match(route.path)
        const { query, ...params } = routeParams.groups

        req.params = params
        req.query = query ? extractQueryParams(query) : {}


        return route.handler(req, res)
    }

    return res.writeHead(404).end('Not Found')
})

server.listen(3333)
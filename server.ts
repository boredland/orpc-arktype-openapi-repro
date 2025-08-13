import { createServer } from 'node:http'
import { OpenAPIHandler } from '@orpc/openapi/node'
import { CORSPlugin } from '@orpc/server/plugins'
import { router } from './router.ts'
import {
  experimental_ArkTypeToJsonSchemaConverter as ArkTypeToJsonSchemaConverter
} from '@orpc/arktype'
import { OpenAPIGenerator } from '@orpc/openapi'

const handler = new OpenAPIHandler(router, {
  plugins: [new CORSPlugin()]
})


const openAPIGenerator = new OpenAPIGenerator({
  schemaConverters: [
    new ArkTypeToJsonSchemaConverter(), // <-- if you use ArkType
  ],
})

const server = createServer(async (req, res) => {
    const result = await handler.handle(req, res, {
        context: { headers: req.headers }
    })

    if (result.matched) return;


    if (req.url === '/spec.json') {
      const spec = await openAPIGenerator.generate(router, {
        info: {
          title: 'My Playground',
          version: '1.0.0',
        },
        servers: [
          { url: '/api' }, /** Should use absolute URLs in production */
        ],
        security: [{ bearerAuth: [] }],
        components: {
          securitySchemes: {
            bearerAuth: {
              type: 'http',
              scheme: 'bearer',
            },
          },
        },
      })

      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(spec))
      return
    }

    const html = `
        <!doctype html>
        <html>
          <head>
            <title>My Client</title>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <link rel="icon" type="image/svg+xml" href="https://orpc.unnoq.com/icon.svg" />
          </head>
          <body>
            <div id="app"></div>

            <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
            <script>
              Scalar.createApiReference('#app', {
                url: '/spec.json',
                authentication: {
                  securitySchemes: {
                    bearerAuth: {
                      token: 'default-token',
                    },
                  },
                },
              })
            </script>
          </body>
        </html>
      `

      res.writeHead(200, { 'Content-Type': 'text/html' })
      res.end(html)
    })

server.listen(
  3000,
  '127.0.0.1',
  () => console.log('Listening on 127.0.0.1:3000')
)
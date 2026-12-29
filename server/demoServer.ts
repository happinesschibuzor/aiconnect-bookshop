
import type { Connect, Plugin } from 'vite'
import type { ServerResponse } from 'node:http'
import { handleMcp } from './bookMcpServer.js'

const serveMcp: Connect.NextHandleFunction = (
  request,
  response,
) => {
  handleMcp(request, response).catch((error: unknown) => {
    console.error('[Bookshop MCP] Request failed:', error)

    if (response.headersSent) {
      response.destroy(
        error instanceof Error ? error : undefined,
      )
      return
    }

    const serverResponse = response as ServerResponse

    serverResponse.writeHead(500, {
      'Content-Type': 'application/json; charset=utf-8',
    })

    serverResponse.end(
      JSON.stringify({
        error: 'The bookshop MCP server encountered an internal error.',
      }),
    )
  })
}

function addMcpRoute(middlewares: Connect.Server): void {
  middlewares.use('/api/mcp', serveMcp)
}

export function bookshopServer(): Plugin {
  return {
    name: 'independent-bookshop-mcp-server',

    configureServer(server) {
      addMcpRoute(server.middlewares)
    },

    configurePreviewServer(server) {
      addMcpRoute(server.middlewares)
    },
  }
}

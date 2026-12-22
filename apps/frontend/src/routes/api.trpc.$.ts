import type {} from '@tanstack/react-start'

import { createFileRoute } from '@tanstack/react-router'

async function proxyTrpc({ request, params }: { request: Request; params: { _splat?: string } }) {
  const backend = process.env.BACKEND_ORIGIN ?? 'http://127.0.0.1:3001'
  const procedure = encodeURIComponent(params._splat ?? '')
  const target = new URL('/api/trpc/' + procedure + new URL(request.url).search, backend)
  const headers = new Headers()
  const contentType = request.headers.get('content-type')
  if (contentType) headers.set('content-type', contentType)

  try {
    const response = await fetch(target, {
      method: request.method,
      headers,
      body: request.method === 'POST' ? await request.arrayBuffer() : undefined,
      redirect: 'manual',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(10_000)]),
    })
    return new Response(response.body, {
      status: response.status,
      headers: {
        'content-type': response.headers.get('content-type') ?? 'application/json',
        'cache-control': 'no-store',
      },
    })
  } catch {
    return Response.json({ error: 'Backend unavailable' }, { status: 502 })
  }
}

export const Route = createFileRoute('/api/trpc/$')({
  server: { handlers: { GET: proxyTrpc, POST: proxyTrpc } },
})

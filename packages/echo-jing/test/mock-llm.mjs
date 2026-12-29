/** Minimal scripted Messages-protocol mock for echo-jing e2e probes. */
import http from 'node:http'

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const send = (res, event) => res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`)

async function streamText(res, pieces, delayMs, { stopReason = 'end_turn' } = {}) {
  if (delayMs > 0) await pause(delayMs)
  if (res.destroyed || res.writableEnded) return
  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache',
    connection: 'keep-alive',
  })
  send(res, {
    type: 'message_start',
    message: {
      id: `msg_echo_${Date.now()}`,
      type: 'message',
      role: 'assistant',
      model: 'deepseek-flash',
      content: [],
      stop_reason: null,
      stop_sequence: null,
      usage: { input_tokens: 16, output_tokens: 0 },
    },
  })
  let index = 0
  if (pieces.length > 0) {
    send(res, { type: 'content_block_start', index, content_block: { type: 'text', text: '' } })
    for (const piece of pieces) {
      if (res.destroyed) return
      send(res, { type: 'content_block_delta', index, delta: { type: 'text_delta', text: piece } })
      if (delayMs > 0) await pause(10)
    }
    send(res, { type: 'content_block_stop', index })
    index += 1
  }
  send(res, {
    type: 'message_delta',
    delta: { stop_reason: stopReason, stop_sequence: null },
    usage: { output_tokens: Math.max(1, pieces.join('').length), input_tokens: 16 },
  })
  send(res, { type: 'message_stop' })
  res.end()
}

export async function startMockLlm({ port = 0 } = {}) {
  const requests = []
  let suggestion = '继续，并确认下一步。'
  let suggestionPieces = null
  let suggestionDelayMs = 0
  let suggestionStopReason = 'end_turn'
  let normalText = 'Echo probe reply.'
  let normalDelayMs = 0
  let abortedCount = 0

  const server = http.createServer((req, res) => {
    res.on('close', () => { if (!res.writableEnded) abortedCount += 1 })
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      const url = req.url ?? '/'
      if (req.method !== 'POST' || !url.startsWith('/v1/messages')) {
        res.writeHead(404, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ error: { type: 'not_found_error', message: `mock serves /v1/messages only, not ${req.method} ${url}` } }))
        return
      }
      let request = {}
      try { request = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') } catch {}
      const serialized = JSON.stringify(request)
      const isSuggestion = serialized.includes('You predict the next message')
      const hasTools = Array.isArray(request.tools) && request.tools.length > 0
      requests.push({ at: Date.now(), isSuggestion, hasTools, request })
      if (isSuggestion) {
        const pieces = suggestionPieces !== null ? suggestionPieces : (suggestion === null ? [] : [suggestion])
        streamText(res, pieces, suggestionDelayMs, { stopReason: suggestionStopReason }).catch((error) => res.destroy(error))
      } else {
        streamText(res, normalText === null ? [] : [normalText], normalDelayMs).catch((error) => res.destroy(error))
      }
    })
  })
  const actualPort = await new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server.address().port)))
  return {
    url: `http://127.0.0.1:${actualPort}`,
    requests,
    get abortedCount() { return abortedCount },
    setSuggestion(next, { delayMs = 0, pieces = null, stopReason = 'end_turn' } = {}) {
      suggestion = next
      suggestionPieces = pieces
      suggestionDelayMs = delayMs
      suggestionStopReason = stopReason
    },
    setNormalText(next) { normalText = next },
    setNormal(next, { delayMs = 0 } = {}) { normalText = next; normalDelayMs = delayMs },
    stop: () => new Promise((resolve) => server.close(() => resolve())),
  }
}

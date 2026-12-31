/**
 * Scripted local model service for the e2e lane (Messages protocol over SSE).
 *
 * Adapted from a public MIT-licensed mock server (Copyright (c) 2026
 * Nwflower; see NOTICE.md); reduced to thinking/text pieces so a scenario
 * controls exactly when and how fast a reply arrives.
 */
import http from 'node:http'

const syntheticText = (seed, length) => {
  let out = ''
  let index = 0
  while (out.length < length) {
    if (index > 0) out += '\n\n'
    out += `第 ${index + 1} 段：${seed}`
    index += 1
  }
  return out.slice(0, length)
}
const SYNTHETIC_THINKING = '检查滚动位置、行高变化与折叠动画在长文本下的表现，确认流式输出时布局保持稳定。'
const SYNTHETIC_TEXT = '这是用于端到端测试的合成文本段落，用来构造足够长的回答内容；它不来自任何真实会话记录。'
const chunks = (text, size) => {
  const out = []
  for (let i = 0; i < text.length; i += size) out.push(text.slice(i, i + size))
  return out
}

const AUXILIARY_TEXT = '测试会话标题'

const longThinking = Array.from(
  { length: 80 },
  (_, i) => `第${i + 1}步：检查滚动与折叠在真实宿主中的表现，确认窗口高度与步进位置。\n\n`,
)

export const SCENARIOS = {
  'reply-long': {
    prompt: '请输出一段长回答',
    thinking: chunks(syntheticText(SYNTHETIC_THINKING, 809), 4),
    text: chunks(syntheticText(SYNTHETIC_TEXT, 1339), 8),
    pieceDelayMs: 20,
  },
  'reply-longer': {
    prompt: '请输出一段更长的回答',
    thinking: chunks(syntheticText(SYNTHETIC_THINKING, 1850), 6),
    text: chunks(syntheticText(SYNTHETIC_TEXT, 2746), 10),
    pieceDelayMs: 15,
  },
  'tool-bash': {
    prompt: '执行一个测试命令',
    thinking: ['先跑个命令看看。'],
    toolUse: [{ name: 'bash', input: { command: 'sleep 2 && echo ok' } }],
    after: { text: ['命令跑完了。'], pieceDelayMs: 30 },
  },
  'ask-question-twice': {
    steps: [
      {
        thinking: ['先确认一下方案。'],
        toolUse: [{
          name: 'ask_user_question',
          input: {
            questions: [{
              id: 'plan',
              header: '确认',
              question: '选择要使用的方案？',
              options: [
                { label: '方案 A (Recommended)', description: '先做简单版' },
                { label: '方案 B', description: '完整版' },
              ],
            }],
          },
        }],
        pieceDelayMs: 20,
      },
      {
        thinking: ['继续确认第二个问题。'],
        toolUse: [{
          name: 'ask_user_question',
          input: {
            questions: [
              {
                id: 'second',
                header: '追问',
                question: '还有补充吗？',
                options: [{ label: '没有 (Recommended)' }, { label: '有' }],
              },
              {
                id: 'multi',
                header: '多选',
                question: '哪些需要一起处理？',
                options: [{ label: '甲' }, { label: '乙' }],
                multi_select: true,
              },
            ],
          },
        }],
        pieceDelayMs: 20,
      },
      { text: ['谢谢，已记录。'], pieceDelayMs: 20 },
    ],
  },
  'ask-question-mobile': {
    steps: [
      {
        toolUse: [{
          name: 'ask_user_question',
          input: {
            questions: [{
              id: 'mobile',
              question: '手机上请选择处理方式？这是一个比较长的问题，用来确认手机端选项与正文不会横向溢出。',
              options: [
                { label: '方案 A (Recommended)', description: '先做样式调整' },
                { label: '方案 B', description: '稍后处理' },
              ],
            }],
          },
        }],
        pieceDelayMs: 20,
      },
      { text: ['好的。'], pieceDelayMs: 20 },
    ],
  },
  'ask-question-mobile-long': {
    steps: [
      {
        toolUse: [{
          name: 'ask_user_question',
          input: {
            questions: [{
              id: 'mobile-long',
              question: '手机端长提问卡：请仔细看下面的选项，选一个最合适的处理方式，或者直接写下你自己的方案。',
              detail: '这是一段补充说明，用来把提问卡正文撑高，让手机端默认卡片出现内部滚动，从而验证手动全屏与回答框保持在可见区内。',
              options: [
                { label: '方案一', description: '先检查输入框与提问卡之间的间距，再确认滚动容器是否吞掉了底部留白。' },
                { label: '方案二', description: '只改全屏展开的样式，保留原有卡片高度与宿主行为，不改动任何逻辑。' },
                { label: '方案三', description: '把回答框聚焦时的滚动能力一起补上，避免键盘弹起后看不到正在输入的文字。' },
                { label: '方案四', description: '验证键盘弹起后卡片的可见带，确认底部按钮仍然可以点到。' },
                { label: '方案五', description: '再补一轮桌面端回归，确认展开按钮不会出现在桌面布局里。' },
                { label: '方案六', description: '检查最小化与关闭后展开按钮和全屏状态能正确清理。' },
                { label: '方案七', description: '用较长的选项描述把卡片撑到超过可见高度，确保内部滚动真实存在。' },
                { label: '方案八', description: '最后截图确认浅色主题下卡片边缘与滚动条观感正常。' },
              ],
            }],
          },
        }],
        pieceDelayMs: 20,
      },
      { text: ['好的。'], pieceDelayMs: 20 },
    ],
  },
  'mobile-table': {
    text: ['## 宽表标题\n\n', '| 编号 | 项目名称 | 状态说明 | 负责人 | 更新时间 | 备注信息 |\n| --- | --- | --- | --- | --- | --- |\n| 1 | 手机端宽表测试 | 进行中 | 甲 | 2026-12-26 | 验证横向滚动与表头换行 |\n| 2 | 第二行数据 | 已完成 | 乙 | 2026-12-26 | 单元格内容保持可读 |\n'],
    pieceDelayMs: 10,
  },
  'code-colors': {
    text: ['先看一下这段代码：行内 `inlineVal` 示例\n\n```js\n// 注释 comment\nconst answer = compute("whale", 42)\n```\n'],
    pieceDelayMs: 10,
  },
  'thinking-code-slow': {
    thinking: ['我先看一下这段代码的写法：`getComputedStyle(parent).color`、`node.parentElement` 和 `MutationObserver`。\n\n```js\n// 注释 comment\nconst whale = compute("jing", 42)\n```\n\n这段代码用来测试思考里的代码块渲染。'],
    pieceDelayMs: 1500,
    text: ['好的，这是回答。'],
  },
  'running-hold': {
    holdMs: 4000,
    text: ['运行完成。'],
    pieceDelayMs: 20,
  },
  'wait-long': {
    holdMs: 12000,
    text: ['等了一会儿，', '这是迟到的回答。'],
    pieceDelayMs: 30,
  },
  'thinking-short': {
    thinking: ['嗯，', '先看看这个问题，', '再给出简短的回答。'],
    text: ['好的，', '这是简短的回答。'],
    pieceDelayMs: 70,
  },
  'thinking-uncapped': {
    thinking: Array.from({ length: 10 }, (_, i) => `第${i + 1}步：检查这个问题的细节。\n\n`),
    text: ['好的，', '这是回答。'],
    pieceDelayMs: 150,
  },
  'thinking-wide': {
    thinking: ["思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动"],
    text: ['好的，', '这是回答。'],
    pieceDelayMs: 30,
  },
  'thinking-wide-1900': {
    thinking: ["思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察","是","否","抖","动","思","考","内","容","在","宽","屏","下","缓","缓","输","出","观","察"],
    text: ['好的，', '这是回答。'],
    pieceDelayMs: 25,
  },
  'fonts-markdown': {
    thinking: ['先想一下。'],
    text: ['# 字体标题\n\n', '这是**加粗**正文，包含 `inlineCode()` 片段与 [排版参考](https://example.com/typography)。\n\n', '#### 小标题\n\n', '| 列A | 列B |\n| --- | --- |\n| 甲 | 乙 |\n\n', '```js\nconst whale = "jing"\n```\n'],
    pieceDelayMs: 20,
  },
  'thinking-code': {
    thinking: chunks("我先看一下这段代码的写法，再说明一下。\n\n```js\nconst item1 = computeValue(1)\nconst item2 = computeValue(2)\nconst item3 = computeValue(3)\nconst item4 = computeValue(4)\nconst item5 = computeValue(5)\nconst item6 = computeValue(6)\nconst item7 = computeValue(7)\nconst item8 = computeValue(8)\nconst item9 = computeValue(9)\nconst item10 = computeValue(10)\nconst item11 = computeValue(11)\nconst item12 = computeValue(12)\nconst item13 = computeValue(13)\nconst item14 = computeValue(14)\nconst item15 = computeValue(15)\nconst item16 = computeValue(16)\n```\n\n这段代码用来测试思考里的代码块渲染。", 3),
    text: ['好的，', '这是回答。'],
    pieceDelayMs: 25,
  },
  'thinking-inline-code': {
    thinking: chunks("我先看一下这段代码的写法：`getComputedStyle(parent).color`、`node.parentElement` 和 `MutationObserver`。然后说明一下 `--demo-token` 的作用。", 2),
    text: ['好的，', '这是回答。'],
    pieceDelayMs: 30,
  },
  'thinking-burst': {
    thinking: ['开头。', "先说明一下：这段思考会一次性到达，包含 `inlineCodeName`、`anotherInline` 和普通文字，用来检查大段内容的显示。\n\n第 1 段：这里是一段比较长的说明文字，用来撑出高度并观察新到的字符是否都可见。\n\n第 2 段：这里是一段比较长的说明文字，用来撑出高度并观察新到的字符是否都可见。\n\n第 3 段：这里是一段比较长的说明文字，用来撑出高度并观察新到的字符是否都可见。\n\n第 4 段：这里是一段比较长的说明文字，用来撑出高度并观察新到的字符是否都可见。\n\n第 5 段：这里是一段比较长的说明文字，用来撑出高度并观察新到的字符是否都可见。"],
    text: ['结束。'],
    pieceDelayMs: 700,
    holdMs: 1500,
  },
  'thinking-rapid': {
    thinking: chunks("快速流式思考的测试文本，用于检查批次错峰是否会让文字长时间透明。\n\n第 1 行内容：这里有一些 inlineCode0 和普通说明文字，持续快速到达。\n第 2 行内容：这里有一些 inlineCode1 和普通说明文字，持续快速到达。\n第 3 行内容：这里有一些 inlineCode2 和普通说明文字，持续快速到达。\n第 4 行内容：这里有一些 inlineCode3 和普通说明文字，持续快速到达。\n第 5 行内容：这里有一些 inlineCode4 和普通说明文字，持续快速到达。\n第 6 行内容：这里有一些 inlineCode5 和普通说明文字，持续快速到达。\n第 7 行内容：这里有一些 inlineCode6 和普通说明文字，持续快速到达。\n第 8 行内容：这里有一些 inlineCode7 和普通说明文字，持续快速到达。\n第 9 行内容：这里有一些 inlineCode8 和普通说明文字，持续快速到达。\n第 10 行内容：这里有一些 inlineCode9 和普通说明文字，持续快速到达。", 50),
    text: ['结束。'],
    pieceDelayMs: 5,
    holdMs: 1800,
  },
  'multi-tool': {
    steps: [
      { thinking: ['先跑第一段命令看看。'], toolUse: [{ name: 'bash', input: { command: 'sleep 0.4 && echo step1' } }], pieceDelayMs: 20 },
      { thinking: ['继续检查第二段输出。'], toolUse: [{ name: 'bash', input: { command: 'sleep 0.4 && echo step2' } }], pieceDelayMs: 20 },
      { thinking: ['再看第三段结果。'], toolUse: [{ name: 'bash', input: { command: 'sleep 0.4 && echo step3' } }], pieceDelayMs: 20 },
      { thinking: ['第四段也跑一下。'], toolUse: [{ name: 'bash', input: { command: 'sleep 0.4 && echo step4' } }], pieceDelayMs: 20 },
      { thinking: ['最后确认一下。'], toolUse: [{ name: 'bash', input: { command: 'sleep 0.4 && echo step5' } }], pieceDelayMs: 20 },
      { thinking: ['收尾整理回答。'], text: ['多步工具测试完成。'], pieceDelayMs: 25 },
    ],
  },
  'multi-tool-many': {
    steps: Array.from({ length: 20 }, (_, i) => ({
      thinking: [`第${i + 1}步检查。`],
      toolUse: [{ name: 'bash', input: { command: `sleep 0.05 && echo step${i + 1}` } }],
      pieceDelayMs: 5,
    })).concat([{ thinking: ['收尾整理回答。'], text: ['多步工具压测完成。'], pieceDelayMs: 15 }]),
  },
  'multi-tool-slow': {
    steps: [
      { thinking: ['先跑第一段命令看看。'], toolUse: [{ name: 'bash', input: { command: 'sleep 1.5 && echo step1' } }], pieceDelayMs: 20 },
      { thinking: ['继续检查第二段输出。'], toolUse: [{ name: 'bash', input: { command: 'sleep 1.5 && echo step2' } }], pieceDelayMs: 20 },
      { thinking: ['再看第三段结果。'], toolUse: [{ name: 'bash', input: { command: 'sleep 1.5 && echo step3' } }], pieceDelayMs: 20 },
      { thinking: ['第四段也跑一下。'], toolUse: [{ name: 'bash', input: { command: 'sleep 1.5 && echo step4' } }], pieceDelayMs: 20 },
      { thinking: ['收尾整理回答。'], text: ['慢速多步工具测试完成。'], pieceDelayMs: 25 },
    ],
  },
  'thinking-long': {
    thinking: longThinking,
    text: Array.from({ length: 12 }, () => '这是一段用来观察流式滚动动画的回答文本。'),
    pieceDelayMs: 30,
  },
  'text-slow': {
    text: Array.from({ length: 12 }, () => '慢速到达的一段回答文本，用来观察滚动滑入。'),
    pieceDelayMs: 120,
  },
  'text-long': {
    text: Array.from({ length: 24 }, () => '慢速到达的一段回答文本，用来观察滚动滑入。'),
    pieceDelayMs: 120,
  },
  'message-long': {
    prompt: "第1段：这是一条用来测试长消息折叠的输入内容，请忽略。第2段：这是一条用来测试长消息折叠的输入内容，请忽略。第3段：这是一条用来测试长消息折叠的输入内容，请忽略。第4段：这是一条用来测试长消息折叠的输入内容，请忽略。第5段：这是一条用来测试长消息折叠的输入内容，请忽略。第6段：这是一条用来测试长消息折叠的输入内容，请忽略。第7段：这是一条用来测试长消息折叠的输入内容，请忽略。第8段：这是一条用来测试长消息折叠的输入内容，请忽略。第9段：这是一条用来测试长消息折叠的输入内容，请忽略。第10段：这是一条用来测试长消息折叠的输入内容，请忽略。第11段：这是一条用来测试长消息折叠的输入内容，请忽略。第12段：这是一条用来测试长消息折叠的输入内容，请忽略。第13段：这是一条用来测试长消息折叠的输入内容，请忽略。第14段：这是一条用来测试长消息折叠的输入内容，请忽略。第15段：这是一条用来测试长消息折叠的输入内容，请忽略。第16段：这是一条用来测试长消息折叠的输入内容，请忽略。第17段：这是一条用来测试长消息折叠的输入内容，请忽略。第18段：这是一条用来测试长消息折叠的输入内容，请忽略。第19段：这是一条用来测试长消息折叠的输入内容，请忽略。第20段：这是一条用来测试长消息折叠的输入内容，请忽略。第21段：这是一条用来测试长消息折叠的输入内容，请忽略。第22段：这是一条用来测试长消息折叠的输入内容，请忽略。第23段：这是一条用来测试长消息折叠的输入内容，请忽略。第24段：这是一条用来测试长消息折叠的输入内容，请忽略。第25段：这是一条用来测试长消息折叠的输入内容，请忽略。第26段：这是一条用来测试长消息折叠的输入内容，请忽略。第27段：这是一条用来测试长消息折叠的输入内容，请忽略。第28段：这是一条用来测试长消息折叠的输入内容，请忽略。第29段：这是一条用来测试长消息折叠的输入内容，请忽略。第30段：这是一条用来测试长消息折叠的输入内容，请忽略。第31段：这是一条用来测试长消息折叠的输入内容，请忽略。第32段：这是一条用来测试长消息折叠的输入内容，请忽略。第33段：这是一条用来测试长消息折叠的输入内容，请忽略。第34段：这是一条用来测试长消息折叠的输入内容，请忽略。第35段：这是一条用来测试长消息折叠的输入内容，请忽略。第36段：这是一条用来测试长消息折叠的输入内容，请忽略。第37段：这是一条用来测试长消息折叠的输入内容，请忽略。第38段：这是一条用来测试长消息折叠的输入内容，请忽略。第39段：这是一条用来测试长消息折叠的输入内容，请忽略。第40段：这是一条用来测试长消息折叠的输入内容，请忽略。",
    text: ['好的，', '收到。'],
    pieceDelayMs: 60,
  },
  'text-overflow': {
    text: Array.from({ length: 30 }, (_, i) => `第${i + 1}段：慢速到达的回答文本，用来观察滚动滑入效果。\n\n`),
    pieceDelayMs: 90,
  },
  'text-fast': {
    text: Array.from({ length: 25 }, () => '快速到达的回答文本。'),
    pieceDelayMs: 20,
  },
}

const tokensOf = (text) => Math.max(1, Math.round(text.length / 4))
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function send(res, event) {
  res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`)
}

async function streamReply(res, reply, delayMs) {
  // The incoming request stream auto-destroys after its body is read; only the response tells us the client is gone.
  const closed = () => res.destroyed || res.writableEnded || (res.socket !== null && res.socket.destroyed)
  if (reply.holdMs !== undefined) await pause(reply.holdMs)
  if (closed()) return
  res.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache',
    connection: 'keep-alive',
  })
  let outputTokens = 0
  send(res, {
    type: 'message_start',
    message: {
      id: `msg_mock_${Date.now()}`,
      type: 'message',
      role: 'assistant',
      model: 'deepseek-flash',
      content: [],
      stop_reason: null,
      stop_sequence: null,
      usage: { input_tokens: 1024, output_tokens: 0 },
    },
  })
  let index = 0
  const delay = reply.pieceDelayMs ?? delayMs
  if (Array.isArray(reply.thinking) && reply.thinking.length > 0) {
    send(res, { type: 'content_block_start', index, content_block: { type: 'thinking', thinking: '' } })
    for (const piece of reply.thinking) {
      if (closed()) return
      send(res, { type: 'content_block_delta', index, delta: { type: 'thinking_delta', thinking: piece } })
      outputTokens += tokensOf(piece)
      await pause(delay)
    }
    if (closed()) return
    send(res, { type: 'content_block_delta', index, delta: { type: 'signature_delta', signature: 'mock-signature' } })
    send(res, { type: 'content_block_stop', index })
    index += 1
  }
  if (Array.isArray(reply.toolUse)) {
    for (const call of reply.toolUse) {
      if (closed()) return
      send(res, {
        type: 'content_block_start', index,
        content_block: { type: 'tool_use', id: `toolu_mock_${Date.now()}_${index}`, name: call.name, input: {} },
      })
      send(res, { type: 'content_block_delta', index, delta: { type: 'input_json_delta', partial_json: JSON.stringify(call.input ?? {}) } })
      outputTokens += 32
      send(res, { type: 'content_block_stop', index })
      index += 1
    }
  }
  if (Array.isArray(reply.text) && reply.text.length > 0) {
    send(res, { type: 'content_block_start', index, content_block: { type: 'text', text: '' } })
    for (const piece of reply.text) {
      if (closed()) return
      send(res, { type: 'content_block_delta', index, delta: { type: 'text_delta', text: piece } })
      outputTokens += tokensOf(piece)
      await pause(delay)
    }
    if (closed()) return
    send(res, { type: 'content_block_stop', index })
    index += 1
  }
  send(res, {
    type: 'message_delta',
    delta: { stop_reason: Array.isArray(reply.toolUse) ? 'tool_use' : 'end_turn', stop_sequence: null },
    usage: { output_tokens: outputTokens, input_tokens: 1024 },
  })
  send(res, { type: 'message_stop' })
  res.end()
}

/**
 * Start the scripted model. `setScenario(name)` switches the reply of the next
 * conversation request without restarting the server.
 */
export async function startMockLlm({ port = 0, log = null } = {}) {
  let scenarioName = 'thinking-long'
  let scenario = SCENARIOS[scenarioName]
  let conversation = 0
  const requests = []
  const TEST_IMAGE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#2e7d6f"/><circle cx="400" cy="300" r="150" fill="#fff"/><text x="400" y="315" text-anchor="middle" font-size="48" fill="#2e7d6f">test</text></svg>'

  const server = http.createServer((req, res) => {
    const chunks = []
    req.on('data', (part) => chunks.push(part))
    req.on('end', () => {
      const body = Buffer.concat(chunks).toString('utf8')
      const url = req.url ?? '/'
      if (req.method === 'GET' && url === '/__test-image.svg') {
        res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store', 'access-control-allow-origin': '*' })
        res.end(TEST_IMAGE_SVG)
        return
      }
      if (url.startsWith('/__scenario') && req.method === 'POST') {
        try {
          const parsed = JSON.parse(body || '{}')
          if (typeof parsed.name === 'string' && SCENARIOS[parsed.name]) {
            scenarioName = parsed.name
            scenario = SCENARIOS[parsed.name]
          } else if (parsed.scenario && typeof parsed.scenario === 'object') {
            scenarioName = 'inline'
            scenario = parsed.scenario
          }
          conversation = 0
          res.writeHead(200, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ ok: true, scenario: scenarioName }))
        } catch (error) {
          res.writeHead(400, { 'content-type': 'application/json' })
          res.end(JSON.stringify({ ok: false, error: String(error) }))
        }
        return
      }
      if (req.method !== 'POST' || !url.startsWith('/v1/messages')) {
        res.writeHead(404, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ error: { type: 'not_found_error', message: `mock serves /v1/messages only, not ${req.method} ${url}` } }))
        return
      }
      let request
      try {
        request = JSON.parse(body || '{}')
      } catch {
        res.writeHead(400, { 'content-type': 'application/json' })
        res.end(JSON.stringify({ error: { type: 'invalid_request_error', message: 'bad json' } }))
        return
      }
      requests.push({ at: Date.now(), tools: Array.isArray(request.tools) ? request.tools.length : 0, thinking: request.thinking })
      const auxiliary = !Array.isArray(request.tools) || request.tools.length === 0
      let reply
      if (auxiliary) {
        reply = { text: [AUXILIARY_TEXT], pieceDelayMs: 0 }
      } else {
        if (Array.isArray(scenario.steps)) {
          reply = scenario.steps[Math.min(conversation, scenario.steps.length - 1)]
        } else {
          reply = conversation > 0 && scenario.after !== undefined ? scenario.after : scenario
        }
        conversation += 1
      }
      if (log !== null) {
        import('node:fs').then((fs) => fs.appendFileSync(log, `${JSON.stringify({ scenario: scenarioName, auxiliary, request })}\n`)).catch(() => {})
      }
      streamReply(res, reply, 50).catch((error) => res.destroy(error))
    })
  })

  const actualPort = await new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server.address().port)))
  return {
    url: `http://127.0.0.1:${actualPort}`,
    port: actualPort,
    requests,
    setScenario(name) {
      if (!SCENARIOS[name]) throw new Error(`unknown scenario: ${name}`)
      scenarioName = name
      scenario = SCENARIOS[name]
      conversation = 0
    },
    stop: () => new Promise((resolve) => server.close(() => resolve())),
  }
}

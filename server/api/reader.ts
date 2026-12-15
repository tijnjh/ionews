import { Readability } from '@mozilla/readability'
import { parseHTML } from 'linkedom/worker'

const REMOVE = new Set(['script', 'iframe', 'object', 'embed', 'form', 'base', 'link', 'meta', 'title', 'style', 'frame', 'frameset', 'applet', 'noscript', 'template', 'svg', 'math'])

async function sanitize(html: string): Promise<string> {
  const HTMLRewriterCtor = (globalThis as any).HTMLRewriter
  if (typeof HTMLRewriterCtor !== 'function') {
    // local dev only: workers provides HTMLRewriter
    return html
      .replace(/<(script|iframe|object|embed|form|base|link|meta|title|style|frame|frameset|applet|noscript|template|svg|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<(script|iframe|object|embed|form|base|link|meta|title|style|frame|frameset|applet|noscript|template|svg|math)\b[^>]*\/?>/gi, '')
      .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\s(href|src|action|cite|background|poster)\s*=\s*(?:"\s*(?:javascript:|vbscript:|data:text\/html)[^"]*"|'\s*(?:javascript:|vbscript:|data:text\/html)[^']*')/gi, '')
  }
  const rewriter = new HTMLRewriterCtor().on('*', {
    element(el: any) {
      const tag = el.tagName.toLowerCase()
      if (REMOVE.has(tag)) {
        el.remove()
        return
      }
      for (const [name, value] of [...el.attributes]) {
        const n = name.toLowerCase()
        if (n.startsWith('on') || n === 'srcdoc' || n === 'formaction' || n === 'xlink:href') {
          el.removeAttribute(name)
          continue
        }
        if (['href', 'src', 'action', 'cite', 'background', 'poster'].includes(n)) {
          const v = value.replace(/[\u0000-\u0020]/g, '').toLowerCase()
          if (v.startsWith('javascript:') || v.startsWith('vbscript:') || v.startsWith('data:text/html'))
            el.removeAttribute(name)
        }
      }
    },
  })
  const res = rewriter.transform(new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))
  return await res.text()
}

export default defineEventHandler(async (event) => {
  const { url } = getQuery(event)

  if (!url || typeof url !== 'string') {
    return
  }

  const response = await fetch(url, {
    headers: { 'user-agent': 'ionews (+https://ionews.tijn.dev)' },
  })
  const rawHtmlString = await response.text()
  const { document } = parseHTML(rawHtmlString)
  try {
    Object.defineProperty(document, 'baseURI', { value: url })
  }
  catch {}
  const reader = new Readability(document as any)
  const article = reader.parse()

  if (!article?.content)
    return article?.content

  return await sanitize(article.content)
})

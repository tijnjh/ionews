import { defineHandler, getQuery } from 'nitro/h3'
import { extract } from 'webxtract'

export default defineHandler(async (event) => {
  const { url } = getQuery(event)

  if (!url || typeof url !== 'string') {
    return
  }

  const response = await fetch(url, {
    headers: { 'user-agent': 'ionews (+https://ionews.tijn.dev)' },
  })

  return await extract(await response.text())
})

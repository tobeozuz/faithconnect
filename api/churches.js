// Runs on Vercel. Asks YouTube which churches are live right now and what they
// streamed recently. Needs YOUTUBE_API_KEY (YouTube Data API v3) in the project's
// environment variables. Without it the app uses the list in src/lib/churches.ts.
// Uses about 1 unit per church per refresh, and answers are cached for 5 minutes,
// so it stays well inside YouTube's free daily allowance.
const API = 'https://www.googleapis.com/youtube/v3'

const minutes = (iso = '') => {
  const [, d, h, m] = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/) || []
  return (+d || 0) * 1440 + (+h || 0) * 60 + (+m || 0)
}

export default async function handler(req, res) {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) return res.status(501).json({ error: 'YOUTUBE_API_KEY is not set' })
  const ids = String(req.query.channels || '').split(',').filter((c) => /^UC[\w-]{22}$/.test(c)).slice(0, 25)
  if (!ids.length) return res.status(400).json({ error: 'No channels' })
  const get = async (path, params) => {
    const r = await fetch(`${API}/${path}?${new URLSearchParams({ ...params, key })}`)
    if (!r.ok) throw new Error(`YouTube answered ${r.status}`)
    return r.json()
  }
  try {
    // A channel's uploads playlist is its id with UU in place of UC.
    const lists = await Promise.all(ids.map((c) => get('playlistItems', { part: 'contentDetails', playlistId: `UU${c.slice(2)}`, maxResults: 25 }).then((r) => r.items, () => [])))
    const videos = lists.flat().map((i) => i.contentDetails.videoId)
    const pages = []
    for (let i = 0; i < videos.length; i += 50) pages.push(get('videos', { part: 'snippet,contentDetails,liveStreamingDetails', id: videos.slice(i, i + 50).join(',') }))
    const items = (await Promise.all(pages)).flatMap((p) => p.items)
    const churches = Object.fromEntries(ids.map((c) => {
      const own = items.filter((v) => v.snippet.channelId === c)
      const on = own.find((v) => v.snippet.liveBroadcastContent === 'live')
      return [c, {
        live: on ? { id: on.id, title: on.snippet.title } : null,
        coming: own.filter((v) => v.snippet.liveBroadcastContent === 'upcoming' && v.liveStreamingDetails?.scheduledStartTime).map((v) => ({ id: v.id, title: v.snippet.title, at: v.liveStreamingDetails.scheduledStartTime })),
        past: own.filter((v) => v.snippet.liveBroadcastContent === 'none' && v.liveStreamingDetails && minutes(v.contentDetails.duration) >= 20).slice(0, 12).map((v) => {
          const m = minutes(v.contentDetails.duration)
          return { id: v.id, title: v.snippet.title, date: v.snippet.publishedAt.slice(0, 10), length: `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }
        }),
      }]
    }))
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600')
    return res.status(200).json({ churches })
  } catch (e) {
    return res.status(502).json({ error: e.message })
  }
}

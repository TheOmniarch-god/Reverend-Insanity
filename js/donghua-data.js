/* Fan animation & community video carousel for the homepage.
 *
 * This file is a plain data file, not hand-styled markup: js/app.js reads
 * window.OMNIARCH_DONGHUA and renders the carousel from it. It starts as a
 * hand-curated seed (source:"curated") and is designed to be overwritten by
 * .github/workflows/update-donghua.yml once a YOUTUBE_API_KEY repo secret
 * exists, at which point `source` becomes "youtube-api" and `updatedAt`
 * reflects the real refresh time. If the workflow ever has no key, fails, or
 * the API quota is hit, it leaves this file untouched rather than breaking
 * the carousel, so the site always has something real to show.
 *
 * featured: the single highlighted fan-donghua episode (pulled from the
 * curated playlist linked below once the workflow is live); videos: the
 * scrolling row, mixing The Omniarch's own channel picks ("own") with
 * independently found community videos about Gu Zhen Ren / Reverend
 * Insanity ("community"). Inclusion is not an endorsement or a claim of
 * affiliation.
 */
window.OMNIARCH_DONGHUA = {
  "updatedAt": "2026-11-16T00:00:00Z",
  "source": "curated",
  "featured": {
    "id": "KBN76u1Z3YI",
    "title": "Fan-made donghua, episode 23",
    "channel": "纵横AIGC · subtitles by The Omniarch",
    "url": "https://www.youtube.com/watch?v=KBN76u1Z3YI",
    "playlistUrl": "https://www.youtube.com/playlist?list=PLMSNfaCG3cUk",
    "thumbnail": "https://i.ytimg.com/vi/KBN76u1Z3YI/maxresdefault.jpg"
  },
  "videos": [
    {"id":"e8SkqCzoqDs","title":"Fan-Made Donghua","channel":"纵横AIGC · The Omniarch archive","url":"https://www.youtube.com/watch?v=e8SkqCzoqDs","thumbnail":"https://i.ytimg.com/vi/e8SkqCzoqDs/maxresdefault.jpg","kind":"own"},
    {"id":"KiTMqhpp8rs","title":"REVEREND INSANITY, Chapter 1 cinematic adaptation","channel":"Community upload","url":"https://www.youtube.com/watch?v=KiTMqhpp8rs","kind":"community"},
    {"id":"rAJA59vSBes","title":"Reverend Insanity: The GREATEST Series You’ve Never Heard Of","channel":"Community analysis","url":"https://www.youtube.com/watch?v=rAJA59vSBes","kind":"community"},
    {"id":"KsTIUg7f2kU","title":"Why Fang Yuan Is NOT Evil… He Is Something Worse","channel":"Community analysis","url":"https://www.youtube.com/watch?v=KsTIUg7f2kU","kind":"community"},
    {"id":"91AgyOCj5Uk","title":"Fang Yuan Unveiled: A Deep Dive into the Genius of Reverend Insanity","channel":"Community analysis","url":"https://www.youtube.com/watch?v=91AgyOCj5Uk","kind":"community"},
    {"id":"J_LFtREMZdM","title":"The Story of Fang Yuan, Reverend Insanity","channel":"Community video","url":"https://www.youtube.com/watch?v=J_LFtREMZdM","kind":"community"},
    {"id":"Hk_Ul1D8uag","title":"An Amateur Narration of Reverend Insanity (Chapters 1-25)","channel":"Community audiobook","url":"https://www.youtube.com/watch?v=Hk_Ul1D8uag","kind":"community"},
    {"id":"-bjwbmwmXCY","title":"Gu Zhen Ren’s Genius: The Metaphysics of the Gu World","channel":"Community analysis","url":"https://www.youtube.com/watch?v=-bjwbmwmXCY","kind":"community"},
    {"id":"Q1cQJiXlqNk","title":"Is the Gu World Someone’s Immortal Aperture?","channel":"Community analysis","url":"https://www.youtube.com/watch?v=Q1cQJiXlqNk","kind":"community"},
    {"id":"Zw4ODLmARWg","title":"This Ruthless MC Turns Hidden Gu Treasures Into Pure Power","channel":"Community video","url":"https://www.youtube.com/watch?v=Zw4ODLmARWg","kind":"community"},
    {"id":"6-hqIh56MNM","title":"Venerables of the Gu World","channel":"Community video","url":"https://www.youtube.com/watch?v=6-hqIh56MNM","kind":"community"}
  ]
};

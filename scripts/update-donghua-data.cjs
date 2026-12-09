#!/usr/bin/env node
// Refreshes js/donghua-data.js from the YouTube Data API v3: the latest fan
// donghua episode from The Omniarch's curated playlist, The Omniarch's own
// top channel videos, and the current top community videos about Gu Zhen Ren
// / Reverend Insanity. Run on a schedule by .github/workflows/update-donghua.yml.
//
// Safe by design: with no YOUTUBE_API_KEY secret, on any API error, or if the
// results look empty, this script leaves js/donghua-data.js untouched rather
// than publishing a broken or empty carousel. The homepage always has
// something real to show, whether or not a key has ever been configured.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const KEY = process.env.YOUTUBE_API_KEY;
const OUT = path.join(__dirname, '..', 'js', 'donghua-data.js');
// The Omniarch's fan-made donghua playlist, already linked from the homepage.
const PLAYLIST_ID = 'PLMSNfaCG3cUk';
// The Omniarch's own channel.
const CHANNEL_HANDLE = 'oudenarch';
// Broad net across the kinds of videos the pool is meant to hold: donghua
// and AI animation, edits/AMVs, chapter recaps and "explained" breakdowns,
// audiobooks, reactions and analysis. More terms (each a separate quota-cheap
// search call) is what actually gets the pool past 50 videos, since a single
// term tends to return the same handful of top results.
const SEARCH_TERMS = [
  'Reverend Insanity', 'Gu Zhen Ren', 'Fang Yuan edit', 'Reverend Insanity explained',
  'Reverend Insanity audiobook', 'Reverend Insanity AMV', 'Gu Daoist Master recap',
  'Fang Yuan Reverend Insanity'
];
const MAX_OWN = 3;
const MAX_VIDEOS_COMMUNITY = 4; // how many community picks sit in the small homepage "passing by" strip
const MAX_TRENDING = 60; // the full pool shown on the dedicated /wiki/videos/ page; kept well above the 50-video target
const MIN_DURATION_SECONDS = 60; // excludes YouTube Shorts from the carousel

async function api(endpoint, params) {
  const url = new URL('https://www.googleapis.com/youtube/v3/' + endpoint);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set('key', KEY);
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(endpoint + ' failed: ' + res.status + ' ' + body.slice(0, 300));
  }
  return res.json();
}

function parseISODuration(iso) {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || '');
  if (!m) return 0;
  return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0);
}

function bestThumbnail(thumbnails) {
  const t = thumbnails || {};
  return (t.maxres || t.high || t.medium || t.default || {}).url || null;
}

async function videoStats(ids) {
  const out = {};
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    if (!chunk.length) continue;
    const data = await api('videos', {part: 'snippet,statistics,contentDetails', id: chunk.join(',')});
    for (const item of data.items || []) {
      out[item.id] = {
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        channelId: item.snippet.channelId,
        views: Number((item.statistics || {}).viewCount || 0),
        duration: parseISODuration((item.contentDetails || {}).duration),
        thumbnail: bestThumbnail(item.snippet.thumbnails),
        publishedAt: item.snippet.publishedAt
      };
    }
  }
  return out;
}

// The single highlighted card: the most recently added video in The
// Omniarch's own fan-donghua playlist, so it tracks whichever episode is
// actually current instead of staying pinned to whatever shipped first.
async function latestFeatured() {
  const data = await api('playlistItems', {part: 'snippet,contentDetails', playlistId: PLAYLIST_ID, maxResults: '50'});
  const items = (data.items || []).filter(it => it.snippet && it.snippet.resourceId && it.snippet.resourceId.videoId);
  if (!items.length) return null;
  items.sort((a, b) => new Date(b.snippet.publishedAt) - new Date(a.snippet.publishedAt));
  const id = items[0].snippet.resourceId.videoId;
  const stats = await videoStats([id]);
  const s = stats[id];
  if (!s) return null;
  return {
    id,
    title: s.title,
    channel: s.channel,
    creator: s.channel,
    creatorUrl: s.channelId ? 'https://www.youtube.com/channel/' + s.channelId : undefined,
    url: 'https://www.youtube.com/watch?v=' + id,
    playlistUrl: 'https://www.youtube.com/playlist?list=' + PLAYLIST_ID,
    thumbnail: s.thumbnail
  };
}

async function ownChannelTop() {
  const chan = await api('channels', {part: 'contentDetails', forHandle: CHANNEL_HANDLE});
  const uploadsId = chan.items && chan.items[0] && chan.items[0].contentDetails.relatedPlaylists.uploads;
  if (!uploadsId) return [];
  const data = await api('playlistItems', {part: 'contentDetails', playlistId: uploadsId, maxResults: '25'});
  const ids = (data.items || []).map(it => it.contentDetails.videoId).filter(Boolean);
  const stats = await videoStats(ids);
  return Object.entries(stats)
    .filter(([, s]) => s.duration >= MIN_DURATION_SECONDS && /reverend\s+insanity|gu\s*zhen\s*ren|gu\s+daoist|fang\s*yuan|蛊真人|蠱真人|方源/i.test(s.title))
    .sort((a, b) => new Date(b[1].publishedAt) - new Date(a[1].publishedAt))
    .slice(0, MAX_OWN)
    .map(([id, s]) => ({id, title: s.title, channel: 'The Omniarch', creator: 'The Omniarch', creatorUrl: s.channelId ? 'https://www.youtube.com/channel/' + s.channelId : undefined, url: 'https://www.youtube.com/watch?v=' + id, thumbnail: s.thumbnail, kind: 'own'}));
}

// Every community video found about Gu Zhen Ren / Reverend Insanity, sorted by
// views, each tagged with its own creator. The caller decides how many go into
// the small homepage strip ("passing by") versus the fuller "See more" pool.
// YouTube search results can match descriptions or loosely related topics. Require
// the title itself to identify the work or its protagonist before publishing.
function relevantCommunityTitle(title) {
  return /(?:\breverend\s+insanity\b|\bgu\s*zhen\s*ren\b|\bgu\s+daoist\s+master\b|\bmaster\s+of\s+gu\b|\bfang\s*yuan\b|蛊真人|蠱真人|古月方源|方源)/i.test(title || '');
}

async function communityAll(excludeIds) {
  const exclude = new Set(excludeIds);
  const ids = new Set();
  for (const term of SEARCH_TERMS) {
    const data = await api('search', {part: 'snippet', q: term, type: 'video', order: 'viewCount', maxResults: '50', safeSearch: 'moderate'});
    for (const item of data.items || []) {
      if (item.id && item.id.videoId) ids.add(item.id.videoId);
    }
  }
  const idList = Array.from(ids).filter(id => !exclude.has(id));
  const stats = await videoStats(idList);
  return Object.entries(stats)
    .filter(([, s]) => s.duration >= MIN_DURATION_SECONDS && relevantCommunityTitle(s.title))
    .sort((a, b) => b[1].views - a[1].views)
    .slice(0, MAX_TRENDING)
    .map(([id, s]) => ({id, title: s.title, channel: s.channel, creator: s.channel, creatorUrl: s.channelId ? 'https://www.youtube.com/channel/' + s.channelId : undefined, url: 'https://www.youtube.com/watch?v=' + id, thumbnail: s.thumbnail, kind: 'community', views: s.views}));
}

async function main() {
  if (!KEY) {
    console.error('::error::YOUTUBE_API_KEY is missing; configure the Actions secret to enable daily updates. Existing data is preserved.');
    process.exitCode = 1; return;
  }
  try {
    const featured = await latestFeatured();
    if (!featured) throw new Error('No video found in the fan donghua playlist');
    const own = await ownChannelTop();
    if (!own.length) throw new Error('No relevant recent channel videos found; keeping the previous selection');
    const trending = await communityAll(own.map(v => v.id).concat([featured.id]));
    if (!trending.length) throw new Error('No community videos found; keeping the previous selection');
    // Small, rotating "passing by" homepage strip: The Omniarch's own picks plus
    // a handful of the current top community videos. The rest of "trending"
    // (and any overlap) lives behind the "See more" link, not crowded onto the strip.
    const videos = own.concat(trending.slice(0, MAX_VIDEOS_COMMUNITY));
    if (!videos.length && !trending.length) throw new Error('No community or own-channel videos resolved');
    const data = {updatedAt: new Date().toISOString(), source: 'youtube-api', featured, videos, trending};
    const body = '/* Fan animation & community video carousel for the homepage.\n'
      + ' * Auto-generated by scripts/update-donghua-data.cjs via .github/workflows/update-donghua.yml.\n'
      + ' * Do not hand-edit this file; change the seed in version control or edit the\n'
      + ' * workflow/script instead, since the next scheduled run overwrites it. */\n'
      + 'window.OMNIARCH_DONGHUA = ' + JSON.stringify(data, null, 2) + ';\n';
    fs.writeFileSync(OUT, body);
    console.log('Updated js/donghua-data.js with ' + videos.length + ' videos (featured: ' + featured.title + ').');
  } catch (err) {
    console.error('::error::Donghua refresh failed; existing data preserved. ' + String(err.message).replace(/[\r\n]/g, ' '));
    // Fail visibly while the site keeps serving the last-known-good data.
    process.exitCode = 1;
  }
}

main();

/** Shared homepage video. Title, thumbnail, and upload date come from YouTube oEmbed and the watch page. */
export const INTRO_VIDEO_ID = 'OBgUjubbP88'
export const INTRO_VIDEO_TITLE = 'Book Your House Cleaning with Ivy Cleans'
export const INTRO_VIDEO_THUMBNAIL = `https://i.ytimg.com/vi/${INTRO_VIDEO_ID}/hqdefault.jpg`
export const INTRO_VIDEO_WATCH_URL = `https://www.youtube.com/watch?v=${INTRO_VIDEO_ID}`
export const INTRO_VIDEO_EMBED_URL = `https://www.youtube-nocookie.com/embed/${INTRO_VIDEO_ID}`
export const INTRO_VIDEO_UPLOAD_DATE = '2023-08-30'
export const INTRO_VIDEO_DURATION = 'PT1M20S'
export const INTRO_VIDEO_DESCRIPTION =
  'Welcome to Ivy Cleans. From deep cleaning to regular maintenance, the video shows how a house cleaning visit works.'

export function introVideoEmbedSrc(autoplay: boolean): string {
  const params = new URLSearchParams({ start: '1' })
  if (autoplay) params.set('autoplay', '1')
  return `${INTRO_VIDEO_EMBED_URL}?${params.toString()}`
}

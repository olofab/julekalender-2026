export const ICON_KEYS = [
  'bow', 'stocking', 'candycane', 'gift', 'angel', 'cocoa', 'star', 'tree',
  'candle', 'mitten', 'bell', 'gingerbread', 'santahat', 'pinecone', 'snowflake', 'mistletoe',
  'sleigh', 'lantern', 'ornament', 'tag', 'church', 'skis', 'kettlebell', 'starbow',
] as const

export type IconKey = (typeof ICON_KEYS)[number]

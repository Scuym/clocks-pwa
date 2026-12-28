export const layoutIds = ['standard', 'analog-details', 'analog', 'sentence', 'card', 'minimal'] as const
export type LayoutId = (typeof layoutIds)[number]

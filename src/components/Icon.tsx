const box = <rect x="3" y="3" width="18" height="18" rx="5" />

const paths = {
  back: <path d="M15 4l-8 8 8 8" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  down: <path d="M5 9l7 7 7-7" />,
  right: <path d="M9 5l7 7-7 7" />,
  gear: <><path d="M7.6 3.5h8.8L21.5 12l-5.1 8.5H7.6L2.5 12z" /><circle cx="12" cy="12" r="3.4" /></>,
  image: <>{box}<circle cx="11" cy="8.5" r="1.8" /><path d="M3.5 18l5-5 3.5 3.5 4-4 4.5 4.5" /></>,
  clock: <>{box}<path d="M12 7v5.5l3.5 2" /></>,
  text: <>{box}<path d="M8 9V8h8v1M12 8v8M10.5 16h3" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18" /></>,
  power: <>{box}<path d="M12 7.5v4M9 9.5a4 4 0 1 0 6 0" /></>,
  degree: <>{box}<path d="M8 16V8.500h4.500M8 12h3.500" /><circle cx="16" cy="9.500" r="1.300" /></>,
  pin: <><path d="M12 21c-5-5.500-7-8-7-11a7 7 0 0 1 14 0c0 3-2 5.500-7 11z" /><circle cx="12" cy="10" r="2.400" /></>,
  bolt: <>{box}<path d="M13 6.500l-4 6h6l-4 5" /></>,
  play: <path d="M8 5.5v13l10-6.500z" fill="currentColor" />,
  pause: <path d="M9 6v12M15 6v12" strokeWidth="3" />,
  stop: <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />,
  skip: <path d="M6 6.500v11l8-5.500zM17.500 6.500v11" fill="currentColor" />,
  bell: <>{box}<path d="M8 15h8c-1-1-1-2-1-4a3 3 0 0 0-6 0c0 2 0 3-1 4zM11.300 17.500h1.400" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  update: <>{box}<path d="M12 16.500v-9M8.500 11L12 7.500l3.500 3.500" /></>,
}

export type IconName = keyof typeof paths

export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
)

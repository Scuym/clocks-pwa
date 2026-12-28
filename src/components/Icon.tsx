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
  update: <>{box}<path d="M12 16.500v-9M8.500 11L12 7.500l3.500 3.500" /></>,
}

export const Icon = ({ name }: { name: keyof typeof paths }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>
)

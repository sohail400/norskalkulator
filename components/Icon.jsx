// Inline SVG icons. <IconSprite /> is written once per page; <Icon name="coin" /> refers to it.
const ICONS = {
  coin: <><circle cx="12" cy="12" r="9" /><path d="M14.8 9.2c-.4-.9-1.500-1.400-2.800-1.400-1.600 0-2.800.8-2.800 2s1 1.700 2.800 2.100c1.900.4 2.900 1 2.900 2.200s-1.300 2.100-2.900 2.100c-1.500 0-2.700-.6-3-1.700M12 6.200v1.600M12 16.200v1.600" /></>,
  tax: <><path d="M6 3h12v18l-2.400-1.600L13.200 21 12 19.800 10.800 21l-2.400-1.600L6 21z" /><path d="M9.500 8h5M9.500 11.500h5M9.500 15h3" /></>,
  loan: <><path d="M3.500 9.500 12 4l8.500 5.500zM3 20.500h18M4.500 18h15M6 9.500V18M10 9.500V18M14 9.500V18M18 9.500V18" /></>,
  home: <><path d="M3.500 11.500 12 4l8.500 7.500M5.500 10v10h13V10" /><path d="M10 20v-5.500h4V20" /></>,
  car: <><path d="M5.500 12 7 7.200A2 2 0 0 1 8.900 6h6.200A2 2 0 0 1 17 7.200L18.500 12M3.500 12h17v5.500h-17zM5 17.500V19h2.500v-1.500M16.500 17.500V19H19v-1.500" /><path d="M7 14.700h.01M17 14.700h.01" /></>,
  heart: <path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 8.800 5.500c1.400 0 2.600.7 3.200 1.800.6-1.100 1.800-1.800 3.200-1.800a4.300 4.300 0 0 1 4.300 4.300C19.500 15.400 12 20 12 20z" />,
  math: <><rect x="4.500" y="3.500" width="15" height="17" rx="2" /><path d="M8 7.500h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  arrow: <path d="M4.500 12h15M13.500 6l6 6-6 6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
};

export function IconSprite() {
  return (
    <svg aria-hidden="true" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      {Object.entries(ICONS).map(([k, v]) => <symbol key={k} id={`i-${k}`} viewBox="0 0 24 24">{v}</symbol>)}
    </svg>
  );
}

export default function Icon({ name, className }) {
  return <svg className={className} aria-hidden="true"><use href={`#i-${name}`} /></svg>;
}

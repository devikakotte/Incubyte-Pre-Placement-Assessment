import { SVGProps, ReactNode } from 'react';

type Name = 'search'|'bell'|'user'|'menu'|'x'|'car'|'arrow'|'check'|'edit'|'trash'|'plus'|'box'|'shopping'|'chart'|'settings'|'logout'|'filter'|'chevron'|'calendar'|'fuel'|'gear'|'speed'|'seat'|'engine'|'eye'|'refresh'|'home'|'close';

export default function Icon({ name, size = 20, ...props }: { name: Name; size?: number } & SVGProps<SVGSVGElement>) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, ...props };
  const paths: Record<Name, ReactNode> = {
    search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    bell:<><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    user:<><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    menu:<><path d="M4 6h16M4 12h16M4 18h16"/></>, x:<><path d="m6 6 12 12M18 6 6 18"/></>,
    car:<><path d="m5 16-1-5 2-5h12l2 5-1 5"/><path d="M3 16h18M7 16v3M17 16v3"/><circle cx="7" cy="14" r="1"/><circle cx="17" cy="14" r="1"/></>,
    arrow:<><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>, check:<path d="m5 12 4 4L19 6"/>,
    edit:<><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    trash:<><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 10v6M14 10v6"/></>,
    plus:<><path d="M12 5v14M5 12h14"/></>, box:<><path d="m4 7 8-4 8 4-8 4Z"/><path d="M4 7v10l8 4 8-4V7M12 11v10"/></>,
    shopping:<><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M3 4h2l2.5 11h10l2-8H6"/></>,
    chart:<><path d="M4 19V5M4 19h16"/><path d="M8 16v-4M12 16V8M16 16V6"/></>,
    settings:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V20h-2.4v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L8 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6v-2.4h.2a1.7 1.7 0 0 0 1.5-1A1.7 1.7 0 0 0 8 8.7L7.9 8.6 9.6 6.9l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V5H15v.8a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.4 1Z"/></>,
    logout:<><path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 4h5v16h-5"/></>, filter:<><path d="M4 5h16l-6 7v5l-4 2v-7Z"/></>,
    chevron:<path d="m7 10 5 5 5-5"/>, calendar:<><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></>,
    fuel:<><path d="M6 20V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15M4 20h14M9 7h4M18 7l2 2v7a2 2 0 0 1-2 2h-1"/></>,
    gear:<><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.2-1.6l2-1.2-2-3.4-2.2 1a7 7 0 0 0-2.8-1.6L13.5 3h-3l-.3 2.2a7 7 0 0 0-2.8 1.6l-2.2-1-2 3.4 2 1.2A7 7 0 0 0 5 12c0 .6.1 1.1.2 1.6l-2 1.2 2 3.4 2.2-1a7 7 0 0 0 2.8 1.6l.3 2.2h3l.3-2.2a7 7 0 0 0 2.8-1.6l2.2 1 2-3.4-2-1.2c.1-.5.2-1 .2-1.6Z"/></>,
    speed:<><circle cx="12" cy="12" r="8"/><path d="m12 12 4-3"/><path d="M8 4 6 2M16 4l2-2M4 12H2M22 12h-2"/></>,
    seat:<><path d="M7 19h10M9 19V8a2 2 0 0 1 4 0v4h4l2 7M7 19l-2-7h4"/></>,
    engine:<><path d="M5 8h11v10H5zM16 11h3l2 2v5h-5M8 8V5h4v3M3 11v4M8 18v2M14 18v2"/></>,
    eye:<><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></>,
    refresh:<><path d="M20 11a8 8 0 0 0-14-4L4 9"/><path d="M4 5v4h4"/><path d="M4 13a8 8 0 0 0 14 4l2-2"/><path d="M20 19v-4h-4"/></>,
    home:<><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
    close:<><path d="M6 6h12v12H6z"/></>
  };
  return <svg {...common}>{paths[name]}</svg>;
}

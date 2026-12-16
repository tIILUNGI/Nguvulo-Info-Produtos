import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function LineIcon({ children, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      width="18"
      height="18"
      {...props}
    >
      {children}
    </svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </LineIcon>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </LineIcon>
  );
}

export function ChevronRight(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m9 5 7 7-7 7" />
    </LineIcon>
  );
}

export function Search(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.7-3.7" />
    </LineIcon>
  );
}

export function Heart(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M20.8 5.8a5.4 5.4 0 0 0-7.6 0L12 7l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 22l8.8-8.6a5.4 5.4 0 0 0 0-7.6Z" />
    </LineIcon>
  );
}

export function HeartFilled(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      width="18"
      height="18"
      {...props}
    >
      <path d="M20.8 5.8a5.4 5.4 0 0 0-7.6 0L12 7l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 22l8.8-8.6a5.4 5.4 0 0 0 0-7.6Z" />
    </svg>
  );
}

export function ShoppingBag(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </LineIcon>
  );
}

export function User(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </LineIcon>
  );
}

export function Menu(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 7h16M4 12h16M4 17h10" />
    </LineIcon>
  );
}

export function X(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </LineIcon>
  );
}

export function Star(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      width="15"
      height="15"
      {...props}
    >
      <path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z" />
    </svg>
  );
}

export function ShieldCheck(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 7.7 7.5 9.5 4.4-1.8 7.5-4.9 7.5-9.5V6L12 3Z" />
      <path d="m8.7 12.2 2.2 2.2 4.4-4.6" />
    </LineIcon>
  );
}

export function Clock(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </LineIcon>
  );
}

export function Wallet(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v12H6.5A2.5 2.5 0 0 1 4 16.5v-9Z" />
      <path d="M4 8h14" />
      <path d="M16 12.5h4v3h-4a1.5 1.5 0 0 1 0-3Z" />
    </LineIcon>
  );
}

export function MapPin(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.7" />
    </LineIcon>
  );
}

export function Info(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5" />
      <path d="M12 7.6v.2" />
    </LineIcon>
  );
}

export function Download(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 4v11" />
      <path d="m7.5 11 4.5 4.5 4.5-4.5" />
      <path d="M5 20h14" />
    </LineIcon>
  );
}

export function LogOut(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4" />
      <path d="M15 8l4 4-4 4" />
      <path d="M19 12H9" />
    </LineIcon>
  );
}

export function Key(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="8" cy="15" r="4" />
      <path d="m11 12 8-8" />
      <path d="m16 7 2.5 2.5" />
      <path d="m13.5 9.5 2 2" />
    </LineIcon>
  );
}

export function Check(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </LineIcon>
  );
}

export function Eye(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </LineIcon>
  );
}

export function EyeOff(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a16.8 16.8 0 0 1-2.7 3.5" />
      <path d="M6.5 7.4A16.3 16.3 0 0 0 2.5 12s3.5 6 9.5 6c1.5 0 2.8-.3 4-.8" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </LineIcon>
  );
}

export function Mail(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </LineIcon>
  );
}

export function Lock(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.5v2.5" />
    </LineIcon>
  );
}

export function Plus(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 5v14M5 12h14" />
    </LineIcon>
  );
}

export function Minus(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M5 12h14" />
    </LineIcon>
  );
}

export function Trash(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 13h9.4l.8-13" />
      <path d="M10 11v5M14 11v5" />
    </LineIcon>
  );
}

export function BookOpen(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 6.5C10 5 7.5 4.5 4 5v13c3.5-.5 6 0 8 1.5 2-1.5 4.5-2 8-1.5V5c-3.5-.5-6 0-8 1.5Z" />
      <path d="M12 6.5V19.5" />
    </LineIcon>
  );
}

export function GraduationCap(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m2.5 9 9.5-4.5L21.5 9 12 13.5 2.5 9Z" />
      <path d="M6.5 11.2V16c2.9 2.3 8.1 2.3 11 0v-4.8" />
      <path d="M21.5 9v5" />
    </LineIcon>
  );
}

export function Ticket(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2.5a2 2 0 0 0 0 3V16a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2.5a2 2 0 0 0 0-3V8Z" />
      <path d="M14 7v2M14 11v2M14 15v2" />
    </LineIcon>
  );
}

export function Store(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 10v10h16V10" />
      <path d="M3 10 5 4h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z" />
      <path d="M9.5 20v-5h5v5" />
    </LineIcon>
  );
}

export function Layers(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </LineIcon>
  );
}

export function Headphones(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="13" width="4" height="7" rx="2" />
      <rect x="17" y="13" width="4" height="7" rx="2" />
    </LineIcon>
  );
}

export function Users(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 5.2a3.5 3.5 0 0 1 0 6.6" />
      <path d="M18.5 14.3a6.5 6.5 0 0 1 3 5.7" />
    </LineIcon>
  );
}

export function Gift(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M5 12v8h14v-8M12 8v12" />
      <path d="M12 8C10.5 4.5 6 4.5 6 7.2 6 8.8 8.5 8 12 8Zm0 0c1.5-3.5 6-3.5 6-.8 0 1.6-2.5.8-6 .8Z" />
    </LineIcon>
  );
}

export function MonitorPlay(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="3" y="4" width="18" height="13" rx="2.5" />
      <path d="M8 21h8M12 17v4" />
      <path d="m10 8 5 2.5-5 2.5V8Z" />
    </LineIcon>
  );
}

export function Home(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 9.5V21h5v-6h4v6h5V9.5" />
    </LineIcon>
  );
}

export function Grid(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" />
    </LineIcon>
  );
}

export function Play(props: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      width="18"
      height="18"
      {...props}
    >
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
    </svg>
  );
}

export function GoogleMark(props: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" {...props}>
      <path
        fill="#4285F4"
        d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.8 3-4.3 3-7.4Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z"
      />
      <path
        fill="#EA4335"
        d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4 5.6-4Z"
      />
    </svg>
  );
}

export function Phone(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="7" y="2.5" width="10" height="19" rx="2.2" />
      <path d="M10.5 18.5h3" />
    </LineIcon>
  );
}

export function Bank(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3 9.5 12 4l9 5.5" />
      <path d="M5 10v7M9.5 10v7M14.5 10v7M19 10v7" />
      <path d="M3 20h18" />
    </LineIcon>
  );
}
export function Package(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M16.5 9.4 7.5 4.21" />
      <path d="m21 16-9 5-9-5V8l9-5 9 5v8Z" />
      <path d="m3.3 7.9 8.7 5 8.7-5" />
      <path d="M12 22V12.9" />
    </svg>
  );
}

export function Settings(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 1-2.1-.13l-.14-.1a2 2 0 0 0-2.83.28l-.31.31a2 2 0 0 0-.28 2.83l.1.14a2 2 0 0 1 .13 2.1l-.09.15a2 2 0 0 1-1.74 1H2a2 2 0 0 0-2 2v.44a2 2 0 0 0 2 2h.18a2 2 0 0 1 1.74 1l.09.15a2 2 0 0 1-.13 2.1l-.1.14a2 2 0 0 0 .28 2.83l.31.31a2 2 0 0 0 2.83.28l.14-.1a2 2 0 0 1 2.1-.13l.15.09a2 2 0 0 1 1 1.74V22a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 1 2.1.13l.14.1a2 2 0 0 0 2.83-.28l.31-.31a2 2 0 0 0 .28-2.83l-.1-.14a2 2 0 0 1-.13-2.1l.09-.15a2 2 0 0 1 1.74-1H22a2 2 0 0 0 2-2v-.44a2 2 0 0 0-2-2h-.18a2 2 0 0 1-1.74-1l-.09-.15a2 2 0 0 1 .13-2.1l.1-.14a2 2 0 0 0-.28-2.83l-.31-.31a2 2 0 0 0-2.83-.28l-.14.1a2 2 0 0 1-2.1.13l-.15-.09a2 2 0 0 1-1-1.74V4a2 2 0 0 0-2-2Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function Copy(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}
export function BarChart(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" />
    </LineIcon>
  );
}
export function Sparkles(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z" />
      <path d="M19 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z" />
    </LineIcon>
  );
}
export function Globe(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z" />
    </LineIcon>
  );
}
export function CreditCard(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" /><path d="M2.5 9h19" /><path d="M7 14h4" />
    </LineIcon>
  );
}

export function Sun(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2.5 12H5M19 12h2.5M4.2 19.8 6 18M18 6l1.8-1.8" />
    </LineIcon>
  );
}
export function Moon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M14.5 2.5a8.5 8.5 0 1 0 7 13 7 7 0 0 1-7-13Z" />
    </LineIcon>
  );
}
export function Monitor(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </LineIcon>
  );
}

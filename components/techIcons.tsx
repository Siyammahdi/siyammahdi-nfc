import type { SVGProps } from "react";

type TechIconProps = SVGProps<SVGSVGElement> & { size?: number };

function strokeIcon({ size = 14, ...props }: TechIconProps): SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    ...props,
  };
}

function fillIcon({ size = 14, ...props }: TechIconProps): SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
    ...props,
  };
}

/** Crisp monochrome brand/technology marks styled in currentColor for pill buttons. */
export function TechIcon({ name, size = 14 }: { name: string; size?: number }) {
  switch (name.toLowerCase()) {
    case "next.js":
    case "nextjs":
      return (
        <svg {...strokeIcon({ size })}>
          <circle cx="12" cy="12" r="9.2" />
          <path d="M9 15.5V8.5l7.5 9.5" />
          <path d="M15.2 8.5v4.2" />
        </svg>
      );

    case "react":
      return (
        <svg {...strokeIcon({ size, strokeWidth: 1.5 })}>
          <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.9" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.9" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.9" transform="rotate(120 12 12)" />
        </svg>
      );

    case "typescript":
      return (
        <svg {...fillIcon({ size })}>
          <path d="M4.2 3h15.6A1.2 1.2 0 0 1 21 4.2v15.6a1.2 1.2 0 0 1-1.2 1.2H4.2A1.2 1.2 0 0 1 3 19.8V4.2A1.2 1.2 0 0 1 4.2 3Zm6.55 8.55V10.1H5.6v1.45h1.75v6.4h1.65v-6.4h1.75Zm4.5 6.6c1.65 0 2.7-.88 2.7-2.25 0-1.25-.72-1.88-2.1-2.4l-.5-.2c-.82-.32-1.15-.55-1.15-1.08 0-.45.35-.8 1.05-.8.66 0 1.15.26 1.52.72l1-.92c-.58-.7-1.4-1.1-2.55-1.1-1.56 0-2.62.88-2.62 2.18 0 1.22.72 1.85 2.02 2.34l.5.2c.88.34 1.22.6 1.22 1.18 0 .52-.44.88-1.16.88-.82 0-1.4-.35-1.82-.98l-1.08.88c.54.85 1.48 1.35 2.97 1.35Z" />
        </svg>
      );

    case "node.js":
    case "nodejs":
      return (
        <svg {...strokeIcon({ size })}>
          <path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4Z" />
          <path d="M9.2 15V9l5.6 6V9" />
        </svg>
      );

    case "express":
      return (
        <svg {...strokeIcon({ size })}>
          <path d="M4.5 8h6M4.5 12h4.5M4.5 16h6" />
          <path d="m13 8.5 6.5 7M19.5 8.5 13 15.5" />
        </svg>
      );

    case "prisma":
      return (
        <svg {...strokeIcon({ size })}>
          <path d="M11.6 3.2 4.5 16.2a1 1 0 0 0 .45 1.36l5.4 2.9a1.2 1.2 0 0 0 1.72-.78l3.55-15.4a.85.85 0 0 0-1.52-.68Z" />
          <path d="m12.3 3.6 7.1 12.1a1 1 0 0 1-.48 1.44l-6.6 2.85" />
        </svg>
      );

    case "postgresql":
      return (
        <svg {...strokeIcon({ size })}>
          <ellipse cx="12" cy="6.2" rx="7.2" ry="3" />
          <path d="M4.8 6.2v5.4c0 1.66 3.22 3 7.2 3s7.2-1.34 7.2-3V6.2" />
          <path d="M4.8 11.6v5.4c0 1.66 3.22 3 7.2 3s7.2-1.34 7.2-3v-5.4" />
        </svg>
      );

    case "mongodb":
      return (
        <svg {...strokeIcon({ size })}>
          <path d="M12 2.8c3.6 3.5 5.4 6.9 5.4 10.1a5.4 5.4 0 0 1-10.8 0C6.6 9.7 8.4 6.3 12 2.8Z" />
          <path d="M12 9v12.2" />
        </svg>
      );

    case "redis":
      return (
        <svg {...strokeIcon({ size })}>
          <path d="m3.5 9.2 8.5-4 8.5 4-8.5 4Z" />
          <path d="m3.5 13.4 8.5 4 8.5-4" />
          <path d="m3.5 17.2 8.5 4 8.5-4" />
        </svg>
      );

    case "bullmq":
      return (
        <svg {...strokeIcon({ size })}>
          <path d="M4.8 7.2h14.4M4.8 12h10.2M4.8 16.8h6.2" />
          <path d="m17.2 13.2 2.6 2.6-2.6 2.6" />
        </svg>
      );

    case "tailwind":
      return (
        <svg {...fillIcon({ size })}>
          <path d="M12 6.5c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C15.61 7.65 14.47 6.5 12 6.5Zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.91-1.35C10.61 13.65 9.47 12.5 7 12.5Z" />
        </svg>
      );

    case "docker":
      return (
        <svg {...strokeIcon({ size })}>
          <rect x="4.5" y="10" width="3.2" height="3" rx="0.5" />
          <rect x="8.6" y="10" width="3.2" height="3" rx="0.5" />
          <rect x="12.7" y="10" width="3.2" height="3" rx="0.5" />
          <rect x="8.6" y="6.2" width="3.2" height="3" rx="0.5" />
          <path d="M3 13.8h15.2c1.2 0 2.3-.5 2.9-1.3-1-.5-1.9-.3-2.5.1-.4 3.7-3.4 6.2-7.8 6.2-4.6 0-7.8-2.1-7.8-5Z" />
        </svg>
      );

    case "sslcommerz":
      return (
        <svg {...strokeIcon({ size })}>
          <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
          <path d="M3 10h18" />
          <path d="M7.5 14.8h4" />
        </svg>
      );

    default:
      return (
        <svg {...strokeIcon({ size })}>
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
  }
}

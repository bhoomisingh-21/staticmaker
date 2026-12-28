// One set of line icons for the free tools (24px grid, 1.6 stroke)
import type { ToolIcon } from "@/lib/tools/list";
const P: Record<ToolIcon | "x" | "upload" | "down" | "plus" | "minus" | "print", string> = {
  hook: "M12 3v10.5a4 4 0 1 1-8 0V12l3 2.5M12 3a1.6 1.6 0 1 0 0-.01M16 8h5M16 12h5M16 16h3",
  calc: "M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01",
  angles: "M4 20V9l5-5h11v16zM9 4v5H4M8 13h8M8 16.5h5",
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.4-3.6 3-5.5 6.5-5.5s6.100 1.900 6.500 5.500M16 4.500a3.500 3.500 0 0 1 0 6M18 14.800c2 .7 3.200 2.500 3.500 5.200",
  grid: "M4 4h16v16H4zM4 9.330h16M4 14.670h16M9.330 4v16M14.670 4v16",
  map: "M12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM19 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6.500 6.400l3.700 3.800M17.500 6.400l-3.700 3.800M6.500 17.600l3.700-3.800M17.500 17.600l-3.700-3.800",
  plan: "M4 5h16v15H4zM4 9.500h16M8 3v4M16 3v4M8 14.500l2.500 2.500L16 12.500",
  tag: "M3.500 12.500V4h8.500l8.500 8.500-8.500 8.500zM8 8.200h.01",
  pen: "M4 20l4-1 11-11-3-3L5 16zM14 7l3 3M4 20h16",
  x: "M6 6l12 12M18 6L6 18", upload: "M12 16V5M7.500 9L12 4.500 16.500 9M4 19.500h16", down: "M12 4v11M7.500 11L12 15.500 16.500 11M4 19.500h16",
  plus: "M12 5v14M5 12h14", minus: "M5 12h14", print: "M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z",
};
export default function Icon({ name, size = 22 }: { name: keyof typeof P; size?: number }) {
  return <svg className="ic" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name]} /></svg>;
}

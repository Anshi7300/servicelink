// ServiceLink logo with 3 styles: "tile", "chain", "nodes"
// <Logo />                  -> default style on light background
// <Logo variant="chain" />  -> pick another style
// <Logo dark />             -> for dark backgrounds (footer)
export default function Logo({ variant = "tile", dark = false, size = 38 }) {
    const teal = dark ? "#5EC4BC" : "#0E6B66";
    const gold = "#FFB627";

    const marks = {
        tile: (
            <>
                <rect width="48" height="48" rx="12" fill="#0E6B66" />
                <g fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M34 13 H17.5 a5.5 5.5 0 0 0 0 11 H27" stroke="#fff" />
                    <path d="M14 35 H30.5 a5.5 5.5 0 0 0 0 -11 H21" stroke={gold} />
                </g>
            </>
        ),
        chain: (
            <g fill="none" strokeWidth="5.5" strokeLinecap="round" transform="rotate(-45 24 24)">
                <rect x="2" y="14" width="26" height="20" rx="10" stroke={teal} />
                <rect x="20" y="14" width="26" height="20" rx="10" stroke={gold} />
            </g>
        ),
        nodes: (
            <>
                <path d="M33 12 C26 5 12 8 14 17 C16 27 34 21 34 31 C34 41 20 42 14 36" fill="none" stroke={teal} strokeWidth="6" strokeLinecap="round" />
                <circle cx="34" cy="11" r="5" fill={gold} />
                <circle cx="13" cy="37" r="5" fill={gold} />
            </>
        ),
    };

    return (
        <span className="inline-flex items-center gap-2.5">
            <svg width={size} height={size} viewBox={variant === "chain" ? "4 4 40 40" : "0 0 48 48"} aria-hidden="true">
                {marks[variant] || marks.tile}
            </svg>
            <span className="font-display font-extrabold text-2xl tracking-tight leading-none">
                <span className={dark ? "text-white" : "text-ink"}>Service</span>
                <span className={dark ? "text-marigold" : "text-brand"}>Link</span>
            </span>
        </span>
    );
}
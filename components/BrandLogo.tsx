export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 group">
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 via-teal-600 to-sky-500 shadow-sm shadow-teal-600/20 ring-1 ring-teal-700/15 transition-transform duration-200 group-hover:scale-[1.03]">
        {/* Custom Brain + Shield + Federated Nodes SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          fill="none"
          className="h-5 w-5 text-white"
        >
          {/* Protective Shield Outline */}
          <path
            d="M16 3.5L6.5 7.4V14.7C6.5 21.1 10.6 26.8 16 28.6C21.4 26.8 25.5 21.1 25.5 14.7V7.4L16 3.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
            fill="rgba(255,255,255,0.1)"
          />
          {/* Stylized Brain Hemispheres / Neural Pathways */}
          <path
            d="M16 9.5V21.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          <path
            d="M16 11.5C13.8 10.6 11.4 11.7 11.2 14C11 15.8 12.1 17 13.4 17.5C12.3 18.2 12.1 19.9 13.3 20.8C14.3 21.5 15.3 21.2 16 20.4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 11.5C18.2 10.6 20.6 11.7 20.8 14C21 15.8 19.9 17 18.6 17.5C19.7 18.2 19.9 19.9 18.7 20.8C17.7 21.5 16.7 21.2 16 20.4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Federated Network Nodes */}
          <circle cx="11.5" cy="14" r="1.25" fill="#BAE6FD" />
          <circle cx="20.5" cy="14" r="1.25" fill="#BAE6FD" />
          <circle cx="16" cy="9.5" r="1.3" fill="#FFFFFF" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-extrabold tracking-tight text-[#0F172A]">
          FED<span className="text-teal-600">-</span>MIND
        </span>
        {!compact && (
          <span className="mt-0.5 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            Clinical Edge AI
          </span>
        )}
      </span>
    </span>
  );
}

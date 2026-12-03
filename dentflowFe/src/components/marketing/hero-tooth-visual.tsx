"use client";

export function HeroToothVisual() {
  return (
    <div
      aria-hidden
      className="pointer-events-none relative flex h-full w-full items-center justify-center select-none"
    >
      {/* Soft luminous ambient glow behind the tooth */}
      <div className="absolute size-[340px] rounded-full bg-radial from-white via-[#B6DDD4]/45 to-transparent blur-2xl sm:size-[440px]" />

      {/* Outer orbiting translucent light ring (Lumident-inspired) */}
      <svg
        viewBox="0 0 520 520"
        className="relative z-10 h-[320px] w-[320px] sm:h-[420px] sm:w-[420px] lg:h-[470px] lg:w-[470px] animate-float-slow"
        fill="none"
      >
        <defs>
          {/* Translucent glass protective dome */}
          <radialGradient id="glassShield" cx="38%" cy="28%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#E7F5F2" stopOpacity="0.32" />
            <stop offset="82%" stopColor="#299A98" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#115E59" stopOpacity="0.22" />
          </radialGradient>

          <linearGradient id="shieldRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#9CD3C8" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.8" />
          </linearGradient>

          {/* 3D Porcelain tooth body gradient */}
          <radialGradient id="toothBody" cx="36%" cy="26%" r="72%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="38%" stopColor="#F8FBFA" />
            <stop offset="72%" stopColor="#DCECE8" />
            <stop offset="92%" stopColor="#B8D4CE" />
            <stop offset="100%" stopColor="#9BBFB8" />
          </radialGradient>

          {/* Subtle crown inner groove shadow */}
          <linearGradient id="crownGroove" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94B8B1" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Specular glossy highlight */}
          <linearGradient id="specularHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
          </linearGradient>

          {/* Orbiting energy arc */}
          <linearGradient id="orbitArc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#299A98" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Ground shadow */}
          <radialGradient id="groundShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#115E59" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#115E59" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#115E59" stopOpacity="0" />
          </radialGradient>

          {/* Soft drop shadow for 3D depth */}
          <filter id="toothDepth" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#132325" floodOpacity="0.12" />
          </filter>

          <filter id="softBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* Soft ambient shadow under the tooth */}
        <ellipse cx="260" cy="434" rx="115" ry="22" fill="url(#groundShadow)" />

        {/* Translucent glass protective aura behind & around tooth */}
        <circle
          cx="260"
          cy="248"
          r="182"
          fill="url(#glassShield)"
          stroke="url(#shieldRim)"
          strokeWidth="2"
        />

        {/* Delicate glossy rim arc on top-left of glass sphere */}
        <path
          d="M124 152 C156 96, 224 72, 294 84"
          stroke="#FFFFFF"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        <path
          d="M396 340 C368 394, 304 422, 232 414"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeOpacity="0.55"
        />

        {/* Orbiting luminous ribbon swoosh */}
        <path
          d="M84 282 C110 374, 344 402, 434 252 C460 208, 438 148, 388 126"
          stroke="url(#orbitArc)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M108 192 C164 116, 368 112, 424 220"
          stroke="url(#orbitArc)"
          strokeWidth="1.5"
          strokeDasharray="3 6"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* 3D Sculpted Porcelain Molar Tooth */}
        <g filter="url(#toothDepth)">
          <path
            d="M260 124
               C236 124, 224 110, 198 112
               C156 115, 134 152, 138 198
               C142 238, 158 264, 168 308
               C176 344, 184 396, 206 400
               C224 403, 234 366, 244 334
               C249 318, 254 312, 260 312
               C266 312, 271 318, 276 334
               C286 366, 296 403, 314 400
               C336 396, 344 344, 352 308
               C362 264, 378 238, 382 198
               C386 152, 364 115, 322 112
               C296 110, 284 124, 260 124 Z"
            fill="url(#toothBody)"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />

          {/* Subtle occlusal valley shading on top of crown */}
          <path
            d="M196 124 C224 142, 246 146, 260 144 C274 146, 296 142, 324 124 C302 152, 278 164, 260 162 C242 164, 218 152, 196 124 Z"
            fill="url(#crownGroove)"
          />

          {/* Primary glossy enamel reflection (left cusp) */}
          <path
            d="M168 154 C162 178, 162 214, 174 242 C178 250, 188 248, 188 238 C182 212, 182 182, 190 158 C194 146, 172 142, 168 154 Z"
            fill="url(#specularHighlight)"
            filter="url(#softBlur)"
          />

          {/* Crisp small specular glint on left crown */}
          <ellipse
            cx="190"
            cy="166"
            rx="14"
            ry="26"
            transform="rotate(-14 190 166)"
            fill="#FFFFFF"
            fillOpacity="0.82"
          />

          {/* Secondary subtle rim glint on right cusp */}
          <path
            d="M346 156 C356 176, 358 206, 350 232"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
        </g>

        {/* Sparkle accent stars */}
        <g fill="#FFFFFF">
          <path d="M120 132 L123 140 L131 143 L123 146 L120 154 L117 146 L109 143 L117 140 Z" opacity="0.9" />
          <path d="M404 166 L406 171 L411 173 L406 175 L404 180 L402 175 L397 173 L402 171 Z" opacity="0.85" />
          <circle cx="384" cy="310" r="3" fill="#299A98" fillOpacity="0.55" />
          <circle cx="138" cy="322" r="2.5" fill="#115E59" fillOpacity="0.4" />
        </g>

        {/* Precision clinical callout leader lines (Orvia Dental inspired) */}
        <g className="hidden sm:block">
          {/* Top-right callout line */}
          <circle cx="348" cy="148" r="4.5" fill="#115E59" />
          <circle cx="348" cy="148" r="9" fill="#115E59" fillOpacity="0.18" />
          <polyline
            points="352,144 382,114 484,114"
            stroke="#115E59"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle cx="484" cy="114" r="2.5" fill="#115E59" />

          {/* Lower-right callout line */}
          <circle cx="336" cy="276" r="4.5" fill="#299A98" />
          <circle cx="336" cy="276" r="9" fill="#299A98" fillOpacity="0.18" />
          <polyline
            points="342,276 374,296 484,296"
            stroke="#115E59"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          <circle cx="484" cy="296" r="2.5" fill="#299A98" />
        </g>
      </svg>

      {/* Callout text labels positioned cleanly beside the leader lines on sm+ */}
      <div className="hidden sm:block">
        <div className="absolute right-4 top-[17%] rounded-xl border border-white/85 bg-white/85 px-3 py-1.5 text-right shadow-sm backdrop-blur-md lg:right-6">
          <p className="text-[11px] font-semibold text-[#132325]">Tooth #16 · In Treatment</p>
          <p className="font-mono text-[10px] text-[#115E59]">Surfaces: O · M · Crown prep</p>
        </div>

        <div className="absolute right-4 top-[57%] rounded-xl border border-white/85 bg-white/85 px-3 py-1.5 text-right shadow-sm backdrop-blur-md lg:right-6">
          <p className="text-[11px] font-semibold text-[#132325]">32-Tooth Odontogram</p>
          <p className="font-mono text-[10px] text-[#526062]">Upper 1–16 · Lower 32–17</p>
        </div>
      </div>
    </div>
  );
}

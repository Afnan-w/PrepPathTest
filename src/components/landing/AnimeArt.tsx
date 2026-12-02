/**
 * Original anime-inspired vector artwork for the PrepPathTest landing page.
 * Flat cel-shaded shapes with bold outlines, drawn on a transparent canvas so
 * the surrounding cream arch / red panels show through.
 */

type ArtProps = {
  className?: string;
  decorative?: boolean;
};

function Star({ x, y, s, opacity = 1, fill = '#FFF8F0' }: { x: number; y: number; s: number; opacity?: number; fill?: string }) {
  const w = s * 0.28;
  return (
    <path
      d={`M${x} ${y - s} L${x + w} ${y - w} L${x + s} ${y} L${x + w} ${y + w} L${x} ${y + s} L${x - w} ${y + w} L${x - s} ${y} L${x - w} ${y - w} Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}

export function HeroStudentsArt({ className, decorative = false }: ArtProps) {
  return (
    <svg
      viewBox="0 0 560 680"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-labelledby={decorative ? undefined : 'hero-art-title hero-art-desc'}
    >
      {!decorative && (
        <>
          <title id="hero-art-title">Two anime-style students preparing for exam day</title>
          <desc id="hero-art-desc">
            A cheerful student with a bob haircut holds an IELTS book beside a classmate reviewing a
            study app on a tablet.
          </desc>
        </>
      )}

      {/* Backdrop */}
      <circle cx="280" cy="318" r="212" fill="#D62839" />
      <circle cx="280" cy="318" r="212" stroke="#171210" strokeWidth="5" />
      <circle
        cx="280"
        cy="318"
        r="190"
        stroke="#FFF8F0"
        strokeOpacity="0.32"
        strokeWidth="2.5"
        strokeDasharray="8 12"
      />
      <path
        d="M86 318a194 194 0 0 1 388 0"
        stroke="#FFF8F0"
        strokeOpacity="0.18"
        strokeWidth="28"
        strokeLinecap="round"
      />

      {/* Sky details */}
      <g stroke="#FFF8F0" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.9">
        <path d="M96 168q11-11 22 0q11-11 22 0" />
        <path d="M414 138q9-9 18 0q9-9 18 0" />
      </g>
      <Star x={116} y={232} s={11} opacity={0.9} />
      <Star x={452} y={214} s={14} opacity={0.85} />
      <Star x={76} y={410} s={8} opacity={0.7} />
      <Star x={470} y={402} s={10} opacity={0.75} />
      <Star x={286} y={96} s={7} opacity={0.65} />

      {/* ============================== BOY ============================== */}
      <g>
        {/* hair back */}
        <path
          d="M338 352C330 300 348 262 390 258C434 254 454 292 448 352L456 380L440 370L444 400L428 380L420 405L408 385L398 408L386 386L374 408L362 384L350 400L344 372Z"
          fill="#1C1B1F"
          stroke="#171210"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* neck */}
        <path d="M376 388v34h32v-34z" fill="#FFD8C0" stroke="#171210" strokeWidth="4" />
        <path d="M376 390q16 18 32 0v14q-16 16-32 0z" fill="#F0B49B" />

        {/* hoodie */}
        <path
          d="M392 410c-32 0-60 18-68 48l-12 222h160l-10-222c-8-30-38-48-70-48Z"
          fill="#FFF8F0"
          stroke="#171210"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* jacket panels */}
        <path
          d="M326 452c-6 18-10 58-12 98l-6 130h32l12-180-6-52Z"
          fill="#D62839"
          stroke="#171210"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M458 452c6 18 10 58 12 98l6 130h-32l-12-180 6-52Z"
          fill="#D62839"
          stroke="#171210"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* hood */}
        <path
          d="M358 410q34 32 68 0-4 40-34 42-30-2-34-42Z"
          fill="#FFF8F0"
          stroke="#171210"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d="M382 444v36M402 444v36" stroke="#171210" strokeWidth="3" strokeLinecap="round" />
        <circle cx="382" cy="482" r="4" fill="#D62839" stroke="#171210" strokeWidth="2.5" />
        <circle cx="402" cy="482" r="4" fill="#D62839" stroke="#171210" strokeWidth="2.5" />

        {/* sleeves */}
        <path
          d="M330 444q-24 50-22 104l14 54 22-8-6-74 14-62Z"
          fill="#FFF8F0"
          stroke="#171210"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M454 444q24 50 22 104l-14 52-22-8 6-74-14-60Z"
          fill="#FFF8F0"
          stroke="#171210"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* cuffs */}
        <rect x="308" y="586" width="30" height="18" rx="9" fill="#D62839" stroke="#171210" strokeWidth="3.5" />
        <rect x="446" y="582" width="30" height="18" rx="9" fill="#D62839" stroke="#171210" strokeWidth="3.5" />

        {/* head */}
        <ellipse cx="392" cy="342" rx="51" ry="57" fill="#FFD8C0" stroke="#171210" strokeWidth="4.5" />
        <ellipse cx="341" cy="350" rx="8" ry="13" fill="#FFD8C0" stroke="#171210" strokeWidth="4" />
        <ellipse cx="443" cy="350" rx="8" ry="13" fill="#FFD8C0" stroke="#171210" strokeWidth="4" />

        {/* bangs */}
        <path
          d="M344 335c0-35 18-61 48-63 30-2 48 24 50 63l-10-23-8 26-10-28-10 30-10-32-10 30-10-28-10 26-8-22Z"
          fill="#1C1B1F"
          stroke="#171210"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path
          d="M356 300q16-18 38-18"
          stroke="#FFF8F0"
          strokeOpacity="0.22"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />

        {/* glasses */}
        <rect x="352" y="326" width="32" height="24" rx="8" fill="#FFF8F0" fillOpacity="0.35" stroke="#171210" strokeWidth="3.5" />
        <rect x="400" y="326" width="32" height="24" rx="8" fill="#FFF8F0" fillOpacity="0.35" stroke="#171210" strokeWidth="3.5" />
        <path d="M384 336h16M352 333l-9 2M432 333l9 2" stroke="#171210" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="369" cy="338" rx="5.5" ry="7.5" fill="#171210" />
        <ellipse cx="416" cy="338" rx="5.5" ry="7.5" fill="#171210" />
        <circle cx="367" cy="335" r="1.8" fill="#FFF8F0" />
        <circle cx="414" cy="335" r="1.8" fill="#FFF8F0" />
        <path d="M356 317q12-5 24-1M402 316q12-4 24 1" stroke="#171210" strokeWidth="3.2" strokeLinecap="round" />

        <path d="M392 348q4 5-1 7" stroke="#171210" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M382 366q10 9 20 0" stroke="#171210" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <ellipse cx="361" cy="356" rx="9" ry="5" fill="#F28B82" opacity="0.55" />
        <ellipse cx="425" cy="356" rx="9" ry="5" fill="#F28B82" opacity="0.55" />

        {/* headphones around neck */}
        <path
          d="M352 416c2 20 18 32 40 32s38-12 40-32"
          stroke="#171210"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
        <rect x="343" y="404" width="16" height="26" rx="8" fill="#D62839" stroke="#171210" strokeWidth="3.5" />
        <rect x="425" y="404" width="16" height="26" rx="8" fill="#D62839" stroke="#171210" strokeWidth="3.5" />

        {/* tablet */}
        <g transform="rotate(3 390 552)">
          <rect x="334" y="492" width="126" height="152" rx="16" fill="#171210" opacity="0.18" />
          <rect x="330" y="483" width="120" height="145" rx="13" fill="#1B1B1E" stroke="#171210" strokeWidth="4.5" />
          <rect x="338" y="491" width="104" height="129" rx="8" fill="#FFF8F0" stroke="#171210" strokeWidth="2.5" />
          <rect x="346" y="499" width="88" height="13" rx="5" fill="#D62839" />
          <rect x="346" y="522" width="58" height="5" rx="2.5" fill="#171210" opacity="0.2" />
          <rect x="346" y="533" width="74" height="5" rx="2.5" fill="#171210" opacity="0.14" />
          <rect x="346" y="544" width="44" height="5" rx="2.5" fill="#171210" opacity="0.14" />
          <rect x="346" y="558" width="88" height="8" rx="4" fill="#F3E3D2" />
          <rect x="346" y="558" width="58" height="8" rx="4" fill="#D62839" />
          <circle cx="390" cy="589" r="15" fill="#D62839" stroke="#171210" strokeWidth="2.5" />
          <path d="M383 589l5 5 10-11" fill="none" stroke="#FFF8F0" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* hands */}
        <ellipse cx="325" cy="608" rx="16" ry="12" fill="#FFD8C0" stroke="#171210" strokeWidth="3.5" transform="rotate(-12 325 608)" />
        <ellipse cx="456" cy="600" rx="16" ry="12" fill="#FFD8C0" stroke="#171210" strokeWidth="3.5" transform="rotate(10 456 600)" />
        <path d="M318 604l-3 8M324 603l-1 9M331 604l1 8" stroke="#171210" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M450 596l-2 9M456 595l0 9M462 596l2 8" stroke="#171210" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* ============================== GIRL ============================== */}
      <g>
        {/* hair back */}
        <path
          d="M132 330c-6-72 20-116 70-120 52-4 76 40 74 115 0 33 8 63 8 85 0 22-18 32-32 26l-4-36c-6 32-26 44-44 36-14 8-32 2-40-18l-4 24c-18 4-32-12-32-34Z"
          fill="#1C1B1F"
          stroke="#171210"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* neck */}
        <path d="M184 356v52h40v-52z" fill="#FFD8C0" stroke="#171210" strokeWidth="4" />
        <path d="M184 358q20 28 40 0v16q-20 22-40 0z" fill="#F0B49B" />

        {/* blazer */}
        <path
          d="M204 404c-44 0-74 16-86 51L100 680h208l-18-225c-12-35-42-51-86-51Z"
          fill="#1B1B1E"
          stroke="#171210"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* shirt */}
        <path
          d="M178 408l26 44 26-44c20 12 30 22 34 36l-24 236h-72l-24-236c4-14 14-24 34-36Z"
          fill="#FFF8F0"
          stroke="#171210"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* collar */}
        <path d="M182 404l22 48-16 18-26-48Z" fill="#FFF8F0" stroke="#171210" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M226 404l-22 48 16 18 26-48Z" fill="#FFF8F0" stroke="#171210" strokeWidth="3.5" strokeLinejoin="round" />
        {/* bow */}
        <path d="M204 450l-26 14 6 18 20-16Z" fill="#D62839" stroke="#171210" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M204 450l26 14-6 18-20-16Z" fill="#D62839" stroke="#171210" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="204" cy="458" r="7.5" fill="#B3121F" stroke="#171210" strokeWidth="3" />
        {/* lapels */}
        <path d="M160 420l44 52-18 34-42-66Z" fill="#26242A" stroke="#171210" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M248 420l-44 52 18 34 42-66Z" fill="#26242A" stroke="#171210" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M160 420l44 52M248 420l-44 52" stroke="#D62839" strokeWidth="4" strokeLinecap="round" />
        {/* buttons */}
        <circle cx="204" cy="540" r="4.5" fill="#D62839" />
        <circle cx="204" cy="576" r="4.5" fill="#D62839" />

        {/* sleeves */}
        <path
          d="M122 452q-22 62-6 112l26 18 20-30-14-50 6-40Z"
          fill="#1B1B1E"
          stroke="#171210"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path
          d="M286 452q22 62 6 112l-26 18-20-30 14-50-6-40Z"
          fill="#1B1B1E"
          stroke="#171210"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* head */}
        <ellipse cx="204" cy="306" rx="58" ry="67" fill="#FFD8C0" stroke="#171210" strokeWidth="4.5" />
        <ellipse cx="146" cy="322" rx="8" ry="14" fill="#FFD8C0" stroke="#171210" strokeWidth="4" />
        <ellipse cx="262" cy="322" rx="8" ry="14" fill="#FFD8C0" stroke="#171210" strokeWidth="4" />

        {/* bangs */}
        <path
          d="M142 306c0-46 18-80 60-86 42-6 66 26 66 80l-12-18-6 36-10-38-12 40-10-38-10 40-10-38-10 36-10-36-10 38-10-36-8 32Z"
          fill="#1C1B1F"
          stroke="#171210"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path
          d="M164 262q22-26 52-28"
          stroke="#FFF8F0"
          strokeOpacity="0.2"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        {/* side locks */}
        <path d="M142 292c-8 38-6 80 4 112 6-18 10-50 10-82Z" fill="#1C1B1F" stroke="#171210" strokeWidth="4" strokeLinejoin="round" />
        <path d="M266 292c8 38 6 80-4 112-6-18-10-50-10-82Z" fill="#1C1B1F" stroke="#171210" strokeWidth="4" strokeLinejoin="round" />
        {/* hair clip */}
        <g transform="rotate(-28 152 258)">
          <rect x="142" y="252" width="24" height="9" rx="4.5" fill="#D62839" stroke="#171210" strokeWidth="2.8" />
        </g>

        {/* face */}
        <path d="M164 316q17-17 34 0" stroke="#171210" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M210 316q17-17 34 0" stroke="#171210" strokeWidth="4" strokeLinecap="round" fill="none" />
        <ellipse cx="181" cy="320" rx="10.5" ry="13.5" fill="#171210" />
        <ellipse cx="227" cy="320" rx="10.5" ry="13.5" fill="#171210" />
        <circle cx="178" cy="316" r="3.4" fill="#FFF8F0" />
        <circle cx="185" cy="325" r="1.8" fill="#FFF8F0" />
        <circle cx="224" cy="316" r="3.4" fill="#FFF8F0" />
        <circle cx="231" cy="325" r="1.8" fill="#FFF8F0" />
        <path d="M163 294q18-9 35 0M210 294q18-9 35 0" stroke="#171210" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <path d="M204 332q4 5-2 7" stroke="#171210" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M193 348q11 10 22 0" stroke="#171210" strokeWidth="3.6" strokeLinecap="round" fill="none" />
        <path d="M199 350q5 5 10 0" stroke="#B3121F" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <ellipse cx="168" cy="342" rx="12" ry="6" fill="#F28B82" opacity="0.55" />
        <ellipse cx="240" cy="342" rx="12" ry="6" fill="#F28B82" opacity="0.55" />

        {/* book */}
        <g transform="rotate(-5 205 555)">
          <rect x="133" y="505" width="146" height="112" rx="8" fill="#171210" opacity="0.2" />
          <rect x="134" y="498" width="146" height="112" rx="8" fill="#D62839" stroke="#171210" strokeWidth="5" />
          <rect x="146" y="498" width="12" height="112" fill="#B3121F" stroke="#171210" strokeWidth="4" />
          <rect x="272" y="506" width="12" height="96" rx="4" fill="#FFF8F0" stroke="#171210" strokeWidth="4" />
          <path d="M278 512v84M283 512v84" stroke="#171210" strokeWidth="1.6" opacity="0.35" />
          <text
            x="216"
            y="548"
            textAnchor="middle"
            fill="#FFF8F0"
            fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
            fontSize="27"
            fontWeight="800"
            letterSpacing="2"
          >
            IELTS
          </text>
          <text
            x="216"
            y="568"
            textAnchor="middle"
            fill="#FFF8F0"
            fontFamily="Space Grotesk, Plus Jakarta Sans, sans-serif"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="4"
          >
            MOCK TESTS
          </text>
          <path d="M172 585h88" stroke="#FFF8F0" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* hands */}
        <ellipse cx="146" cy="598" rx="17" ry="12.5" fill="#FFD8C0" stroke="#171210" strokeWidth="3.5" transform="rotate(-14 146 598)" />
        <ellipse cx="272" cy="602" rx="17" ry="12.5" fill="#FFD8C0" stroke="#171210" strokeWidth="3.5" transform="rotate(12 272 602)" />
        <path d="M139 594l-4 8M146 593l-1 9M153 594l2 8" stroke="#171210" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M265 598l-2 9M272 597l0 9M279 598l2 8" stroke="#171210" strokeWidth="2.2" strokeLinecap="round" />
      </g>

      {/* foreground confetti */}
      <path d="M120 520l22-8" stroke="#FFF8F0" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      <path d="M446 508l20 10" stroke="#FFF8F0" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      <circle cx="110" cy="348" r="5" fill="#FFF8F0" opacity="0.8" />
      <circle cx="452" cy="310" r="7" fill="#FFF8F0" opacity="0.8" />
    </svg>
  );
}

export function CtaStudentArt({ className, decorative = false }: ArtProps) {
  return (
    <svg
      viewBox="0 0 420 520"
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-labelledby={decorative ? undefined : 'cta-art-title cta-art-desc'}
    >
      {!decorative && (
        <>
          <title id="cta-art-title">Anime-style student cheering before exam day</title>
          <desc id="cta-art-desc">
            A student in a red jacket holds a notebook and raises a fist with a confident smile.
          </desc>
        </>
      )}

      <circle cx="210" cy="270" r="165" fill="#FFF8F0" />
      <circle cx="210" cy="270" r="165" stroke="#171210" strokeWidth="5" />
      <circle cx="210" cy="270" r="145" stroke="#D62839" strokeWidth="2.5" strokeDasharray="8 12" />
      <Star x={76} y={150} s={12} opacity={0.9} />
      <Star x={344} y={176} s={9} opacity={0.9} fill="#D62839" />
      <Star x={330} y={392} s={13} opacity={0.7} />
      <path d="M64 300q10-10 20 0q10-10 20 0" stroke="#FFF8F0" strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.85" />

      {/* raised arm */}
      <path
        d="M262 356c22-30 42-62 52-92l-30-14c-10 30-26 58-44 82Z"
        fill="#D62839"
        stroke="#171210"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M286 250c8-16 18-30 28-40"
        stroke="#171210"
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M300 224c-2-22 4-42 18-54 8 18 10 38 4 60Z"
        fill="#FFD8C0"
        stroke="#171210"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path d="M308 190v-14M318 188l4-13M326 194l9-10" stroke="#171210" strokeWidth="3" strokeLinecap="round" />

      {/* body */}
      <path
        d="M210 330c-42 0-72 18-82 54l-12 136h188l-12-136c-10-36-40-54-82-54Z"
        fill="#D62839"
        stroke="#171210"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M178 334l32 46 32-46c18 10 28 20 32 32l-16 154h-96l-16-154c4-12 14-22 32-32Z"
        fill="#FFF8F0"
        stroke="#171210"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M182 330l28 50-18 22-28-52Z" fill="#FFF8F0" stroke="#171210" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M238 330l-28 50 18 22 28-52Z" fill="#FFF8F0" stroke="#171210" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M210 376l-24 12 4 18 20-14Z" fill="#171210" />
      <path d="M210 376l24 12-4 18-20-14Z" fill="#171210" />
      <circle cx="210" cy="384" r="7" fill="#D62839" stroke="#171210" strokeWidth="2.5" />

      {/* lower arm + notebook */}
      <path
        d="M150 358q-18 44-6 82l26 18 18-26-10-38 8-36Z"
        fill="#B3121F"
        stroke="#171210"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <g transform="rotate(9 138 438)">
        <rect x="96" y="400" width="86" height="104" rx="7" fill="#171210" opacity="0.2" />
        <rect x="92" y="394" width="86" height="104" rx="7" fill="#FFF8F0" stroke="#171210" strokeWidth="4.5" />
        <rect x="92" y="394" width="16" height="104" rx="6" fill="#D62839" stroke="#171210" strokeWidth="3.5" />
        <path d="M120 418h42M120 432h48M120 446h34M120 460h44" stroke="#171210" strokeWidth="3.4" strokeLinecap="round" opacity="0.4" />
        <circle cx="146" cy="478" r="8" fill="#D62839" />
      </g>
      <ellipse cx="138" cy="490" rx="17" ry="12" fill="#FFD8C0" stroke="#171210" strokeWidth="3.5" transform="rotate(-10 138 490)" />
      <path d="M131 487l-4 8M138 486l-1 9M145 487l2 8" stroke="#171210" strokeWidth="2.2" strokeLinecap="round" />

      {/* head */}
      <ellipse cx="210" cy="258" rx="60" ry="69" fill="#FFD8C0" stroke="#171210" strokeWidth="4.5" />
      <ellipse cx="150" cy="274" rx="8" ry="14" fill="#FFD8C0" stroke="#171210" strokeWidth="4" />
      <ellipse cx="270" cy="274" rx="8" ry="14" fill="#FFD8C0" stroke="#171210" strokeWidth="4" />

      {/* hair */}
      <path
        d="M146 258c0-52 20-84 64-86 44-2 68 30 68 84l-12-18-8 36-12-40-12 40-10-38-10 42-10-40-10 40-10-38-10 38-10-36-8 34Z"
        fill="#1C1B1F"
        stroke="#171210"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path d="M146 246c-8 40-6 82 4 114 6-18 10-50 10-82Z" fill="#1C1B1F" stroke="#171210" strokeWidth="4" strokeLinejoin="round" />
      <path d="M274 246c8 40 6 82-4 114-6-18-10-50-10-82Z" fill="#1C1B1F" stroke="#171210" strokeWidth="4" strokeLinejoin="round" />
      <path d="M168 214q22-24 52-26" stroke="#FFF8F0" strokeOpacity="0.2" strokeWidth="6" strokeLinecap="round" fill="none" />

      {/* determined face */}
      <path d="M168 270q18-14 36-3M216 267q18-11 36 3" stroke="#171210" strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="187" cy="280" rx="10.5" ry="13" fill="#171210" />
      <ellipse cx="233" cy="280" rx="10.5" ry="13" fill="#171210" />
      <circle cx="184" cy="276" r="3.4" fill="#FFF8F0" />
      <circle cx="191" cy="285" r="1.8" fill="#FFF8F0" />
      <circle cx="230" cy="276" r="3.4" fill="#FFF8F0" />
      <circle cx="237" cy="285" r="1.8" fill="#FFF8F0" />
      <path d="M210 292q4 5-2 7" stroke="#171210" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M196 307q14 12 28 0" stroke="#171210" strokeWidth="3.8" strokeLinecap="round" fill="none" />
      <path d="M202 309q8 6 16 0" stroke="#B3121F" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <ellipse cx="172" cy="300" rx="12" ry="6" fill="#F28B82" opacity="0.55" />
      <ellipse cx="248" cy="300" rx="12" ry="6" fill="#F28B82" opacity="0.55" />

      {/* sparkle accents */}
      <path d="M322 108l10 18-18-10 18-10Z" fill="#D62839" />
      <path d="M92 356l8 14-14-8 14-8Z" fill="#D62839" />
    </svg>
  );
}

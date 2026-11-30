import { useId } from 'react'

// A detailed drawn watch. Used as the product picture until you add real photos.
// art = { case, dial, strap, accent, stitch?, bezel?, bracelet?, subdials?, date?, label? }
function WatchArt({ art, className = '' }) {
  const uid = useId().replace(/:/g, '')
  const {
    case: metal,
    dial,
    strap,
    accent,
    stitch,
    bezel,
    bracelet,
    subdials,
    date,
    label,
  } = art

  const chrono = subdials === 'chrono'
  const hasSub = (i) => (chrono && (i === 3 || i === 6 || i === 9)) || (date && i === 3)

  const rays = Array.from({ length: 72 }, (_, i) => i)
  const track = Array.from({ length: 60 }, (_, i) => i)
  const marks = Array.from({ length: 12 }, (_, i) => i)

  return (
    <svg
      className={className}
      viewBox="0 0 200 300"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`m${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.65" />
          <stop offset="0.4" stopColor={metal} />
          <stop offset="0.75" stopColor={metal} />
          <stop offset="1" stopColor="#000000" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`c${uid}`} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="0.5" stopColor="#000000" stopOpacity="0.25" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id={`d${uid}`} cx="0.35" cy="0.28" r="0.95">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="0.6" stopColor="#000000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.4" />
        </radialGradient>
        <linearGradient id={`s${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.4" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id={`f${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`k${uid}`}>
          <circle cx="100" cy="150" r="49" />
        </clipPath>
      </defs>

      {/* strap / bracelet */}
      {bracelet ? (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x="74" y={4 + i * 24} width="52" height="21" rx="4" fill={strap} />
              <rect x="74" y={4 + i * 24} width="52" height="21" rx="4" fill={`url(#s${uid})`} />
              <rect x="86" y={7 + i * 24} width="28" height="15" rx="3" fill="#fff" opacity="0.07" />
              <rect x="74" y={204 + i * 24} width="52" height="21" rx="4" fill={strap} />
              <rect x="74" y={204 + i * 24} width="52" height="21" rx="4" fill={`url(#s${uid})`} />
              <rect x="86" y={207 + i * 24} width="28" height="15" rx="3" fill="#fff" opacity="0.07" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <rect x="76" y="0" width="48" height="104" rx="6" fill={strap} />
          <rect x="76" y="196" width="48" height="104" rx="6" fill={strap} />
          <rect x="76" y="0" width="48" height="104" rx="6" fill={`url(#s${uid})`} />
          <rect x="76" y="196" width="48" height="104" rx="6" fill={`url(#s${uid})`} />
          {stitch && (
            <g stroke={stitch} strokeWidth="1.2" strokeDasharray="4 3" opacity="0.85">
              <line x1="82" y1="4" x2="82" y2="98" />
              <line x1="118" y1="4" x2="118" y2="98" />
              <line x1="82" y1="202" x2="82" y2="296" />
              <line x1="118" y1="202" x2="118" y2="296" />
            </g>
          )}
        </g>
      )}
      {/* soft shadow where the strap meets the case */}
      <rect x="74" y="60" width="52" height="46" fill={`url(#f${uid})`} />
      <rect x="74" y="194" width="52" height="46" fill={`url(#f${uid})`} transform="rotate(180 100 217)" />

      {/* lugs */}
      <rect x="66" y="86" width="68" height="28" rx="9" fill={`url(#m${uid})`} />
      <rect x="66" y="186" width="68" height="28" rx="9" fill={`url(#m${uid})`} />

      {/* crown */}
      <rect x="153" y="141" width="15" height="18" rx="3" fill={`url(#m${uid})`} />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="156.5" y1={144 + i * 4} x2="164.5" y2={144 + i * 4} stroke="#000" strokeOpacity="0.28" />
      ))}
      {chrono && (
        <>
          <rect x="146" y="116" width="10" height="12" rx="2" fill={`url(#m${uid})`} transform="rotate(-24 151 122)" />
          <rect x="146" y="172" width="10" height="12" rx="2" fill={`url(#m${uid})`} transform="rotate(24 151 178)" />
        </>
      )}

      {/* case: polished chamfer + brushed flank */}
      <circle cx="100" cy="150" r="65" fill={`url(#m${uid})`} />
      <circle cx="100" cy="150" r="64" fill="none" stroke="#000" strokeOpacity="0.4" />
      <circle cx="100" cy="150" r="60.5" fill="none" stroke={`url(#c${uid})`} strokeWidth="3" />

      {/* bezel */}
      <circle cx="100" cy="150" r="56" fill={bezel || '#08080a'} fillOpacity={bezel ? 1 : 0.55} />
      {bezel &&
        track.map((i) => (
          <rect
            key={i}
            x={i % 5 === 0 ? 99.2 : 99.6}
            y={i % 5 === 0 ? 95.2 : 95.6}
            width={i % 5 === 0 ? 1.6 : 0.8}
            height={i % 5 === 0 ? 4.4 : 2.6}
            fill="#fff"
            opacity="0.9"
            transform={`rotate(${i * 6} 100 150)`}
          />
        ))}
      <circle cx="100" cy="150" r="50.5" fill="none" stroke="#000" strokeOpacity="0.5" />

      {/* dial */}
      <circle cx="100" cy="150" r="49" fill={dial} />
      <g clipPath={`url(#k${uid})`} stroke="#fff" strokeWidth="0.7">
        {rays.map((i) => (
          <line
            key={i}
            x1="100"
            y1="150"
            x2="100"
            y2="100"
            opacity={i % 2 ? 0.05 : 0.015}
            transform={`rotate(${i * 5} 100 150)`}
          />
        ))}
      </g>
      <circle cx="100" cy="150" r="49" fill={`url(#d${uid})`} />

      {/* minute track */}
      {track.map((i) => (
        <rect
          key={i}
          x="99.65"
          y="102.4"
          width="0.7"
          height={i % 5 === 0 ? 3 : 1.6}
          fill={accent}
          opacity="0.55"
          transform={`rotate(${i * 6} 100 150)`}
        />
      ))}

      {/* applied indices */}
      {marks.map((i) =>
        hasSub(i) ? null : (
          <g key={i} transform={`rotate(${i * 30} 100 150)`}>
            <rect
              x={i % 3 === 0 ? 98.2 : 99}
              y="108"
              width={i % 3 === 0 ? 3.6 : 2}
              height={i % 3 === 0 ? 11 : 8}
              rx="0.7"
              fill={accent}
            />
            <rect
              x={i % 3 === 0 ? 98.2 : 99}
              y="108"
              width={i % 3 === 0 ? 1.4 : 0.8}
              height={i % 3 === 0 ? 11 : 8}
              rx="0.5"
              fill="#fff"
              opacity="0.35"
            />
          </g>
        )
      )}

      {/* chronograph sub-dials */}
      {chrono &&
        [
          [76, 150, 70],
          [124, 150, -120],
          [100, 177, 200],
        ].map(([x, y, a], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="11" fill="#000" fillOpacity="0.4" />
            <circle cx={x} cy={y} r="11" fill="none" stroke={accent} strokeWidth="0.7" opacity="0.7" />
            {Array.from({ length: 12 }, (_, k) => (
              <rect
                key={k}
                x={x - 0.3}
                y={y - 10}
                width="0.6"
                height="2"
                fill={accent}
                opacity="0.7"
                transform={`rotate(${k * 30} ${x} ${y})`}
              />
            ))}
            <line
              x1={x}
              y1={y}
              x2={x}
              y2={y - 8}
              stroke={accent}
              strokeWidth="0.9"
              transform={`rotate(${a} ${x} ${y})`}
            />
            <circle cx={x} cy={y} r="1.1" fill={accent} />
          </g>
        ))}

      {/* date window */}
      {date && (
        <g>
          <rect x="120" y="144.5" width="14" height="11" fill="#f7f7f4" />
          <rect x="120" y="144.5" width="14" height="11" fill="none" stroke={accent} strokeWidth="0.8" />
          <text
            x="127"
            y="152.6"
            textAnchor="middle"
            fontSize="7"
            fontWeight="600"
            fill="#111"
            fontFamily="Georgia, serif"
          >
            27
          </text>
        </g>
      )}

      {/* brand + label */}
      <text
        x="100"
        y="128"
        textAnchor="middle"
        fontSize="8"
        fontWeight="600"
        letterSpacing="2.4"
        fill={accent}
        fontFamily="Georgia, serif"
      >
        MS
      </text>
      <text
        x="100"
        y="135.5"
        textAnchor="middle"
        fontSize="2.8"
        letterSpacing="1.8"
        fill={accent}
        opacity="0.75"
        fontFamily="Georgia, serif"
      >
        WATCHES
      </text>
      {label && (
        <text
          x="100"
          y="171"
          textAnchor="middle"
          fontSize="2.8"
          letterSpacing="1.6"
          fill={accent}
          opacity={chrono ? 0 : 0.7}
          fontFamily="Georgia, serif"
        >
          {label}
        </text>
      )}

      {/* hands (10:10) */}
      <g transform="rotate(-60 100 150)">
        <rect x="98.1" y="124" width="3.8" height="31" rx="1.7" fill={accent} />
        <rect x="99.3" y="127" width="1.4" height="22" rx="0.7" fill="#fff" opacity="0.3" />
      </g>
      <g transform="rotate(60 100 150)">
        <rect x="98.6" y="108" width="2.8" height="46" rx="1.2" fill={accent} />
        <rect x="99.5" y="111" width="1" height="38" rx="0.5" fill="#fff" opacity="0.3" />
      </g>
      <g transform="rotate(150 100 150)">
        <rect x="99.45" y="103" width="1.1" height="58" fill="#e0202f" />
        <circle cx="100" cy="162" r="2" fill="#e0202f" />
      </g>
      <circle cx="100" cy="150" r="3.8" fill={accent} />
      <circle cx="100" cy="150" r="1.5" fill="#e0202f" />

      {/* sapphire glass reflections */}
      <path
        d="M56 132 A 50 50 0 0 1 132 102 A 62 62 0 0 0 56 132 Z"
        fill={`url(#g${uid})`}
      />
      <circle cx="100" cy="150" r="49" fill="none" stroke="#fff" strokeOpacity="0.1" />
    </svg>
  )
}

export default WatchArt
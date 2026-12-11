function Audience() {
  return (
    <>
      <g transform="rotate(-5 239 156)">
        <rect x="102" y="65" width="276" height="182" rx="14" fill="#fffef9" stroke="#c4d0bd" />
        <text x="124" y="96" fontSize="13" fontWeight="550" fill="#45593d">Audience growth</text>
        {[337, 344, 351].map((x) => <circle key={x} cx={x} cy="92" r="1.6" fill="#809577" />)}
        <path stroke="#dde5d8" strokeDasharray="4 4" d="M125 122H355M125 154H355M125 186H355M125 218H355" />
        <path fill="#e0ebd9" d="M125 208Q144 202 162 186T199 182T244 159T281 149T318 133L354 107V219H125Z" />
        <path fill="none" stroke="#668759" strokeWidth="3.5" strokeLinecap="round"
          d="M125 208Q144 202 162 186T199 182T244 159T281 149T318 133L354 107" />
        <circle cx="354" cy="107" r="11" fill="#779969" opacity=".22" />
        <circle cx="354" cy="107" r="5" fill="#668759" stroke="white" strokeWidth="2" />
      </g>
      <g transform="translate(297 173) rotate(7)">
        <rect width="136" height="78" rx="12" fill="#fcfefb" stroke="#bfceb8" />
        <circle cx="29" cy="27" r="15" fill="#e1ecd9" />
        <path d="M21 32l6-7 4 4 6-7m-6 0h6v6" fill="none" stroke="#517247" strokeWidth="2" strokeLinejoin="round" />
        <text x="52" y="34" fontSize="21" fontWeight="550" letterSpacing="-1" fill="#425d39">+24%</text>
        {[10,15,11,16,23,19,25,30,26,36,39].map((height, i) => (
          <rect key={i} x={16+i*10} y={65-height/2} width="6" height={height/2} rx="2" fill="#92ae85" />
        ))}
      </g>
      <g transform="translate(97 157) rotate(-10)">
        <rect x="-30" y="-30" width="60" height="60" rx="17" fill="#76936a" stroke="#6d8961" />
        <path fill="#fff" d="M0 14C-4 10-17 2-15-7Q-11-18 0-9Q11-18 15-7C17 2 4 10 0 14Z" />
      </g>
    </>
  );
}

function Shop() {
  return (
    <>
      <g transform="rotate(4 250 153)">
        <rect x="129" y="96" width="242" height="152" rx="12" fill="#fffcf6" stroke="#dabfa5" />
        <path d="M145 70H355L379 112H121Z" fill="#fff0da" />
        {Array.from({ length: 9 }, (_, i) => {
          const x = 121 + i * 28.6667;
          const top = 145 + i * 23.3333;
          return (
            <path key={i} fill={i % 2 ? '#fff3df' : '#c88056'}
              d={`M${top} 70h23.4L${x+28.7} 112v4a14.35 14 0 0 1-28.7 0v-4Z`} />
          );
        })}
        <path d="M145 70H355" stroke="#b36f47" strokeWidth="4" strokeLinecap="round" />
        {[147,218,289].map((x) => (
          <g key={x}>
            <rect x={x} y="146" width="64" height="62" rx="6" fill="#f7ecde" />
            <rect x={x} y="216" width="48" height="4" rx="2" fill="#d8c4ae" />
            <rect x={x} y="226" width="26" height="4" rx="2" fill="#ebded1" />
          </g>
        ))}
        <path fill="#ba7755" d="M170 160h18q-7 11 2 17q11 10-2 22h-18q-13-12-2-22q9-6 2-17" />
        <path stroke="#f1c49c" strokeWidth="3" d="M165 182q14 9 28 0" fill="none" />
        <path d="M242 174v-6a8 9 0 0 1 16 0v6" stroke="#936743" strokeWidth="2" fill="none" />
        <path fill="#d79d61" d="M233 171h34l2 26h-38Z" />
        <path stroke="#fff3e4" strokeWidth="3" d="M250 178v12m-6-6h12m-10-4 8 8m0-8-8 8" />
        <rect x="303" y="155" width="36" height="45" rx="2" fill="#fffaf2" stroke="#c78f65" strokeWidth="2" />
        <circle cx="326" cy="168" r="6" fill="#e3ad71" />
        <path d="M307 179q10-6 28 6v11h-28" fill="#cf8d65" />
        <path d="M307 192q16-14 28-13v17h-28" fill="#a36144" />
      </g>
      <g transform="translate(321 182) rotate(-7)">
        <rect width="111" height="46" rx="23" fill="#fffcf7" stroke="#ddc3ab" />
        <circle cx="24" cy="23" r="12" fill="#bc7550" />
        <path d="M18 23l4 4 8-9" stroke="white" strokeWidth="2" fill="none" />
        <text x="43" y="28" fontSize="14" fontWeight="550" fill="#925635">New sale</text>
      </g>
    </>
  );
}

export function CourseArt({ id }: { id: 'marketing' | 'etsy' }) {
  const marketing = id === 'marketing';
  return (
    <svg aria-hidden="true" viewBox="0 0 500 310" className="block w-full border-b border-line"
      style={{ backgroundColor: marketing ? '#edf1e8' : '#f7eee4' }}>
      <defs>
        <pattern id={id} width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M0 26V0H26" fill="none" stroke={marketing ? '#819876' : '#bc8e65'} opacity=".2" />
        </pattern>
        <filter id={id+'-shadow'} x="-30%" y="-40%" width="160%" height="190%">
          <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor={marketing ? '#405736' : '#784628'} floodOpacity=".14" />
        </filter>
      </defs>
      <rect width="500" height="310" fill={`url(#${id})`} />
      <g className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-1">
        <g filter={`url(#${id}-shadow)`}>{marketing ? <Audience /> : <Shop />}</g>
        <path d="M84 76q13 0 13-15 0 15 13 15-13 0-13 15 0-15-13-15M396 99q10 0 10-12 0 12 10 12-10 0-10 12 0-12-10-12M94 239q8 0 8-10 0 10 8 10-8 0-8 10 0-10-8-10"
          fill={marketing ? '#89a17b' : '#c98c60'} />
      </g>
    </svg>
  );
}

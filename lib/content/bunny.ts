// The burrow bunny: semi-realistic (soft fur shading, side-set eyes, real ear shape), holding a carrot.
// Used in the homepage intro and on the sign-in page. Classes .ears and .eyes are animated by their CSS.
export const BUNNY_SVG = `<svg viewBox="0 0 160 200" aria-hidden="true" class="bunny-real">
<defs>
  <radialGradient id="bnFur" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#F3EBE2"/><stop offset=".55" stop-color="#DCCBBB"/><stop offset="1" stop-color="#A8927F"/></radialGradient>
  <radialGradient id="bnBody" cx="50%" cy="25%" r="80%"><stop offset="0" stop-color="#EFE5DA"/><stop offset=".7" stop-color="#CDB9A6"/><stop offset="1" stop-color="#9C8572"/></radialGradient>
  <linearGradient id="bnEar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9A48F"/><stop offset=".45" stop-color="#DCCBBB"/><stop offset="1" stop-color="#CDB9A6"/></linearGradient>
  <linearGradient id="bnEarIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9A7A0"/><stop offset="1" stop-color="#F6CFC6"/></linearGradient>
  <linearGradient id="bnCarrot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF9A3C"/><stop offset=".55" stop-color="#F06A1A"/><stop offset="1" stop-color="#C94A0C"/></linearGradient>
  <radialGradient id="bnEye" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#5A3A26"/><stop offset=".6" stop-color="#24150D"/><stop offset="1" stop-color="#0E0805"/></radialGradient>
</defs>
<g class="ears">
  <path d="M60 96 C47 70 41 36 49 14 C54 2 66 4 70 20 C75 40 74 70 72 94 Z" fill="url(#bnEar)"/>
  <path d="M61 86 C53 66 50 40 55 22 C58 13 64 15 66 26 C69 44 68 68 67 86 Z" fill="url(#bnEarIn)" opacity=".9"/>
  <path d="M100 94 C99 68 101 40 108 22 C113 8 125 10 125 24 C124 46 114 74 106 98 Z" fill="url(#bnEar)"/>
  <path d="M102 86 C102 66 105 44 110 30 C113 22 119 23 118 32 C116 50 110 70 106 88 Z" fill="url(#bnEarIn)" opacity=".9"/>
</g>
<ellipse cx="80" cy="176" rx="50" ry="40" fill="url(#bnBody)"/>
<ellipse cx="80" cy="168" rx="26" ry="24" fill="#F4EDE5" opacity=".75"/>
<path d="M40 118 C40 96 58 84 80 84 C102 84 120 96 120 118 C120 136 110 150 96 154 C90 156 70 156 64 154 C50 150 40 136 40 118 Z" fill="url(#bnFur)"/>
<ellipse cx="60" cy="134" rx="17" ry="13" fill="#EADFD3" opacity=".8"/>
<ellipse cx="100" cy="134" rx="17" ry="13" fill="#EADFD3" opacity=".8"/>
<ellipse cx="80" cy="138" rx="15" ry="11" fill="#F7F1EB"/>
<g stroke="#9C8572" stroke-width="1.1" stroke-linecap="round" opacity=".55" fill="none">
  <path d="M72 92 l2 6 M80 90 l0 7 M88 92 l-2 6 M66 97 l3 5 M94 97 l-3 5"/>
</g>
<g class="eyes">
  <ellipse cx="59" cy="113" rx="6.2" ry="7.4" fill="url(#bnEye)" transform="rotate(-12 59 113)"/>
  <ellipse cx="101" cy="113" rx="6.2" ry="7.4" fill="url(#bnEye)" transform="rotate(12 101 113)"/>
  <circle cx="57.4" cy="110.4" r="1.9" fill="#fff" opacity=".9"/><circle cx="99.4" cy="110.4" r="1.9" fill="#fff" opacity=".9"/>
  <path d="M52 106 Q59 102 66 107" stroke="#8C7563" stroke-width="1.2" fill="none" opacity=".6"/>
  <path d="M94 107 Q101 102 108 106" stroke="#8C7563" stroke-width="1.2" fill="none" opacity=".6"/>
</g>
<path d="M75.5 130 Q80 127 84.5 130 Q83 134.5 80 135.5 Q77 134.5 75.5 130 Z" fill="#C9817A"/>
<path d="M80 135.5 V139 M80 139 Q76 142.5 72.5 141 M80 139 Q84 142.5 87.5 141" stroke="#8E6A5C" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<g stroke="#FFFFFF" stroke-width=".9" opacity=".65" stroke-linecap="round" fill="none">
  <path d="M66 136 Q52 133 36 134 M66 139 Q52 140 38 145 M94 136 Q108 133 124 134 M94 139 Q108 140 122 145"/>
</g>
<g transform="rotate(-28 80 170)">
  <path d="M70 140 C76 139 84 139 90 140 C89 162 85 186 80 200 C75 186 71 162 70 140 Z" fill="url(#bnCarrot)"/>
  <path d="M73 152 h6 M78 162 h7 M74 172 h5 M79 182 h4" stroke="#B5450E" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
  <path d="M80 141 C76 130 70 124 64 122 M80 141 C80 128 81 120 84 114 M80 141 C85 131 92 126 98 125" stroke="#3E9A3A" stroke-width="4" stroke-linecap="round" fill="none"/>
  <path d="M80 141 C78 133 75 128 71 125 M80 141 C83 133 87 129 92 127" stroke="#62C25A" stroke-width="2.2" stroke-linecap="round" fill="none"/>
</g>
<ellipse cx="66" cy="164" rx="11" ry="8.5" fill="#E4D6C8"/>
<ellipse cx="95" cy="161" rx="11" ry="8.5" fill="#E4D6C8"/>
<path d="M61 165 v4 M66 166 v4 M71 165 v4 M90 162 v4 M95 163 v4 M100 162 v4" stroke="#B7A390" stroke-width="1" stroke-linecap="round"/>
</svg>`;

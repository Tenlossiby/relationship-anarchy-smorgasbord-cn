/** A fruiting twig, reused as a small marginal illustration and on the letter. */
function Twig({ transform }: { transform?: string }) {
  return (
    <g transform={transform} fill="currentColor">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M2 42C26 41 25 26 43 26S65 23 76 11" strokeWidth="1.7" />
        <path d="M16 39Q24 37 24 26T31 9M23 35Q34 40 46 35M47 26Q53 24 49 16T52 6M59 24Q68 24 75 29" strokeWidth="1.15" />
      </g>
      <path d="M23 31C12 29 15 17 9 13C18 15 25 20 23 31ZM32 29C34 21 39 17 44 18C44 23 39 29 32 29ZM47 35C56 29 63 34 68 38C57 42 52 41 47 35Z" opacity=".76" />
      <path d="M25 21Q32 12 38 13C37 18 32 22 25 21ZM54 24C54 16 63 15 62 6C69 15 62 22 54 24ZM69 19C79 20 80 14 88 14Q83 24 69 19ZM27 37Q38 39 42 46Q31 47 27 37Z" opacity=".45" />
      <path d="M48 15C44 6 49 6 51 2C56 5 57 11 48 15ZM75 12Q72 5 82 3Q83 11 75 12ZM72 27Q80 24 85 32C79 34 74 32 72 27Z" opacity=".88" />
      <path d="M31 13C25 13 25 5 30 4Q29 0 33 4Q39 1 36 6C40 9 37 14 31 13Z" />
      <path d="M14 19 24 32M51 36Q58 35 63 37M33 26 41 20M53 23 60 16M30 7 32 6" fill="none" stroke="var(--card)" strokeLinecap="round" strokeWidth=".9" opacity=".58" />
    </g>
  );
}

export function ProfileSprig({ className }: { className?: string }) {
  return (
    <svg className={`ink-edge pointer-events-none shrink-0 text-primary ${className ?? ''}`} aria-hidden viewBox="0 0 90 48">
      <Twig />
    </svg>
  );
}

export function ProfileLetter() {
  return (
    <svg viewBox="0 0 320 198" aria-hidden className="ink-edge pointer-events-none mb-4 w-60 max-w-full text-primary sm:w-72" fill="currentColor" strokeLinejoin="round" strokeLinecap="round">
      <path d="M36 179Q85 166 162 169T279 177Q184 192 36 179Z" opacity=".08" />
      <path d="M81 181Q195 176 262 180M47 177L119 170" stroke="currentColor" strokeWidth="1.5" opacity=".23" />
      <Twig transform="translate(136 89) scale(-1.4 1.4) rotate(-24)" />
      <Twig transform="translate(169 98) rotate(-18) scale(1.55)" />
      <Twig transform="translate(214 124) rotate(8)" />
      <Twig transform="translate(98 126) scale(-1.02 1.02) rotate(4)" />
      <g opacity=".44">
        <path d="M38 121Q26 122 21 112Q33 111 38 121M252 27Q255 15 266 18Q262 26 252 27M268 164Q278 166 284 158Q275 155 268 164" />
        <circle cx="83" cy="42" r="2.7" /><circle cx="69" cy="49" r="1.3" />
        <circle cx="302" cy="91" r="2" /><circle cx="307" cy="84" r="1.5" />
        <circle cx="28" cy="125" r="1.6" /><circle cx="263" cy="171" r="1.5" />
      </g>

      <g transform="rotate(-5 160 127)">
        {/* Inner flap and the sheet slipped between the folds. */}
        <path d="M84 87L150 28Q158 21 166 27L236 87L234 164L86 166Z" fill="var(--secondary)" stroke="currentColor" strokeWidth="1.6" />
        <path d="M85 88L151 28Q158 22 167 28L235 88L161 141Z" opacity=".28" />
        <g transform="rotate(9 159 87)">
          <path d="M103 43L149 41L212 42L214 139L105 141Z" fill="var(--card)" stroke="currentColor" strokeWidth="1.4" />
          <path d="M104 44L109 45L111 116L208 130L211 135L106 139Z" opacity=".11" />
          <Twig transform="translate(146 46) rotate(17) scale(.42)" />
          <g fill="none" stroke="currentColor" strokeWidth="1.8" opacity=".48">
            <path d="M121 74Q133 72 146 73M152 73Q165 73 189 72M119 84Q135 82 171 83M177 83L195 82M120 94Q134 91 142 93L153 92M162 93L182 92M125 103L177 102" />
          </g>
        </g>

        {/* Uneven edges and transparent washes on the folded envelope. */}
        <path d="M84 87L158 135L236 87L235 164L86 166Z" fill="var(--secondary)" stroke="currentColor" strokeWidth="1.5" />
        <path d="M85 89L158 136L235 89L234 163L89 165Z" opacity=".22" />
        <path d="M87 95Q92 143 89 158L148 130L116 112Z" opacity=".15" />
        <path d="M235 164L169 119Q160 112 150 119L86 166Q149 164 235 164Z" fill="var(--secondary)" stroke="currentColor" strokeWidth="1.35" />
        <path d="M88 165Q132 161 158 161T230 162L169 119Q159 111 150 120Z" opacity=".12" />
        <path d="M95 159L132 133M172 122L221 155M88 94L114 110M208 109L233 93" fill="none" stroke="var(--card)" strokeWidth="2" opacity=".68" />
        <path d="M89 167Q163 168 235 165" stroke="currentColor" opacity=".42" fill="none" />

        {/* A leaf pressed into the seal. */}
        <path d="M159 113C166 112 175 118 173 126C176 135 166 142 157 141C147 142 142 131 145 124C144 119 152 112 159 113Z" />
        <circle cx="159" cy="127" r="10.5" stroke="var(--card)" fill="none" opacity=".53" />
        <path d="M155 132C151 125 157 124 165 120C164 128 164 135 155 132Z" fill="var(--card)" />
        <path d="M154 133L161 126" stroke="currentColor" fill="none" />
      </g>
    </svg>
  );
}

/** The stem keeps its exact progress width. Only the tip sprouts leaves. */
export function ProfileProgress({ percent }: { percent: number }) {
  return (
    <div className="my-2 h-1 rounded-full bg-muted" aria-hidden>
      <div className="relative h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${percent}%` }}>
        {percent > 0 && (
          <svg className="ink-edge absolute right-0 top-1/2 h-5 w-6 -translate-y-1/2 translate-x-2 text-primary" fill="currentColor" viewBox="0 0 24 20">
            <path d="M15 11Q5 10 3 1Q14 1 15 11M13 10Q18 2 23 4Q23 10 13 10" />
            <path d="M15 10Q8 10 4 19Q12 20 15 10" opacity=".7" />
          </svg>
        )}
      </div>
    </div>
  );
}

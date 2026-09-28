import { CaveBackdrop } from "./cave-backdrop";

const VARIANTS = ["cave", "map", "mountains-aven"] as const;
const BACKGROUNDS = [
  "bg-[radial-gradient(ellipse_at_75%_25%,#596747,#354030_45%,#222b21)]",
  "bg-[radial-gradient(ellipse_at_30%_65%,#68704a,#454d35_50%,#293126)]",
  "bg-[radial-gradient(ellipse_at_65%_20%,#58716a,#354943_50%,#22332e)]",
] as const;

/** Numără doar intrările fără fotografie, inclusiv după încărcarea unei pagini noi. */
export function getPlaceholderIndices<T>(entries: T[], coverFor: (entry: T) => unknown) {
  let nextIndex = 0;
  return entries.map((entry) => (coverFor(entry) ? -1 : nextIndex++));
}

export function CardPlaceholder({ index }: { index: number }) {
  const variantIndex = ((index % VARIANTS.length) + VARIANTS.length) % VARIANTS.length;
  const variant = VARIANTS[variantIndex];

  return (
    <div aria-hidden="true" data-card-placeholder={variant} className={`pointer-events-none absolute inset-0 overflow-hidden ${BACKGROUNDS[variantIndex]}`}>
      {variant === "cave" ? (
        <CaveBackdrop bats className="inset-0 size-full text-[#dce1b7] opacity-45" />
      ) : (
        <svg viewBox="0 0 480 360" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" className="absolute inset-0 size-full text-[#e0e5c4] opacity-45">
          {variant === "map" ? (
            <>
              <g opacity=".75">
                <path d="M-30 238C39 267 57 168 127 153S184 40 276 31S418 49 456 119S530 154 513 234S431 332 350 337S220 280 165 307S45 367-30 345" />
                <path d="M-20 271C41 289 81 203 138 183S214 67 279 58S404 75 427 132S497 174 480 228S421 302 351 309S243 257 181 279S74 341-20 318" />
                <path d="M113 238C100 204 157 206 180 174S218 93 280 86S378 100 398 147S457 189 449 225S401 282 354 280S273 235 219 247S133 279 113 238Z" />
                <path d="M168 215C155 188 205 186 218 150S243 115 283 112S356 125 371 161S424 203 416 225S374 253 349 250S286 213 253 221S180 243 168 215Z" />
                <path d="M216 188C204 167 250 164 261 145S319 133 341 166S387 203 382 220S349 226 328 214S290 190 265 197S228 214 216 188Z" />
                <path d="M264 172C266 156 308 156 320 177S350 199 339 207S308 185 293 186S260 186 264 172Z" />
              </g>
              <path strokeDasharray="4 7" d="M32 316C84 283 110 297 155 258S202 245 232 208S267 182 302 175" />
              <g fill="currentColor" stroke="none"><circle cx="32" cy="316" r="3" /><circle cx="155" cy="258" r="3" /></g>
              <circle cx="302" cy="175" r="6" /><circle cx="302" cy="175" r="13" opacity=".4" />
              <path d="M60 47V95M36 71H84M60 47L55 58M60 47L65 58" />
              <path opacity=".45" d="M42 71L60 53L78 71L60 89Z" />
            </>
          ) : (
            <>
              <path d="M-20 164L58 95L89 121L156 54L195 107L228 80L277 136L344 69L382 109L419 88L500 161" />
              <path opacity=".65" d="M106 105L156 54L149 102L169 93L195 107M300 110L344 69L338 106L354 98L382 109M22 128L58 95L62 127L76 116" />
              <path opacity=".4" d="M-20 197L43 150L99 183L154 143L197 166M282 173L340 142L396 184L436 158L500 191" />
              <path d="M-20 218C66 201 120 218 185 195L207 164L224 186L218 230L232 249L225 278L244 303L260 285L255 253L275 229L268 188L282 173C350 207 406 196 500 222" />
              <path opacity=".55" d="M-20 245C65 228 120 247 192 225M286 225C364 236 415 219 500 245M-20 274C72 251 125 275 196 255M286 258C364 273 426 248 500 271M-20 306C71 284 142 304 207 289M280 295C369 307 426 280 500 300M-20 333C85 310 160 342 244 330S411 310 500 329" />
              <path strokeDasharray="3 5" d="M242 170V282" />
              <circle cx="242" cy="166" r="4" />
              <path d="M234 283H250M239 290L242 294L245 290" />
              <path opacity=".5" d="M76 200L91 194M359 207L379 211M113 284L133 286" />
            </>
          )}
        </svg>
      )}
    </div>
  );
}

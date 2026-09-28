import { cn } from "@/lib/utils";

type CaveBackdropProps = {
  variant?: "ceiling" | "floor" | "cavern";
  bats?: boolean;
  className?: string;
};

/** Contururi decorative de rocă; culoarea și intensitatea se stabilesc local. */
export function CaveBackdrop({ variant = "cavern", bats = false, className }: CaveBackdropProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={variant === "floor" ? "0 200 480 160" : "0 0 480 360"}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("pointer-events-none absolute select-none", className)}
    >
      {variant !== "floor" ? (
        <g>
          <path d="M-20 56C28 62 54 44 81 50C88 67 84 94 92 108C100 94 101 68 108 55C139 62 151 74 177 73C184 111 177 146 187 173C203 143 199 103 207 78C224 75 242 72 261 77C268 93 265 112 274 131C284 116 284 93 291 83C319 91 346 112 365 109C373 143 367 184 379 213C394 186 393 140 402 118C429 128 455 147 500 140" />
          <path opacity=".65" d="M-20 35C30 42 58 25 87 31S141 56 182 53S230 50 268 56S327 91 377 87S439 126 500 120" />
          <path opacity=".4" d="M-20 15C26 24 58 7 95 13S149 37 187 34S232 30 272 37S327 70 380 67S444 107 500 101" />
          <path opacity=".65" d="M186 83C191 111 184 136 187 151M377 121C381 148 375 170 379 190M92 62L92 87M275 89L273 111" />
          <path opacity=".4" d="M316 67L330 72M415 98L437 107M126 31L145 37" />
        </g>
      ) : null}
      {variant !== "ceiling" ? (
        <g>
          <path d="M-20 327C48 338 92 313 124 312C134 289 126 264 140 241C153 265 151 291 162 310C192 319 223 306 244 301C254 279 247 243 261 219C275 247 269 283 283 302C310 306 341 301 360 306C370 291 366 273 377 262C387 278 383 294 393 311C430 328 462 309 500 313" />
          <path opacity=".65" d="M-20 346C51 356 93 330 138 333S215 326 262 323S332 319 377 329S444 332 500 335" />
          <path opacity=".4" d="M-20 364C54 372 97 349 142 352S217 344 265 341S335 338 381 348S448 351 500 353" />
          <path opacity=".65" d="M140 263C144 279 141 291 146 301M262 240C265 259 258 278 264 293M377 281L379 298" />
          <path opacity=".4" d="M66 327L87 321M315 310L331 309M406 325L422 328" />
        </g>
      ) : null}
      {bats ? (
        <g strokeWidth="1.1" opacity=".7">
          <path transform="translate(309 187) rotate(-12)" d="M-18 3Q-10-6-3 0L0-4L3 0Q10-6 18 3Q11 2 8 8Q3 5 0 10Q-3 5-8 8Q-11 2-18 3Z" />
          <path transform="translate(433 244) rotate(16) scale(.6)" d="M-18 3Q-10-6-3 0L0-4L3 0Q10-6 18 3Q11 2 8 8Q3 5 0 10Q-3 5-8 8Q-11 2-18 3Z" />
        </g>
      ) : null}
    </svg>
  );
}

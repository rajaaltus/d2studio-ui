/**
 * A Christmas hat for the wordmark's last letter, the same drawing pro and the
 * icons site wear: red cap flopped to the right, white fur brim and bobble.
 * Drawn upright, then tipped onto the "o".
 *
 * Absolutely placed, so it takes no space and the wordmark does not move. Its
 * offsets are for the wordmark drawn 15px tall, and the parent has to be
 * `relative`. It reaches about 7px above the wordmark and past its right end,
 * so any box that clips the wordmark needs that much room.
 */
export function SantaHat() {
  // Pale fur vanishes on a light ground, so it takes a hairline there. The
  // stroke is painted under the fill, which leaves only its outer half.
  const fur =
    "fill-neutral-50 stroke-neutral-400 [paint-order:stroke] [stroke-width:1.6] dark:stroke-none";
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 28"
      className="pointer-events-none absolute top-[-5.5px] left-[85.5px] h-[12.25px] w-[14px] max-w-none origin-[37%_88%] rotate-[16deg] overflow-visible"
    >
      <path
        fill="oklch(0.532 0.143 19.2)"
        d="M3.6 20C4.4 10 9.4 3 16 3c7 0 11.4 5.6 12 13.5l-3.2.3c-.4-3.2-1.7-4.9-3.1-4.6-1.2.3-1.3 3.3-1.2 7.8Z"
      />
      {/* The fold where the tip flops over, and the cap's shaded side. */}
      <path
        fill="oklch(0.431 0.117 17.2)"
        d="M13.5 3.3C20 4 23.5 8 24.8 16.8l3.2-.3C27.4 8.6 23 3 16 3c-.9 0-1.7.1-2.5.3ZM17 20c-.2-5 .8-9.3 4.7-7.8-1.2.3-1.3 3.3-1.2 7.8Z"
      />
      <circle cx={26.6} cy={18.6} r={3.1} className={fur} />
      <path
        className={fur}
        d="M3.7 18.2c.9-1 2.3-.9 3-.2.8-.9 2.3-.9 3-.1.8-.8 2.3-.8 3 0 .8-.8 2.3-.7 3 .1.8-.7 2.2-.6 2.9.2 1.3-.6 2.9.1 3.1 1.5 1.1.9 1 2.5.1 3.2-.1 1.3-1.5 2-2.6 1.5-.8.9-2.2.9-2.9.2-.8.8-2.2.8-3 .1-.8.7-2.2.7-3 0-.8.7-2.2.6-2.9-.2-1 .7-2.5.4-3-.6-1.4.1-2.5-1.1-2.2-2.4-.9-1.1-.3-2.9 1.5-3.3Z"
      />
    </svg>
  );
}

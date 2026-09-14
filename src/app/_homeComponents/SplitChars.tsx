import { cn } from "@/lib/utils";

type SplitCharsProps = {
  text: string;
  className?: string;
  charClassName?: string;
};

export function SplitChars({ text, className, charClassName }: SplitCharsProps) {
  const words = text.split(" ");

  return words.map((word, wordIndex) => (
    <span
      key={`${word}-${wordIndex}`}
      className={cn("inline-block whitespace-nowrap", className)}
      data-word={word}
    >
      {Array.from(word).map((char, charIndex) => (
        <span
          key={`${char}-${charIndex}`}
          className={cn("char inline-block will-change-[opacity,transform]", charClassName)}
        >
          {char}
        </span>
      ))}
      {wordIndex < words.length - 1 ? (
        <span className="char inline-block">&nbsp;</span>
      ) : null}
    </span>
  ));
}

import type { HighlightedMaskTextProps } from "@/types";

const MASK_SPLIT_REGEX = /(\*{1,6}\d{4})/g;
const MASK_MATCH_REGEX = /^\*{1,6}\d{4}$/;

/**
 * Highlights standalone account mask tokens (e.g. *1234, **5678) in bold lemon green.
 */
export function HighlightedMaskText({ text }: HighlightedMaskTextProps) {
  const segments: Array<{ key: string; value: string; isMask: boolean }> = [];
  let offset = 0;

  for (const part of text.split(MASK_SPLIT_REGEX)) {
    if (part.length > 0) {
      segments.push({
        key: `${offset}-${part}`,
        value: part,
        isMask: MASK_MATCH_REGEX.test(part),
      });
      offset += part.length;
    }
  }

  return (
    <>
      {segments.map((seg) =>
        seg.isMask ? (
          <span key={seg.key} className="font-mono font-bold text-lime-600">
            {seg.value}
          </span>
        ) : (
          seg.value
        ),
      )}
    </>
  );
}

// Props for typing area.
type TypingAreaProps = {
  sentence: string;
  typedText: string;
  disabled?: boolean;
  onTypedTextChange: (value: string) => void;
};

// Displays the sentence and the typing input.
export function TypingArea({
  sentence,
  typedText,
  disabled = false,
  onTypedTextChange,
}: TypingAreaProps) {
  return (
    <section className="rounded-md border p-4">
      <h2 className="text-lg font-semibold">Type This Sentence</h2>
      <p className="mt-2 rounded bg-gray-100 p-3">{sentence}</p>
      <textarea
        className="mt-3 min-h-28 w-full rounded border p-3"
        value={typedText}
        disabled={disabled}
        onChange={(event) => onTypedTextChange(event.target.value)}
        placeholder="Start typing..."
      />
    </section>
  );
}

import { useEffect } from "react";

const code = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];
export function useKonamiCode(onSuccess: () => void) {
  useEffect(() => {
    let sequence: string[] = [];
    const listen = (event: KeyboardEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest("input, textarea, [contenteditable]")
      )
        return;
      sequence = [...sequence, event.key].slice(-code.length);
      if (
        sequence.length === code.length &&
        sequence.every((key, i) => key === code[i])
      ) {
        sequence = [];
        onSuccess();
      }
    };
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, [onSuccess]);
}

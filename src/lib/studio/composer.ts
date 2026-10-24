import type { KeyboardEvent } from "react";

// Enter sends; Shift+Enter remains a newline. Never submit an IME candidate.
export function composerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>, send: () => void) {
  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
  event.preventDefault();
  if (!event.repeat) send();
}

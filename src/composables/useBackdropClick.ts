export function useBackdropClick(close: () => void) {
  let pressedPointer: number | null = null
  let releasedOnBackdrop = false

  function onPointerDown(event: PointerEvent): void {
    if (!event.isPrimary) return
    pressedPointer = event.button === 0 && event.target === event.currentTarget ? event.pointerId : null
    releasedOnBackdrop = false
  }

  function onPointerUp(event: PointerEvent): void {
    if (event.pointerId !== pressedPointer) return
    pressedPointer = null
    releasedOnBackdrop = event.target === event.currentTarget
  }

  function onPointerCancel(event: PointerEvent): void {
    if (event.pointerId === pressedPointer) pressedPointer = null
  }

  function onClick(event: MouseEvent): void {
    // The click alone can target the backdrop after a drag out of the dialog.
    const shouldClose = event.detail === 0 || releasedOnBackdrop
    releasedOnBackdrop = false
    if (shouldClose) close()
  }

  return { onPointerDown, onPointerUp, onPointerCancel, onClick }
}

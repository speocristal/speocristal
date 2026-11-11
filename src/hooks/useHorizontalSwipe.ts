import { useRef, type PointerEventHandler } from "react";

type HorizontalSwipeOptions = {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  threshold?: number;
};

export function useHorizontalSwipe({
  onSwipeLeft,
  onSwipeRight,
  threshold = 50,
}: HorizontalSwipeOptions) {
  const start = useRef<{ x: number; y: number; pointerId: number } | null>(null);

  const onPointerDown: PointerEventHandler<HTMLElement> = (event) => {
    if (event.pointerType === "mouse") return;

    start.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const finishSwipe: PointerEventHandler<HTMLElement> = (event) => {
    const gesture = start.current;
    start.current = null;

    if (!gesture || gesture.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - gesture.x;
    const deltaY = event.clientY - gesture.y;

    if (Math.abs(deltaX) < threshold || Math.abs(deltaX) <= Math.abs(deltaY)) return;

    if (deltaX < 0) {
      onSwipeLeft();
    } else {
      onSwipeRight();
    }
  };

  const cancelSwipe: PointerEventHandler<HTMLElement> = () => {
    start.current = null;
  };

  return {
    onPointerDown,
    onPointerUp: finishSwipe,
    onPointerCancel: cancelSwipe,
  };
}

import { useRef, useCallback, useEffect } from 'react';

interface UseClickWheelProps {
  onRotate: (direction: 'clockwise' | 'counterclockwise', delta: number) => void;
  sensitivity?: number;
}

export const useClickWheel = ({ onRotate, sensitivity = 5 }: UseClickWheelProps) => {
  const wheelRef = useRef<HTMLDivElement>(null);
  const isPressed = useRef(false);
  const lastAngle = useRef<number | null>(null);
  const accumulatedDelta = useRef(0);

  const calculateAngle = useCallback((clientX: number, clientY: number) => {
    const rect = wheelRef.current?.getBoundingClientRect();
    if (!rect) return 0;

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    return Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
  }, []);

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!isPressed.current) return;

      const currentAngle = calculateAngle(clientX, clientY);

      if (lastAngle.current !== null) {
        let delta = currentAngle - lastAngle.current;

        // Normalize delta to handle crossing 180/-180 boundary
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;

        accumulatedDelta.current += delta;

        // Trigger event when accumulated delta exceeds threshold
        if (Math.abs(accumulatedDelta.current) >= sensitivity) {
          const direction = accumulatedDelta.current > 0 ? 'clockwise' : 'counterclockwise';
          onRotate(direction, Math.abs(accumulatedDelta.current));
          accumulatedDelta.current = 0;
        }
      }

      lastAngle.current = currentAngle;
    },
    [calculateAngle, onRotate, sensitivity]
  );

  const handleMouseDown = useCallback((e: MouseEvent) => {
    // Only trigger if clicking on the wheel ring (not center button)
    const target = e.target as HTMLElement;
    if (target.closest('.click-wheel-center')) return;

    isPressed.current = true;
    lastAngle.current = calculateAngle(e.clientX, e.clientY);
    accumulatedDelta.current = 0;
  }, [calculateAngle]);

  const handleMouseUp = useCallback(() => {
    isPressed.current = false;
    lastAngle.current = null;
    accumulatedDelta.current = 0;
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      handleMove(e.clientX, e.clientY);
    },
    [handleMove]
  );

  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.click-wheel-center')) return;

      const touch = e.touches[0];
      isPressed.current = true;
      lastAngle.current = calculateAngle(touch.clientX, touch.clientY);
      accumulatedDelta.current = 0;
    },
    [calculateAngle]
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      const touch = e.touches[0];
      handleMove(touch.clientX, touch.clientY);
    },
    [handleMove]
  );

  const handleTouchEnd = useCallback(() => {
    isPressed.current = false;
    lastAngle.current = null;
    accumulatedDelta.current = 0;
  }, []);

  useEffect(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;

    wheel.addEventListener('mousedown', handleMouseDown);
    wheel.addEventListener('touchstart', handleTouchStart, { passive: true });

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      wheel.removeEventListener('mousedown', handleMouseDown);
      wheel.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleMouseDown, handleMouseUp, handleMouseMove, handleTouchStart, handleTouchMove, handleTouchEnd]);

  return { wheelRef };
};

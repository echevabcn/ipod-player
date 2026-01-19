import { useClickWheel } from '../../hooks/useClickWheel';
import './ClickWheel.css';

interface ClickWheelProps {
  onRotate: (direction: 'clockwise' | 'counterclockwise', delta: number) => void;
  onCenterClick: () => void;
}

export const ClickWheel: React.FC<ClickWheelProps> = ({
  onRotate,
  onCenterClick,
}) => {
  const { wheelRef } = useClickWheel({ onRotate, sensitivity: 8 });

  return (
    <div className="click-wheel" ref={wheelRef}>
      <span className="wheel-label top">MENU</span>
      <span className="wheel-label left">◀◀</span>
      <span className="wheel-label right">▶▶</span>
      <span className="wheel-label bottom">❚❚</span>
      <button
        className="click-wheel-center"
        onClick={onCenterClick}
        title="Select / Play"
      />
    </div>
  );
};

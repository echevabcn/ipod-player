import './TouchButtons.css';

interface TouchButtonsProps {
  onPrevious: () => void;
  onMenu: () => void;
  onPlayPause: () => void;
  onNext: () => void;
  isPlaying: boolean;
}

export const TouchButtons: React.FC<TouchButtonsProps> = ({
  onPrevious,
  onMenu,
  onPlayPause,
  onNext,
  isPlaying,
}) => {
  return (
    <div className="touch-buttons">
      <button className="touch-button" onClick={onPrevious} title="Previous">
        |◀◀
      </button>
      <button className="touch-button" onClick={onMenu} title="Menu">
        MENU
      </button>
      <button className="touch-button" onClick={onPlayPause} title="Play/Pause">
        {isPlaying ? '❚❚' : '▶'}
      </button>
      <button className="touch-button" onClick={onNext} title="Next">
        ▶▶|
      </button>
    </div>
  );
};

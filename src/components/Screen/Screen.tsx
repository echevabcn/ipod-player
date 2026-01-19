import { useState, useRef, useEffect } from 'react';
import type { ScreenView, PlayerStatus } from '../../types';
import { formatTime } from '../../utils/formatTime';
import './Screen.css';

interface ScreenProps {
  view: ScreenView;
  playerStatus: PlayerStatus;
  title: string;
  currentTime: number;
  duration: number;
  volume: number;
  onUrlSubmit: (url: string) => void;
  onViewChange: (view: ScreenView) => void;
}

export const Screen: React.FC<ScreenProps> = ({
  view,
  playerStatus,
  title,
  currentTime,
  duration,
  volume,
  onUrlSubmit,
  onViewChange,
}) => {
  const [inputUrl, setInputUrl] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (view === 'input' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [view]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputUrl.trim()) {
      onUrlSubmit(inputUrl.trim());
      setInputUrl('');
      onViewChange('nowPlaying');
    }
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const getStatusIcon = () => {
    switch (playerStatus) {
      case 'playing':
        return '▶';
      case 'paused':
        return '❚❚';
      case 'buffering':
        return '◌';
      default:
        return '■';
    }
  };

  return (
    <div className="screen">
      <div className="screen-content">
        {view === 'input' ? (
          <div className="input-view">
            <div className="screen-header">iPod</div>
            <form onSubmit={handleSubmit} className="url-form">
              <label className="url-label">YouTube URL:</label>
              <input
                ref={inputRef}
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="Paste link..."
                className="url-input"
              />
              <button type="submit" className="url-submit">
                ▶ Load
              </button>
            </form>
          </div>
        ) : (
          <div className="now-playing-view">
            <div className="screen-header">Now Playing</div>
            <div className="track-title">
              <span className="marquee">{title || 'No track loaded'}</span>
            </div>
            <div className="progress-container">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="time-display">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
            <div className="player-info">
              <span className="status-icon">{getStatusIcon()}</span>
              <span className="volume-display">Vol: {Math.round(volume)}%</span>
            </div>
          </div>
        )}
      </div>
      <div className="screen-scanlines" />
    </div>
  );
};

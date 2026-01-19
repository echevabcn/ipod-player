import { useState, useCallback } from 'react';
import { Screen } from '../Screen/Screen';
import { TouchButtons } from '../TouchButtons/TouchButtons';
import { ClickWheel } from '../ClickWheel/ClickWheel';
import { YouTubePlayer } from '../YouTubePlayer/YouTubePlayer';
import { useYouTubePlayer } from '../../hooks/useYouTubePlayer';
import { extractVideoId } from '../../utils/youtube';
import type { ScreenView } from '../../types';
import './IPod.css';

export const IPod: React.FC = () => {
  const [currentView, setCurrentView] = useState<ScreenView>('input');

  const {
    playerStatus,
    currentTime,
    duration,
    volume,
    videoTitle,
    isReady,
    loadVideo,
    togglePlayPause,
    seekTo,
    setVolume,
    setPlayer,
    handleStateChange,
  } = useYouTubePlayer();

  const handleUrlSubmit = useCallback(
    (url: string) => {
      const videoId = extractVideoId(url);
      if (videoId && isReady) {
        loadVideo(videoId);
        setCurrentView('nowPlaying');
      }
    },
    [isReady, loadVideo]
  );

  const handleWheelRotate = useCallback(
    (direction: 'clockwise' | 'counterclockwise', delta: number) => {
      const volumeChange = direction === 'clockwise' ? 3 : -3;
      const newVolume = Math.max(0, Math.min(100, volume + volumeChange * (delta / 5)));
      setVolume(newVolume);
    },
    [volume, setVolume]
  );

  const handleCenterClick = useCallback(() => {
    if (currentView === 'nowPlaying') {
      togglePlayPause();
    }
  }, [currentView, togglePlayPause]);

  const handleMenu = useCallback(() => {
    setCurrentView(currentView === 'input' ? 'nowPlaying' : 'input');
  }, [currentView]);

  const handlePlayPause = useCallback(() => {
    togglePlayPause();
  }, [togglePlayPause]);

  const handlePrevious = useCallback(() => {
    const newTime = Math.max(0, currentTime - 10);
    seekTo(newTime);
  }, [currentTime, seekTo]);

  const handleNext = useCallback(() => {
    const newTime = Math.min(duration, currentTime + 10);
    seekTo(newTime);
  }, [currentTime, duration, seekTo]);

  return (
    <div className="ipod-container">
      <div className="ipod-body">
        <div className="ipod-shine" />
        <Screen
          view={currentView}
          playerStatus={playerStatus}
          title={videoTitle}
          currentTime={currentTime}
          duration={duration}
          volume={volume}
          onUrlSubmit={handleUrlSubmit}
          onViewChange={setCurrentView}
        />
        <TouchButtons
          onPrevious={handlePrevious}
          onMenu={handleMenu}
          onPlayPause={handlePlayPause}
          onNext={handleNext}
          isPlaying={playerStatus === 'playing'}
        />
        <ClickWheel
          onRotate={handleWheelRotate}
          onCenterClick={handleCenterClick}
        />
      </div>
      <YouTubePlayer
        onReady={setPlayer}
        onStateChange={handleStateChange}
      />
    </div>
  );
};

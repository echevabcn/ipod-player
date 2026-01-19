import { useState, useCallback, useEffect, useRef } from 'react';
import type { PlayerStatus } from '../types';
import { fetchVideoTitle } from '../utils/youtube';

interface UseYouTubePlayerReturn {
  player: YT.Player | null;
  playerStatus: PlayerStatus;
  currentTime: number;
  duration: number;
  volume: number;
  videoTitle: string;
  isReady: boolean;
  loadVideo: (videoId: string) => void;
  play: () => void;
  pause: () => void;
  togglePlayPause: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
  setPlayer: (player: YT.Player) => void;
  handleStateChange: (state: number) => void;
}

export const useYouTubePlayer = (): UseYouTubePlayerReturn => {
  const [player, setPlayerState] = useState<YT.Player | null>(null);
  const [playerStatus, setPlayerStatus] = useState<PlayerStatus>('unstarted');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(50);
  const [videoTitle, setVideoTitle] = useState('');
  const [isReady, setIsReady] = useState(false);
  const intervalRef = useRef<number | null>(null);

  const setPlayer = useCallback((p: YT.Player) => {
    setPlayerState(p);
    setIsReady(true);
  }, []);

  const handleStateChange = useCallback((state: number) => {
    switch (state) {
      case -1:
        setPlayerStatus('unstarted');
        break;
      case 0:
        setPlayerStatus('ended');
        break;
      case 1:
        setPlayerStatus('playing');
        break;
      case 2:
        setPlayerStatus('paused');
        break;
      case 3:
        setPlayerStatus('buffering');
        break;
      default:
        break;
    }
  }, []);

  const loadVideo = useCallback(async (videoId: string) => {
    if (player) {
      player.loadVideoById(videoId);
      const title = await fetchVideoTitle(videoId);
      setVideoTitle(title);
    }
  }, [player]);

  const play = useCallback(() => {
    player?.playVideo();
  }, [player]);

  const pause = useCallback(() => {
    player?.pauseVideo();
  }, [player]);

  const togglePlayPause = useCallback(() => {
    if (playerStatus === 'playing') {
      pause();
    } else {
      play();
    }
  }, [playerStatus, play, pause]);

  const seekTo = useCallback((seconds: number) => {
    player?.seekTo(seconds, true);
  }, [player]);

  const setVolume = useCallback((vol: number) => {
    const clampedVol = Math.max(0, Math.min(100, vol));
    player?.setVolume(clampedVol);
    setVolumeState(clampedVol);
  }, [player]);

  // Polling for current time and duration
  useEffect(() => {
    if (player && playerStatus === 'playing') {
      intervalRef.current = window.setInterval(() => {
        setCurrentTime(player.getCurrentTime() || 0);
        setDuration(player.getDuration() || 0);
      }, 500);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [player, playerStatus]);

  // Update duration when video loads
  useEffect(() => {
    if (player && (playerStatus === 'paused' || playerStatus === 'buffering')) {
      setDuration(player.getDuration() || 0);
      setCurrentTime(player.getCurrentTime() || 0);
    }
  }, [player, playerStatus]);

  return {
    player,
    playerStatus,
    currentTime,
    duration,
    volume,
    videoTitle,
    isReady,
    loadVideo,
    play,
    pause,
    togglePlayPause,
    seekTo,
    setVolume,
    setPlayer,
    handleStateChange,
  };
};

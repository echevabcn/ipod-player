import { useEffect, useRef } from 'react';

interface YouTubePlayerProps {
  onReady: (player: YT.Player) => void;
  onStateChange: (state: number) => void;
}

export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  onReady,
  onStateChange,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);
  const isInitialized = useRef(false);

  useEffect(() => {
    if (isInitialized.current) return;
    isInitialized.current = true;

    const initPlayer = () => {
      if (containerRef.current && !playerRef.current) {
        playerRef.current = new window.YT.Player(containerRef.current, {
          width: 200,
          height: 200,
          playerVars: {
            autoplay: 0,
            controls: 0,
            enablejsapi: 1,
            origin: window.location.origin,
            modestbranding: 1,
            rel: 0,
          },
          events: {
            onReady: (event) => {
              onReady(event.target);
            },
            onStateChange: (event) => {
              onStateChange(event.data);
            },
          },
        });
      }
    };

    // Load YouTube IFrame API if not already loaded
    if (!window.YT) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.body.appendChild(script);

      window.onYouTubeIframeAPIReady = initPlayer;
    } else if (window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [onReady, onStateChange]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        left: '-9999px',
        width: '200px',
        height: '200px',
        pointerEvents: 'none',
      }}
    />
  );
};

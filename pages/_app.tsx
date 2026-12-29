import '../styles/globals.css';
import 'leaflet/dist/leaflet.css'; // Add this line for Leaflet CSS
import type { AppProps } from 'next/app';
import dynamic from 'next/dynamic';
import { useEffect, useContext } from 'react';
import { ThemeContext, ThemeProvider } from '../contexts/ThemeContext';
import { LoadingProvider, useLoading } from '../contexts/LoadingContext';
import loadingStyles from '../styles/LoadingIndicator.module.css';

const WebSocketProvider = dynamic(() => import('../contexts/WebSocketContext').then(mod => mod.WebSocketProvider), {
  ssr: false,
});

const LoadingIndicator = () => {
  const { isLoading } = useLoading();
  const { language } = useContext(ThemeContext);
  if (!isLoading) return null;

  return (
    <div className={loadingStyles.loadingIndicator}>
      {language === 'ko' ? '불러오는 중...' : '読み込み中...'}
    </div>
  );
};

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider>
      <LoadingProvider>
        <WebSocketProvider>
          <Component {...pageProps} />
          <AudioTtsUnlocker />
        </WebSocketProvider>
        <LoadingIndicator />
      </LoadingProvider>
    </ThemeProvider>
  );
}

export default MyApp;

const AudioTtsUnlocker = () => {
  useEffect(() => {
    let unlocked = false;
    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      try {
        const audio = new Audio('/notification.mp3');
        audio.volume = 0.001;
        audio.play().then(() => {
          setTimeout(() => {
            try { audio.pause(); audio.currentTime = 0; } catch {}
          }, 60);
        }).catch(() => {});
      } catch {}
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(' ');
          u.volume = 0;
          u.lang = 'ja-JP';
          window.speechSynthesis.speak(u);
        }
      } catch {}
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
    window.addEventListener('click', unlock);
    window.addEventListener('keydown', unlock);
    window.addEventListener('touchstart', unlock);
    return () => {
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, []);
  return null;
};
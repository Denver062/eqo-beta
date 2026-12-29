import { useContext, useEffect, useState } from 'react';
import { useWebSocket } from '../contexts/WebSocketContext';
import { ThemeContext } from '../contexts/ThemeContext';
import styles from '../styles/WolfxStatus.module.css';

const WolfxStatusWidget = () => {
  const ws = useWebSocket();
  const { language } = useContext(ThemeContext);
  const [showRaw, setShowRaw] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!ws) return null;
  const { wolfxStatus, wolfxJma, wolfxSc, wolfxFj, wolfxCenc } = ws as any;
  const ago = (ts: number | null) => (ts ? Math.max(0, Math.floor((now - ts) / 1000)) : null);
  const jAgo = ago(wolfxStatus.jmaLast);
  const sAgo = ago(wolfxStatus.scLast);
  const fAgo = ago(wolfxStatus.fjLast);
  const cAgo = ago(wolfxStatus.cencLast);
  const fmtMag = (m?: number) => (typeof m === 'number' && isFinite(m) ? m.toFixed(1) : '-');

  return (
    <div className={styles.statusBox}>
      <div className={styles.rawToggle}>
        <label>
          <input type="checkbox" checked={showRaw} onChange={(e) => setShowRaw(e.target.checked)} /> RAW
        </label>
      </div>
      <div className={styles.row}>
        <span className={`${styles.dot} ${wolfxStatus.jmaConnected ? styles.ok : styles.ng}`} />
        <span>JMA</span>
        <span className={styles.dim}>{jAgo !== null ? `${jAgo}s` : '-'}</span>
      </div>
      {wolfxJma && (
        <div className={styles.detail}>
          {`${wolfxJma.Hypocenter}  M${fmtMag(wolfxJma.Magunitude)}  ${language === 'ko' ? '깊이' : '深さ'}${wolfxJma.Depth ?? '-'}  ${language === 'ko' ? '진도' : '震度'}${wolfxJma.MaxIntensity}${wolfxJma.isWarn ? (language === 'ko' ? ' 경보' : ' 警報') : ''}`}
        </div>
      )}
      {showRaw && wolfxJma && (
        <pre className={styles.json}>{JSON.stringify(wolfxJma, null, 2)}</pre>
      )}
      {showRaw && !wolfxJma && (
        <pre className={styles.json}>{JSON.stringify({ status: wolfxStatus.jmaConnected ? 'connected' : 'disconnected', last: wolfxStatus.jmaLast }, null, 2)}</pre>
      )}
      <div className={styles.row}>
        <span className={`${styles.dot} ${wolfxStatus.scConnected ? styles.ok : styles.ng}`} />
        <span>SC</span>
        <span className={styles.dim}>{sAgo !== null ? `${sAgo}s` : '-'}</span>
      </div>
      {wolfxSc && (
        <div className={styles.detail}>
          {`${wolfxSc.HypoCenter}  M${fmtMag(wolfxSc.Magunitude)}  ${language === 'ko' ? '진도' : '震度'}${wolfxSc.MaxIntensity ?? '-'}`}
        </div>
      )}
      {showRaw && wolfxSc && (
        <pre className={styles.json}>{JSON.stringify(wolfxSc, null, 2)}</pre>
      )}
      {showRaw && !wolfxSc && (
        <pre className={styles.json}>{JSON.stringify({ status: wolfxStatus.scConnected ? 'connected' : 'disconnected', last: wolfxStatus.scLast }, null, 2)}</pre>
      )}
      <div className={styles.row}>
        <span className={`${styles.dot} ${wolfxStatus.fjConnected ? styles.ok : styles.ng}`} />
        <span>FJ</span>
        <span className={styles.dim}>{fAgo !== null ? `${fAgo}s` : '-'}</span>
      </div>
      {wolfxFj && (
        <div className={styles.detail}>
          {`${wolfxFj.HypoCenter}  M${fmtMag(wolfxFj.Magunitude)}  ${wolfxFj.isFinal ? (language === 'ko' ? '최종' : '最終') : ''}`}
        </div>
      )}
      {showRaw && wolfxFj && (
        <pre className={styles.json}>{JSON.stringify(wolfxFj, null, 2)}</pre>
      )}
      {showRaw && !wolfxFj && (
        <pre className={styles.json}>{JSON.stringify({ status: wolfxStatus.fjConnected ? 'connected' : 'disconnected', last: wolfxStatus.fjLast }, null, 2)}</pre>
      )}
      <div className={styles.row}>
        <span className={`${styles.dot} ${styles.ok}`} />
        <span>CENC</span>
        <span className={styles.dim}>{cAgo !== null ? `${cAgo}s` : '-'}</span>
      </div>
      {wolfxCenc && (
        <div className={styles.detail}>
          {`${wolfxCenc.HypoCenter}  M${fmtMag(wolfxCenc.Magunitude)}  ${language === 'ko' ? '진도' : '震度'}${wolfxCenc.MaxIntensity ?? '-'}`}
        </div>
      )}
      {showRaw && wolfxCenc && (
        <pre className={styles.json}>{JSON.stringify(wolfxCenc, null, 2)}</pre>
      )}
      {showRaw && !wolfxCenc && (
        <pre className={styles.json}>{JSON.stringify({ status: 'polling', last: wolfxStatus.cencLast }, null, 2)}</pre>
      )}
    </div>
  );
};

export default WolfxStatusWidget;

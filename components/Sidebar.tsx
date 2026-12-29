import React, { useState, useEffect, useContext } from 'react';
import styles from './Sidebar.module.css';
import { Activity, Clock, Moon, Sun, AlertTriangle, MapPin, Zap, Layers, Timer, Target, Navigation, Settings } from 'lucide-react'; // Import icons from lucide-react
import { ThemeContext } from '../contexts/ThemeContext';
import WolfxStatusWidget from './WolfxStatusWidget';
import { EEWData } from '../types/p2pquake';
import type { WolfxJmaEew, WolfxScEew, WolfxCencEew, WolfxFjEew } from '../types/wolfx';

interface Earthquake {
  time: string;
  location: string;
  depth: number;
  magnitude: number;
  intensity: number;
  latitude: number | null;
  longitude: number | null;
  intensityText?: string;
  source?: 'JMA' | 'KMA';
}

interface SidebarProps {
  intensity: number;
  intensityText?: string;
  magnitude: number;
  depth: number;
  location: string;
  tsunamiWarning: 'none' | 'watch' | 'warning' | 'major_warning';
  freeFormComment: string | undefined;
  recentEarthquakes: Earthquake[];
  onEarthquakeClick: (earthquake: Earthquake) => void;
  isTemporaryDisplay: boolean;
  remainingTime: number;
  eewData: EEWData | null; // EEW 데이터 추가
  onEewClose: () => void; // EEW 닫기 함수 추가
  isPewsAvailable?: boolean;
  // Wolfx sources
  wolfxJma?: WolfxJmaEew | null;
  wolfxSc?: WolfxScEew | null;
  wolfxCenc?: WolfxCencEew | null;
  wolfxFj?: WolfxFjEew | null;
}

const Sidebar: React.FC<SidebarProps> = ({
  intensity,
  intensityText,
  magnitude,
  depth,
  location,
  tsunamiWarning,
  freeFormComment,
  recentEarthquakes,
  onEarthquakeClick,
  isTemporaryDisplay,
  remainingTime,
  eewData,
  onEewClose,
  isPewsAvailable = true,
  wolfxJma,
  wolfxSc,
  wolfxCenc,
  wolfxFj,
}) => {
  const { theme, toggleTheme, language, setLanguage } = useContext(ThemeContext);
  const t = (japanese: string, korean: string) => language === 'ko' ? korean : japanese;
  const [time, setTime] = useState<Date | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    setTime(new Date()); // Set initial time on client
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getTsunamiInfo = () => {
    switch (tsunamiWarning) {
      case 'major_warning':
        return { text: t('大津波警報', '대쓰나미 경보'), className: styles.tsunamiWarning_major_warning };
      case 'warning':
        return { text: t('津波警報', '쓰나미 경보'), className: styles.tsunamiWarning_warning };
      case 'watch':
        return { text: t('津波注意報', '쓰나미 주의보'), className: styles.tsunamiWarning_watch };
      default:
        return { text: t('津波の心配なし', '쓰나미 우려 없음'), className: styles.tsunamiWarning_none };
    }
  };

  const getIntensityClassName = (intensityValue: number) => {
    if (intensityValue >= 70) return styles.intensity70;
    if (intensityValue >= 65) return styles.intensity65;
    if (intensityValue >= 60) return styles.intensity60;
    if (intensityValue >= 55) return styles.intensity55;
    if (intensityValue >= 50) return styles.intensity50;
    if (intensityValue >= 40) return styles.intensity40;
    if (intensityValue >= 30) return styles.intensity30;
    if (intensityValue >= 20) return styles.intensity20;
    if (intensityValue >= 10) return styles.intensity10;
    return '';
  };

  const convertIntensityToString = (intensityValue: number, isRecent: boolean = false): string => {
    if (intensityValue < 0) {
      return isRecent ? '?' : t('情報なし', '정보 없음');
    }
    switch (intensityValue) {
      case 10: return '1';
      case 20: return '2';
      case 30: return '3';
      case 40: return '4';
      case 45: return '5-';
      case 50: return '5+';
      case 55: return '6-';
      case 60: return '6+';
      case 70: return '7';
      default: return '?';
    }
  };

  const convertWolfxIntensityToDisplay = (maxIntensity: string): { display: string; classValue: number } => {
    switch (maxIntensity) {
      case '1': return { display: '1', classValue: 10 };
      case '2': return { display: '2', classValue: 20 };
      case '3': return { display: '3', classValue: 30 };
      case '4': return { display: '4', classValue: 40 };
      case '5弱': case '5-': return { display: t('5弱', '5약'), classValue: 45 };
      case '5強': case '5+': return { display: t('5強', '5강'), classValue: 50 };
      case '6弱': case '6-': return { display: t('6弱', '6약'), classValue: 55 };
      case '6強': case '6+': return { display: t('6強', '6강'), classValue: 60 };
      case '7': return { display: '7', classValue: 70 };
      default: return { display: maxIntensity, classValue: 20 }; // default to 2
    }
  };

  const getMagnitudeClassName = (magnitudeValue: number) => {
    if (magnitudeValue >= 7.0) return styles.magnitude_major;
    if (magnitudeValue >= 5.0) return styles.magnitude_moderate;
    if (magnitudeValue >= 3.0) return styles.magnitude_light;
    return styles.magnitude_minor;
  };

  const getDepthClassName = (depthValue: number) => {
    if (depthValue > 0 && depthValue <= 10) return styles.depth_very_shallow;
    if (depthValue > 10 && depthValue <= 20) return styles.depth_shallow_mid;
    if (depthValue > 20 && depthValue < 30) return styles.depth_shallow;
    if (depthValue >= 30 && depthValue < 100) return styles.depth_intermediate;
    if (depthValue >= 100) return styles.depth_deep;
    return styles.depth_shallow; // Default or fallback
  };

  

  const isNormal = !location && tsunamiWarning === 'none' && !eewData;

  const normalizeRoman = (text: string): string => {
    const map: Record<string, string> = {
      'Ⅰ': 'I', 'Ⅱ': 'II', 'Ⅲ': 'III', 'Ⅳ': 'IV', 'Ⅴ': 'V', 'Ⅵ': 'VI', 'Ⅶ': 'VII', 'Ⅷ': 'VIII', 'Ⅸ': 'IX', 'Ⅹ': 'X', 'Ⅺ': 'XI', 'Ⅻ': 'XII'
    };
    let s = (text || '').trim().toUpperCase();
    Object.entries(map).forEach(([u, a]) => { s = s.split(u).join(a); });
    // Keep only roman letters I,V,X plus optional '+'
    const m = s.match(/(XII|XI|IX|IV|VIII|VII|VI|V|IV|III|II|I|X)(\+)?/);
    if (!m) return s;
    return (m[1] + (m[2] || '')).trim();
  };

  const getRomanClassName = (roman: string): string => {
    const r = normalizeRoman(roman);
    if (r === 'I') return styles.romanI;
    if (r === 'II') return styles.romanII;
    if (r === 'III') return styles.romanIII;
    if (r === 'IV') return styles.romanIV;
    if (r === 'V') return styles.romanV;
    if (r === 'VI') return styles.romanVI;
    if (r === 'VII') return styles.romanVII;
    if (r === 'IX') return styles.romanIX;
    if (r === 'X+' || r === 'XPLUS') return styles.romanXPlus;
    return '';
  };

  return (
    <aside className={styles.sidebar}>
      <div className={`${styles.header} ${isSettingsOpen ? styles.headerRounded : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(prev => !prev)}
            className={styles.settingsButton}
            aria-label={t('設定', '설정')}
            aria-expanded={isSettingsOpen}
            title={t('設定', '설정')}
          >
            <Settings size={20} />
          </button>
          <span /* style={{ color: isPewsAvailable ? undefined : 'red' }} */>UTC+9</span>
        </div>
        <div className={styles.headerRight}>
          {time && (
            <span /* style={{ color: isPewsAvailable ? undefined : 'red' }} */>
              {time.getFullYear()}/{String(time.getMonth() + 1).padStart(2, '0')}/{String(time.getDate()).padStart(2, '0')} {time.toLocaleTimeString(language === 'ko' ? 'ko-KR' : 'ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })}
            </span>
          )}
        </div>
      </div>

      {!isSettingsOpen && (eewData ? (
        <div className={styles.infoBlock}> {/* Reusing infoBlock style for EEW */} 
          <h3 className={styles.eewTitle}>
            <AlertTriangle size={20} color="red" /> {t('緊急地震速報', '긴급 지진 속보')}
          </h3>
          <div className={styles.eewDetails}>
            <p><strong>{t('発生時刻:', '발생 시각:')}</strong> {new Date(eewData.time).toLocaleString(language === 'ko' ? 'ko-KR' : 'ja-JP')}</p>
            <p><strong>{t('震源地:', '진앙:')}</strong> {eewData.region_name}</p>
            <p><strong>{t('マグニチュード:', '규모:')}</strong> {eewData.magnitude}</p>
            <p><strong>{t('予想最大震度:', '예상 최대 진도:')}</strong> <span className={getIntensityClassName(parseInt(eewData.forecast_max_intensity) * 10)}>{convertIntensityToString(parseInt(eewData.forecast_max_intensity) * 10)}</span></p>
            {eewData.is_training && <p className={styles.trainingMessage}>{t('※これは訓練です', '※훈련 정보입니다')}</p>}
          </div>
          
          {eewData.regions && eewData.regions.length > 0 && (
            <div className={styles.eewRegionsSection}>
              <h4>{t('主要観測点', '주요 관측 지점')}</h4>
              <ul className={styles.eewRegionsList}>
                {eewData.regions.map((region, index) => (
                  <li key={index} className={styles.eewRegionItem}>
                    <span>{region.name}</span>
                    <span className={getIntensityClassName(parseInt(region.forecast_intensity) * 10)}>{convertIntensityToString(parseInt(region.forecast_intensity) * 10)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button onClick={onEewClose} className={styles.eewCloseButton}>{t('閉じる', '닫기')}</button>
        </div>
      ) : wolfxJma ? (
        <div className={`${styles.infoBlock} ${wolfxJma.isCancel ? styles.eewCancelled : ''} ${wolfxJma.isWarn ? styles.eewWarningPulse : ''}`}>
          <h3 className={`${styles.eewTitle} ${styles.titleRow}`}>
            <AlertTriangle size={20} color="red" /> {t('緊急地震速報', '긴급 지진 속보')}
            {wolfxJma.WarnArea && wolfxJma.WarnArea[0]?.Type === 'Warning' && <span className={styles.typeChip}>{t('警報', '경보')}</span>}
            {wolfxJma.isWarn && <span className={styles.alarmChip}>{t('アラーム', '알림')}</span>}
            {wolfxJma.isFinal && <span className={styles.eewTitleBadge}>{t('最終報', '최종보')}</span>}
            {wolfxJma.isTraining && <span className={styles.trainingBadge}>{t('訓練', '훈련')}</span>}
          </h3>
          <div className={styles.timestamp}>
            <Clock size={16} />
            {wolfxJma.AnnouncedTime}
          </div>
          <div className={styles.location}>{wolfxJma.Hypocenter}</div>

          <div className={styles.mainDetails}>
            {(() => {
              const intensityInfo = convertWolfxIntensityToDisplay(wolfxJma.MaxIntensity);
              return (
                <div className={`${styles.intensity} ${getIntensityClassName(intensityInfo.classValue)}`}>
                  <div className={styles.intensityTitle}>{t('最大震度', '최대 진도')}</div>
                  <div className={styles.intensityValue}>{intensityInfo.display}</div>
                </div>
              );
            })()}
            <div className={`${styles.magnitude} ${getMagnitudeClassName(wolfxJma.Magunitude)}`}>
              <div className={styles.magnitudeTitle}>{t('規模', '규모')}</div>
              <div>M {wolfxJma.Magunitude}</div>
            </div>
            <div className={`${styles.depth} ${getDepthClassName(wolfxJma.Depth)}`}>
              <div className={styles.depthTitle}>{t('深さ', '깊이')}</div>
              <div className={styles.depthValue}>{wolfxJma.Depth}km</div>
            </div>
          </div>

          {(() => {
            const tokyoAliases = ['東京都', '東京', '東京地方', '関東', '関東地方'];
            const tokyoWarn = (wolfxJma.WarnArea || []).find(a => tokyoAliases.some(alias => a.Chiiki.includes(alias)));
            if (!tokyoWarn) return null;
            return (
              <div className={styles.eewDetails}>
                <p>
                  <Target size={16} /> <strong>{t('東京都 到達:', '도쿄 도달:')}</strong> {tokyoWarn.Arrive ? t('到達', '도달') : t('未到達', '미도달')}{tokyoWarn.Time ? `（${tokyoWarn.Time}）` : ''}
                </p>
              </div>
            );
          })()}

          {wolfxJma.isTraining && (
            <div className={styles.trainingMessage}>{t('※これは訓練/テストです。', '※훈련/테스트 정보입니다.')}</div>
          )}
          {wolfxJma.isCancel && (
            <div className={styles.cancelledText}>{t('取消報です。', '취소 정보입니다.')}</div>
          )}
          
          <div className={`${styles.tsunamiRibbon} ${wolfxJma.isWarn ? styles.tsunamiRibbonWarning : ''}`}>
            {t('津波の心配なし', '쓰나미 우려 없음')}
          </div>
        </div>
      ) : wolfxSc ? (
        <div className={styles.infoBlock}>
          <h3 className={styles.eewTitle}><AlertTriangle size={20} color="orange" /> {t('四川 预警', '쓰촨 지진 조기경보')}</h3>
          <div className={styles.eewDetails}>
            <p><strong>{t('发报:', '발표 시각:')}</strong> {wolfxSc.ReportTime}</p>
            <p><strong>{t('震中:', '진앙:')}</strong> {wolfxSc.HypoCenter}</p>
            <p><strong>{t('规模:', '규모:')}</strong> {wolfxSc.Magunitude}</p>
            <p><strong>{t('最大烈度:', '최대 진도:')}</strong> {wolfxSc.MaxIntensity}</p>
          </div>
        </div>
      ) : wolfxFj ? (
        <div className={styles.infoBlock}>
          <h3 className={styles.eewTitle}><AlertTriangle size={20} color="orange" /> {t('福建 预警', '푸젠 지진 조기경보')}</h3>
          <div className={styles.eewDetails}>
            <p><strong>{t('发报:', '발표 시각:')}</strong> {wolfxFj.ReportTime}</p>
            <p><strong>{t('震中:', '진앙:')}</strong> {wolfxFj.HypoCenter}</p>
            <p><strong>{t('规模:', '규모:')}</strong> {wolfxFj.Magunitude}</p>
            <p><strong>{t('终报:', '최종 보:')}</strong> {wolfxFj.isFinal ? t('是', '예') : t('否', '아니요')}</p>
          </div>
        </div>
      ) : wolfxCenc ? (
        <div className={styles.infoBlock}>
          <h3 className={styles.eewTitle}><AlertTriangle size={20} color="orange" /> {t('CENC 预警', 'CENC 지진 조기경보')}</h3>
          <div className={styles.eewDetails}>
            <p><strong>{t('发报:', '발표 시각:')}</strong> {wolfxCenc.ReportTime}</p>
            <p><strong>{t('震中:', '진앙:')}</strong> {wolfxCenc.HypoCenter}</p>
            <p><strong>{t('规模:', '규모:')}</strong> {wolfxCenc.Magunitude}</p>
            <p><strong>{t('最大烈度:', '최대 진도:')}</strong> {wolfxCenc.MaxIntensity}</p>
          </div>
        </div>
      ) : isNormal ? (
        <div className={styles.normalState}>
          <div>{t('現在特にお知らせはありません', '현재 특별한 알림이 없습니다')}</div>
        </div>
      ) : (
        <div className={styles.infoBlock}>
          <h3>
            <Activity size={20} /> {/* Earthquake Icon */}
            {t('地震情報', '지진 정보')}
          </h3>
          <div className={styles.timestamp}>
            <Clock size={16} /> {/* Time Icon */}
            {isTemporaryDisplay && (
              <span className={styles.temporaryMessage}>
                ({t('一時表示: ', '임시 표시: ')}{remainingTime}{t('秒後に戻ります', '초 후 복구')})
              </span>
            )}
            {(function(){
              // Prefer timestamp of current displayed event when available
              const eventTime = recentEarthquakes && recentEarthquakes.length > 0 ? recentEarthquakes.find(eq => eq.location === location)?.time : undefined;
              const base = eventTime || (recentEarthquakes[0]?.time);
              return base ? `${new Date(base).toLocaleDateString(language === 'ko' ? 'ko-KR' : 'ja-JP', { year: 'numeric', month: '2-digit', day: '2-digit' })} ${new Date(base).toLocaleTimeString(language === 'ko' ? 'ko-KR' : 'ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })}` : t('N/A', '정보 없음');
            })()}
          </div>
          <div className={styles.location}>{location}</div>

          <div className={styles.mainDetails}>
            {(() => {
              const hasRoman = !!intensityText && intensityText.trim().length > 0;
              const roman = hasRoman ? normalizeRoman(intensityText as string) : '';
              const romanCls = hasRoman ? getRomanClassName(roman) : '';
              const boxClass = hasRoman
                ? `${styles.intensity} ${romanCls}`
                : `${styles.intensity} ${intensity < 0 ? styles.noInfoBox : getIntensityClassName(intensity)}`;
              const valueClass = hasRoman ? styles.intensityValue : `${styles.intensityValue} ${intensity < 0 ? styles.noInfoText : ''}`;
              const value = hasRoman ? roman : (intensity < 0 ? t('情報なし', '정보 없음') : convertIntensityToString(intensity));
              return (
                <div className={boxClass}>
                  <div className={styles.intensityTitle}>{t('最大震度', '최대 진도')}</div>
                  <div className={valueClass}>{value}</div>
                </div>
              );
            })()}
            <div className={`${styles.magnitude} ${magnitude < 0 ? styles.noInfoBox : getMagnitudeClassName(magnitude)}`}>
              <div className={styles.magnitudeTitle}>{t('規模', '규모')}</div>
              <div className={magnitude < 0 ? styles.noInfoText : ''}>{magnitude < 0 ? t('情報なし', '정보 없음') : `M ${magnitude.toFixed(1)}`}</div>
            </div>
            <div className={`${styles.depth} ${depth < 0 ? styles.noInfoBox : getDepthClassName(depth)}`}>
              <div className={styles.depthTitle}>{t('深さ', '깊이')}</div>
              <div className={`${styles.depthValue} ${depth < 0 ? styles.noInfoText : ''}`}>{depth < 0 ? t('情報なし', '정보 없음') : `${depth}km`}</div>
            </div>
          </div>

          {(() => {
            // Show tsunami ribbon only when current displayed data is JMA
            const isJapan = !intensityText && intensity >= 0; // heuristic: JMA entries use numeric intensity; KMA uses intensityText
            if (!isJapan) return null;
            return (
              <div className={`${styles.tsunamiInfo} ${getTsunamiInfo().className}`}>
                {getTsunamiInfo().text}
              </div>
            );
          })()}
          {freeFormComment && (
            <div className={styles.freeFormComment}>
              <strong>{t('特記事項および伝達事項', '특이 사항 및 전달 사항')}</strong>
              <p>{freeFormComment}</p>
            </div>
          )}
        </div>
      ))}

      {eewData && (
        <div className={styles.simplifiedEarthquakeInfo}> {/* New style for simplified info */} 
          <h4>{t('現在の地震情報 (簡略)', '현재 지진 정보 (간략)')}</h4>
          <p>{t('震源:', '진앙:')} {location}</p>
          <p>{t('規模:', '규모:')} M{magnitude.toFixed(1)}</p>
          <p>{t('最大震度:', '최대 진도:')} <span className={getIntensityClassName(intensity)}>{convertIntensityToString(intensity)}</span></p>
        </div>
      )}

      {!isSettingsOpen && (
      <div className={styles.recentEarthquakesSection}>
        <h3 className={styles.recentEarthquakesTitle}>
          <Activity size={20} /> {/* Recent Earthquakes Icon */}
          {t('最近の地震', '최근 지진')}
        </h3>
        <div className={styles.earthquakeList}>
          {recentEarthquakes.map((eq, index) => (
            <div key={index} className={styles.earthquakeItem} onClick={() => onEarthquakeClick(eq)}>
              <div className={styles.itemLeft}>
                <div className={styles.itemLocation}>{eq.location}</div>
                <div className={styles.itemDetails}>
                  {new Date(eq.time).toLocaleDateString(language === 'ko' ? 'ko-KR' : 'ja-JP', { month: 'numeric', day: 'numeric' })} {new Date(eq.time).toLocaleTimeString(language === 'ko' ? 'ko-KR' : 'ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })}・M{eq.magnitude.toFixed(1)}・{eq.depth}km
                </div>
              </div>
              {(() => {
                if (eq.intensityText) {
                  const raw = normalizeRoman(eq.intensityText);
                  const cls = getRomanClassName(raw);
                  return (
                    <div className={`${styles.itemRight} ${cls}`}>{raw}</div>
                  );
                }
                return (
                  <div className={`${styles.itemRight} ${getIntensityClassName(eq.intensity)}`}>{convertIntensityToString(eq.intensity, true)}</div>
                );
              })()}
            </div>
          ))}
        </div>
      </div>
      )}

      {isSettingsOpen && (
        <section className={styles.settingsPanel} aria-label={t('設定', '설정')}>
          <h3 className={styles.settingsTitle}>{t('設定', '설정')}</h3>
          <div className={styles.settingRow}>
            <div>
              <div className={styles.settingName}>{t('ダークモード', '다크 모드')}</div>
              <div className={styles.settingDescription}>{t('画面テーマを切り替えます。', '화면 테마를 전환합니다.')}</div>
            </div>
            <button
              type="button"
              className={styles.themeToggleButton}
              onClick={toggleTheme}
              aria-label={theme === 'light' ? t('ダークモードをオン', '다크 모드 켜기') : t('ダークモードをオフ', '다크 모드 끄기')}
              aria-pressed={theme === 'dark'}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              {theme === 'light' ? t('オン', '켜기') : t('オフ', '끄기')}
            </button>
          </div>
          <div className={styles.settingRow}>
            <div>
              <div className={styles.settingName}>{t('言語', '언어')}</div>
              <div className={styles.settingDescription}>{t('表示言語を選択します。', '표시 언어를 선택합니다.')}</div>
            </div>
            <div className={styles.languageOptions}>
              <button
                type="button"
                className={`${styles.themeToggleButton} ${language === 'ja' ? styles.languageOptionActive : ''}`}
                onClick={() => setLanguage('ja')}
                aria-pressed={language === 'ja'}
              >日本語</button>
              <button
                type="button"
                className={`${styles.themeToggleButton} ${language === 'ko' ? styles.languageOptionActive : ''}`}
                onClick={() => setLanguage('ko')}
                aria-pressed={language === 'ko'}
              >한국어</button>
            </div>
          </div>
          <WolfxStatusWidget />
        </section>
      )}
    </aside>
  );
};

export default Sidebar;

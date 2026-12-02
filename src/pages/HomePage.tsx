// =============================================
// 主頁：揀場景同難度（Level），然後開始玩
// =============================================
import { getQuestions, levelNames, sceneNames } from '../data/loadQuestions'
import type { ViewMode } from '../scenes/SceneStage'
import type { Level, Scene } from '../types/question'

interface HomePageProps {
  selectedScene: Scene
  selectedLevel: Level
  viewMode: ViewMode
  onSelectScene: (scene: Scene) => void
  onSelectLevel: (level: Level) => void
  onChangeViewMode: (mode: ViewMode) => void
  onStart: () => void
  onOpenPrint: () => void
}

// 場景清單同簡單說明（方便家長同小朋友揀）
const SCENE_OPTIONS: { id: Scene; icon: string; desc: string; colorClass: string }[] = [
  {
    id: 'small_parking',
    icon: '🚗',
    desc: '藍、黃、粉紅、綠四個細停車場',
    colorClass: 'scene-blue',
  },
  {
    id: 'orange_parking',
    icon: '🅿️',
    desc: '10 個車位（2 行 × 5 個）',
    colorClass: 'scene-orange',
  },
  {
    id: 'elevator',
    icon: '🛗',
    desc: '地下（0 樓）至 10 樓',
    colorClass: 'scene-purple',
  },
]

const LEVELS: Level[] = [1, 2, 3]

export function HomePage({
  selectedScene,
  selectedLevel,
  viewMode,
  onSelectScene,
  onSelectLevel,
  onChangeViewMode,
  onStart,
  onOpenPrint,
}: HomePageProps) {
  // 睇吓而家揀咗嘅場景 + Level 有幾多條題目
  const questionCount = getQuestions(selectedScene, selectedLevel).length

  return (
    <main className="home-page">
      <header className="home-header">
        <h1 className="home-title">停車場 + 升降機</h1>
        <p className="home-subtitle">10 以內加減數學遊戲</p>
      </header>

      {/* 第一步：揀場景 */}
      <section className="home-section" aria-label="揀場景">
        <h2 className="section-label">1. 揀場景</h2>
        <div className="scene-grid">
          {SCENE_OPTIONS.map((item) => {
            const isSelected = selectedScene === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`choice-card ${item.colorClass} ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelectScene(item.id)}
              >
                <span className="choice-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="choice-title">{sceneNames[item.id]}</span>
                <span className="choice-desc">{item.desc}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 第二步：揀難度 */}
      <section className="home-section" aria-label="揀難度">
        <h2 className="section-label">2. 揀難度</h2>
        <div className="level-grid">
          {LEVELS.map((lv) => {
            const isSelected = selectedLevel === lv
            const count = getQuestions(selectedScene, lv).length
            return (
              <button
                key={lv}
                type="button"
                className={`level-btn ${isSelected ? 'is-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => onSelectLevel(lv)}
              >
                <span className="level-num">Level {lv}</span>
                <span className="level-desc">{levelNames[lv]}</span>
                <span className="level-count">{count} 題</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* 畫面模式：3D 積木風 / 2D 平面模式開關 */}
      <div className="home-mode-bar">
        <span className="home-mode-label">畫面模式：</span>
        <div className="mode-switch mode-switch-lg" role="group" aria-label="畫面模式">
          <button
            type="button"
            className={`mode-btn ${viewMode === '3d' ? 'is-active' : ''}`}
            aria-pressed={viewMode === '3d'}
            onClick={() => onChangeViewMode('3d')}
          >
            3D 積木風
          </button>
          <button
            type="button"
            className={`mode-btn ${viewMode === '2d' ? 'is-active' : ''}`}
            aria-pressed={viewMode === '2d'}
            onClick={() => onChangeViewMode('2d')}
          >
            2D 模式
          </button>
        </div>
      </div>

      {/* 開始玩大按鈕 + 列印任務咭入口 */}
      <div className="home-start-wrap">
        <button
          type="button"
          className="big-btn btn-start"
          disabled={questionCount === 0}
          onClick={onStart}
        >
          {questionCount > 0 ? '開始玩！' : '呢組暫時未有題目'}
        </button>

        <button
          type="button"
          className="big-btn btn-secondary btn-print-entry"
          onClick={onOpenPrint}
        >
          🖨️ 列印任務咭
        </button>
      </div>
    </main>
  )
}

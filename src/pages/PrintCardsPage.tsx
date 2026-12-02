// =============================================
// 列印任務咭頁面
// - 可揀場景同 Level
// - A4 紙一頁 8 張咭（2 欄 × 4 行）
// - 正面：題號 + 題目
// - 背面：題號 + 答案 + 算式（大字）；涉及地下嘅升降機題目加「（地下 = 0 樓）」
// - 背面自動左右鏡像，方便雙面列印（長邊翻頁）時正面背面對齊
// =============================================
import { useState } from 'react'
import { allQuestions, levelNames, sceneNames } from '../data/loadQuestions'
import type { Level, Question, Scene } from '../types/question'

interface PrintCardsPageProps {
  onBackHome: () => void
}

type SceneFilter = Scene | 'all'
type LevelFilter = Level | 'all'

/** 每張 A4 紙排 8 張咭（2 欄 × 4 行） */
const CARDS_PER_SHEET = 8

/** 判斷一條升降機題目係咪涉及「地下 = 0 樓」 */
function involvesGroundFloor(q: Question): boolean {
  if (q.scene !== 'elevator') return false
  if (q.question.includes('地下') || q.question.includes('0 樓')) return true
  if (q.unit === '樓' && (q.answer === 0 || q.setup.floor === 0)) return true
  return false
}

/**
 * 將題目清單每 8 張分成一組（不足 8 張用 null 補齊，確保鏡像對位準確）
 */
function chunkIntoSheets(questions: Question[]): (Question | null)[][] {
  const sheets: (Question | null)[][] = []
  for (let i = 0; i < questions.length; i += CARDS_PER_SHEET) {
    const slice: (Question | null)[] = questions.slice(i, i + CARDS_PER_SHEET)
    while (slice.length < CARDS_PER_SHEET) {
      slice.push(null)
    }
    sheets.push(slice)
  }
  return sheets
}

/**
 * 將一頁 8 張咭（2 欄 × 4 行）左右鏡像對調：
 * 正面：[左, 右]  ->  背面：[右, 左]
 * 咁雙面列印（長邊翻頁）時，每張咭嘅背面就會啱啱好印喺正面後面
 */
function mirrorSheetRows(sheet: (Question | null)[]): (Question | null)[] {
  const mirrored: (Question | null)[] = []
  for (let row = 0; row < sheet.length; row += 2) {
    const left = sheet[row] ?? null
    const right = sheet[row + 1] ?? null
    mirrored.push(right, left)
  }
  return mirrored
}

export function PrintCardsPage({ onBackHome }: PrintCardsPageProps) {
  const [sceneFilter, setSceneFilter] = useState<SceneFilter>('all')
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all')

  // 按篩選條件揀出要列印嘅題目
  const filteredQuestions = allQuestions.filter((q) => {
    const matchScene = sceneFilter === 'all' || q.scene === sceneFilter
    const matchLevel = levelFilter === 'all' || q.level === levelFilter
    return matchScene && matchLevel
  })

  const sheets = chunkIntoSheets(filteredQuestions)

  return (
    <main className="print-page">
      {/* 控制面板：列印時會自動隱藏（no-print） */}
      <section className="print-controls no-print" aria-label="列印設定">
        <div className="print-controls-top">
          <button type="button" className="back-btn" onClick={onBackHome}>
            ← 返主頁
          </button>
          <h1 className="print-title">列印任務咭（A4 一頁 8 張）</h1>
          <button
            type="button"
            className="print-action-btn"
            disabled={filteredQuestions.length === 0}
            onClick={() => window.print()}
          >
            🖨️ 立即列印
          </button>
        </div>

        {/* 篩選場景 */}
        <div className="filter-row">
          <span className="filter-label">揀場景：</span>
          <div className="filter-pills">
            <button
              type="button"
              className={`filter-pill ${sceneFilter === 'all' ? 'is-selected' : ''}`}
              onClick={() => setSceneFilter('all')}
            >
              全部場景
            </button>
            {(['small_parking', 'orange_parking', 'elevator'] as Scene[]).map((s) => (
              <button
                key={s}
                type="button"
                className={`filter-pill ${sceneFilter === s ? 'is-selected' : ''}`}
                onClick={() => setSceneFilter(s)}
              >
                {sceneNames[s]}
              </button>
            ))}
          </div>
        </div>

        {/* 篩選難度 */}
        <div className="filter-row">
          <span className="filter-label">揀難度：</span>
          <div className="filter-pills">
            <button
              type="button"
              className={`filter-pill ${levelFilter === 'all' ? 'is-selected' : ''}`}
              onClick={() => setLevelFilter('all')}
            >
              全部 Level
            </button>
            {([1, 2, 3] as Level[]).map((lv) => (
              <button
                key={lv}
                type="button"
                className={`filter-pill ${levelFilter === lv ? 'is-selected' : ''}`}
                onClick={() => setLevelFilter(lv)}
              >
                Level {lv}（{levelNames[lv]}）
              </button>
            ))}
          </div>
        </div>

        {/* 統計同雙面列印提示 */}
        <div className="print-tip-box">
          <p className="print-summary-text">
            已揀 <strong>{filteredQuestions.length}</strong> 張任務咭，共{' '}
            <strong>{sheets.length}</strong> 組正反面（列印共{' '}
            <strong>{sheets.length * 2}</strong> 頁 A4）。
          </p>
          <p className="print-guide-text">
            雙面列印貼士：列印設定揀「A4 直向」、「雙面列印：長邊翻頁」，並開啟「背景圖形」。背面已經自動左右鏡像，直接印就會對齊。
          </p>
        </div>
      </section>

      {/* 如果冇符合條件嘅題目 */}
      {sheets.length === 0 ? (
        <div className="print-empty no-print">呢個篩選暫時未有題目。</div>
      ) : (
        <div className="print-sheets-container">
          {sheets.map((frontSlots, sheetIdx) => {
            const backSlots = mirrorSheetRows(frontSlots)
            const sheetNum = sheetIdx + 1

            return (
              <div key={sheetIdx} className="print-pair">
                {/* ===== 正面（題目） ===== */}
                <div className="sheet-preview-label no-print">
                  第 {sheetNum} 組 — 正面（題目）
                </div>
                <section className="print-sheet" aria-label={`第 ${sheetNum} 組正面`}>
                  <div className="cards-grid">
                    {frontSlots.map((q, slotIdx) => (
                      <div
                        key={slotIdx}
                        className={`task-card task-card-front ${q ? `card-scene-${q.scene}` : 'is-empty-slot'}`}
                      >
                        {q && (
                          <>
                            <div className="task-card-header">
                              <span className="task-card-id">{q.id}</span>
                              <span className="task-card-meta">
                                {sceneNames[q.scene]} · L{q.level}
                              </span>
                            </div>
                            <p className="task-card-question">{q.question}</p>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {/* ===== 背面（答案 + 算式，已左右鏡像） ===== */}
                <div className="sheet-preview-label no-print">
                  第 {sheetNum} 組 — 背面（答案與算式，已左右鏡像）
                </div>
                <section className="print-sheet" aria-label={`第 ${sheetNum} 組背面`}>
                  <div className="cards-grid">
                    {backSlots.map((q, slotIdx) => (
                      <div
                        key={slotIdx}
                        className={`task-card task-card-back ${q ? `card-scene-${q.scene}` : 'is-empty-slot'}`}
                      >
                        {q && (
                          <>
                            <div className="task-card-header">
                              <span className="task-card-id">{q.id}</span>
                              <span className="task-card-back-tag">答案</span>
                            </div>
                            <div className="task-card-answer-block">
                              <div className="task-card-answer">
                                答案：{q.answer} {q.unit}
                              </div>
                              <div className="task-card-formula">{q.formula}</div>
                              {involvesGroundFloor(q) && (
                                <div className="task-card-ground-note">
                                  （地下 = 0 樓）
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}

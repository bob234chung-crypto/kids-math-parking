// =============================================
// 遊戲頁：顯示題目、2D 動畫畫面、0–10 大數字按鈕同反饋
// =============================================
import { useState } from 'react'
import { NumberPad } from '../components/NumberPad'
import { RoundSummary } from '../components/RoundSummary'
import { SceneStage, type ViewMode } from '../scenes/SceneStage'
import { getQuestions, levelNames, sceneNames } from '../data/loadQuestions'
import type { Level, Scene } from '../types/question'

interface GamePageProps {
  scene: Scene
  level: Level
  viewMode: ViewMode
  onChangeViewMode: (mode: ViewMode) => void
  onBackHome: () => void
}

/** 每幾題顯示一次總結 */
const ROUND_SIZE = 5

/** 答啱時嘅廣東話鼓勵字句 */
const PRAISE_WORDS = [
  '好叻呀！',
  '答啱喇！',
  '你好醒呀！',
  '做得好好！',
  '好棒呀！',
]

export function GamePage({
  scene,
  level,
  viewMode,
  onChangeViewMode,
  onBackHome,
}: GamePageProps) {
  // 拎出今次要玩嘅題目清單
  const questions = getQuestions(scene, level)

  // 目前做到第幾條（由 0 開始數）
  const [index, setIndex] = useState(0)
  // 今條題目已經撳錯咗邊啲數字
  const [wrongNumbers, setWrongNumbers] = useState<number[]>([])
  // 今條題目答啱未
  const [isCorrect, setIsCorrect] = useState(false)
  // 答啱時顯示嘅鼓勵說話
  const [praise, setPraise] = useState('')
  // 今輪（每 5 題一輪）已經完成幾多題、得咗幾多粒星
  const [roundCount, setRoundCount] = useState(0)
  const [roundStars, setRoundStars] = useState(0)
  // 成個遊戲一共得咗幾多粒星（顯示喺右上角）
  const [totalStars, setTotalStars] = useState(0)
  // 係咪要顯示總結畫面
  const [showSummary, setShowSummary] = useState(false)

  // 萬一呢組冇題目，顯示提示同返主頁按鈕
  if (questions.length === 0) {
    return (
      <main className="game-page">
        <div className="question-card">
          <p className="question-text">呢個場景暫時未有題目。</p>
          <button type="button" className="big-btn btn-secondary" onClick={onBackHome}>
            返主頁
          </button>
        </div>
      </main>
    )
  }

  const currentQuestion = questions[index]
  const wrongCount = wrongNumbers.length

  // 計今輪總共會有幾多題（最多 5 題，如果剩低唔夠 5 題就計剩低嘅）
  const roundStartIndex = index - roundCount
  const roundTarget = Math.min(ROUND_SIZE, questions.length - roundStartIndex)
  const currentInRound = roundCount + 1

  /** 小朋友撳咗一個數字 */
  function handleSelectNumber(num: number) {
    if (isCorrect) return

    if (num === currentQuestion.answer) {
      // 答啱！
      setIsCorrect(true)
      const word = PRAISE_WORDS[index % PRAISE_WORDS.length]
      setPraise(word)
      setRoundStars((s) => s + 1)
      setTotalStars((s) => s + 1)
    } else {
      // 答錯，記低呢個數字唔好再撳
      if (!wrongNumbers.includes(num)) {
        setWrongNumbers((prev) => [...prev, num])
      }
    }
  }

  /** 去下一題（或者夠 5 題 / 做完晒就去總結） */
  function handleNext() {
    const finishedInRound = roundCount + 1
    const isLastQuestion = index + 1 >= questions.length

    setRoundCount(finishedInRound)

    if (finishedInRound >= ROUND_SIZE || isLastQuestion) {
      setShowSummary(true)
    } else {
      // 準備下一題，清空今題狀態
      setIndex((i) => i + 1)
      setWrongNumbers([])
      setIsCorrect(false)
      setPraise('')
    }
  }

  /** 喺總結頁撳「繼續玩下一輪」或「再玩一次」 */
  function handleContinueFromSummary() {
    const hasMore = index + 1 < questions.length
    setShowSummary(false)
    setRoundCount(0)
    setRoundStars(0)
    setWrongNumbers([])
    setIsCorrect(false)
    setPraise('')

    if (hasMore) {
      setIndex((i) => i + 1)
    } else {
      // 全部做完晒，由第一題重新玩過
      setIndex(0)
      setTotalStars(0)
    }
  }

  // 判斷今題完咗之後會唔會出總結，用嚟改按鈕文字
  const willFinishRound = roundCount + 1 >= ROUND_SIZE || index + 1 >= questions.length

  return (
    <main className="game-page">
      {/* 頂部導覽列：返主頁、場景名、進度、星星數 */}
      <header className="game-topbar">
        <button type="button" className="back-btn" onClick={onBackHome}>
          ← 主頁
        </button>

        <div className="game-badge">
          {sceneNames[scene]} · Level {level}（{levelNames[level]}）
        </div>

        <div className="game-stats">
          {/* 3D / 2D 模式即時切換開關 */}
          <div className="mode-switch" role="group" aria-label="畫面模式切換">
            <button
              type="button"
              className={`mode-btn ${viewMode === '3d' ? 'is-active' : ''}`}
              aria-pressed={viewMode === '3d'}
              onClick={() => onChangeViewMode('3d')}
            >
              3D
            </button>
            <button
              type="button"
              className={`mode-btn ${viewMode === '2d' ? 'is-active' : ''}`}
              aria-pressed={viewMode === '2d'}
              onClick={() => onChangeViewMode('2d')}
            >
              2D
            </button>
          </div>

          {!showSummary && (
            <span className="progress-pill">
              第 {currentInRound} / {roundTarget} 題
            </span>
          )}
          <span className="star-pill" aria-label={`一共得到 ${totalStars} 粒星`}>
            ⭐ {totalStars}
          </span>
        </div>
      </header>

      {/* 如果到咗總結時間，顯示總結畫面；否則顯示題目、動畫畫面同答題區 */}
      {showSummary ? (
        <RoundSummary
          roundTotal={roundCount}
          roundStars={roundStars}
          hasMore={index + 1 < questions.length}
          onContinue={handleContinueFromSummary}
          onBackHome={onBackHome}
        />
      ) : (
        <div className="game-content">
          {/* 題目卡片 */}
          <section className="question-card" aria-label="題目">
            <div className="question-id">題號 {currentQuestion.id}</div>
            <p className="question-text">{currentQuestion.question}</p>
          </section>

          {/* 停車場／升降機 3D 或 2D 畫面同動畫 */}
          <section className="scene-card" aria-label="遊戲畫面">
            <SceneStage
              question={currentQuestion}
              viewMode={viewMode}
              onFallbackTo2D={() => onChangeViewMode('2d')}
            />
          </section>

          {/* 答題區：橫向平板會放喺畫面右邊，直向就排喺畫面下面 */}
          <div className="answer-column">
          {/* 反饋區：答啱出星星同算式；答錯出溫和提示 */}
          {isCorrect && (
            <section className="feedback-box is-correct" aria-live="polite">
              <div className="feedback-celebrate">
                <span className="big-star" aria-hidden="true">
                  ⭐
                </span>
                <span className="praise-text">{praise}</span>
              </div>

              {/* 彈出大字算式 */}
              <div className="formula-popup">{currentQuestion.formula}</div>
              <p className="answer-line">
                答案係 <strong>{currentQuestion.answer}</strong> {currentQuestion.unit}
              </p>

              <button
                type="button"
                className="big-btn btn-next"
                onClick={handleNext}
              >
                {willFinishRound ? '睇今輪成績 ⭐' : '下一題 →'}
              </button>
            </section>
          )}

          {!isCorrect && wrongCount === 1 && (
            <section className="feedback-box is-retry" aria-live="polite">
              <p className="retry-text">再試吓啦！你一定搵到啱嘅數字！</p>
            </section>
          )}

          {!isCorrect && wrongCount >= 2 && (
            <section className="feedback-box is-hint" aria-live="polite">
              <p className="retry-text">再試吓啦！一齊睇吓提示同算式：</p>
              {currentQuestion.hint && (
                <p className="hint-text">💡 {currentQuestion.hint}</p>
              )}
              <div className="formula-popup is-hint-formula">
                {currentQuestion.formula}
              </div>
              <div className="hint-actions">
                <span className="hint-guide">搵到答案就喺下面撳啱嘅數字，或者：</span>
                <button
                  type="button"
                  className="small-next-btn"
                  onClick={handleNext}
                >
                  {willFinishRound ? '睇成績' : '跳去下一題 →'}
                </button>
              </div>
            </section>
          )}

          {/* 0–10 大數字按鈕 */}
          <NumberPad
            onSelect={handleSelectNumber}
            disabled={isCorrect}
            wrongNumbers={wrongNumbers}
            correctNumber={isCorrect ? currentQuestion.answer : null}
          />
          </div>
        </div>
      )}
    </main>
  )
}

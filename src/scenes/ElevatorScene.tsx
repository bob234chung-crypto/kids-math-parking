// =============================================
// 場景三：升降機（0 至 10 樓，地下 = 0 樓）
// 左邊：直立升降機槽（11 層一眼睇晒，升降機順滑上落）
// 右邊：放大顯示升降機入面嘅人仔（方便小朋友數人數）
// =============================================
import { useEffect, useState } from 'react'
import type { Question, Step } from '../types/question'
import { PersonSvg } from './PersonSvg'

interface ElevatorSceneProps {
  question: Question
  onReplay: () => void
}

type PersonStatus = 'inside' | 'entering' | 'leaving'

interface PersonSlot {
  id: number
  status: PersonStatus
}

// 樓層由上至下：10 樓 到 0 樓（地下）
const FLOORS = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
const TOTAL_FLOORS = 11

/** 樓層中文名稱 */
function formatFloor(floor: number): string {
  return floor === 0 ? '地下（0 樓）' : `${floor} 樓`
}

function buildInitialPeople(count: number): PersonSlot[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: idx,
    status: 'inside' as const,
  }))
}

function describeStep(step: Step): string {
  if (step.action === 'up') return `▲ 升降機上 ${step.count} 層`
  if (step.action === 'down') return `▼ 升降機落 ${step.count} 層`
  if (step.action === 'add') return `＋ 入咗 ${step.count} 個人`
  if (step.action === 'remove') return `－ 出咗 ${step.count} 個人`
  return ''
}

export function ElevatorScene({ question, onReplay }: ElevatorSceneProps) {
  const startFloor = question.setup.floor ?? 0
  const startPeople = question.setup.people ?? 0
  const hasAnimation = (question.steps?.length ?? 0) > 0

  const [floor, setFloor] = useState(startFloor)
  // 每次移動嘅時間（毫秒），移動多啲層就行耐少少，睇得更順滑
  const [moveDurationMs, setMoveDurationMs] = useState(600)
  // 顯示緊上定落箭嘴
  const [movingDir, setMovingDir] = useState<'up' | 'down' | null>(null)
  const [people, setPeople] = useState<PersonSlot[]>(() => buildInitialPeople(startPeople))
  const [statusText, setStatusText] = useState(
    hasAnimation
      ? `開始：${formatFloor(startFloor)}`
      : `升降機而家停喺 ${formatFloor(startFloor)}`,
  )
  const [isPlaying, setIsPlaying] = useState(hasAnimation)

  useEffect(() => {
    const steps = question.steps ?? []
    if (steps.length === 0) return

    const timers: number[] = []
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms)
      timers.push(id)
    }

    let curFloor = startFloor
    let curPeople = startPeople
    let nextPersonId = startPeople
    let time = 750

    for (const step of steps) {
      const caption = describeStep(step)

      if (step.action === 'up' || step.action === 'down') {
        const nextFloor =
          step.action === 'up'
            ? Math.min(10, curFloor + step.count)
            : Math.max(0, curFloor - step.count)
        const diff = Math.abs(nextFloor - curFloor)
        // 每層約 300ms，最少 550ms
        const duration = Math.max(550, diff * 300)
        const dir = step.action

        schedule(() => {
          setStatusText(caption)
          setMovingDir(dir)
          setMoveDurationMs(duration)
          setFloor(nextFloor)
        }, time)

        schedule(() => {
          setMovingDir(null)
        }, time + duration)

        curFloor = nextFloor
        time += duration + 450
      } else if (step.action === 'add') {
        const addCount = step.count
        const firstNewId = nextPersonId
        nextPersonId += addCount

        // 人仔行入嚟
        schedule(() => {
          setStatusText(caption)
          setPeople((prev) => [
            ...prev,
            ...Array.from({ length: addCount }, (_, i) => ({
              id: firstNewId + i,
              status: 'entering' as const,
            })),
          ])
        }, time)

        // 企定
        schedule(() => {
          setPeople((prev) =>
            prev.map((p) => (p.status === 'entering' ? { ...p, status: 'inside' } : p)),
          )
        }, time + 650)

        curPeople += addCount
        time += 1150
      } else if (step.action === 'remove') {
        const removeCount = Math.min(curPeople, step.count)
        const remainCount = curPeople - removeCount

        // 最後面嘅人仔行出去
        schedule(() => {
          setStatusText(caption)
          setPeople((prev) =>
            prev.map((p, idx) =>
              idx >= remainCount ? { ...p, status: 'leaving' } : p,
            ),
          )
        }, time)

        // 移除已離開嘅人仔
        schedule(() => {
          setPeople((prev) => prev.filter((p) => p.status !== 'leaving'))
        }, time + 650)

        curPeople = remainCount
        time += 1150
      }
    }

    schedule(() => {
      setStatusText('動畫播完喇！睇吓樓層同升降機入面！')
      setIsPlaying(false)
    }, time)

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [question, startFloor, startPeople])

  // 計算升降機箱喺槽入面嘅垂直位置（0 樓喺 0%，10 樓喺 10/11）
  const cabinBottomPercent = (floor / TOTAL_FLOORS) * 100

  return (
    <div className="scene-wrapper">
      {/* 頂部字幕同重播按鈕 */}
      <div className="scene-toolbar">
        <span className={`scene-status ${isPlaying ? 'is-playing' : ''}`}>
          {statusText}
        </span>
        {hasAnimation && (
          <button type="button" className="replay-btn" onClick={onReplay}>
            ▶ 重播動畫
          </button>
        )}
      </div>

      <div className="elevator-stage">
        {/* 左邊：直立升降機槽（10 樓至 地下 0 樓） */}
        <div className="elevator-shaft-wrap">
          <div className="elevator-shaft-layout">
            {/* 樓層號碼列 */}
            <div className="floor-labels" aria-label="樓層 0 至 10 樓">
              {FLOORS.map((f) => {
                const isCurrent = f === floor
                const isStart = hasAnimation && f === startFloor && startFloor !== floor
                return (
                  <div
                    key={f}
                    className={`floor-label ${isCurrent ? 'is-current' : ''} ${f === 0 ? 'is-ground' : ''}`}
                  >
                    <span>{f === 0 ? '地下 (0)' : `${f} 樓`}</span>
                    {isStart && <span className="start-dot" title="起點">起點</span>}
                  </div>
                )
              })}
            </div>

            {/* 升降機槽 + 識郁嘅升降機箱 */}
            <div className="shaft-track">
              {/* 每層嘅分隔線 */}
              {FLOORS.map((f) => (
                <div
                  key={f}
                  className={`shaft-row ${f === floor ? 'is-current' : ''} ${f === 0 ? 'is-ground' : ''}`}
                />
              ))}

              {/* 郁動嘅升降機箱 */}
              <div
                className="shaft-cabin"
                style={{
                  bottom: `${cabinBottomPercent}%`,
                  transitionDuration: `${moveDurationMs}ms`,
                }}
                aria-label={`升降機而家喺 ${formatFloor(floor)}`}
              >
                <span className="cabin-mini-badge">
                  {movingDir === 'up' ? '▲' : movingDir === 'down' ? '▼' : '🛗'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 右邊：放大版「升降機入面」，方便數人數 */}
        <div className="cabin-interior-card">
          <div className="cabin-interior-header">
            <span className="cabin-title">升降機入面</span>
            <span className="cabin-floor-tag">
              {movingDir === 'up' && '▲ '}
              {movingDir === 'down' && '▼ '}
              {formatFloor(floor)}
            </span>
          </div>

          <div className="cabin-interior-box">
            {people.length === 0 ? (
              <p className="cabin-empty-text">入面冇人</p>
            ) : (
              <div className="people-grid">
                {people.map((person, idx) => (
                  <div key={person.id} className={`person-slot person-${person.status}`}>
                    <PersonSvg colorIndex={idx} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="cabin-ground-note">提提你：地下 = 0 樓</p>
        </div>
      </div>
    </div>
  )
}

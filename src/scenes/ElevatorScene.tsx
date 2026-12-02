// =============================================
// 場景三：升降機（地下至 20 樓，地下 = 0 樓）
// 四張大廈圖已疊成一張，重覆樓層只留一次
// 上面：放大顯示升降機入面嘅人仔（方便小朋友數人數）
// =============================================
import { useEffect, useRef, useState } from 'react'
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

/** 升降機槽喺設計圖入面嘅左右位置 */
const SHAFT = { left: '16.5%', width: '9.3%' }

/** 一般樓層嘅升降機箱高度（相對成張大廈圖） */
const FLOOR_HEIGHT = '3.174%'

/**
 * 每層升降機箱嘅 top。
 * 用疊圖之後嘅像素位置換算，對準粉色槽入面嘅空格。
 * 地下對準正門玻璃門。
 */
const FLOOR_TOP: Record<number, string> = {
  20: '8.5%',
  19: '12.67%',
  18: '16.8%',
  17: '20.91%',
  16: '25.04%',
  15: '29.18%',
  14: '33.28%',
  13: '37.45%',
  12: '41.56%',
  11: '45.6%',
  10: '50.5%',
  9: '54.63%',
  8: '58.77%',
  7: '62.9%',
  6: '67.01%',
  5: '71.11%',
  4: '75.25%',
  3: '79.41%',
  2: '83.49%',
  1: '87.57%',
  0: '93.07%',
}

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
  const [imageReady, setImageReady] = useState(false)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const didFirstScroll = useRef(false)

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

  const shownFloor = Math.min(20, Math.max(0, floor))
  const cabinTop = FLOOR_TOP[shownFloor]
  const cabinHeight = shownFloor === 0 ? '3.757%' : FLOOR_HEIGHT

  // 樓層一變，就將而家嗰層捲到視窗中間
  useEffect(() => {
    const scroller = scrollerRef.current
    const stage = stageRef.current
    if (!scroller || !stage || !imageReady) return
    const topRatio = Number.parseFloat(cabinTop) / 100
    const heightRatio = Number.parseFloat(cabinHeight) / 100
    const cabinY = stage.offsetHeight * topRatio
    const cabinPx = stage.offsetHeight * heightRatio
    const target = cabinY - (scroller.clientHeight - cabinPx) / 2
    scroller.scrollTo({
      top: Math.max(0, target),
      behavior: didFirstScroll.current ? 'smooth' : 'auto',
    })
    didFirstScroll.current = true
  }, [cabinTop, cabinHeight, imageReady])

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

      {/* 人數放大顯示，方便數。大廈圖喺下面，升降機箱會跟樓層郁。 */}
      <div className="cabin-interior-card apt-people-card">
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

      {/* 一張由天台到地下嘅大廈。升降機箱跟住樓層上落。 */}
      <figure className="art-board">
        <figcaption className="art-caption">地下至 20 樓</figcaption>
        <div className="apt-building-scroll" ref={scrollerRef}>
          <div className="art-stage" ref={stageRef}>
            <img
              src="/backgrounds/apt-full.jpg"
              alt="大廈由地下至 20 樓"
              onLoad={() => setImageReady(true)}
            />
            <div
              className="apt-cabin"
              style={{
                left: SHAFT.left,
                width: SHAFT.width,
                top: cabinTop,
                height: cabinHeight,
                transitionDuration: `${moveDurationMs}ms`,
              }}
              aria-label={`升降機而家喺 ${formatFloor(floor)}`}
            >
              <span className="apt-cabin-window">
                {movingDir === 'up' ? '▲' : movingDir === 'down' ? '▼' : '🛗'}
              </span>
              <span className="apt-cabin-floor">{floor === 0 ? '地下' : floor}</span>
            </div>
          </div>
        </div>
      </figure>
    </div>
  )
}

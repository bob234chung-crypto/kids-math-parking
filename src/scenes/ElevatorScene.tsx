// =============================================
// 場景三：升降機（0 至 10 樓，地下 = 0 樓）
// 左邊：直立升降機槽（11 層一眼睇晒，升降機順滑上落）
// 右邊：放大顯示升降機入面嘅人仔（方便小朋友數人數）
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

/** 升降機槽喺設計圖入面嘅左右位置（四張圖都差唔多） */
const SHAFT = { left: '16.5%', width: '9.3%' }

interface FloorSpot {
  top: string
  height: string
}

interface BuildingSection {
  id: string
  src: string
  caption: string
  floors: Record<number, FloorSpot>
}

/**
 * 四張大廈圖，由天台排到地下。
 * 升降機箱只會出現喺而家樓層所屬嗰張圖。
 * 重疊樓層（例如 4–5 樓、16–17 樓）歸較低或者較高嗰張，避免兩部升降機。
 */
const SECTIONS: BuildingSection[] = [
  {
    id: 'a02',
    src: '/backgrounds/apt-a02.jpg',
    caption: '16–20 樓（天台）',
    floors: {
      20: { top: '29.6%', height: '11%' },
      19: { top: '44%', height: '11%' },
      18: { top: '58.3%', height: '11%' },
      17: { top: '72.6%', height: '11%' },
      16: { top: '87%', height: '11%' },
    },
  },
  {
    id: 'a01',
    src: '/backgrounds/apt-a01.jpg',
    caption: '11–15 樓',
    floors: {
      15: { top: '25.5%', height: '11%' },
      14: { top: '39.8%', height: '11%' },
      13: { top: '54.2%', height: '11%' },
      12: { top: '68.5%', height: '11%' },
      11: { top: '82.5%', height: '11%' },
    },
  },
  {
    id: 'b02',
    src: '/backgrounds/apt-b02.jpg',
    caption: '6–10 樓',
    floors: {
      10: { top: '4.2%', height: '11%' },
      9: { top: '18.5%', height: '11%' },
      8: { top: '32.9%', height: '11%' },
      7: { top: '47.2%', height: '11%' },
      6: { top: '61.4%', height: '11%' },
    },
  },
  {
    id: 'b01',
    src: '/backgrounds/apt-b01.jpg',
    caption: '地下–5 樓',
    floors: {
      5: { top: '0%', height: '11%' },
      4: { top: '14.2%', height: '11%' },
      3: { top: '28.6%', height: '11%' },
      2: { top: '42.8%', height: '11%' },
      1: { top: '56.9%', height: '11%' },
      0: { top: '76%', height: '13%' },
    },
  },
]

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

function sectionForFloor(floor: number): BuildingSection {
  if (floor >= 16) return SECTIONS[0]
  if (floor >= 11) return SECTIONS[1]
  if (floor >= 6) return SECTIONS[2]
  return SECTIONS[3]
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
  const activeSectionRef = useRef<HTMLElement>(null)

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

  const activeSection = sectionForFloor(floor)
  const cabinSpot = activeSection.floors[floor]

  // 樓層一變，就將而家嗰張大廈圖捲到畫面中間
  useEffect(() => {
    activeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [floor])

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

      {/* 由天台到地下。而家樓層嗰張圖先顯示升降機箱。 */}
      <div className="art-pair">
        {SECTIONS.map((section) => {
          const isActive = section.id === activeSection.id
          return (
            <figure
              key={section.id}
              className={`art-board ${isActive ? 'is-active-section' : ''}`}
              ref={isActive ? activeSectionRef : undefined}
            >
              <figcaption className="art-caption">{section.caption}</figcaption>
              <div className="art-stage">
                <img src={section.src} alt="" />
                {isActive && cabinSpot && (
                  <div
                    className="apt-cabin"
                    style={{
                      left: SHAFT.left,
                      width: SHAFT.width,
                      top: cabinSpot.top,
                      height: cabinSpot.height,
                      transitionDuration: `${moveDurationMs}ms`,
                    }}
                    aria-label={`升降機而家喺 ${formatFloor(floor)}`}
                  >
                    <span className="apt-cabin-window">
                      {movingDir === 'up' ? '▲' : movingDir === 'down' ? '▼' : '🛗'}
                    </span>
                    <span className="apt-cabin-floor">
                      {floor === 0 ? '地下' : floor}
                    </span>
                  </div>
                )}
              </div>
            </figure>
          )
        })}
      </div>
    </div>
  )
}

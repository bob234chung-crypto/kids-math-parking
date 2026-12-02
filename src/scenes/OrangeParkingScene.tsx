// =============================================
// 場景二：橙色停車場（大停車場，十格框 2 行 × 5 個）
// 車位代號：橙 1–10（上行 1–5，下行 6–10）
// =============================================
import { useEffect, useState } from 'react'
import type { CarColor, Question, Step } from '../types/question'
import { CarSvg } from './CarSvg'

interface OrangeParkingSceneProps {
  question: Question
  onReplay: () => void
}

type SlotStatus = 'empty' | 'parked' | 'entering' | 'leaving'

interface SlotData {
  status: SlotStatus
  color: CarColor
}

const TOTAL_SLOTS = 10
// 只用紅、藍、黃三種車色（唔用橙色）
const CAR_COLORS: CarColor[] = ['red', 'blue', 'yellow']

/**
 * 兩張設計圖各有 5 個直向車位。
 * 上面一張係橙 1–5，下面一張係橙 6–10。
 * 車由下面條馬路駛入車位。
 */
const ORANGE_BOARDS = [
  {
    src: '/backgrounds/orange-top.jpg',
    caption: '橙 1–5',
    startIndex: 0,
    top: '8%',
    height: '36%',
  },
  {
    src: '/backgrounds/orange-bottom.jpg',
    caption: '橙 6–10',
    startIndex: 5,
    top: '6%',
    height: '32%',
  },
]

const ORANGE_LEFTS = ['12%', '28%', '45%', '61%', '78%']

/** 建立開頭（setup）嘅 10 個車位 */
function buildInitialSlots(question: Question): SlotData[] {
  const startCars = question.setup.cars ?? 0
  return Array.from({ length: TOTAL_SLOTS }, (_, idx) => ({
    status: idx < startCars ? 'parked' : 'empty',
    color: CAR_COLORS[idx % CAR_COLORS.length],
  }))
}

function describeStep(step: Step, stepIndex: number, totalSteps: number): string {
  const prefix = totalSteps > 1 ? `第 ${stepIndex + 1} 步：` : ''
  if (step.action === 'add') return `${prefix}泊入 ${step.count} 架車`
  if (step.action === 'remove') return `${prefix}駛走 ${step.count} 架車`
  return ''
}

export function OrangeParkingScene({ question, onReplay }: OrangeParkingSceneProps) {
  const hasAnimation = (question.steps?.length ?? 0) > 0

  const [slots, setSlots] = useState<SlotData[]>(() => buildInitialSlots(question))
  const [statusText, setStatusText] = useState(
    hasAnimation ? '開始狀態' : '細心數吓橙色停車場入面有幾多架車',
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

    let currentCount = question.setup.cars ?? 0
    let time = 750 // 先停 0.75 秒睇開頭狀態

    steps.forEach((step, stepIdx) => {
      const caption = describeStep(step, stepIdx, steps.length)

      if (step.action === 'add') {
        const start = currentCount
        const end = Math.min(TOTAL_SLOTS, currentCount + step.count)

        schedule(() => {
          setStatusText(caption)
          setSlots((prev) =>
            prev.map((slot, idx) =>
              idx >= start && idx < end ? { ...slot, status: 'entering' } : slot,
            ),
          )
        }, time)

        schedule(() => {
          setSlots((prev) =>
            prev.map((slot, idx) =>
              idx >= start && idx < end ? { ...slot, status: 'parked' } : slot,
            ),
          )
        }, time + 750)

        currentCount = end
        time += 1350
      } else if (step.action === 'remove') {
        const start = currentCount
        const end = Math.max(0, currentCount - step.count)

        schedule(() => {
          setStatusText(caption)
          setSlots((prev) =>
            prev.map((slot, idx) =>
              idx >= end && idx < start ? { ...slot, status: 'leaving' } : slot,
            ),
          )
        }, time)

        schedule(() => {
          setSlots((prev) =>
            prev.map((slot, idx) =>
              idx >= end && idx < start ? { ...slot, status: 'empty' } : slot,
            ),
          )
        }, time + 750)

        currentCount = end
        time += 1350
      }
    })

    schedule(() => {
      setStatusText('動畫播完喇！數吓而家有幾多架車？')
      setIsPlaying(false)
    }, time)

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [question])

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

      {/* 設計圖做背景，10 架車分兩張圖疊上去 */}
      <div className="art-pair">
        {ORANGE_BOARDS.map((board) => (
          <figure key={board.src} className="art-board">
            <figcaption className="art-caption">{board.caption}</figcaption>
            <div className="art-stage">
              <img src={board.src} alt="" />
              {ORANGE_LEFTS.map((left, idx) => {
                const slotIndex = board.startIndex + idx
                const slot = slots[slotIndex]
                return (
                  <div
                    key={slotIndex}
                    className="art-bay"
                    style={{ left, top: board.top, width: '12%', height: board.height }}
                  >
                    <span className="art-bay-no lot-tag-orange">橙{slotIndex + 1}</span>
                    {slot.status !== 'empty' && (
                      <div className={`art-car face-up drive-${slot.status}-bottom`}>
                        <CarSvg color={slot.color} direction="up" />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </figure>
        ))}
      </div>
    </div>
  )
}

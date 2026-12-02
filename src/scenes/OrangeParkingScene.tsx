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

  const topRow = slots.slice(0, 5)
  const bottomRow = slots.slice(5, 10)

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

      {/* 橙色停車場：2 行 × 5 個車位（十格框） */}
      <div className="orange-lot">
        <div className="lot-header orange-header">橙色停車場（十格框：2 行 × 5 個）</div>

        <div className="ten-frame">
          {/* 上面一行：橙 1 至 橙 5（由上方駛入／駛出） */}
          <div className="ten-frame-row">
            {topRow.map((slot, idx) => (
              <div key={idx} className="parking-bay orange-bay bay-top">
                <span className="bay-label">橙 {idx + 1}</span>
                <div className="bay-car-wrap">
                  {slot.status !== 'empty' && (
                    <CarSvg
                      color={slot.color}
                      direction="down"
                      className={`car-top-${slot.status}`}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 下面一行：橙 6 至 橙 10（由下方駛入／駛出） */}
          <div className="ten-frame-row">
            {bottomRow.map((slot, idx) => (
              <div key={idx + 5} className="parking-bay orange-bay bay-bottom">
                <span className="bay-label">橙 {idx + 6}</span>
                <div className="bay-car-wrap">
                  {slot.status !== 'empty' && (
                    <CarSvg
                      color={slot.color}
                      direction="up"
                      className={`car-anim-${slot.status}`}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

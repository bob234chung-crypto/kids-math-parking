// =============================================
// 場景一：四色細停車場（藍、黃、粉紅、綠，每個 3 個車位）
// 車位代號：藍 1–3、黃 1–3、粉 1–3、綠 1–3
// =============================================
import { useEffect, useState } from 'react'
import type { CarColor, Question, SmallLotColor, Step } from '../types/question'
import { CarSvg } from './CarSvg'

interface SmallParkingSceneProps {
  question: Question
  onReplay: () => void
}

/** 每個車位嘅狀態：空位 / 泊好咗 / 駛入緊 / 駛走緊 */
type SlotStatus = 'empty' | 'parked' | 'entering' | 'leaving'

interface SlotData {
  status: SlotStatus
  color: CarColor
}

type LotSlotsMap = Record<SmallLotColor, SlotData[]>

const LOTS_META: {
  id: SmallLotColor
  title: string
  shortLabel: string
  carColors: CarColor[]
}[] = [
  // 車只用紅、藍、黃，揀高對比配色方便數
  { id: 'blue', title: '藍色停車場', shortLabel: '藍', carColors: ['red', 'yellow', 'red'] },
  { id: 'yellow', title: '黃色停車場', shortLabel: '黃', carColors: ['blue', 'red', 'blue'] },
  { id: 'pink', title: '粉紅色停車場', shortLabel: '粉', carColors: ['blue', 'yellow', 'red'] },
  { id: 'green', title: '綠色停車場', shortLabel: '綠', carColors: ['red', 'yellow', 'blue'] },
]

const LOT_TITLE_MAP: Record<SmallLotColor, string> = {
  blue: '藍色停車場',
  yellow: '黃色停車場',
  pink: '粉紅色停車場',
  green: '綠色停車場',
}

/** 一格車位喺背景圖入面嘅位置（百分比） */
interface BayBox {
  left: string
  top: string
  width: string
  height: string
}

interface ArtLot {
  id: SmallLotColor
  /** 泊好之後車頭向邊 */
  facing: 'left' | 'right'
  /** 由中間馬路邊一邊駛入 */
  from: 'left' | 'right'
  bays: BayBox[]
}

interface ArtBoard {
  src: string
  caption: string
  lots: ArtLot[]
}

function bays(left: string, tops: string[], height: string): BayBox[] {
  return tops.map((top) => ({ left, top, width: '17%', height }))
}

/**
 * 背景用設計圖（唔會郁嘅部分）。
 * 黃+綠係入口喺上面嗰張；藍+粉係入口喺下面嗰張。
 * 每個停車場 3 個橫向車位，由上至下係 1、2、3。
 */
const BOARDS: ArtBoard[] = [
  {
    src: '/backgrounds/yellow-green.jpg',
    caption: '黃色停車場　·　綠色停車場',
    lots: [
      { id: 'yellow', facing: 'left', from: 'right', bays: bays('15%', ['30%', '52%', '74%'], '13%') },
      { id: 'green', facing: 'right', from: 'left', bays: bays('67%', ['30%', '52%', '74%'], '13%') },
    ],
  },
  {
    src: '/backgrounds/blue-pink.jpg',
    caption: '藍色停車場　·　粉紅色停車場',
    lots: [
      { id: 'blue', facing: 'left', from: 'right', bays: bays('15%', ['10%', '33%', '55%'], '12%') },
      { id: 'pink', facing: 'right', from: 'left', bays: bays('67%', ['10%', '33%', '55%'], '12%') },
    ],
  },
]

/** 建立開始時（setup）嘅 4 個停車場狀態 */
function buildInitialLots(question: Question): LotSlotsMap {
  const setupLots = question.setup.lots ?? {}
  const map = {} as LotSlotsMap

  for (const meta of LOTS_META) {
    const count = setupLots[meta.id] ?? 0
    map[meta.id] = [0, 1, 2].map((idx) => ({
      status: idx < count ? 'parked' : 'empty',
      color: meta.carColors[idx],
    }))
  }

  return map
}

/** 將一步動畫變成小朋友睇得明嘅字幕 */
function describeStep(step: Step): string {
  const lotName = step.lot ? LOT_TITLE_MAP[step.lot] : '停車場'
  if (step.action === 'add') return `${lotName}：泊入 ${step.count} 架車`
  if (step.action === 'remove') return `${lotName}：駛走 ${step.count} 架車`
  return ''
}

export function SmallParkingScene({ question, onReplay }: SmallParkingSceneProps) {
  const hasAnimation = (question.steps?.length ?? 0) > 0

  const [lots, setLots] = useState<LotSlotsMap>(() => buildInitialLots(question))
  // 正在郁動緊邊個停車場（會有發亮外框）
  const [activeLot, setActiveLot] = useState<SmallLotColor | null>(null)
  // 畫面頂部嘅步驟提示字
  const [statusText, setStatusText] = useState(
    hasAnimation ? '開始狀態' : '細心睇吓每個停車場有幾多架車',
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

    // 用份副本追蹤每個停車場而家有幾多架車，方便排時間軸
    const counts: Record<SmallLotColor, number> = {
      blue: question.setup.lots?.blue ?? 0,
      yellow: question.setup.lots?.yellow ?? 0,
      pink: question.setup.lots?.pink ?? 0,
      green: question.setup.lots?.green ?? 0,
    }

    let time = 750 // 先停 0.75 秒俾小朋友睇清楚開頭有幾多架車

    for (const step of steps) {
      const targetLot = step.lot
      if (!targetLot) continue

      const stepCaption = describeStep(step)

      if (step.action === 'add') {
        const startCount = counts[targetLot]
        const endCount = Math.min(3, startCount + step.count)

        // 開始駛入
        schedule(() => {
          setActiveLot(targetLot)
          setStatusText(stepCaption)
          setLots((prev) => ({
            ...prev,
            [targetLot]: prev[targetLot].map((slot, idx) =>
              idx >= startCount && idx < endCount
                ? { ...slot, status: 'entering' }
                : slot,
            ),
          }))
        }, time)

        // 0.7 秒後停定泊好
        schedule(() => {
          setLots((prev) => ({
            ...prev,
            [targetLot]: prev[targetLot].map((slot, idx) =>
              idx >= startCount && idx < endCount
                ? { ...slot, status: 'parked' }
                : slot,
            ),
          }))
        }, time + 700)

        counts[targetLot] = endCount
        time += 1250
      } else if (step.action === 'remove') {
        const startCount = counts[targetLot]
        const endCount = Math.max(0, startCount - step.count)

        // 開始駛走（由最後面嘅車位開始駛走）
        schedule(() => {
          setActiveLot(targetLot)
          setStatusText(stepCaption)
          setLots((prev) => ({
            ...prev,
            [targetLot]: prev[targetLot].map((slot, idx) =>
              idx >= endCount && idx < startCount
                ? { ...slot, status: 'leaving' }
                : slot,
            ),
          }))
        }, time)

        // 0.7 秒後車位變空
        schedule(() => {
          setLots((prev) => ({
            ...prev,
            [targetLot]: prev[targetLot].map((slot, idx) =>
              idx >= endCount && idx < startCount
                ? { ...slot, status: 'empty' }
                : slot,
            ),
          }))
        }, time + 700)

        counts[targetLot] = endCount
        time += 1250
      }
    }

    // 所有步驟播完
    schedule(() => {
      setActiveLot(null)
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

      {/* 兩張設計圖做背景，車另外疊上去，先可以駛入駛出 */}
      <div className="art-pair">
        {BOARDS.map((board) => (
          <figure key={board.src} className="art-board">
            <figcaption className="art-caption">{board.caption}</figcaption>
            <div className="art-stage">
              <img src={board.src} alt="" />
              {board.lots.map((lot) =>
                lot.bays.map((box, idx) => {
                  const slot = lots[lot.id][idx]
                  const meta = LOTS_META.find((item) => item.id === lot.id)
                  return (
                    <div
                      key={`${lot.id}-${idx}`}
                      className={`art-bay ${activeLot === lot.id ? 'is-active' : ''}`}
                      style={box}
                    >
                      <span className={`art-bay-no lot-tag-${lot.id}`}>
                        {meta?.shortLabel}
                        {idx + 1}
                      </span>
                      {slot.status !== 'empty' && (
                        <div className={`art-car face-${lot.facing} drive-${slot.status}-${lot.from}`}>
                          <CarSvg color={slot.color} direction={lot.facing} />
                        </div>
                      )}
                    </div>
                  )
                }),
              )}
            </div>
          </figure>
        ))}
      </div>
    </div>
  )
}

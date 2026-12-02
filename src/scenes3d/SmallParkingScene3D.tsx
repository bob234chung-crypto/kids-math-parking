// =============================================
// 3D 場景一：四色細停車場（藍、黃、粉紅、綠，每個 3 個車位）
// - 固定斜上俯視鏡頭，12 個車位一眼睇晒
// - 車用 lerp 順滑駛入／駛出車位
// =============================================
import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { CarColor, Question, SmallLotColor, Step } from '../types/question'
import { Scene3DCanvas } from './Scene3DCanvas'
import { CarModel } from './models/CarModel'
import { LabelPlate3D } from './models/LabelPlate3D'

interface SmallParkingScene3DProps {
  question: Question
  onReplay: () => void
  onFallbackTo2D: () => void
}

type SlotStatus = 'empty' | 'parked' | 'entering' | 'leaving'

interface SlotData {
  status: SlotStatus
  color: CarColor
}

type LotSlotsMap = Record<SmallLotColor, SlotData[]>

/** 四個細停車場嘅位置、顏色同車色（車只用紅、藍、黃） */
const LOTS_CONFIG: {
  id: SmallLotColor
  title: string
  shortLabel: string
  center: [number, number, number]
  frameColor: string
  headerBg: string
  carColors: CarColor[]
}[] = [
  {
    id: 'blue',
    title: '藍色停車場',
    shortLabel: '藍',
    center: [-2.75, 0, -1.75],
    frameColor: '#3b82f6',
    headerBg: '#1d4ed8',
    carColors: ['red', 'yellow', 'red'],
  },
  {
    id: 'yellow',
    title: '黃色停車場',
    shortLabel: '黃',
    center: [2.75, 0, -1.75],
    frameColor: '#eab308',
    headerBg: '#a16207',
    carColors: ['blue', 'red', 'blue'],
  },
  {
    id: 'pink',
    title: '粉紅色停車場',
    shortLabel: '粉',
    center: [-2.75, 0, 1.75],
    frameColor: '#ec4899',
    headerBg: '#be185d',
    carColors: ['blue', 'yellow', 'red'],
  },
  {
    id: 'green',
    title: '綠色停車場',
    shortLabel: '綠',
    center: [2.75, 0, 1.75],
    frameColor: '#22c55e',
    headerBg: '#15803d',
    carColors: ['red', 'yellow', 'blue'],
  },
]

const LOT_TITLE_MAP: Record<SmallLotColor, string> = {
  blue: '藍色停車場',
  yellow: '黃色停車場',
  pink: '粉紅色停車場',
  green: '綠色停車場',
}

// 每個細停車場入面 3 個車位嘅 X 座標
const BAY_X = [-1.42, 0, 1.42]
const PARKED_Z = 0.15
const LANE_Z = 2.05

function buildInitialLots(question: Question): LotSlotsMap {
  const setupLots = question.setup.lots ?? {}
  const map = {} as LotSlotsMap
  for (const cfg of LOTS_CONFIG) {
    const count = setupLots[cfg.id] ?? 0
    map[cfg.id] = [0, 1, 2].map((idx) => ({
      status: idx < count ? 'parked' : 'empty',
      color: cfg.carColors[idx],
    }))
  }
  return map
}

function describeStep(step: Step): string {
  const lotName = step.lot ? LOT_TITLE_MAP[step.lot] : '停車場'
  if (step.action === 'add') return `${lotName}：泊入 ${step.count} 架車`
  if (step.action === 'remove') return `${lotName}：駛走 ${step.count} 架車`
  return ''
}

/** 識得順滑駛入／駛出車位嘅 3D 車（用 lerp 補間動畫） */
function AnimatedSmallLotCar({
  x,
  color,
  status,
}: {
  x: number
  color: CarColor
  status: SlotStatus
}) {
  const groupRef = useRef<THREE.Group>(null)
  // 如果一開始係 entering，由車道外面駛入；否則一開始就泊喺車位
  const startZ = status === 'entering' ? LANE_Z : PARKED_Z
  const currentZ = useRef(startZ)
  const currentScale = useRef(status === 'entering' ? 0.3 : 1)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const targetZ = status === 'leaving' ? LANE_Z + 0.35 : PARKED_Z
    const targetScale = status === 'leaving' ? 0.15 : 1
    // 用指數 lerp，唔同螢幕更新率（60Hz / 120Hz iPad）速度一致
    const alpha = 1 - Math.exp(-6.5 * delta)

    currentZ.current = THREE.MathUtils.lerp(currentZ.current, targetZ, alpha)
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale, alpha)

    groupRef.current.position.set(x, 0.1, currentZ.current)
    groupRef.current.scale.setScalar(currentScale.current)
  })

  return (
    <group ref={groupRef} position={[x, 0.1, startZ]}>
      <CarModel color={color} rotationY={0} scale={0.86} />
    </group>
  )
}

export function SmallParkingScene3D({
  question,
  onReplay,
  onFallbackTo2D,
}: SmallParkingScene3DProps) {
  const hasAnimation = (question.steps?.length ?? 0) > 0

  const [lots, setLots] = useState<LotSlotsMap>(() => buildInitialLots(question))
  const [activeLot, setActiveLot] = useState<SmallLotColor | null>(null)
  const [statusText, setStatusText] = useState(
    hasAnimation ? '開始狀態' : '細心睇吓每個停車場有幾多架車',
  )
  const [isPlaying, setIsPlaying] = useState(hasAnimation)

  useEffect(() => {
    const steps = question.steps ?? []
    if (steps.length === 0) return

    const timers: number[] = []
    const schedule = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms))
    }

    const counts: Record<SmallLotColor, number> = {
      blue: question.setup.lots?.blue ?? 0,
      yellow: question.setup.lots?.yellow ?? 0,
      pink: question.setup.lots?.pink ?? 0,
      green: question.setup.lots?.green ?? 0,
    }

    let time = 750

    for (const step of steps) {
      const targetLot = step.lot
      if (!targetLot) continue
      const caption = describeStep(step)

      if (step.action === 'add') {
        const startCount = counts[targetLot]
        const endCount = Math.min(3, startCount + step.count)

        schedule(() => {
          setActiveLot(targetLot)
          setStatusText(caption)
          setLots((prev) => ({
            ...prev,
            [targetLot]: prev[targetLot].map((slot, idx) =>
              idx >= startCount && idx < endCount
                ? { ...slot, status: 'entering' }
                : slot,
            ),
          }))
        }, time)

        schedule(() => {
          setLots((prev) => ({
            ...prev,
            [targetLot]: prev[targetLot].map((slot, idx) =>
              idx >= startCount && idx < endCount
                ? { ...slot, status: 'parked' }
                : slot,
            ),
          }))
        }, time + 800)

        counts[targetLot] = endCount
        time += 1300
      } else if (step.action === 'remove') {
        const startCount = counts[targetLot]
        const endCount = Math.max(0, startCount - step.count)

        schedule(() => {
          setActiveLot(targetLot)
          setStatusText(caption)
          setLots((prev) => ({
            ...prev,
            [targetLot]: prev[targetLot].map((slot, idx) =>
              idx >= endCount && idx < startCount
                ? { ...slot, status: 'leaving' }
                : slot,
            ),
          }))
        }, time)

        schedule(() => {
          setLots((prev) => ({
            ...prev,
            [targetLot]: prev[targetLot].map((slot, idx) =>
              idx >= endCount && idx < startCount
                ? { ...slot, status: 'empty' }
                : slot,
            ),
          }))
        }, time + 800)

        counts[targetLot] = endCount
        time += 1300
      }
    }

    schedule(() => {
      setActiveLot(null)
      setStatusText('動畫播完喇！數吓而家有幾多架車？')
      setIsPlaying(false)
    }, time)

    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [question])

  return (
    <div className="scene-wrapper">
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

      <Scene3DCanvas
        cameraPosition={[0, 10.6, 6.2]}
        cameraTarget={[0, 0, 0.1]}
        fov={38}
        heightClass="canvas-3d-parking"
        onFallbackTo2D={onFallbackTo2D}
      >
        {/* 整個積木底板 */}
        <mesh position={[0, -0.1, 0]} receiveShadow>
          <boxGeometry args={[11.6, 0.2, 7.6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>

        {/* 四色細停車場 */}
        {LOTS_CONFIG.map((cfg) => {
          const isActive = activeLot === cfg.id
          return (
            <group key={cfg.id} position={cfg.center}>
              {/* 停車場彩色外框底板（郁動緊會變金黃提示） */}
              <mesh position={[0, 0.02, 0]} receiveShadow>
                <boxGeometry args={[4.8, 0.12, 2.9]} />
                <meshStandardMaterial
                  color={isActive ? '#fde047' : cfg.frameColor}
                  roughness={0.55}
                />
              </mesh>

              {/* 停車場名稱牌（平放喺頂部） */}
              <LabelPlate3D
                text={cfg.title}
                position={[0, 0.1, -1.16]}
                rotation={[-Math.PI / 2, 0, 0]}
                width={2.1}
                height={0.44}
                bgColor={cfg.headerBg}
                textColor="#ffffff"
                fontSize={48}
              />

              {/* 深灰色柏油停車地面 */}
              <mesh position={[0, 0.09, 0.15]} receiveShadow>
                <boxGeometry args={[4.36, 0.04, 1.98]} />
                <meshStandardMaterial color="#475569" roughness={0.85} />
              </mesh>

              {/* 白色車位分隔線（4 條直線 + 1 條後邊線） */}
              {[-2.14, -0.71, 0.71, 2.14].map((lineX, i) => (
                <mesh key={i} position={[lineX, 0.115, 0.15]}>
                  <boxGeometry args={[0.07, 0.015, 1.92]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              ))}
              <mesh position={[0, 0.115, -0.8]}>
                <boxGeometry args={[4.35, 0.015, 0.07]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>

              {/* 3 個車位代號（藍 1–3 等）同 3D 車 */}
              {lots[cfg.id].map((slot, idx) => (
                <group key={idx}>
                  {/* 車位編號放喺前邊緣，就算泊咗車都唔會遮住 */}
                  <LabelPlate3D
                    text={`${cfg.shortLabel} ${idx + 1}`}
                    position={[BAY_X[idx], 0.11, 1.24]}
                    rotation={[-Math.PI / 2, 0, 0]}
                    width={0.95}
                    height={0.34}
                    bgColor="#1e293b"
                    textColor="#ffffff"
                    fontSize={52}
                  />

                  {slot.status !== 'empty' && (
                    <AnimatedSmallLotCar
                      x={BAY_X[idx]}
                      color={slot.color}
                      status={slot.status}
                    />
                  )}
                </group>
              ))}
            </group>
          )
        })}
      </Scene3DCanvas>
    </div>
  )
}

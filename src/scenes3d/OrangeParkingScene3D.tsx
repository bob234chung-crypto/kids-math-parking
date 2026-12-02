// =============================================
// 3D 場景二：橙色停車場（大停車場，十格框 2 行 × 5 格）
// - 車位代號：橙 1–10（上行 1–5，下行 6–10）
// - 固定斜上俯視鏡頭，10 個車位一眼睇晒
// - 車用 lerp 順滑駛入／駛出（上行由上方出入，下行由下方出入）
// =============================================
import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { CarColor, Question, Step } from '../types/question'
import { Scene3DCanvas } from './Scene3DCanvas'
import { CarModel } from './models/CarModel'
import { LabelPlate3D } from './models/LabelPlate3D'

interface OrangeParkingScene3DProps {
  question: Question
  onReplay: () => void
  onFallbackTo2D: () => void
}

type SlotStatus = 'empty' | 'parked' | 'entering' | 'leaving'

interface SlotData {
  status: SlotStatus
  color: CarColor
}

const TOTAL_SLOTS = 10
// 車只用紅、藍、黃三種顏色（唔用橙色）
const CAR_COLORS: CarColor[] = ['red', 'blue', 'yellow']

// 5 欄嘅 X 座標
const COL_X = [-2.96, -1.48, 0, 1.48, 2.96]
// 上行同下行車位嘅 Z 座標
const TOP_ROW_Z = -1.05
const BOTTOM_ROW_Z = 1.05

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

/** 橙色停車場入面識得順滑駛入／駛出嘅 3D 車 */
function AnimatedOrangeCar({
  x,
  isTopRow,
  color,
  status,
}: {
  x: number
  isTopRow: boolean
  color: CarColor
  status: SlotStatus
}) {
  const groupRef = useRef<THREE.Group>(null)
  const parkedZ = isTopRow ? TOP_ROW_Z : BOTTOM_ROW_Z
  // 上行由上方（-Z）駛入駛出，下行由下方（+Z）駛入駛出
  const outsideZ = isTopRow ? -3.15 : 3.15
  const startZ = status === 'entering' ? outsideZ : parkedZ

  const currentZ = useRef(startZ)
  const currentScale = useRef(status === 'entering' ? 0.3 : 1)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const targetZ = status === 'leaving' ? outsideZ : parkedZ
    const targetScale = status === 'leaving' ? 0.15 : 1
    const alpha = 1 - Math.exp(-6.5 * delta)

    currentZ.current = THREE.MathUtils.lerp(currentZ.current, targetZ, alpha)
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale, alpha)

    groupRef.current.position.set(x, 0.11, currentZ.current)
    groupRef.current.scale.setScalar(currentScale.current)
  })

  return (
    <group ref={groupRef} position={[x, 0.11, startZ]}>
      {/* 上行車頭向內（+Z），下行車頭向內（-Z） */}
      <CarModel color={color} rotationY={isTopRow ? Math.PI : 0} scale={0.92} />
    </group>
  )
}

export function OrangeParkingScene3D({
  question,
  onReplay,
  onFallbackTo2D,
}: OrangeParkingScene3DProps) {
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
      timers.push(window.setTimeout(fn, ms))
    }

    let currentCount = question.setup.cars ?? 0
    let time = 750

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
        }, time + 800)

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
        }, time + 800)

        currentCount = end
        time += 1350
      }
    })

    schedule(() => {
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
        cameraPosition={[0, 8.8, 5.2]}
        cameraTarget={[0, 0, 0]}
        fov={38}
        heightClass="canvas-3d-parking"
        onFallbackTo2D={onFallbackTo2D}
      >
        {/* 淺色大底板 */}
        <mesh position={[0, -0.1, 0]} receiveShadow>
          <boxGeometry args={[10.4, 0.2, 7.2]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>

        {/* 橙色停車場主框 */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[8.5, 0.14, 5.5]} />
          <meshStandardMaterial color="#ff7b00" roughness={0.5} />
        </mesh>

        {/* 深灰色柏油地面（十格框範圍） */}
        <mesh position={[0, 0.1, 0]} receiveShadow>
          <boxGeometry args={[7.55, 0.04, 4.12]} />
          <meshStandardMaterial color="#475569" roughness={0.85} />
        </mesh>

        {/* 白色車位分隔線：6 條直線 + 中間橫線（砌成 2 行 × 5 格十格框） */}
        {[-3.7, -2.22, -0.74, 0.74, 2.22, 3.7].map((lineX, idx) => (
          <mesh key={idx} position={[lineX, 0.125, 0]}>
            <boxGeometry args={[0.08, 0.015, 4.06]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
        <mesh position={[0, 0.125, 0]}>
          <boxGeometry args={[7.48, 0.015, 0.09]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* 標題牌 */}
        <LabelPlate3D
          text="橙色停車場（十格框）"
          position={[0, 0.11, -2.96]}
          rotation={[-Math.PI / 2, 0, 0]}
          width={3.6}
          height={0.48}
          bgColor="#9a3412"
          textColor="#ffffff"
          fontSize={46}
        />

        {/* 10 個車位代號（橙 1–10）同 3D 車 */}
        {slots.map((slot, idx) => {
          const isTopRow = idx < 5
          const col = idx % 5
          const x = COL_X[col]
          const labelZ = isTopRow ? -2.38 : 2.38

          return (
            <group key={idx}>
              <LabelPlate3D
                text={`橙 ${idx + 1}`}
                position={[x, 0.11, labelZ]}
                rotation={[-Math.PI / 2, 0, 0]}
                width={1.05}
                height={0.38}
                bgColor="#1e293b"
                textColor="#ffffff"
                fontSize={52}
              />

              {slot.status !== 'empty' && (
                <AnimatedOrangeCar
                  x={x}
                  isTopRow={isTopRow}
                  color={slot.color}
                  status={slot.status}
                />
              )}
            </group>
          )
        })}
      </Scene3DCanvas>
    </div>
  )
}

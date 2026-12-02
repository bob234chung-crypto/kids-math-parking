// =============================================
// 3D 場景三：升降機（0 至 10 樓，地下 = 0 樓）
// - 左邊：半透明玻璃升降機槽 + 順滑 lerp 上落嘅升降機箱 + 0–10 樓層牌
// - 右邊：放大版 3D 升降機入面，顯示圓柱身 + 球頭人仔行入行出
// - 鏡頭固定，所有 11 個樓層同人仔一眼睇晒
// =============================================
import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Question, Step } from '../types/question'
import { Scene3DCanvas } from './Scene3DCanvas'
import { PersonModel } from './models/PersonModel'
import { LabelPlate3D } from './models/LabelPlate3D'

interface ElevatorScene3DProps {
  question: Question
  onReplay: () => void
  onFallbackTo2D: () => void
}

type PersonStatus = 'inside' | 'entering' | 'leaving'

interface PersonSlot {
  id: number
  status: PersonStatus
}

// 11 個樓層（0 至 10 樓），每層高 0.72 單位，垂直置中
const FLOORS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const FLOOR_STEP = 0.72
const floorToY = (f: number) => (f - 5) * FLOOR_STEP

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

/** 升降機槽入面識得用 lerp 順滑上落嘅 3D 升降機箱 */
function MovingElevatorCabin({
  targetFloor,
  peopleCount,
}: {
  targetFloor: number
  peopleCount: number
}) {
  const cabinRef = useRef<THREE.Group>(null)
  const initialY = floorToY(targetFloor)
  const currentY = useRef(initialY)

  useFrame((_, delta) => {
    if (!cabinRef.current) return
    const targetY = floorToY(targetFloor)
    // 平滑 lerp 上落
    const alpha = 1 - Math.exp(-4.5 * delta)
    currentY.current = THREE.MathUtils.lerp(currentY.current, targetY, alpha)
    cabinRef.current.position.y = currentY.current
  })

  // 喺細升降機箱入面最多顯示 5 個迷你人仔示意（詳細人數睇右邊放大箱）
  const miniCount = Math.min(peopleCount, 5)

  return (
    <group ref={cabinRef} position={[-1.35, initialY, 0]}>
      {/* 機箱底板 */}
      <mesh position={[0, -0.27, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.32, 0.08, 1.1]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>
      {/* 機箱頂板 */}
      <mesh position={[0, 0.27, 0]} castShadow>
        <boxGeometry args={[1.32, 0.08, 1.1]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.4} />
      </mesh>
      {/* 機箱背板 */}
      <mesh position={[0, 0, -0.5]}>
        <boxGeometry args={[1.28, 0.52, 0.08]} />
        <meshStandardMaterial color="#fef08a" roughness={0.5} />
      </mesh>
      {/* 左右兩邊框 */}
      <mesh position={[-0.62, 0, 0]}>
        <boxGeometry args={[0.08, 0.52, 1.04]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.45} />
      </mesh>
      <mesh position={[0.62, 0, 0]}>
        <boxGeometry args={[0.08, 0.52, 1.04]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.45} />
      </mesh>

      {/* 迷你人仔示意 */}
      {Array.from({ length: miniCount }, (_, idx) => {
        const offsetX = (idx - (miniCount - 1) / 2) * 0.22
        return (
          <PersonModel
            key={idx}
            colorIndex={idx}
            position={[offsetX, -0.22, 0.05]}
            scale={0.38}
          />
        )
      })}
    </group>
  )
}

/** 右邊放大版升降機入面識得行入／行出嘅 3D 人仔（lerp 動畫） */
function AnimatedCabinPerson({
  slotIndex,
  colorIndex,
  status,
}: {
  slotIndex: number
  colorIndex: number
  status: PersonStatus
}) {
  const groupRef = useRef<THREE.Group>(null)
  // 排成 2 行 × 5 個，後排稍高唔會被前排遮住
  const col = slotIndex % 5
  const row = Math.floor(slotIndex / 5)
  const targetX = (col - 2) * 0.72
  const targetY = row === 0 ? 0.05 : 0.28
  const targetZ = row === 0 ? 0.45 : -0.42

  const outsideX = 2.9
  const startX = status === 'entering' ? outsideX : targetX
  const currentX = useRef(startX)
  const currentScale = useRef(status === 'entering' ? 0.2 : 1)

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const destX = status === 'leaving' ? outsideX : targetX
    const destScale = status === 'leaving' ? 0.15 : 1
    const alpha = 1 - Math.exp(-6.5 * delta)

    currentX.current = THREE.MathUtils.lerp(currentX.current, destX, alpha)
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, destScale, alpha)

    groupRef.current.position.set(currentX.current, targetY, targetZ)
    groupRef.current.scale.setScalar(currentScale.current)
  })

  return (
    <group ref={groupRef} position={[startX, targetY, targetZ]}>
      <PersonModel colorIndex={colorIndex} scale={1.08} />
    </group>
  )
}

export function ElevatorScene3D({
  question,
  onReplay,
  onFallbackTo2D,
}: ElevatorScene3DProps) {
  const startFloor = question.setup.floor ?? 0
  const startPeople = question.setup.people ?? 0
  const hasAnimation = (question.steps?.length ?? 0) > 0

  const [floor, setFloor] = useState(startFloor)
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
      timers.push(window.setTimeout(fn, ms))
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
        const waitMs = Math.max(950, diff * 260 + 500)

        schedule(() => {
          setStatusText(caption)
          setFloor(nextFloor)
        }, time)

        curFloor = nextFloor
        time += waitMs
      } else if (step.action === 'add') {
        const addCount = step.count
        const firstNewId = nextPersonId
        nextPersonId += addCount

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

        schedule(() => {
          setPeople((prev) =>
            prev.map((p) => (p.status === 'entering' ? { ...p, status: 'inside' } : p)),
          )
        }, time + 750)

        curPeople += addCount
        time += 1250
      } else if (step.action === 'remove') {
        const removeCount = Math.min(curPeople, step.count)
        const remainCount = curPeople - removeCount

        schedule(() => {
          setStatusText(caption)
          setPeople((prev) =>
            prev.map((p, idx) =>
              idx >= remainCount ? { ...p, status: 'leaving' } : p,
            ),
          )
        }, time)

        schedule(() => {
          setPeople((prev) => prev.filter((p) => p.status !== 'leaving'))
        }, time + 750)

        curPeople = remainCount
        time += 1250
      }
    }

    schedule(() => {
      setStatusText('動畫播完喇！睇吓樓層同升降機入面！')
      setIsPlaying(false)
    }, time)

    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [question, startFloor, startPeople])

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
        cameraPosition={[0.45, 1.3, 12.6]}
        cameraTarget={[0.45, 0, 0]}
        fov={42}
        heightClass="canvas-3d-elevator"
        onFallbackTo2D={onFallbackTo2D}
      >
        {/* ===== 左邊：直立半透明玻璃升降機槽（0 至 10 樓） ===== */}
        <group>
          {/* 底部基座（地下 = 0 樓） */}
          <mesh position={[-1.35, -4.08, 0]} receiveShadow>
            <boxGeometry args={[2.1, 0.24, 1.8]} />
            <meshStandardMaterial color="#fb923c" roughness={0.6} />
          </mesh>

          {/* 頂部機房蓋 */}
          <mesh position={[-1.35, 4.08, 0]}>
            <boxGeometry args={[2.0, 0.24, 1.7]} />
            <meshStandardMaterial color="#7c3aed" roughness={0.5} />
          </mesh>

          {/* 4 條垂直金屬支柱 */}
          {(
            [
              [-2.15, 0, -0.68],
              [-0.55, 0, -0.68],
              [-2.15, 0, 0.68],
              [-0.55, 0, 0.68],
            ] as [number, number, number][]
          ).map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <boxGeometry args={[0.1, 8.05, 0.1]} />
              <meshStandardMaterial color="#64748b" roughness={0.4} />
            </mesh>
          ))}

          {/* 半透明玻璃槽外殼 */}
          <mesh position={[-1.35, 0, 0]}>
            <boxGeometry args={[1.64, 7.96, 1.38]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.26}
              roughness={0.15}
              depthWrite={false}
            />
          </mesh>

          {/* 0–10 樓每一層嘅分隔線同樓層牌 */}
          {FLOORS.map((f) => {
            const y = floorToY(f)
            const isCurrent = f === floor
            const labelText = f === 0 ? '地下 (0)' : `${f} 樓`
            const bgColor = isCurrent
              ? '#7c3aed'
              : f === 0
                ? '#ffedd5'
                : '#ffffff'
            const textColor = isCurrent
              ? '#ffffff'
              : f === 0
                ? '#9a3412'
                : '#334155'

            return (
              <group key={f}>
                {/* 樓層橫線 */}
                <mesh position={[-1.35, y - FLOOR_STEP / 2, -0.64]}>
                  <boxGeometry args={[1.56, 0.03, 0.04]} />
                  <meshBasicMaterial color={isCurrent ? '#7c3aed' : '#94a3b8'} />
                </mesh>

                {/* 左側樓層數字牌 */}
                <LabelPlate3D
                  text={labelText}
                  position={[-3.15, y, 0.1]}
                  width={1.55}
                  height={0.54}
                  bgColor={bgColor}
                  textColor={textColor}
                  fontSize={48}
                />
              </group>
            )
          })}

          {/* 順滑上落嘅 3D 升降機箱 */}
          <MovingElevatorCabin targetFloor={floor} peopleCount={people.length} />
        </group>

        {/* ===== 右邊：放大版 3D「升降機入面」，方便小朋友數人仔 ===== */}
        <group position={[2.55, -0.75, 0]}>
          {/* 頂部標題牌 */}
          <LabelPlate3D
            text={`升降機入面（${formatFloor(floor)}）`}
            position={[0, 2.35, 0.2]}
            width={3.8}
            height={0.62}
            bgColor="#0284c7"
            textColor="#ffffff"
            fontSize={44}
          />

          {/* 放大升降機箱底板 */}
          <mesh position={[0, -0.08, 0]} receiveShadow>
            <boxGeometry args={[4.1, 0.18, 2.1]} />
            <meshStandardMaterial color="#e0f2fe" roughness={0.6} />
          </mesh>

          {/* 後排小小台階，令第 6–10 個人仔企高少少唔會被前排遮住 */}
          <mesh position={[0, 0.12, -0.45]} receiveShadow>
            <boxGeometry args={[3.9, 0.24, 0.9]} />
            <meshStandardMaterial color="#bae6fd" roughness={0.6} />
          </mesh>

          {/* 放大箱背板同左右邊牆 */}
          <mesh position={[0, 0.95, -1.02]}>
            <boxGeometry args={[4.1, 2.1, 0.12]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.5} />
          </mesh>
          <mesh position={[-2.02, 0.95, 0]}>
            <boxGeometry args={[0.12, 2.1, 2.1]} />
            <meshStandardMaterial color="#7dd3fc" roughness={0.5} />
          </mesh>
          {/* 右邊係升降機門框（開住俾人仔行入行出） */}
          <mesh position={[2.02, 1.85, 0]}>
            <boxGeometry args={[0.12, 0.3, 2.1]} />
            <meshStandardMaterial color="#7dd3fc" roughness={0.5} />
          </mesh>

          {/* 人仔（圓柱身 + 球頭） */}
          {people.map((person, idx) => (
            <AnimatedCabinPerson
              key={person.id}
              slotIndex={idx}
              colorIndex={idx}
              status={person.status}
            />
          ))}

          {/* 底部提示牌：地下 = 0 樓 */}
          <LabelPlate3D
            text="提提你：地下 = 0 樓"
            position={[0, -0.85, 0.2]}
            width={3.3}
            height={0.55}
            bgColor="#ffedd5"
            textColor="#9a3412"
            fontSize={44}
          />
        </group>
      </Scene3DCanvas>
    </div>
  )
}

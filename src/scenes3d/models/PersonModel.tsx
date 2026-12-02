// =============================================
// 3D 玩具人仔模型（圓柱身 + 球頭）
//
// ★ 日後如果想換成外部 .glb 人物模型，只改呢一個檔案就得！
// =============================================

interface PersonModelProps {
  /** 用嚟揀唔同衫色，方便小朋友逐個數 */
  colorIndex: number
  position?: [number, number, number]
  scale?: number
}

const SHIRT_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#f59e0b']

export function PersonModel({
  colorIndex,
  position = [0, 0, 0],
  scale = 1,
}: PersonModelProps) {
  const shirtColor = SHIRT_COLORS[colorIndex % SHIRT_COLORS.length]

  return (
    <group position={position} scale={scale}>
      {/* 身體：圓柱形 */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.18, 0.48, 12]} />
        <meshStandardMaterial color={shirtColor} roughness={0.5} />
      </mesh>

      {/* 頭：球形 */}
      <mesh position={[0, 0.64, 0]} castShadow>
        <sphereGeometry args={[0.17, 14, 12]} />
        <meshStandardMaterial color="#fde68a" roughness={0.45} />
      </mesh>
    </group>
  )
}

// =============================================
// 3D 玩具車模型（積木風基本幾何形狀：車身 + 車頂 + 4 個轆）
// 注意：車嘅顏色只用紅、藍、黃（唔用橙色，避免日後鏡頭辨認同紅色混淆）
//
// ★ 日後如果想換成外部 .glb 模型（例如 Kenney Car Kit）：
//   1. 將 .glb 檔放入 public/models/（例如 public/models/car-red.glb）
//   2. 喺呢度用 @react-three/drei 嘅 useGLTF('/models/car-red.glb')
//   3. 只改呢一個檔案，唔使改任何停車場場景或者動畫程式！
// =============================================
import type { CarColor } from '../../types/question'

interface CarModelProps {
  /** 車嘅顏色：只可以係 red / blue / yellow */
  color: CarColor
  /** 車喺 3D 空間嘅位置 [x, y, z] */
  position?: [number, number, number]
  /** 車頭轉向角度（弧度，0 = 車頭向 -Z，Math.PI = 車頭向 +Z） */
  rotationY?: number
  /** 縮放比例（預設 1） */
  scale?: number
}

/** 紅、藍、黃三色嘅玩具車配色 */
const CAR_COLORS: Record<CarColor, { body: string; roof: string }> = {
  red: { body: '#ef4444', roof: '#f87171' },
  blue: { body: '#2563eb', roof: '#60a5fa' },
  yellow: { body: '#facc15', roof: '#fef08a' },
}

export function CarModel({
  color,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: CarModelProps) {
  const palette = CAR_COLORS[color]

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* 車身主體 */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.3, 1.46]} />
        <meshStandardMaterial color={palette.body} roughness={0.45} />
      </mesh>

      {/* 車頂（積木塊） */}
      <mesh position={[0, 0.56, 0.06]} castShadow>
        <boxGeometry args={[0.74, 0.28, 0.78]} />
        <meshStandardMaterial color={palette.roof} roughness={0.4} />
      </mesh>

      {/* 前後擋風玻璃（淺藍色） */}
      <mesh position={[0, 0.55, -0.34]}>
        <boxGeometry args={[0.66, 0.2, 0.04]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.55, 0.46]}>
        <boxGeometry args={[0.64, 0.18, 0.04]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.2} />
      </mesh>

      {/* 車頭燈（兩個淺黃色小方塊，表示車頭方向） */}
      <mesh position={[-0.27, 0.3, -0.74]}>
        <boxGeometry args={[0.18, 0.1, 0.04]} />
        <meshBasicMaterial color="#fef9c3" />
      </mesh>
      <mesh position={[0.27, 0.3, -0.74]}>
        <boxGeometry args={[0.18, 0.1, 0.04]} />
        <meshBasicMaterial color="#fef9c3" />
      </mesh>

      {/* 4 個車轆（圓柱形，橫放喺左右兩邊） */}
      {(
        [
          [-0.46, 0.16, -0.42],
          [0.46, 0.16, -0.42],
          [-0.46, 0.16, 0.42],
          [0.46, 0.16, 0.42],
        ] as [number, number, number][]
      ).map((wheelPos, idx) => (
        <mesh
          key={idx}
          position={wheelPos}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.16, 0.16, 0.14, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

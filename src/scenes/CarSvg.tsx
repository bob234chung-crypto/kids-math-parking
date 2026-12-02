// =============================================
// 玩具車 SVG 元件（2D 俯視積木風格）
// 注意：只用紅、藍、黃三種顏色（唔用橙色，避免日後鏡頭辨認同紅色混淆）
// =============================================
import type { CarColor } from '../types/question'

interface CarSvgProps {
  /** 車嘅顏色：只可以係 red / blue / yellow */
  color: CarColor
  /** 車頭方向。左右用喺橫向車位，上下用喺直向車位 */
  direction?: 'up' | 'down' | 'left' | 'right'
  className?: string
}

/** 紅、藍、黃三色嘅車身同車頂配色 */
const CAR_PALETTE: Record<CarColor, { body: string; roof: string; stroke: string }> = {
  red: {
    body: '#ef4444',
    roof: '#f87171',
    stroke: '#991b1b',
  },
  blue: {
    body: '#2563eb',
    roof: '#60a5fa',
    stroke: '#1e3a8a',
  },
  yellow: {
    body: '#facc15',
    roof: '#fef08a',
    stroke: '#a16207',
  },
}

export function CarSvg({ color, direction = 'up', className = '' }: CarSvgProps) {
  const palette = CAR_PALETTE[color]
  // 原圖車頭向上，其他方向就轉個角度
  const rotation = { up: 0, right: 90, down: 180, left: -90 }[direction]

  return (
    <svg
      viewBox="0 0 64 96"
      className={`car-svg ${className}`}
      style={rotation ? { transform: `rotate(${rotation}deg)` } : undefined}
      aria-hidden="true"
    >
      {/* 4 個黑色車轆 */}
      <rect x="4" y="16" width="10" height="20" rx="4" fill="#1e293b" />
      <rect x="50" y="16" width="10" height="20" rx="4" fill="#1e293b" />
      <rect x="4" y="60" width="10" height="20" rx="4" fill="#1e293b" />
      <rect x="50" y="60" width="10" height="20" rx="4" fill="#1e293b" />

      {/* 車身主體 */}
      <rect
        x="10"
        y="6"
        width="44"
        height="84"
        rx="14"
        fill={palette.body}
        stroke={palette.stroke}
        strokeWidth="3.5"
      />

      {/* 車頭燈（淺黃色） */}
      <rect x="15" y="9" width="10" height="5" rx="2.5" fill="#fef9c3" />
      <rect x="39" y="9" width="10" height="5" rx="2.5" fill="#fef9c3" />

      {/* 前擋風玻璃 */}
      <rect x="16" y="21" width="32" height="16" rx="5" fill="#e0f2fe" stroke={palette.stroke} strokeWidth="2" />

      {/* 車頂 */}
      <rect
        x="17"
        y="40"
        width="30"
        height="26"
        rx="6"
        fill={palette.roof}
        stroke={palette.stroke}
        strokeWidth="2"
      />

      {/* 後擋風玻璃 */}
      <rect x="18" y="69" width="28" height="10" rx="4" fill="#bae6fd" stroke={palette.stroke} strokeWidth="1.5" />

      {/* 車尾燈 */}
      <rect x="15" y="83" width="9" height="4" rx="2" fill="#fca5a5" />
      <rect x="40" y="83" width="9" height="4" rx="2" fill="#fca5a5" />
    </svg>
  )
}

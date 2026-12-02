// =============================================
// 玩具人仔 SVG 元件（圓頭 + 圓身積木風）
// 用於升降機入面顯示乘客，方便小朋友逐個數
// =============================================

interface PersonSvgProps {
  /** 用嚟揀唔同衫色，等每個小朋友都睇得好清楚 */
  colorIndex: number
  className?: string
}

const SHIRT_COLORS = [
  { shirt: '#ef4444', stroke: '#991b1b' }, // 紅
  { shirt: '#3b82f6', stroke: '#1d4ed8' }, // 藍
  { shirt: '#22c55e', stroke: '#15803d' }, // 綠
  { shirt: '#a855f7', stroke: '#7e22ce' }, // 紫
  { shirt: '#f59e0b', stroke: '#b45309' }, // 黃
]

export function PersonSvg({ colorIndex, className = '' }: PersonSvgProps) {
  const palette = SHIRT_COLORS[colorIndex % SHIRT_COLORS.length]

  return (
    <svg viewBox="0 0 48 64" className={`person-svg ${className}`} aria-hidden="true">
      {/* 身體（圓角積木形） */}
      <rect
        x="10"
        y="30"
        width="28"
        height="30"
        rx="12"
        fill={palette.shirt}
        stroke={palette.stroke}
        strokeWidth="3"
      />
      {/* 頭（圓形） */}
      <circle
        cx="24"
        cy="17"
        r="12"
        fill="#fde68a"
        stroke="#92400e"
        strokeWidth="3"
      />
      {/* 雙眼同笑口 */}
      <circle cx="19.5" cy="15.5" r="1.8" fill="#1e293b" />
      <circle cx="28.5" cy="15.5" r="1.8" fill="#1e293b" />
      <path
        d="M 19.5 21 Q 24 25 28.5 21"
        fill="none"
        stroke="#1e293b"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

// =============================================
// 3D 繁體中文標籤牌（LabelPlate3D）
// 用瀏覽器本地 Canvas 畫出中文字再貼喺 3D 平面上：
// - 完全離線運作，唔會連去外部網絡下載字型
// - 喺 iPad 同電腦都清晰顯示廣東話繁體字，效能輕巧
// =============================================
import { useMemo } from 'react'
import * as THREE from 'three'

interface LabelPlate3DProps {
  text: string
  position?: [number, number, number]
  rotation?: [number, number, number]
  width?: number
  height?: number
  bgColor?: string
  textColor?: string
  fontSize?: number
}

/** 緩存已經畫好嘅 CanvasTexture，避免重複建立浪費記憶體 */
const textureCache = new Map<string, THREE.CanvasTexture>()

function getLabelTexture(
  text: string,
  bgColor: string,
  textColor: string,
  fontSize: number,
  aspect: number,
): THREE.CanvasTexture {
  const key = `${text}|${bgColor}|${textColor}|${fontSize}|${aspect.toFixed(2)}`
  const existing = textureCache.get(key)
  if (existing) return existing

  const canvasHeight = 96
  const canvasWidth = Math.max(96, Math.round(canvasHeight * aspect))
  const canvas = document.createElement('canvas')
  canvas.width = canvasWidth
  canvas.height = canvasHeight

  const ctx = canvas.getContext('2d')
  if (ctx) {
    // 圓角底色牌
    const r = 18
    ctx.fillStyle = bgColor
    ctx.beginPath()
    ctx.moveTo(r, 0)
    ctx.lineTo(canvasWidth - r, 0)
    ctx.quadraticCurveTo(canvasWidth, 0, canvasWidth, r)
    ctx.lineTo(canvasWidth, canvasHeight - r)
    ctx.quadraticCurveTo(canvasWidth, canvasHeight, canvasWidth - r, canvasHeight)
    ctx.lineTo(r, canvasHeight)
    ctx.quadraticCurveTo(0, canvasHeight, 0, canvasHeight - r)
    ctx.lineTo(0, r)
    ctx.quadraticCurveTo(0, 0, r, 0)
    ctx.closePath()
    ctx.fill()

    // 置中大字
    ctx.fillStyle = textColor
    ctx.font = `900 ${fontSize}px "PingFang HK", "Microsoft JhengHei", "Noto Sans HK", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, canvasWidth / 2, canvasHeight / 2 + 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  textureCache.set(key, texture)
  return texture
}

export function LabelPlate3D({
  text,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 1.1,
  height = 0.4,
  bgColor = '#1e293b',
  textColor = '#ffffff',
  fontSize = 50,
}: LabelPlate3DProps) {
  const aspect = width / height
  const texture = useMemo(
    () => getLabelTexture(text, bgColor, textColor, fontSize, aspect),
    [text, bgColor, textColor, fontSize, aspect],
  )

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent />
    </mesh>
  )
}

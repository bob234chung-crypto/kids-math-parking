// =============================================
// 共用 3D 畫布容器（Scene3DCanvas）
// - 鏡頭固定喺斜上俯視角度，唔放 OrbitControls，小朋友唔可以轉鏡頭
// - 針對 iPad 做輕量設定：dpr 限制最多 1.5、簡單陰影、唔用高耗能特效
// - 內置錯誤保護：萬一部機唔支援 WebGL，會提示切換去「2D 模式」
// =============================================
import { Component, useEffect, type ReactNode } from 'react'
import { Canvas, useThree } from '@react-three/fiber'

interface Scene3DCanvasProps {
  /** 固定鏡頭位置 [x, y, z] */
  cameraPosition: [number, number, number]
  /** 鏡頭望向邊一點 [x, y, z] */
  cameraTarget: [number, number, number]
  /** 鏡頭視野角度（fov） */
  fov?: number
  /** 畫布高度 CSS class（例如停車場同升降機可以唔同高度） */
  heightClass?: string
  /** 萬一 3D 失敗，俾用戶撳掣轉去 2D 模式 */
  onFallbackTo2D?: () => void
  children: ReactNode
}

/** 固定鏡頭定位器（掛載後立即對準目標，唔俾轉動） */
function FixedCameraRig({
  position,
  target,
}: {
  position: [number, number, number]
  target: [number, number, number]
}) {
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(position[0], position[1], position[2])
    camera.lookAt(target[0], target[1], target[2])
    camera.updateProjectionMatrix()
  }, [camera, position, target])

  return null
}

/** 錯誤保護：如果瀏覽器／裝置開唔到 WebGL，顯示切換 2D 提示 */
class WebGLErrorBoundary extends Component<
  { children: ReactNode; onFallbackTo2D?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback">
          <p>呢部裝置暫時未能開啟 3D 畫面。</p>
          {this.props.onFallbackTo2D && (
            <button
              type="button"
              className="replay-btn"
              onClick={this.props.onFallbackTo2D}
            >
              切換去 2D 模式
            </button>
          )}
        </div>
      )
    }
    return this.props.children
  }
}

export function Scene3DCanvas({
  cameraPosition,
  cameraTarget,
  fov = 38,
  heightClass = 'canvas-3d-parking',
  onFallbackTo2D,
  children,
}: Scene3DCanvasProps) {
  return (
    <div className={`canvas-3d-box ${heightClass}`}>
      <WebGLErrorBoundary onFallbackTo2D={onFallbackTo2D}>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: cameraPosition, fov, near: 0.1, far: 100 }}
          gl={{ antialias: true, powerPreference: 'default' }}
        >
          {/* 柔和明亮嘅玩具房底色 */}
          <color attach="background" args={['#eef6ff']} />

          {/* 固定斜上俯視鏡頭 */}
          <FixedCameraRig position={cameraPosition} target={cameraTarget} />

          {/* 簡單輕量燈光 + 512×512 輕量陰影（喺 iPad 順暢） */}
          <ambientLight intensity={0.85} />
          <directionalLight
            position={[7, 13, 8]}
            intensity={0.95}
            castShadow
            shadow-mapSize={[512, 512]}
            shadow-camera-left={-9}
            shadow-camera-right={9}
            shadow-camera-top={9}
            shadow-camera-bottom={-9}
            shadow-camera-near={1}
            shadow-camera-far={30}
          />

          {children}
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  )
}

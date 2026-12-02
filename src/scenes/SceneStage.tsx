// =============================================
// 場景統一舞台（SceneStage）
// 根據題目嘅 scene 同目前嘅「3D / 2D 模式」顯示對應畫面
// 用 lazy 延遲載入 3D 場景，如果揀咗 2D 模式就唔會浪費記憶體載入 3D
// =============================================
import { lazy, Suspense, useState } from 'react'
import type { Question } from '../types/question'
import { SmallParkingScene } from './SmallParkingScene'
import { OrangeParkingScene } from './OrangeParkingScene'
import { ElevatorScene } from './ElevatorScene'

export type ViewMode = '3d' | '2d'

// 延遲載入 3D 升降機。停車場改用設計圖，唔再載入 3D 停車場。
const ElevatorScene3D = lazy(() =>
  import('../scenes3d/ElevatorScene3D').then((m) => ({
    default: m.ElevatorScene3D,
  })),
)

interface SceneStageProps {
  question: Question
  viewMode: ViewMode
  onFallbackTo2D: () => void
}

export function SceneStage({
  question,
  viewMode,
  onFallbackTo2D,
}: SceneStageProps) {
  // 每次撳「重播動畫」，加 1 令下面元件重新掛載，由頭再播一次動畫
  const [replayCount, setReplayCount] = useState(0)
  const stageKey = `${question.id}-${viewMode}-${replayCount}`
  const handleReplay = () => setReplayCount((n) => n + 1)

  // 停車場用設計圖做背景，車另外疊上去。升降機先用 3D。
  if (viewMode === '3d' && question.scene === 'elevator') {
    return (
      <Suspense fallback={<div className="loading-3d">載入 3D 畫面中...</div>}>
        {question.scene === 'elevator' && (
          <ElevatorScene3D
            key={stageKey}
            question={question}
            onReplay={handleReplay}
            onFallbackTo2D={onFallbackTo2D}
          />
        )}
      </Suspense>
    )
  }

  // 2D 模式
  if (question.scene === 'small_parking') {
    return <SmallParkingScene key={stageKey} question={question} onReplay={handleReplay} />
  }

  if (question.scene === 'orange_parking') {
    return <OrangeParkingScene key={stageKey} question={question} onReplay={handleReplay} />
  }

  return <ElevatorScene key={stageKey} question={question} onReplay={handleReplay} />
}

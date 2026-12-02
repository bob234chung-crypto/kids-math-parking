// =============================================
// 場景統一舞台（SceneStage）
// 停車場同升降機都用設計圖做背景，會郁嘅車同升降機箱疊上去
// =============================================
import { useState } from 'react'
import type { Question } from '../types/question'
import { SmallParkingScene } from './SmallParkingScene'
import { OrangeParkingScene } from './OrangeParkingScene'
import { ElevatorScene } from './ElevatorScene'

export type ViewMode = '3d' | '2d'

interface SceneStageProps {
  question: Question
  viewMode: ViewMode
  onFallbackTo2D: () => void
}

export function SceneStage({ question, viewMode }: SceneStageProps) {
  // 每次撳「重播動畫」，加 1 令下面元件重新掛載，由頭再播一次動畫
  const [replayCount, setReplayCount] = useState(0)
  const stageKey = `${question.id}-${viewMode}-${replayCount}`
  const handleReplay = () => setReplayCount((n) => n + 1)

  if (question.scene === 'small_parking') {
    return <SmallParkingScene key={stageKey} question={question} onReplay={handleReplay} />
  }

  if (question.scene === 'orange_parking') {
    return <OrangeParkingScene key={stageKey} question={question} onReplay={handleReplay} />
  }

  return <ElevatorScene key={stageKey} question={question} onReplay={handleReplay} />
}

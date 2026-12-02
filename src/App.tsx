// =============================================
// 主程式：負責喺「主頁」、「遊戲頁」同「列印任務咭頁」之間切換
// 並記住用戶揀咗「3D 模式」定「2D 模式」
// =============================================
import { useState } from 'react'
import { HomePage } from './pages/HomePage'
import { GamePage } from './pages/GamePage'
import { PrintCardsPage } from './pages/PrintCardsPage'
import type { ViewMode } from './scenes/SceneStage'
import type { Level, Scene } from './types/question'
import './App.css'

/** 網頁目前顯示緊邊一頁 */
type Page = 'home' | 'game' | 'print'

function App() {
  const [page, setPage] = useState<Page>('home')
  // 記住上次揀咗咩場景、Level 同 3D/2D 模式
  const [scene, setScene] = useState<Scene>('small_parking')
  const [level, setLevel] = useState<Level>(1)
  const [viewMode, setViewMode] = useState<ViewMode>('3d')

  if (page === 'game') {
    return (
      <GamePage
        scene={scene}
        level={level}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onBackHome={() => setPage('home')}
      />
    )
  }

  if (page === 'print') {
    return <PrintCardsPage onBackHome={() => setPage('home')} />
  }

  return (
    <HomePage
      selectedScene={scene}
      selectedLevel={level}
      viewMode={viewMode}
      onSelectScene={setScene}
      onSelectLevel={setLevel}
      onChangeViewMode={setViewMode}
      onStart={() => setPage('game')}
      onOpenPrint={() => setPage('print')}
    />
  )
}

export default App

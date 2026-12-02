// =============================================
// 題目資料格式定義
// 呢個檔案講明 questions.json 入面每條題目要有咩欄位
// =============================================

/** 場景：細停車場、橙色停車場、升降機 */
export type Scene = 'small_parking' | 'orange_parking' | 'elevator'

/** 難度：1 = 一步加減、2 = 倒過嚟諗、3 = 兩步算式 */
export type Level = 1 | 2 | 3

/** 四個細停車場嘅顏色（每個 3 個車位） */
export type SmallLotColor = 'blue' | 'yellow' | 'pink' | 'green'

/** 車嘅顏色：只用紅、藍、黃（唔用橙色，避免將來鏡頭辨認同紅色混淆） */
export type CarColor = 'red' | 'blue' | 'yellow'

/**
 * 題目開始時畫面嘅狀態（setup）
 * 唔同場景用唔同欄位：
 * - 細停車場：lots   例如 { "lots": { "blue": 2, "yellow": 1 } }
 * - 橙色停車場：cars 例如 { "cars": 6 }
 * - 升降機：floor + people 例如 { "floor": 0, "people": 2 }
 */
export interface Setup {
  /** 細停車場：每個停車場有幾多架車（0–3），冇寫就當 0 */
  lots?: Partial<Record<SmallLotColor, number>>
  /** 橙色停車場：有幾多架車（0–10） */
  cars?: number
  /** 升降機：喺幾樓（0–10，地下 = 0 樓） */
  floor?: number
  /** 升降機：入面有幾多人 */
  people?: number
}

/**
 * 題目入面發生嘅動作（steps），第 3 步做動畫用
 * - add / remove：泊入／駛走車，或者入／出升降機嘅人
 * - up / down：升降機上／落幾多層
 */
export type StepAction = 'add' | 'remove' | 'up' | 'down'

export interface Step {
  action: StepAction
  /** 幾多架車／幾多個人／幾多層 */
  count: number
  /** 細停車場專用：邊個停車場（例如 "blue"） */
  lot?: SmallLotColor
}

/** 一條題目 */
export interface Question {
  /** 題號，例如 "O3-01"（S=細停車場、O=橙色停車場、E=升降機，跟住係 Level 同序號） */
  id: string
  scene: Scene
  level: Level
  /** 題目文字（廣東話） */
  question: string
  /** 正確答案（0–10） */
  answer: number
  /** 單位，例如「架」、「樓」、「個人」 */
  unit: string
  /** 算式，例如 "6 − 2 + 5 = 9" */
  formula: string
  /** 提示（第二次答錯先顯示），可以留空 */
  hint: string
  /** 開始時畫面狀態 */
  setup: Setup
  /** 題目入面發生嘅動作（可以唔寫） */
  steps?: Step[]
}

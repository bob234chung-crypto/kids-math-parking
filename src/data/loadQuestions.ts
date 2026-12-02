// =============================================
// 讀取題目 + 檢查題目有冇打錯
// =============================================
import rawQuestions from './questions.json'
import type { Level, Question, Scene, SmallLotColor } from '../types/question'

/** 所有題目 */
export const allQuestions = rawQuestions as Question[]

/** 場景嘅中文名（畫面顯示用） */
export const sceneNames: Record<Scene, string> = {
  small_parking: '停車場',
  orange_parking: '橙色停車場',
  elevator: '升降機',
}

/** Level 嘅中文說明 */
export const levelNames: Record<Level, string> = {
  1: '一步加減',
  2: '倒過嚟諗',
  3: '兩步算式',
}

/** 揀出某個場景、某個 Level 嘅題目 */
export function getQuestions(scene: Scene, level: Level): Question[] {
  return allQuestions.filter((q) => q.scene === scene && q.level === level)
}

// ---------------------------------------------
// 以下係檢查功能：只喺開發模式（npm run dev）執行
// 有問題會喺瀏覽器 Console（按 F12）顯示中文警告
// ---------------------------------------------

const LOT_SIZE = 3 // 每個細停車場 3 個車位
const ORANGE_SIZE = 10 // 橙色停車場 10 個車位
const TOP_FLOOR = 10 // 最高 10 樓（地下 = 0 樓）

/** 計算算式左邊，例如 "6 − 2 + 5 = 9" 計 6 − 2 + 5，得出 9 */
function evaluateFormula(formula: string): number | null {
  const left = formula.split('=')[0].replace(/−/g, '-').replace(/\s/g, '')
  if (!/^\d+([+-]\d+)*$/.test(left)) return null
  // 將 "6-2+5" 拆成 ["6", "-2", "+5"] 再加埋
  const parts = left.match(/[+-]?\d+/g) ?? []
  return parts.reduce((sum, n) => sum + Number(n), 0)
}

/** 檢查一條題目，返回所有問題（冇問題就返回空陣列） */
function checkQuestion(q: Question): string[] {
  const problems: string[] = []

  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 10) {
    problems.push(`答案 ${q.answer} 唔喺 0–10 之間`)
  }

  const result = evaluateFormula(q.formula)
  if (result === null) {
    problems.push(`算式「${q.formula}」格式唔啱（只可以用數字、+、−）`)
  } else if (result !== q.answer) {
    problems.push(`算式「${q.formula}」計出嚟係 ${result}，同答案 ${q.answer} 唔一樣`)
  }

  // 由開始狀態起，逐步模擬 steps，睇吓有冇超出車位／樓層
  if (q.scene === 'small_parking') {
    const lots: Record<SmallLotColor, number> = { blue: 0, yellow: 0, pink: 0, green: 0, ...q.setup.lots }
    for (const step of q.steps ?? []) {
      if (!step.lot) {
        problems.push('細停車場嘅 steps 要寫明 lot（邊個停車場）')
        continue
      }
      if (step.action === 'add') lots[step.lot] += step.count
      if (step.action === 'remove') lots[step.lot] -= step.count
      if (step.action === 'up' || step.action === 'down') problems.push('停車場唔可以用 up / down')
    }
    for (const [color, n] of Object.entries(lots)) {
      if (n < 0 || n > LOT_SIZE) problems.push(`${color} 停車場有 ${n} 架車（只可以 0–${LOT_SIZE} 架）`)
    }
  }

  if (q.scene === 'orange_parking') {
    let cars = q.setup.cars ?? 0
    const check = () => {
      if (cars < 0 || cars > ORANGE_SIZE) problems.push(`橙色停車場有 ${cars} 架車（只可以 0–${ORANGE_SIZE} 架）`)
    }
    check()
    for (const step of q.steps ?? []) {
      if (step.action === 'add') cars += step.count
      if (step.action === 'remove') cars -= step.count
      if (step.action === 'up' || step.action === 'down') problems.push('停車場唔可以用 up / down')
      check()
    }
  }

  if (q.scene === 'elevator') {
    let floor = q.setup.floor ?? 0
    let people = q.setup.people ?? 0
    const check = () => {
      if (floor < 0 || floor > TOP_FLOOR) problems.push(`升降機去咗 ${floor} 樓（只可以 0–${TOP_FLOOR} 樓）`)
      if (people < 0) problems.push(`升降機人數變咗 ${people}`)
    }
    check()
    for (const step of q.steps ?? []) {
      if (step.action === 'up') floor += step.count
      if (step.action === 'down') floor -= step.count
      if (step.action === 'add') people += step.count
      if (step.action === 'remove') people -= step.count
      check()
    }
  }

  return problems
}

/** 檢查所有題目 */
export function validateAllQuestions(): void {
  const seenIds = new Set<string>()
  let problemCount = 0

  for (const q of allQuestions) {
    const problems = checkQuestion(q)
    if (seenIds.has(q.id)) problems.push('題號重複')
    seenIds.add(q.id)

    for (const p of problems) {
      console.warn(`【題目 ${q.id}】${p}`)
      problemCount++
    }
  }

  if (problemCount === 0) {
    console.info(`✅ 檢查完 ${allQuestions.length} 條題目，冇發現問題`)
  }
}

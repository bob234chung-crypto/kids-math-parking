// =============================================
// 0–10 大數字按鈕元件
// 專為 4–7 歲小朋友同平板觸控設計
// =============================================

interface NumberPadProps {
  /** 小朋友撳咗邊個數字 */
  onSelect: (num: number) => void
  /** 答啱之後鎖住按鈕，避免重複撳 */
  disabled: boolean
  /** 呢題已經撳錯咗嘅數字（會變灰） */
  wrongNumbers: number[]
  /** 答啱咗嘅數字（會變綠色發亮） */
  correctNumber: number | null
}

// 0 至 10 一共 11 個數字
const NUMBERS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

export function NumberPad({
  onSelect,
  disabled,
  wrongNumbers,
  correctNumber,
}: NumberPadProps) {
  return (
    <div className="number-pad" role="group" aria-label="揀答案數字 0 至 10">
      {NUMBERS.map((num) => {
        const isWrong = wrongNumbers.includes(num)
        const isCorrect = correctNumber === num

        // 根據狀態決定按鈕樣式
        let stateClass = ''
        if (isCorrect) stateClass = 'is-correct'
        else if (isWrong) stateClass = 'is-wrong'

        return (
          <button
            key={num}
            type="button"
            className={`num-btn ${stateClass}`}
            disabled={disabled || isWrong}
            onClick={() => onSelect(num)}
          >
            {num}
          </button>
        )
      })}
    </div>
  )
}

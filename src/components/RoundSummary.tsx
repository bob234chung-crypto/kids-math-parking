// =============================================
// 每 5 題（或完成一組）嘅總結畫面
// 顯示小朋友今輪得到幾多粒星
// =============================================

interface RoundSummaryProps {
  /** 今輪做咗幾多題 */
  roundTotal: number
  /** 今輪得到幾多粒星 */
  roundStars: number
  /** 仲有冇下一輪題目可以繼續玩 */
  hasMore: boolean
  /** 撳「繼續玩」或者「再玩一次」 */
  onContinue: () => void
  /** 撳「返主頁」 */
  onBackHome: () => void
}

/** 根據得星數俾一句鼓勵說話 */
function getSummaryMessage(stars: number, total: number): string {
  if (stars === total && total > 0) return '全部答啱！你真係超級叻！'
  if (stars >= Math.ceil(total * 0.6)) return '做得好好呀！繼續加油！'
  return '好努力呀！再玩多幾次會越嚟越叻！'
}

export function RoundSummary({
  roundTotal,
  roundStars,
  hasMore,
  onContinue,
  onBackHome,
}: RoundSummaryProps) {
  // 砌出星星陣列：有星係實心 ⭐，冇星係淡色 ☆
  const starSlots = Array.from({ length: roundTotal }, (_, i) => i < roundStars)

  return (
    <section className="summary-card" aria-label="今輪總結">
      <h2 className="summary-title">
        {hasMore ? '完成一輪喇！' : '全部做完喇！'}
      </h2>

      <div className="summary-stars" aria-label={`得到 ${roundStars} 粒星`}>
        {starSlots.map((earned, idx) => (
          <span
            key={idx}
            className={`summary-star ${earned ? 'is-earned' : 'is-empty'}`}
          >
            {earned ? '⭐' : '☆'}
          </span>
        ))}
      </div>

      <p className="summary-score">
        今輪完成 <strong>{roundTotal}</strong> 題，得到{' '}
        <strong>{roundStars}</strong> 粒星！
      </p>

      <p className="summary-message">
        {getSummaryMessage(roundStars, roundTotal)}
      </p>

      <div className="summary-actions">
        <button
          type="button"
          className="big-btn btn-primary"
          onClick={onContinue}
        >
          {hasMore ? '繼續玩下一輪' : '再玩一次'}
        </button>

        <button
          type="button"
          className="big-btn btn-secondary"
          onClick={onBackHome}
        >
          返主頁揀過
        </button>
      </div>
    </section>
  )
}

import { useMemo, useState } from 'react'

const POPULAR_REGIONS = ['서울', '부산', '제주도', '강릉', '전주', '경주', '여수', '속초']

function toDateInputValue(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function SearchForm({ onSubmit, loading }) {
  const [region, setRegion] = useState('')
  const [date, setDate] = useState('')

  const { min, max } = useMemo(() => {
    const today = new Date()
    const maxDate = new Date(today)
    maxDate.setDate(maxDate.getDate() + 4)
    return { min: toDateInputValue(today), max: toDateInputValue(maxDate) }
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    if (!region.trim() || !date) return
    onSubmit({ region: region.trim(), date })
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="region">가고 싶은 지역</label>
        <input
          id="region"
          list="popular-regions"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          placeholder="예: 제주도, 부산 해운대"
          required
        />
        <datalist id="popular-regions">
          {POPULAR_REGIONS.map((r) => (
            <option key={r} value={r} />
          ))}
        </datalist>
      </div>

      <div className="field">
        <label htmlFor="date">여행 날짜</label>
        <input
          id="date"
          type="date"
          value={date}
          min={min}
          max={max}
          onChange={(e) => setDate(e.target.value)}
          required
        />
        <p className="hint">날씨 예보 특성상 오늘부터 5일 이내 날짜만 선택할 수 있어요.</p>
      </div>

      <button type="submit" disabled={loading}>
        {loading ? '추천 찾는 중…' : '추천 받기'}
      </button>
    </form>
  )
}

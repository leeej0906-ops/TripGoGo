import { useState } from 'react'
import SearchForm from './components/SearchForm'
import ResultView from './components/ResultView'
import './App.css'

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:5000')

function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSearch({ region, date }) {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch(`${API_BASE}/api/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ region, date }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '추천을 불러오지 못했습니다.')
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>팀트립고고</h1>
        <p>지역과 날짜를 선택하면 날씨에 맞는 숨은 명소·맛집을 추천해드려요.</p>
      </header>

      <SearchForm onSubmit={handleSearch} loading={loading} />

      {error && <p className="error">{error}</p>}
      {result && <ResultView result={result} />}
    </div>
  )
}

export default App

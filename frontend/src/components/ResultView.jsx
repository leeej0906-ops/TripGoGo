function kakaoMapSearchUrl(region, name) {
  return `https://map.kakao.com/link/search/${encodeURIComponent(`${region} ${name}`)}`
}

export default function ResultView({ result }) {
  const { region, weather, recommendation } = result

  return (
    <div className="result">
      <section className="weather-card">
        <h2>
          {region} · {weather.date}
        </h2>
        <p className="weather-condition">{weather.condition}</p>
        <p className="weather-temp">
          {weather.temp_min}° ~ {weather.temp_max}°C · 강수확률 {weather.pop}%
        </p>
        {recommendation.weather_summary && (
          <p className="weather-summary">{recommendation.weather_summary}</p>
        )}
      </section>

      <section className="rec-section">
        <h3>숨겨진 현지 명소</h3>
        <div className="card-grid">
          {recommendation.hidden_spots.map((spot) => (
            <article className="rec-card" key={spot.name}>
              <h4>{spot.name}</h4>
              <p>{spot.description}</p>
              <p className="why">{spot.why_this_weather}</p>
              <a
                className="map-link"
                href={kakaoMapSearchUrl(region, spot.name)}
                target="_blank"
                rel="noreferrer"
              >
                지도에서 보기 ↗
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="rec-section">
        <h3>현지인 숨은 맛집</h3>
        <div className="card-grid">
          {recommendation.local_restaurants.map((place) => (
            <article className="rec-card" key={place.name}>
              <h4>{place.name}</h4>
              <p>{place.menu}</p>
              <p className="why">{place.why_this_weather}</p>
              <a
                className="map-link"
                href={kakaoMapSearchUrl(region, place.name)}
                target="_blank"
                rel="noreferrer"
              >
                지도에서 보기 ↗
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

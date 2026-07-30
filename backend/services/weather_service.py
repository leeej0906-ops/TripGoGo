import os

import requests

FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast"


def get_weather_for_date(lat: float, lon: float, target_date: str) -> dict:
    """OpenWeatherMap 5일/3시간 예보에서 target_date('YYYY-MM-DD')에 해당하는
    구간을 모아 하루 단위 날씨 요약으로 정제한다.

    무료 티어는 최대 5일 이내 예보만 제공하므로, 그 이후 날짜는 ValueError를 던진다.
    """
    api_key = os.environ["OPENWEATHER_API_KEY"]
    resp = requests.get(
        FORECAST_URL,
        params={"lat": lat, "lon": lon, "appid": api_key, "units": "metric", "lang": "kr"},
        timeout=5,
    )
    resp.raise_for_status()
    data = resp.json()

    day_entries = [entry for entry in data["list"] if entry["dt_txt"].startswith(target_date)]
    if not day_entries:
        raise ValueError(
            f"{target_date}에 대한 예보 데이터가 없습니다. "
            "(OpenWeatherMap 무료 API는 오늘로부터 최대 5일 이내 예보만 제공합니다)"
        )

    temps = [e["main"]["temp"] for e in day_entries]
    pops = [e.get("pop", 0) for e in day_entries]
    conditions = [e["weather"][0]["description"] for e in day_entries]
    representative_condition = max(set(conditions), key=conditions.count)

    return {
        "date": target_date,
        "condition": representative_condition,
        "temp_min": round(min(temps), 1),
        "temp_max": round(max(temps), 1),
        "pop": round(max(pops) * 100),
    }

import json
import sys

from dotenv import load_dotenv

from services.gemini_service import generate_recommendations
from services.kakao_service import geocode_region
from services.weather_service import get_weather_for_date


def get_travel_recommendation(region: str, date: str) -> dict:
    location = geocode_region(region)
    weather = get_weather_for_date(location["lat"], location["lon"], date)
    recommendation = generate_recommendations(region, weather)
    return {
        "region": region,
        "location": location,
        "weather": weather,
        "recommendation": recommendation,
    }


if __name__ == "__main__":
    load_dotenv()

    region = sys.argv[1] if len(sys.argv) > 1 else "제주도"
    date = sys.argv[2] if len(sys.argv) > 2 else "2026-08-01"

    result = get_travel_recommendation(region, date)
    print(json.dumps(result, ensure_ascii=False, indent=2))

import json
import os

from google import genai
from google.genai import types

_client = None

RECOMMENDATION_SCHEMA = {
    "type": "object",
    "properties": {
        "weather_summary": {"type": "string"},
        "hidden_spots": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "description": {"type": "string"},
                    "why_this_weather": {"type": "string"},
                },
                "required": ["name", "description", "why_this_weather"],
            },
        },
        "local_restaurants": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "menu": {"type": "string"},
                    "why_this_weather": {"type": "string"},
                },
                "required": ["name", "menu", "why_this_weather"],
            },
        },
    },
    "required": ["weather_summary", "hidden_spots", "local_restaurants"],
}


def _get_client() -> genai.Client:
    global _client
    if _client is None:
        _client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    return _client


def _build_prompt(region: str, weather: dict) -> str:
    return f"""당신은 국내 지역 여행 전문가입니다. 아래 조건에 맞는 추천을 한국어로 작성하세요.

여행 지역: {region}
날씨: {weather['condition']}, 최저 {weather['temp_min']}도 / 최고 {weather['temp_max']}도, 강수확률 {weather['pop']}%

요구사항:
- 관광 안내 책자에 잘 나오지 않는 "숨겨진 현지 명소" 3곳을 추천하세요.
- 현지인이 즐겨 찾는 "숨은 맛집" 3곳을 추천하세요.
- 각 추천마다 위 날씨 조건에서 왜 그 장소가 적합한지 이유를 함께 제시하세요 (예: 비/폭염이면 실내·그늘 위주, 맑고 선선하면 야외 위주).
"""


def generate_recommendations(region: str, weather: dict) -> dict:
    client = _get_client()
    model = os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")

    response = client.models.generate_content(
        model=model,
        contents=_build_prompt(region, weather),
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=RECOMMENDATION_SCHEMA,
        ),
    )
    return json.loads(response.text)

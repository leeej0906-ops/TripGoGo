# 팀트립고고 (TripGoGo)

가고 싶은 지역과 여행 날짜를 선택하면, 그날의 날씨에 맞춰 숨겨진 현지 명소와 현지인 맛집을 추천해주는 반응형 웹앱입니다.

전체 기획 내용은 [PRD.md](./PRD.md), 저장소 구조/개발 가이드는 [CLAUDE.md](./CLAUDE.md)를 참고하세요.

## 핵심 기능

1. 지역 선택 + 여행 날짜 선택
2. 선택한 지역·날짜의 날씨 조회 (카카오맵으로 위경도 변환 → OpenWeatherMap 예보 조회)
3. 정제된 날씨 정보를 Gemini에 전달해 "날씨 맞춤형 숨은 명소 3곳 + 숨은 맛집 3곳" 생성
4. 각 추천 카드에서 카카오맵 검색 링크로 바로 위치 확인 가능

## 기술 스택

- **프론트엔드**: React + Vite
- **백엔드**: Python 3.11 + Flask
- **외부 API**: 카카오맵(Local) API, OpenWeatherMap, Gemini (`google-genai` SDK)

## 프로젝트 구조

```
api/
  recommend.py            # Vercel Serverless Function 진입점 (backend/app.py의 Flask 앱을 그대로 재노출)
backend/
  app.py                  # Flask 엔드포인트 (POST /api/recommend)
  pipeline.py             # 카카오맵 → OpenWeatherMap → Gemini 파이프라인
  services/
    kakao_service.py      # 지역명 → 위도/경도
    weather_service.py    # 위경도 + 날짜 → 날씨 요약
    gemini_service.py     # 날씨 + 지역 → 추천 생성 (JSON 스키마 강제)
  requirements.txt
  .env.example
frontend/
  src/
    App.jsx
    components/
      SearchForm.jsx      # 지역/날짜 입력
      ResultView.jsx       # 날씨 요약 + 추천 카드 (카카오맵 링크 포함)
requirements.txt           # api/recommend.py용 (Vercel Python 런타임이 여기서 의존성을 찾음)
vercel.json                # 프론트엔드 빌드 설정
PRD.md
CLAUDE.md
```

## 실행 방법

### 1. 백엔드

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # 아래 API 키를 채워넣기
python app.py          # http://localhost:5000
```

`.env`에 필요한 값:

| 변수 | 발급처 | 비고 |
|---|---|---|
| `KAKAO_REST_API_KEY` | [카카오 디벨로퍼스](https://developers.kakao.com) → 내 애플리케이션 → 앱 키 → **REST API 키** | 반드시 REST API 키(JavaScript 키 아님). 앱의 "제품 설정 → 카카오맵"이 활성화되어 있어야 함 |
| `OPENWEATHER_API_KEY` | [OpenWeatherMap](https://openweathermap.org/api) | 무료 티어는 최대 5일 이내 예보만 제공 |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) | `AIzaSy`로 시작하는 키인지 확인 |
| `GEMINI_MODEL` | (선택) | 기본값 `gemini-2.5-flash` |

콘솔에서 파이프라인만 단독 테스트하려면:

```bash
python pipeline.py "제주도" "2026-08-01"
```

### 2. 프론트엔드

```bash
cd frontend
npm install
npm run dev   # http://localhost:5173 (포트 사용 중이면 자동으로 다음 포트)
```

개발 모드(`npm run dev`)에서는 기본적으로 `http://localhost:5000`의 백엔드를 호출합니다. 다른 주소를 쓰려면 `frontend/.env`에 `VITE_API_BASE_URL`을 설정하세요. 프로덕션 빌드(`npm run build`)에서는 `VITE_API_BASE_URL`이 없으면 같은 도메인의 `/api/recommend`를 상대 경로로 호출합니다.

## Vercel 배포

이 저장소는 프론트엔드(정적 사이트)와 백엔드(Python Serverless Function, `api/recommend.py`)를 하나의 Vercel 프로젝트로 함께 배포하도록 구성되어 있습니다.

1. **Vercel 프로젝트 설정 → General → Root Directory**를 저장소 루트(비워두거나 `.`)로 설정하세요. `frontend`로 설정되어 있으면 루트의 `api/`, `vercel.json`이 배포 대상에서 빠져 백엔드 호출이 실패합니다.
2. **Settings → Environment Variables**에 아래 값을 등록하세요 (backend/.env와 동일한 값):
   - `KAKAO_REST_API_KEY`
   - `OPENWEATHER_API_KEY`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (선택, 기본값 `gemini-2.5-flash`)
3. 재배포하면 `vercel.json`의 `buildCommand`(`cd frontend && npm install && npm run build`)로 프론트엔드가 빌드되고, `api/recommend.py`가 `POST /api/recommend`로 자동 노출됩니다. 프론트엔드는 같은 도메인이므로 `VITE_API_BASE_URL`을 별도로 설정할 필요가 없습니다.

참고: Vercel Hobby 플랜은 서버리스 함수 실행 시간에 제한이 있어(기본 10초), Gemini 응답이 느리면 타임아웃이 날 수 있습니다. 반복적으로 타임아웃이 발생하면 `vercel.json`에 `functions` 설정으로 `maxDuration`을 늘리거나 플랜을 확인하세요.

## 참고

- OpenWeatherMap 무료 티어 제약으로 여행 날짜는 오늘부터 5일 이내만 선택 가능합니다.
- 명소/맛집 추천은 Gemini가 생성한 텍스트이므로, 실제 방문 전 정보를 한 번 더 확인하는 것을 권장합니다.

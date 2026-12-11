# SkyHaul

## A clearer road ahead

A truck trip planner with room to see the whole journey. SkyHaul brings departure, cargo and weather into one view, so a driver can compare up to three routes before setting out.

## Your trip in three steps

**1. Tell us where you are headed.** Choose the origin and destination, departure, cargo weight and weather checkpoint spacing. The wide planning form keeps the trip details together.

**2. Look along the road.** The full width map shows route alternatives, checkpoints and weather risks. Arrival times label a few checkpoints and the end. Hover a checkpoint for its time and risk, or click it for its forecast and the reason for its risk level.

![SkyHaul trip planner with a live route and weather forecast](docs/screenshot.jpg)

**3. Choose a way forward.** Compare the cards below the map. Selecting a card highlights its road; hovering or focusing a card previews it.

![SkyHaul route cards comparing distances, arrival times and weather risks](docs/routes.jpg)

## Follow the forecast

The forecast band sits beneath the map. Drag its slider or press Play to move from departure through the next 48 hours. A marker shows the truck's estimated position. Risk levels have text labels as well as colors.

## Why it looks this way

* The page follows the trip: enter details, inspect the map, compare the options. On a phone the same sections stack vertically.
* Warm ivory, deep teal and coral keep the interface quiet around the weather colors. Rounded panels and an editorial headline give SkyHaul its own character.
* The body uses the existing locally served Overpass font. Display headings use a system serif font, with no extra font package or external font service.
* Theme values live in `frontend/src/theme.ts`. Styling uses MUI theme and sx; there is no additional style framework.

## Bring SkyHaul to your machine

Docker and a [TomTom API key](https://developer.tomtom.com/) are required. From the project folder:

```bash
cp .env.example .env
```

Set `TOMTOM_API_KEY` and a random `DJANGO_SECRET_KEY` in the ignored `.env`, then run:

```bash
docker compose up -d
```

Open **http://localhost:5175**. The API is at **http://localhost:8002/api/v1**. Docker resources use the `skyhaul` name, including `skyhaul-frontend-1`, `skyhaul-backend-1`, `skyhaul_default` and `skyhaul_node_modules`.

To check the code and build the website:

```bash
docker compose run --rm --no-deps frontend sh -c "npm ci && npm run check && npm test && npm run build"
docker compose run --rm --no-deps backend sh -c "pip install -r requirements-dev.txt && ruff check . && ruff format --check . && pytest"
```

## Behind the recommendation

TomTom supplies truck routes using cargo plus 35,000 lb for the empty truck. When the fastest search finds fewer than three, SkyHaul asks again for eco and short routes. Open-Meteo supplies the forecast at each checkpoint's estimated arrival time: wind at the nearest hour, and rain, snow and gusts for the hour the truck drives into. Checkpoints include both ends of the trip and the chosen 10, 25 or 50 mile intervals.

Each stretch takes the worse weather risk at its ends. The worst of wind, rain and snow determines a checkpoint's level, with cargo rules applied too. Wind at 55 mph means No Travel; at 45–54 mph cargo above 30,000 lb means No Travel; at 35–44 mph cargo above 40,000 lb means Severe.

Routes with No Travel stretches are considered last. The comparison then uses Severe miles, High miles, average risk weighted by miles, and driving time. Severe totals include No Travel. Differences under 0.1 mile or 0.05 average risk level are ties. The recommended card explains the deciding comparison.

Cargo excludes the empty truck and is limited to 45,000 lb. Places are in the US. Departure is limited to 13 days ahead; a trip that would end past the forecast asks for an earlier departure. The form copies three backend limits by hand (13 days, 45,000 lb, three routes) and the API still checks them. Times use the browser's time zone. Wind is sustained wind; gusts are shown separately. Rain includes showers.

## Service boundaries and privacy

TomTom may return fewer than three alternatives. Open-Meteo usage limits may delay a forecast; temporary heatmap limits are retried. Long routes share weather lookups to reduce requests. Forecast coverage is finite, and OpenFreeMap tiles are an external service with visible attribution.

The TomTom key stays in Django. Requests validate coordinates, cargo, spacing, departure and corridor size. API answers are checked before display. Provider failures show short messages while diagnostic details stay in server logs. Input survives a failed request. No user records are saved; provider answers use a cache in memory. Trip plans, heatmaps and place search have separate request limits, and rejected input doesn't count. Behind a proxy, `NUM_PROXIES=1` stops a made up forwarded address from skipping them. API answers are sent with `Cache-Control: no-store`.

Compose runs official Node and Python images for local development. The `Dockerfile` builds the production image: it builds the frontend, runs Django with Gunicorn as a user without root rights and serves the planner through WhiteNoise from the same address as the API.

```bash
docker build -t skyhaul .
docker run -p 8000:8000 -e DJANGO_SECRET_KEY=... -e DJANGO_ALLOWED_HOSTS=localhost -e TOMTOM_API_KEY=... skyhaul
```

On a host, also set `NUM_PROXIES=1`; the host's `PORT` is used when it sets one. One Gunicorn process keeps the cache and request limits shared.

## API at a glance

Base URL: `http://localhost:8002/api/v1`.

| Method | Endpoint | Payload | Response |
| --- | --- | --- | --- |
| GET | `/places/?query=chicago` | Search text | `places` with name, latitude and longitude |
| POST | `/trip-plans/` | `origin`, `destination`, ISO `departure`, `load_lbs`, `every_miles` | `routes` with recommendations, summaries, paths, checkpoints and risk stretches |
| POST | `/heatmap/` | `routes` containing checkpoints, `departure`, `load_lbs` | Forecast `hours`, grid steps and `cells` with hourly risk levels |

Locations use `latitude` and `longitude`. Invalid input returns 400 field errors. Other errors use `detail`: 404 for unknown endpoints, 422 for no route or a trip past the forecast, 429 for request limits, 502 for provider failures, 503 for weather usage limits and 500 for unexpected errors. Request limits and a temporary provider wait include `Retry-After`.

## Find your way around the source

| Folder or file | What it holds |
| --- | --- |
| `frontend/src/components/` | Planning form, comparison cards, map and forecast band |
| `frontend/src/hooks/` | Trip and forecast state with stale request cancellation |
| `frontend/src/lib/`, `types/dto/` | HTTP helpers, formatting and API types |
| `backend/trips/risk.py`, `routes.py` | Risk classification, ranking and checkpoints |
| `backend/trips/services.py`, `heatmap.py` | Trip planning and corridor forecasts |
| `backend/trips/tomtom.py`, `open_meteo.py` | Routing and weather providers |
| `backend/trips/serializers.py`, `views.py` | Input validation and API responses |
| `Dockerfile` | Production image |

The stack is React, TypeScript, MUI, Django and DRF. There is no database. The map loads after the form, and the full forecast loads once; changing its hour updates map styling without another forecast download.

See [LICENSE](LICENSE) for the MIT license.

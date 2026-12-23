<img src="assets/icon.png" alt="Celestial Arc orbit icon" width="72">

# Celestial Arc

An offline-first observation planner for the Sun and Moon. Pick a starting point, set a departure time, and trace the day's celestial arc alongside a ground trip.

## Run locally

```sh
docker compose up --build -d
```

Open <http://localhost:8090>. To serve the app without Docker, run `python3 -m http.server 8090 --bind 127.0.0.1` from this directory. After the first successful load on localhost, the browser can reload the cached app offline.

## Plan a trip

1. Choose a preset city, click **Pick on world map**, or enter decimal coordinates. Negative coordinates indicate south or west. Set the date and departure time in the location's time zone.
2. Choose **Sun** or **Moon**. **Direct** sets a straight route from the starting point using the body's azimuth at departure. The route holds that heading while the trip plays. The orange curve shows how the body's direction changes over the day.
3. Enter **Speed (mph)** and **Travel time (min)**. Distance is speed multiplied by travel time in hours. For a 30-minute trip, 3 mph goes 1.5 miles, 12 mph goes 6 miles, and 45 mph goes 22.5 miles. The map scales the ground projection of the celestial arc to the trip range.
4. Select **Play trip** to move from the starting point, or **Play day** to preview the sky on its own from the selected time. During a trip, the green trail follows the ground the traveler has covered, and a dashed line previews the route ahead. At 1×, one second plays one minute of travel or one hour of the sky preview. **Playback** adjusts the animation from 0.25× to 16× while keeping the trip speed, distance, and departure bearing. The Sun or Moon, sky time, and altitude chart advance together.

San Francisco, New York, Los Angeles, and Cleveland have bundled schematic streets and landmarks. **Road snap** routes through the connected street graph where coverage permits. **Load map** fetches OpenStreetMap street and landmark data within about 3 km of the current area and saves it in the browser when offline storage is available. **Download GeoJSON** exports that data. Worldwide regional context uses [Natural Earth 1:50 million land polygons](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/).

The planet layer applies a simple altitude and twilight filter. Polaris and the bundled constellation figures show directions above the horizon. The local calculations use [Paul Schlyter's orbital-elements model](https://www.stjarnhimlen.se/comp/ppcomp.html). Celestial positions and the bundled street maps are approximate.

## Screenshots

### Sun arc and direct trip in San Francisco

![Celestial Arc map and altitude timeline in San Francisco, showing a dashed route along the selected Sun bearing](docs/screenshots/sun-path.png)

### Road-snapped trip in Cleveland

![Celestial Arc walker on a Cleveland street route, showing the green trail behind the walker and the dashed route ahead](docs/screenshots/road-snap-walk.png)

### World location picker

![Global basemap with selectable locations and a marker at Tokyo](docs/screenshots/world-picker.png)

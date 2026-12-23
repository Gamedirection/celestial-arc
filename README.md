<img src="assets/icon.png" alt="Celestial Arc orbit icon" width="72">

# Celestial Arc

An offline-first observation planner for the Sun and Moon. Pick a starting point, set a departure time, and trace the day's celestial arc alongside a ground trip.

Celestial Arc is for skywatchers, photographers planning where the Sun or Moon will be, and anyone exploring how a celestial bearing changes along a walk. It shows a sky arc and an animated ground route together, with a timeline for comparing times and directions. It runs in a browser with no account or backend.

The GitHub Pages workflow publishes the app at [gamedirection.github.io/celestial-arc](https://gamedirection.github.io/celestial-arc/) after it is enabled for the repository.

## Run locally

```sh
docker compose up --build -d
```

Open <http://localhost:8090>. To serve the app without Docker, run `python3 -m http.server 8090 --bind 127.0.0.1` from this directory. After the first successful load on localhost, the browser can reload the cached app offline.

## Plan a trip

1. Choose a preset city, pick a point from **U.S. map** or **World map**, enter decimal coordinates, or click **Pin start** and select a spot on the trip map. With a pin tool active, Enter pins the center of the map and Escape cancels. The date defaults to today in the starting location's time zone.
2. Choose **Sun** or **Moon**. **Follow Sun or Moon** recalculates the heading from the traveler's position and time in one-minute steps. Under **Fixed departure bearing**, enter a compass heading in degrees clockwise from north or leave it blank to use the body's departure bearing. To travel toward a place, choose **Pin destination** and click a spot on the trip map or in a map picker. The trip stops at the pin if it reaches it within the set time. **Clear destination** returns to celestial navigation. The orange curve shows how the body's direction changes over the day.
3. Enter **Speed (mph)** and set a duration, select **Dawn to dusk** for the Sun, or select **Moonrise to moonset** for the Moon. Dawn and dusk use civil twilight at the starting location. The Moon window begins on the selected local date and can end the next day. If either event is missing, set a duration. At 3 mph, a 30-minute trip covers 1.5 miles.
4. Use **Play trip** and **Play day** separately or together. The green line traces the traveled route, and a dashed line previews the route ahead. At 1×, a timed trip alone advances the clock by one minute per second. Full twilight and lunar windows, and the day preview, advance one hour per second. **Playback** changes animation speed independently of the trip's mph. Resuming a paused follow trip restores its sky time.

## Street maps and offline downloads

- **Street map** shows detailed streets as you pan and zoom. It uses [OpenFreeMap](https://openfreemap.org/), [OpenMapTiles](https://openmaptiles.org/), and [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- **Download visible map** saves street tiles for the current viewport and zoom in this browser and exports the visible map features as a GeoJSON file. Open the area online before saving it for offline use.
- **Load map** fetches an OpenStreetMap walking network and landmarks for an area roughly 3 km around the start. **Road snap** uses that network when available, or the bundled schematic streets in San Francisco, New York, Los Angeles, and Cleveland. **Download GeoJSON** exports this separate routing and landmark dataset. A route can end early at the closest reachable street.
- The offline world map includes [Natural Earth country borders](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-boundary-lines-2/), land, lakes, and generalized major roads.

The offline U.S. map covers all 50 states, Washington, D.C., Puerto Rico, and the U.S. Virgin Islands. Choose a region to pick a starting point more precisely. The regional basemap includes [Census Bureau cartographic boundaries](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html) distributed by [Vega Datasets](https://vega.github.io/vega-datasets/datasets/us_10m/) and simplified [Natural Earth major highways](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/roads/).

Select **Cleveland, OH**, then **Download Cleveland map** to save the bundled schematic map as GeoJSON. The file is included in the offline cache. **Fit trip and sky arc** brings both paths back into view. Zooming out shows the regional [Natural Earth lakes](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-lakes-reservoirs/) behind the bundled city detail.

The planet layer applies a simple altitude and twilight filter. Polaris and the bundled constellation figures show directions above the horizon. The local calculations use [Paul Schlyter's orbital-elements model](https://www.stjarnhimlen.se/comp/ppcomp.html). Celestial positions and the bundled street maps are approximate.

## GitHub Pages

In **Settings → Pages**, select **GitHub Actions** as the source. The [Pages workflow](.github/workflows/pages.yml) runs the tests and deploys on pushes to `main`. It can also be started in the **Actions** tab.

## Screenshots

### Following the Sun from dawn in San Francisco

![Celestial Arc map and altitude timeline, with a curved green trail behind the traveler as they follow the Sun](docs/screenshots/sun-path.png)

### Road-snapped trip in Cleveland

![Celestial Arc walker on a Cleveland street route, showing the green trail behind the walker and the dashed route ahead](docs/screenshots/road-snap-walk.png)

### World location picker

![Global basemap with selectable locations and a marker at Tokyo](docs/screenshots/world-picker.png)

### U.S. location picker

![U.S. state boundaries and major highways, with separate insets for Alaska, Hawaii, Puerto Rico, and the U.S. Virgin Islands](docs/screenshots/usa-picker.png)

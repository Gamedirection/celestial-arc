<img src="assets/icon.png" alt="Celestial Arc orbit icon" width="72">

# Celestial Arc

Celestial Arc turns the old image of a moth drawn to a flame into a human-scale journey toward the Sun or Moon. Choose a place and time, then see how the body's changing position in the sky could guide a walk across the ground. The sky arc is the light you follow. The route is your imagined path toward it, mapped at a pace you choose.

It is an observation planner and a visual thought experiment for skywatchers, photographers, and anyone curious about the pull of a bright point in the sky. Compare the celestial arc with an animated ground trip, follow the Sun or Moon as it moves, and see how your path changes with time and speed. The app runs in your browser without an account or backend.

Open the hosted app on [GitHub Pages](https://gamedirection.github.io/celestial-arc/).

## Run locally

```sh
docker compose pull
docker compose up -d
docker compose port celestial-arc 80
```

Open the reported address in your browser using HTTP. After the first load, the browser can reload the cached app offline.

The Compose image is published to [GitHub Container Registry](https://github.com/Gamedirection/celestial-arc/pkgs/container/celestial-arc) for amd64 and arm64. To build the image from the checked-out source instead, run `docker compose -f compose.yaml -f compose.build.yaml up --build -d`. Pushes to `main` publish the `latest` image automatically.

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

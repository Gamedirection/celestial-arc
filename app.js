import './icons.js';
import { position, fixedStar, localDay, localDate, civilDaylight, moonVisibility, planets, polaris, constellations } from './astronomy.js';
import {
  cities, majorCities, nearbyCityMap, streetNetwork, downloadedStreetNetwork, nearbyPoints, walkingPath, trackingPath, pointAlongWalk,
  kilometersPerMile, destinationAt, geographicOffset,
} from './geography.js';
import { baseScale, fitMapCamera, projectSky, renderMap, renderChart } from './map.js';
import { loadWorld, localLand, localLines, renderWorld, worldPoint } from './world.js';
import { loadUSA, moveUSACursor, renderUSA, usaCursor, usaPoint } from './usa.js';
import { downloadPlaceMap, loadPlaceMap, placeMapArea, savedPlaceMap } from './place-map.js';
import { StreetMap, visibleStreetArea } from './street-map.js';

const byId = id => document.getElementById(id);
const cityInput = byId('city');
const dateInput = byId('date');
const timeInput = byId('time');
const scrubber = byId('scrubber');
const map = byId('map');
const chart = byId('chart');
const pointsButton = byId('points-button');
const pointsList = byId('points');
const customForm = byId('custom-location');
const latitude = byId('latitude');
const longitude = byId('longitude');
const customZone = byId('custom-zone');
const locationStatus = byId('location-status');
const worldDialog = byId('world-dialog');
const worldCanvas = byId('world-map');
const usaRegion = byId('usa-region');
const walkButton = byId('walk-toggle');
const skyButton = byId('sky-toggle');
const playbackSpeed = byId('playback-speed');
const speedInput = byId('travel-speed');
const durationInput = byId('travel-time');
const bearingInput = byId('trip-bearing');
const fixedBearingInput = byId('fixed-bearing');
const windowInput = byId('trip-window');
const loadMapButton = byId('load-place-map');
const loadMapStatus = byId('load-map-status');
const downloadMapButton = byId('download-place-map');
const streetMapEnabled = byId('street-map-enabled');
const downloadVisibleMap = byId('download-visible-map');
const streetMapStatus = byId('street-map-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const worldPlaces = Object.values({ ...cities, ...majorCities });
const sampleInterval = 10;
const minimumSkyRange = 2.5;
const availableZones = new Set([
  'UTC', Intl.DateTimeFormat().resolvedOptions().timeZone,
  ...Object.values({ ...cities, ...majorCities }).map(location => location.zone),
  ...(Intl.supportedValuesOf?.('timeZone') ?? []),
]);
for (const [label, entries] of [['Cities with street maps', cities], ['Major cities', majorCities]]) {
  const group = document.createElement('optgroup');
  group.label = label;
  for (const [key, city] of Object.entries(entries)) group.append(new Option(city.name, key));
  cityInput.append(group);
  if (entries === cities) cityInput.add(new Option('Custom coordinates…', 'custom'));
}
for (const zone of [...availableZones].sort()) customZone.add(new Option(zone.replaceAll('_', ' '), zone));
cityInput.value = 'sf';

let observation = cities.sf;
let city = cities.sf;
let network = streetNetwork(city);
let origin = [0, 0];
let target = 'Sun';
let route = 'direct';
let day, skyDay, samples, minute, departureInstant, current, mapResult;
let lastDate = localDate(Date.now(), observation.zone);
let dateWasSelected = false;
dateInput.value = lastDate;
let speed = 3;
let duration = 60;
let range = speed * kilometersPerMile;
let eventWindow = null;
let tripDurationMs = duration * 60000;
let manualDeparture = timeInput.value;
let manualBearing = null;
let trip = null;
let nearby = [];
let selected = null;
let world = null;
let worldLand = null;
let worldLakes = null;
let worldBorders = null;
let usa = null;
let usaBorders = null;
let regionalRoads = null;
let usaUnavailable = false;
let pickerView = 'world';
let worldUnavailable = false;
let worldCursor;
let cachedWorldArea;
let cachedWorldRange;
let detailMap = null;
let pinMode = null;
let destinationPin = null;
let detailArea;
const pendingMaps = new Set();
let walker = null;
let tripPlaying = false;
let dayPlaying = false;
let playbackFrame = 0;
let lastFrame = null;
let streetPaintQueued = false;
let streetSignature = '';
let savingVisibleMap = false;
const streetMap = new StreetMap(() => {
  if (streetPaintQueued) return;
  streetPaintQueued = true;
  requestAnimationFrame(() => {
    streetPaintQueued = false;
    redrawMap();
  });
});
const camera = { x: city.center[0], y: city.center[1], zoom: 1 };
const minutesToDate = value => new Date(day.start + value * 60000);
const readClock = value => day.clock.format(minutesToDate(value));
const compassPoint = azimuth => ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(azimuth / 22.5) % 16];
const groundPoint = sky => projectSky(sky, Math.max(minimumSkyRange, range)).map((value, axis) => value + origin[axis]);
const formatCoordinate = (value, positive, negative) => Math.abs(value).toFixed(4) + '°' + (value === 0 ? '' : ' ' + (value > 0 ? positive : negative));
const formatMiles = kilometers => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(kilometers / kilometersPerMile) + ' mi';
const viewRange = () => Math.max(range, destinationPin ? Math.hypot(...geographicOffset(observation, destinationPin.lat, destinationPin.lon)) : 0);
const roadNetwork = () => detailMap?.network ?? network;
const mapOffset = point => geographicOffset(observation, point.lat, point.lon).map((value, axis) => value + origin[axis]);

function redrawMap() {
  const { width, height } = map.getBoundingClientRect();
  const scale = baseScale(width, height, viewRange()) * camera.zoom;
  const signature = [streetMapEnabled.checked, observation.lat, observation.lon, ...origin, camera.x, camera.y, scale, width, height].join(',');
  if (streetSignature !== signature) {
    streetSignature = signature;
    streetMap.setView(streetMapEnabled.checked
      ? visibleStreetArea({ observation, origin, camera, width, height, scale })
      : null);
  }
  const streetView = streetMap.projected();
  mapResult = renderMap(map, {
    city, worldLand, worldLakes, worldBorders, usaBorders, regionalRoads, origin, network,
    samples, current, trip, nearby, overlays: skyLayers(), selected, walker, range: viewRange(),
    skyRange: Math.max(minimumSkyRange, range),
    pin: destinationPin ? mapOffset(destinationPin) : null, pinMode,
    detailStreets: detailMap?.streets, streetView,
  }, camera);
  byId('street-attribution').hidden = !streetView?.ready;
  downloadVisibleMap.disabled = !streetView || savingVisibleMap;
  byId('map-note').textContent = streetView?.ready ? (streetView.saved ? 'Saved street map' : 'Street map')
    : streetView?.failed === streetView?.total && streetView?.total ? 'Street map unavailable · Regional map'
      : streetView?.total ? 'Loading street map… · Regional map'
        : city ? 'Schematic streets · Regional map' : 'Regional map';
  const estimated = 75 / (mapResult.scale * kilometersPerMile);
  const power = 10 ** Math.floor(Math.log10(estimated));
  const mile = ([1, 2, 5].filter(factor => factor * power <= estimated).at(-1) ?? 1) * power;
  byId('scale-label').textContent = formatMiles(mile * kilometersPerMile);
  byId('scale-line').style.width = mile * kilometersPerMile * mapResult.scale + 'px';
}

streetMapEnabled.addEventListener('change', () => {
  streetMapStatus.textContent = '';
  redrawMap();
  if (streetMapEnabled.checked) streetMap.retry();
});
window.addEventListener('online', () => streetMap.retry());
downloadVisibleMap.addEventListener('click', async () => {
  if (savingVisibleMap || !streetMap.view) return;
  savingVisibleMap = true;
  downloadVisibleMap.disabled = true;
  streetMapStatus.textContent = 'Saving visible map…';
  try {
    const { data, saved, center } = await streetMap.download();
    downloadPlaceMap(placeMapArea(center), data, 'celestial-arc-visible-map.geojson');
    streetMapStatus.textContent = saved ? 'Visible map saved for offline use.' : 'GeoJSON downloaded. Browser storage unavailable.';
  } catch (error) {
    streetMapStatus.textContent = error.message;
  } finally {
    savingVisibleMap = false;
    redrawMap();
  }
});

function skyLayers() {
  const date = current.date;
  const overlays = [];
  if (byId('planets').checked) {
    const sun = position('Sun', date, observation);
    const items = planets.map(name => ({ name, ...position(name, date, observation) }))
      .filter(item => sun.altitude < -4 && item.altitude > 3)
      .map(item => ({ name: item.name, point: groundPoint(item) }));
    overlays.push({ color: '#e8ac78', items });
  }
  if (byId('polaris').checked) {
    const star = fixedStar(polaris, date, observation);
    if (star.altitude > 0) overlays.push({ color: '#c4a8fc', items: [{ name: 'Polaris', point: groundPoint(star) }] });
  }
  if (byId('constellations').checked) {
    for (const figure of constellations) {
      const stars = figure.stars.map(star => fixedStar(star, date, observation));
      const visible = stars.map(star => star.altitude > 0 ? groundPoint(star) : null);
      const items = visible.filter(Boolean).map(point => ({ point }));
      if (items.length) items[0].name = figure.name;
      overlays.push({ color: '#a7b4fc', items, lines: figure.edges.flatMap(([a,b]) => visible[a] && visible[b] ? [[visible[a], visible[b]]] : []) });
    }
  }
  const hasLayers = ['planets', 'polaris', 'constellations'].some(id => byId(id).checked);
  let mode = route === 'roads' ? (trip ? 'Road-snapped trip' : 'No road route in this range')
    : bearingInput.value === 'pin' ? 'Toward pinned destination'
      : bearingInput.value === 'follow' ? 'Following ' + target : 'Fixed bearing';
  if ((route === 'direct' || trip) && hasLayers && !overlays.some(layer => layer.items.length)) mode += ' · Sky layers empty';
  byId('map-mode').textContent = mode;
  return overlays;
}

function selectLandmark(landmark, center = false) {
  selected = landmark;
  if (center) {
    [camera.x, camera.y] = landmark.point;
    togglePoints(false);
  }
  redrawMap();
}

function togglePoints(open) {
  pointsList.hidden = !open;
  pointsButton.setAttribute('aria-expanded', open);
}

function updateLandmarks() {
  const on = (city || detailMap?.points.length) && byId('landmarks').checked;
  const known = city?.points ?? [];
  const downloaded = detailMap?.points.filter(point => !known.some(landmark => landmark[2] === point[2])) ?? [];
  byId('landmark-key').hidden = !on;
  nearby = on && trip ? nearbyPoints({ points: [...known, ...downloaded] }, [trip.points]) : [];
  selected = null;
  pointsButton.hidden = !on;
  byId('points-count').textContent = nearby.length + (nearby.length === 1 ? ' landmark' : ' landmarks');
  pointsList.replaceChildren();
  if (!on) togglePoints(false);
  if (nearby.length === 0) {
    const message = document.createElement('p');
    message.textContent = 'No bundled landmarks within 700 m of this path.';
    pointsList.append(message);
  }
  for (const landmark of nearby) {
    const button = document.createElement('button');
    const name = document.createElement('span');
    const location = document.createElement('small');
    name.textContent = landmark.name;
    location.textContent = Math.round(landmark.distance * 1000 / 10) * 10 + ' m';
    button.append(name, location);
    button.addEventListener('click', () => selectLandmark(landmark, true));
    pointsList.append(button);
  }
}

function skyPoint(when) {
  const index = Math.min(samples.length - 2, Math.floor(when / sampleInterval));
  const start = samples[index];
  const end = samples[index + 1];
  const fraction = (when - start.minute) / (end.minute - start.minute);
  return start.point.map((value, axis) => value + (end.point[axis] - value) * fraction);
}

function loadSkyDay(local) {
  skyDay = local;
  const length = (local.end - local.start) / 60000;
  const intervals = Math.ceil(length / sampleInterval);
  samples = Array.from({ length: intervals + 1 }, (_, index) => {
    const minute = Math.min(index * sampleInterval, length);
    const sky = position(target, new Date(local.start + minute * 60000), observation);
    return { ...sky, minute, point: groundPoint(sky) };
  });
  samples.clock = value => value === length ? '24:00' : local.clock.format(local.start + value * 60000);
  scrubber.max = local.minutes - 1;
  byId('timeline-date').textContent = new Intl.DateTimeFormat('en-US', {
    timeZone: observation.zone, month: 'long', day: 'numeric', year: 'numeric',
  }).format(local.start);
}

function updateSky(instant) {
  if (instant < skyDay.start || instant >= skyDay.end) {
    loadSkyDay(localDay(day.dateAt(instant), observation.zone));
  }
  const elapsed = (instant - skyDay.start) / 60000;
  const date = new Date(instant);
  const sky = position(target, date, observation);
  const localTime = skyDay.clock.format(date);
  current = { ...sky, date, minute: elapsed, point: skyPoint(elapsed), label: target + ' · ' + localTime };
  scrubber.value = Math.floor(elapsed);
  scrubber.setAttribute('aria-valuetext', localTime + ', ' + sky.altitude.toFixed(1) + ' degrees altitude');
  byId('azimuth').textContent = sky.azimuth.toFixed(1) + '° ' + compassPoint(sky.azimuth);
  byId('altitude').textContent = (sky.altitude >= 0 ? '+' : '−') + Math.abs(sky.altitude).toFixed(1) + '°';
  byId('local-time').textContent = localTime;
}

function renderSky() {
  redrawMap();
  renderChart(chart, samples, current, (skyDay.end - skyDay.start) / 60000);
}

function updateTime(value, fit = false) {
  if (tripPlaying || dayPlaying) setPlayback(false, false);
  walker = null;
  byId('trip-progress').textContent = '';
  minute = eventWindow ? (eventWindow.start - day.start) / 60000 : Math.max(0, Math.min(day.minutes - 1, value));
  departureInstant = eventWindow?.start ?? minutesToDate(minute).getTime();
  updateSky(departureInstant);
  const pinned = destinationPin && bearingInput.value === 'pin';
  const fixed = bearingInput.value === 'fixed';
  if (fixed && fixedBearingInput.validity.valid) {
    manualBearing = fixedBearingInput.value === '' ? null : fixedBearingInput.valueAsNumber % 360;
  }
  fixedBearingInput.placeholder = current.azimuth.toFixed(1);
  const [east, north] = pinned ? geographicOffset(observation, destinationPin.lat, destinationPin.lon) : [0, 0];
  const pinDistance = Math.hypot(east, north);
  const heading = pinned ? (Math.atan2(east, north) * 180 / Math.PI + 360) % 360
    : fixed ? manualBearing ?? current.azimuth : current.azimuth;
  const unavailableWindow = windowInput.value !== 'duration' && !eventWindow;
  const follow = bearingInput.value === 'follow';
  const coincidentPin = pinned && pinDistance < .001;
  if (unavailableWindow || coincidentPin) trip = null;
  else if (follow) {
    trip = trackingPath(origin, observation, speed * kilometersPerMile, departureInstant, tripDurationMs,
      (instant, location) => position(target, new Date(instant), location).azimuth);
  } else {
    if (route === 'roads') {
      const streets = roadNetwork();
      trip = streets ? walkingPath(origin, heading, range, streets, pinned ? pinDistance : range) : null;
    } else {
      trip = walkingPath(origin, heading, range, null, pinned ? pinDistance : range);
    }
  }
  walkButton.disabled = !trip;
  byId('walk-reset').disabled = !trip;
  const endpoint = trip?.destination ?? destinationAt(observation, heading, trip?.length ?? range);
  const expectedDistance = pinned ? Math.min(pinDistance, range) : range;
  const summary = byId('trip-summary');
  const headingLabel = fixed && manualBearing !== null ? String(Math.round(heading * 100) / 100) : String(Math.round(heading) % 360);
  summary.textContent = trip
    ? (route === 'roads' && expectedDistance - trip.length > .16
      ? formatMiles(trip.length) + ' of ' + formatMiles(expectedDistance) + ' · Nearest reachable street'
      : formatMiles(trip.length) + ' · ' + headingLabel + '° ' + compassPoint(heading) +
        (pinned ? ' toward pin' : follow ? ' at departure' : ''))
    : unavailableWindow ? (windowInput.value === 'moonlight' ? 'Moonrise-to-moonset' : 'Dawn-to-dusk') + ' is unavailable on this date. Choose a duration.'
      : coincidentPin ? 'Pin a destination away from the start.'
        : 'No reachable street from this starting point. Choose a nearby street or use Direct.';
  summary.title = trip && route === 'direct'
    ? 'Destination: ' + formatCoordinate(endpoint.lat, 'N', 'S') + ', ' + formatCoordinate(endpoint.lon, 'E', 'W')
    : '';
  timeInput.value = unavailableWindow ? '' : readClock(minute);
  updateLandmarks();
  if (fit) fitPlan();
  renderSky();
}

function setPlayback(playTrip, playDay) {
  tripPlaying = playTrip;
  dayPlaying = playDay;
  cancelAnimationFrame(playbackFrame);
  lastFrame = null;
  updatePlaybackControls();
  if (playTrip || playDay) playbackFrame = requestAnimationFrame(advancePlayback);
}

function updatePlaybackControls() {
  walkButton.querySelector('[data-icon="play"]').hidden = tripPlaying;
  walkButton.querySelector('[data-icon="pause"]').hidden = !tripPlaying;
  byId('walk-action').textContent = tripPlaying ? 'Pause trip' : 'Play trip';
  byId('sky-action').textContent = dayPlaying ? 'Pause day' : 'Play day';
  if (!tripPlaying && walker) walker.stride = 0;
}

function advancePlayback(now) {
  if (!tripPlaying && !dayPlaying) return;
  if (lastFrame === null) lastFrame = now;
  if (now - lastFrame >= 30) {
    const delta = Math.min(now - lastFrame, 100);
    const multiplier = Number(playbackSpeed.value);
    lastFrame = now;
    const instant = current.date.getTime();
    const dayEnd = skyDay.end - 1;
    let elapsed = delta * multiplier * (dayPlaying || eventWindow ? 3600 : 60);
    if (dayPlaying) elapsed = Math.min(elapsed, dayEnd - instant);
    let tripFinished = false;
    if (tripPlaying) {
      const kilometersPerHour = speed * kilometersPerMile;
      const remainingTime = (trip.length - walker.traveled) * 3600000 / kilometersPerHour;
      const travelTime = Math.min(remainingTime, elapsed);
      tripFinished = remainingTime - travelTime < 1e-6;
      const next = tripFinished ? trip.length : walker.traveled + travelTime * kilometersPerHour / 3600000;
      const point = pointAlongWalk(trip, next);
      if (Math.abs(point[0] - walker.point[0]) > .0001) walker.facing = point[0] > walker.point[0] ? 1 : -1;
      walker.point = point;
      walker.traveled = next;
      walker.label = formatMiles(next);
      byId('trip-progress').textContent = walker.label + ' / ' + formatMiles(trip.length);
      walker.phase += delta * .013 * Math.sqrt(multiplier);
      walker.stride = reducedMotion.matches ? 0 : 1.3 * Math.sin(walker.phase);
      if (!dayPlaying) elapsed = travelTime;
    }
    const nextInstant = instant + Math.round(elapsed);
    const dayFinished = dayPlaying && nextInstant >= dayEnd;
    updateSky(nextInstant);
    if (tripFinished || dayFinished) {
      if (tripFinished) tripPlaying = false;
      if (dayFinished) dayPlaying = false;
      updatePlaybackControls();
    }
    renderSky();
  }
  if (tripPlaying || dayPlaying) playbackFrame = requestAnimationFrame(advancePlayback);
}

function inputMinute() {
  const requested = timeInput.value;
  if (!requested) return minute ?? 0;
  const wallMinutes = value => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
  const requestedMinute = wallMinutes(requested);
  let following = null;
  for (let m = 0; m < day.minutes; m++) {
    const candidate = readClock(m);
    if (candidate === requested) return m;
    if (following === null && wallMinutes(candidate) > requestedMinute) following = m;
  }
  return following ?? day.minutes - 1;
}

function rebuild() {
  if (tripPlaying || dayPlaying) setPlayback(false, false);
  walker = null;
  const fixed = bearingInput.value === 'fixed';
  byId('fixed-bearing-field').hidden = !fixed;
  fixedBearingInput.disabled = !fixed;
  if (speedInput.validity.valid) speed = speedInput.valueAsNumber;
  if (!durationInput.disabled && durationInput.validity.valid) duration = durationInput.valueAsNumber;
  if (dateInput.validity.valid) lastDate = dateInput.value;
  day = localDay(lastDate, observation.zone);
  if (day.minutes === 0) {
    lastDate = day.dateAt(day.end);
    dateInput.value = lastDate;
    day = localDay(lastDate, observation.zone);
  }
  const useEvents = windowInput.value !== 'duration';
  const solar = windowInput.value === 'daylight';
  const daylight = solar ? civilDaylight(day, observation) : null;
  eventWindow = solar ? daylight && { start: daylight.dawn, end: daylight.dusk }
    : useEvents ? moonVisibility(day, observation) : null;
  tripDurationMs = eventWindow ? eventWindow.end - eventWindow.start : duration * 60000;
  range = speed * tripDurationMs / 3600000 * kilometersPerMile;
  refreshWorldLand();
  byId('trip-duration-field').hidden = useEvents;
  timeInput.disabled = useEvents;
  durationInput.disabled = useEvents;
  walkButton.title = eventWindow
    ? 'At 1×, one second plays one hour of this trip window.'
    : 'At 1×, one second plays one minute of the trip alone.';
  const windowSummary = byId('trip-window-summary');
  windowSummary.hidden = !eventWindow;
  windowSummary.textContent = eventWindow
    ? (solar ? 'Dawn ' : 'Moonrise ') + day.clock.format(eventWindow.start) +
      (solar ? ' · Dusk ' : ' · Moonset ') + day.clock.format(eventWindow.end) +
      (day.dateAt(eventWindow.start) === day.dateAt(eventWindow.end) ? '' : ' (next day)')
    : '';
  loadSkyDay(day);
  byId('arc-label').textContent = target + ' arc';
  byId('coordinates').textContent = formatCoordinate(observation.lat, 'N', 'S') + '  ·  ' + formatCoordinate(observation.lon, 'E', 'W');
  byId('timezone').textContent = observation.zone.replaceAll('_', ' ') + ' · Local time';
  updateTime(inputMinute(), true);
}

function fitPlan() {
  const { width, height } = map.getBoundingClientRect();
  if (width > 0 && height > 0) {
    const points = [origin, ...samples.map(sample => sample.point), ...(trip?.points ?? [])];
    if (destinationPin) points.push(mapOffset(destinationPin));
    Object.assign(camera, fitMapCamera(width, height, viewRange(), points));
  }
  selected = null;
}

function resetMap() {
  fitPlan();
  if (mapResult) redrawMap();
}

function activateLocation(location, mapDetails) {
  observation = location;
  if (!dateWasSelected) dateInput.value = localDate(Date.now(), observation.zone);
  detailMap = null;
  const mapCity = mapDetails?.city ?? null;
  if (mapCity !== city) network = mapCity ? streetNetwork(mapCity) : null;
  city = mapCity;
  byId('download-cleveland-map').hidden = city !== cities.cleveland;
  origin = mapDetails?.origin ?? [0, 0];
  const roadButton = document.querySelector('[data-route="roads"]');
  roadButton.disabled = !city;
  byId('landmarks').disabled = !city;
  if (!city && route === 'roads') {
    selectRoute('direct');
  }
  rebuild();
  restorePlaceMap();
}

function applyCoordinates(lat, lon, zone) {
  const mapDetails = nearbyCityMap({ lat, lon });
  activateLocation({ lat, lon, zone: zone || mapDetails?.city.zone || 'UTC' }, mapDetails);
  locationStatus.textContent = 'Custom location applied.';
}

cityInput.addEventListener('change', () => {
  const key = cityInput.value;
  customForm.hidden = key !== 'custom';
  if (key === 'custom') {
    if (!latitude.value && !longitude.value) {
      latitude.value = observation.lat;
      longitude.value = observation.lon;
    }
    locationStatus.textContent = 'Apply coordinates to update the map.';
    latitude.focus();
    return;
  }
  const preset = cities[key];
  activateLocation(preset ?? majorCities[key], preset ? { city: preset } : null);
});

customForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!customForm.reportValidity()) return;
  applyCoordinates(latitude.valueAsNumber, longitude.valueAsNumber, customZone.value);
});
customForm.addEventListener('input', () => {
  locationStatus.textContent = 'Apply coordinates to update the map.';
});
dateInput.addEventListener('change', () => {
  if (dateInput.validity.valid) dateWasSelected = true;
  rebuild();
});
windowInput.addEventListener('change', () => {
  if (windowInput.value === 'duration') timeInput.value = manualDeparture;
  else {
    if (!timeInput.disabled) manualDeparture = timeInput.value;
    target = windowInput.value === 'moonlight' ? 'Moon' : 'Sun';
    for (const button of document.querySelectorAll('[data-body]')) {
      button.setAttribute('aria-pressed', button.dataset.body === target);
    }
  }
  rebuild();
});
bearingInput.addEventListener('change', () => {
  if (bearingInput.value !== 'pin') setDestinationPin(null);
  if (bearingInput.value === 'follow' && route === 'roads') {
    selectRoute('direct');
  }
  rebuild();
});
fixedBearingInput.addEventListener('input', () => {
  if (fixedBearingInput.validity.valid) updateTime(minute, true);
});
fixedBearingInput.addEventListener('change', () => fixedBearingInput.reportValidity());
for (const input of [speedInput, durationInput]) {
  input.addEventListener('change', () => {
    if (!input.reportValidity()) return;
    rebuild();
  });
}
timeInput.addEventListener('focus', () => {
  if (tripPlaying || dayPlaying) { setPlayback(false, false); redrawMap(); }
});
timeInput.addEventListener('change', () => updateTime(inputMinute()));
scrubber.addEventListener('input', () => {
  if (windowInput.value !== 'duration') {
    if (tripPlaying || dayPlaying) setPlayback(false, false);
    walker = null;
    byId('trip-progress').textContent = '';
    updateSky(skyDay.start + Number(scrubber.value) * 60000);
    renderSky();
    return;
  }
  if (skyDay.start !== day.start) {
    day = skyDay;
    lastDate = day.dateAt(day.start);
    dateWasSelected = true;
    dateInput.value = lastDate;
  }
  updateTime(Number(scrubber.value));
});
walkButton.addEventListener('click', () => {
  if (!trip) return;
  if (tripPlaying) {
    setPlayback(false, dayPlaying);
    redrawMap();
    return;
  }
  if (!walker || walker.traveled >= trip.length) resetWalker();
  else if (bearingInput.value === 'follow') {
    const elapsed = walker.traveled * 3600000 / (speed * kilometersPerMile);
    updateSky(departureInstant + Math.round(elapsed));
  }
  setPlayback(true, dayPlaying);
  renderSky();
});
skyButton.addEventListener('click', () => {
  if (dayPlaying) {
    setPlayback(tripPlaying, false);
    return;
  }
  if (!tripPlaying && current.date.getTime() >= skyDay.end - 60000) updateSky(skyDay.start);
  setPlayback(tripPlaying, true);
  renderSky();
});
byId('walk-reset').addEventListener('click', () => {
  if (!trip) return;
  setPlayback(false, dayPlaying);
  resetWalker();
  renderSky();
});
function resetWalker() {
  walker = { facing: 1, phase: 0, stride: 0, traveled: 0, point: trip.points[0], label: '0 mi' };
  byId('trip-progress').textContent = '0 mi / ' + formatMiles(trip.length);
  updateSky(departureInstant);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && (tripPlaying || dayPlaying)) {
    setPlayback(false, false);
    redrawMap();
  }
});

function refreshWorldLand() {
  const coverage = viewRange();
  if ((world || usa) && (cachedWorldArea !== observation || cachedWorldRange !== coverage)) {
    const extent = Math.min(10000, Math.max(600, coverage * 4));
    worldLand = world ? localLand(world.land, observation, extent) : null;
    worldLakes = world ? localLand(world.lakes, observation, extent) : null;
    worldBorders = world ? localLines(world.borders, observation, extent) : null;
    usaBorders = usa ? localLand(usa.states.flatMap(([, polygons]) => polygons), observation, extent) : null;
    regionalRoads = localLines([...(world?.roads ?? []), ...(usa?.roads ?? [])], observation, extent);
    cachedWorldArea = observation;
    cachedWorldRange = coverage;
  }
  byId('map-note').textContent = city
    ? world ? 'Schematic streets · Natural Earth regional map' : 'Ground projection · Schematic map'
    : world ? 'Natural Earth · Regional highways and borders'
      : usa ? 'U.S. Census boundaries · Natural Earth highways'
        : worldUnavailable ? 'Coordinate grid · World map unavailable' : 'Loading regional map…';
}

function applyPlaceMap(result) {
  const { data, offline } = result;
  const toPoint = ([lon, lat]) => geographicOffset(observation, lat, lon).map((value, index) => value + origin[index]);
  const streets = [];
  const ways = [];
  const points = [];
  for (const feature of data.features) {
    if (feature.geometry.type === 'LineString') {
      const line = feature.geometry.coordinates.map(toPoint);
      streets.push(line);
      ways.push({ points: line, properties: feature.properties ?? {} });
    }
    if (feature.geometry.type === 'Point') points.push([...toPoint(feature.geometry.coordinates), feature.properties.name]);
  }
  detailMap = { data, streets, points, network: downloadedStreetNetwork(ways) };
  document.querySelector('[data-route="roads"]').disabled = !roadNetwork();
  byId('landmarks').disabled = !city && points.length === 0;
  downloadMapButton.hidden = false;
  byId('map-attribution').hidden = false;
  byId('load-map-label').textContent = 'Reload map';
  loadMapStatus.textContent = data.features.length
    ? offline ? 'Map saved for offline use' : 'Map loaded · Browser storage unavailable'
    : 'No mapped streets or landmarks in this area';
  if (detailMap.network) loadMapStatus.textContent += ' · Road snap available';
  else if (ways.some(way => !way.properties.nodeIds)) loadMapStatus.textContent += ' · Reload to enable Road snap';
  if (route === 'roads' && !tripPlaying && !walker) updateTime(minute);
  else {
    updateLandmarks();
    redrawMap();
  }
}

async function restorePlaceMap() {
  const area = placeMapArea(observation);
  detailArea = area;
  downloadMapButton.hidden = true;
  byId('map-attribution').hidden = true;
  byId('load-map-label').textContent = 'Load map';
  loadMapButton.disabled = pendingMaps.size > 0;
  loadMapStatus.textContent = pendingMaps.has(area.key) ? 'Loading local map…'
    : loadMapButton.disabled ? 'Another map is loading…' : '';
  const cached = await savedPlaceMap(area);
  if (cached && detailArea === area && !pendingMaps.has(area.key)) applyPlaceMap(cached);
}

loadMapButton.addEventListener('click', async () => {
  if (!detailArea || pendingMaps.size) return;
  const area = detailArea;
  pendingMaps.add(area.key);
  loadMapButton.disabled = true;
  loadMapStatus.textContent = 'Loading local map…';
  try {
    const result = await loadPlaceMap(area);
    if (detailArea.key === area.key) applyPlaceMap(result);
  } catch (error) {
    if (detailArea.key === area.key) {
      loadMapStatus.textContent = error.name === 'TimeoutError'
        ? 'Map service timed out. Try again shortly.'
        : 'Map unavailable. Check your connection and try again.';
    }
  } finally {
    pendingMaps.delete(area.key);
    loadMapButton.disabled = false;
    if (detailArea.key !== area.key && !detailMap) loadMapStatus.textContent = '';
  }
});
downloadMapButton.addEventListener('click', () => {
  if (detailMap) downloadPlaceMap(detailArea, detailMap.data);
});

function drawWorldPicker() {
  if (!worldDialog.open) return;
  if (pickerView === 'usa') {
    renderUSA(worldCanvas, { states: usa?.states ?? [], roads: usa?.roads, places: worldPlaces, cursor: worldCursor, lakes: world?.lakes, region: usaRegion.value });
    byId('world-source').textContent = usa ? 'U.S. Census Bureau boundaries · Natural Earth highways and lakes'
      : usaUnavailable ? 'U.S. map data unavailable' : 'Loading U.S. map…';
  } else {
    renderWorld(worldCanvas, world?.land ?? [], worldPlaces, worldCursor, world?.lakes, world?.borders);
    byId('world-source').textContent = 'Natural Earth · Land, lakes, and borders';
  }
  byId('world-point').textContent = [
    formatCoordinate(worldCursor.lat, 'N', 'S'),
    formatCoordinate(worldCursor.lon, 'E', 'W'),
  ].join(' · ');
}

function setDestinationPin(point) {
  destinationPin = point;
  byId('pinned-direction').hidden = !point;
  byId('pinned-direction').disabled = !point;
  byId('clear-pin').hidden = !point;
  if (point) bearingInput.value = 'pin';
  updatePinControls();
}

function updatePinControls() {
  byId('pin-start').setAttribute('aria-pressed', pinMode === 'start');
  byId('pin-destination').setAttribute('aria-pressed', pinMode === 'destination');
  map.classList.toggle('pinning', Boolean(pinMode));
  byId('pin-status').textContent = pinMode
    ? 'Click the map or press Enter to place the ' + (pinMode === 'start' ? 'start.' : 'destination.')
    : destinationPin ? formatCoordinate(destinationPin.lat, 'N', 'S') + ' · ' + formatCoordinate(destinationPin.lon, 'E', 'W') : '';
}

function chooseMapPoint({ lat, lon }, zone = '') {
  const mode = pinMode;
  pinMode = null;
  if (worldDialog.open) worldDialog.close();
  if (mode === 'destination') {
    setDestinationPin({ lat, lon });
    rebuild();
    return;
  }
  updatePinControls();
  cityInput.value = 'custom';
  customForm.hidden = false;
  latitude.value = lat.toFixed(4);
  longitude.value = lon.toFixed(4);
  customZone.value = zone;
  applyCoordinates(latitude.valueAsNumber, longitude.valueAsNumber, zone);
}

for (const [id, mode] of [['pin-start', 'start'], ['pin-destination', 'destination']]) {
  byId(id).addEventListener('click', () => {
    if (tripPlaying || dayPlaying) setPlayback(false, false);
    pinMode = pinMode === mode ? null : mode;
    updatePinControls();
    if (pinMode) map.focus();
    redrawMap();
  });
}
byId('clear-pin').addEventListener('click', () => {
  pinMode = null;
  setDestinationPin(null);
  bearingInput.value = route === 'roads' ? 'fixed' : 'follow';
  rebuild();
});

function openLocationPicker(view) {
  if (tripPlaying || dayPlaying) { setPlayback(false, false); redrawMap(); }
  pickerView = view;
  byId('usa-region-field').hidden = view !== 'usa';
  worldCanvas.dataset.region = view;
  byId('world-title').textContent = pinMode === 'destination' ? 'Pin a destination' : view === 'usa' ? 'Pick a U.S. location' : 'Pick a world location';
  const point = pinMode === 'destination' && destinationPin ? destinationPin : observation;
  worldCursor = { lat: point.lat, lon: point.lon };
  if (view === 'usa') worldCursor = usaCursor(worldCursor, usaRegion.value);
  worldDialog.showModal();
  worldCanvas.focus();
  drawWorldPicker();
}
byId('open-usa').addEventListener('click', () => openLocationPicker('usa'));
byId('open-world').addEventListener('click', () => openLocationPicker('world'));
usaRegion.addEventListener('change', () => {
  worldCursor = usaCursor(worldCursor, usaRegion.value);
  drawWorldPicker();
});
worldCanvas.addEventListener('click', event => {
  const { left, top, width, height } = worldCanvas.getBoundingClientRect();
  const x = event.clientX - left, y = event.clientY - top;
  const point = pickerView === 'usa' ? usaPoint(x, y, width, height, usaRegion.value) : worldPoint(x, y, width, height);
  if (point) chooseMapPoint(point);
});
worldCanvas.addEventListener('keydown', event => {
  const moves = { ArrowLeft: [0,-1], ArrowRight: [0,1], ArrowUp: [1,0], ArrowDown: [-1,0] };
  if (moves[event.key]) {
    const [dy, dx] = moves[event.key];
    const step = event.shiftKey ? 10 : 1;
    if (pickerView === 'usa') {
      worldCursor = moveUSACursor(worldCursor, dy * step, dx * step, usaRegion.value);
    } else {
      worldCursor.lat = Math.max(-90, Math.min(90, worldCursor.lat + dy * step));
      worldCursor.lon = ((worldCursor.lon + dx * step + 540) % 360) - 180;
    }
    drawWorldPicker();
  } else if (event.key === 'Enter' || event.key === ' ') {
    chooseMapPoint(worldCursor);
  } else {
    return;
  }
  event.preventDefault();
});

function selectRoute(value) {
  route = value;
  if (route === 'roads' && bearingInput.value === 'follow') bearingInput.value = 'fixed';
  for (const button of document.querySelectorAll('[data-route]')) {
    button.setAttribute('aria-pressed', button.dataset.route === route);
  }
}

for (const [key, change] of [['body', value => { target = value; }], ['route', selectRoute]]) {
  const group = Array.from(document.querySelectorAll('[data-' + key + ']'));
  for (const button of group) {
    button.addEventListener('click', () => {
      group.forEach(item => item.setAttribute('aria-pressed', item === button));
      change(button.dataset[key]);
      rebuild();
    });
  }
}
for (const id of ['planets', 'polaris', 'constellations']) byId(id).addEventListener('change', redrawMap);
byId('landmarks').addEventListener('change', () => { updateLandmarks(); redrawMap(); });
pointsButton.addEventListener('click', () => togglePoints(pointsList.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && pinMode) {
    pinMode = null;
    updatePinControls();
    redrawMap();
  } else if (event.key === 'Escape' && !pointsList.hidden) {
    togglePoints(false);
    pointsButton.focus();
  }
});

function zoom(factor, x = 0, y = 0) {
  const next = Math.max(.16, Math.min(4.5, camera.zoom * factor));
  const shift = (1 - camera.zoom / next) / mapResult.scale;
  camera.x += x * shift;
  camera.y -= y * shift;
  camera.zoom = next;
  redrawMap();
}

function pinOnTripMap(x, y) {
  const { width, height } = map.getBoundingClientRect();
  const east = camera.x - origin[0] + (x - width / 2) / mapResult.scale;
  const north = camera.y - origin[1] - (y - height / 2) / mapResult.scale;
  const length = Math.hypot(east, north);
  const bearing = Math.atan2(east, north) * 180 / Math.PI;
  chooseMapPoint(destinationAt(observation, bearing, length), length < 50 ? observation.zone : '');
}

byId('zoom-in').addEventListener('click', () => zoom(1.27));
byId('zoom-out').addEventListener('click', () => zoom(1 / 1.27));
byId('recenter').addEventListener('click', resetMap);
byId('north').addEventListener('click', resetMap);

let dragging;
map.addEventListener('pointerdown', event => {
  if (event.button !== 0 || dragging) return;
  dragging = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: camera.x, y: camera.y, moved: false };
  map.setPointerCapture(event.pointerId);
});
map.addEventListener('pointermove', event => {
  if (dragging?.id !== event.pointerId) return;
  const dx = event.clientX - dragging.startX, dy = event.clientY - dragging.startY;
  if (!dragging.moved && Math.hypot(dx, dy) < 4) return;
  dragging.moved = true;
  map.classList.add('dragging');
  const limit = Math.max(150, viewRange() * 2.5);
  camera.x = Math.max(-limit, Math.min(limit, dragging.x - dx / mapResult.scale));
  camera.y = Math.max(-limit, Math.min(limit, dragging.y + dy / mapResult.scale));
  redrawMap();
});
map.addEventListener('pointerup', event => {
  if (dragging?.id !== event.pointerId) return;
  if (!dragging.moved) {
    const { left, top } = map.getBoundingClientRect();
    const x = event.clientX - left, y = event.clientY - top;
    if (pinMode) pinOnTripMap(x, y);
    else {
      const marker = mapResult.markers.find(marker => Math.hypot(marker.x - x, marker.y - y) < 11);
      selectLandmark(marker?.landmark ?? null);
    }
  }
  dragging = null;
  map.classList.remove('dragging');
});
map.addEventListener('lostpointercapture', () => { dragging = null; map.classList.remove('dragging'); });
map.addEventListener('wheel', event => {
  if (!event.ctrlKey && !event.metaKey) return;
  event.preventDefault();
  const rect = map.getBoundingClientRect();
  zoom(event.deltaY < 0 ? 1.14 : 1 / 1.14, event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2);
}, { passive: false });
map.addEventListener('keydown', event => {
  const movements = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,1], ArrowDown: [0,-1] };
  if (movements[event.key]) {
    const [x,y] = movements[event.key];
    const limit = Math.max(150, viewRange() * 2.5);
    camera.x = Math.max(-limit, Math.min(limit, camera.x + x * 45 / mapResult.scale));
    camera.y = Math.max(-limit, Math.min(limit, camera.y + y * 45 / mapResult.scale));
    redrawMap();
  } else if (event.key === '+' || event.key === '=') zoom(1.27);
  else if (event.key === '-') zoom(1 / 1.27);
  else if (event.key === 'Home') resetMap();
  else if (pinMode && (event.key === 'Enter' || event.key === ' ')) {
    const { width, height } = map.getBoundingClientRect();
    pinOnTripMap(width / 2, height / 2);
  }
  else return;
  event.preventDefault();
});

rebuild();
restorePlaceMap();
const resizeObserver = new ResizeObserver(renderSky);
resizeObserver.observe(map);
resizeObserver.observe(chart);
new ResizeObserver(drawWorldPicker).observe(worldCanvas);
loadWorld().then(data => {
  world = data;
  cachedWorldArea = null;
  refreshWorldLand();
  redrawMap();
  drawWorldPicker();
}).catch(error => {
  worldUnavailable = true;
  refreshWorldLand();
  console.warn('World map unavailable:', error);
});
loadUSA().then(data => {
  usa = data;
  cachedWorldArea = null;
  refreshWorldLand();
  redrawMap();
  drawWorldPicker();
}).catch(error => {
  usaUnavailable = true;
  drawWorldPicker();
  console.warn('U.S. map unavailable:', error);
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(error => {
  document.querySelector('.offline').textContent = 'Local calculations';
  console.warn('Offline cache unavailable:', error);
});

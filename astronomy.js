// Low-precision orbital elements and perturbations from Paul Schlyter's model.
// https://www.stjarnhimlen.se/comp/ppcomp.html
const rad = Math.PI / 180;
const sin = degrees => Math.sin(degrees * rad);
const cos = degrees => Math.cos(degrees * rad);
const angle = (y, x) => Math.atan2(y, x) / rad;
export const wrap = value => ((value % 360) + 360) % 360;
const days = date => date.getTime() / 86400000 - 10956;

const elements = {
  Sun: d => [0, 0, 282.9404 + 0.0000470935 * d, 1, 0.016709 - 1.151e-9 * d, 356.047 + 0.9856002585 * d],
  Moon: d => [125.1228 - 0.0529538083 * d, 5.1454, 318.0634 + 0.1643573223 * d, 60.2666, 0.0549, 115.3654 + 13.0649929509 * d],
  Mercury: d => [48.3313 + 3.24587e-5 * d, 7.0047 + 5e-8 * d, 29.1241 + 1.01444e-5 * d, 0.387098, 0.205635 + 5.59e-10 * d, 168.6562 + 4.0923344368 * d],
  Venus: d => [76.6799 + 2.4659e-5 * d, 3.3946 + 2.75e-8 * d, 54.891 + 1.38374e-5 * d, 0.72333, 0.006773 - 1.302e-9 * d, 48.0052 + 1.6021302244 * d],
  Mars: d => [49.5574 + 2.11081e-5 * d, 1.8497 - 1.78e-8 * d, 286.5016 + 2.92961e-5 * d, 1.523688, 0.093405 + 2.516e-9 * d, 18.6021 + 0.5240207766 * d],
  Jupiter: d => [100.4542 + 2.76854e-5 * d, 1.303 - 1.557e-7 * d, 273.8777 + 1.64505e-5 * d, 5.20256, 0.048498 + 4.469e-9 * d, 19.895 + 0.0830853001 * d],
  Saturn: d => [113.6634 + 2.3898e-5 * d, 2.4886 - 1.081e-7 * d, 339.3939 + 2.97661e-5 * d, 9.55475, 0.055546 - 9.499e-9 * d, 316.967 + 0.0334442282 * d],
};

function orbit([node, inclination, perihelion, axis, eccentricity, anomaly]) {
  const mean = wrap(anomaly) * rad;
  let eccentric = mean;
  for (let iteration = 0; iteration < 5; iteration++) {
    eccentric -= (eccentric - eccentricity * Math.sin(eccentric) - mean) / (1 - eccentricity * Math.cos(eccentric));
  }
  const x = axis * (Math.cos(eccentric) - eccentricity);
  const y = axis * Math.sqrt(1 - eccentricity ** 2) * Math.sin(eccentric);
  const distance = Math.hypot(x, y);
  const argument = angle(y, x) + perihelion;
  return [
    distance * (cos(node) * cos(argument) - sin(node) * sin(argument) * cos(inclination)),
    distance * (sin(node) * cos(argument) + cos(node) * sin(argument) * cos(inclination)),
    distance * sin(argument) * sin(inclination),
  ];
}

function lunarOrbit(moon, sun) {
  const [x, y, z] = orbit(moon);
  const [node, , perihelion, , , M] = moon;
  const S = sun[5];
  const meanLongitude = node + perihelion + M;
  const D = meanLongitude - sun[2] - S;
  const F = meanLongitude - node;
  const longitude = angle(y, x) - 1.274 * sin(M - 2 * D) + 0.658 * sin(2 * D) -
    0.186 * sin(S) - 0.059 * sin(2 * M - 2 * D) - 0.057 * sin(M - 2 * D + S) +
    0.053 * sin(M + 2 * D) + 0.046 * sin(2 * D - S) + 0.041 * sin(M - S) -
    0.035 * sin(D) - 0.031 * sin(M + S) - 0.015 * sin(2 * F - 2 * D) + 0.011 * sin(M - 4 * D);
  const latitude = angle(z, Math.hypot(x, y)) - 0.173 * sin(F - 2 * D) -
    0.055 * sin(M - F - 2 * D) - 0.046 * sin(M + F - 2 * D) + 0.033 * sin(F + 2 * D) + 0.017 * sin(2 * M + F);
  const distance = Math.hypot(x, y, z) - 0.58 * cos(M - 2 * D) - 0.46 * cos(2 * D);
  return [distance * cos(latitude) * cos(longitude), distance * cos(latitude) * sin(longitude), distance * sin(latitude)];
}

const sidereal = (d, city) => wrap(280.46061837 + 360.98564736629 * (d - 1.5) + city.lon);

function horizontal([x, y, z], theta, latitude, parallax = false) {
  const east = -sin(theta) * x + cos(theta) * y;
  const meridian = cos(theta) * x + sin(theta) * y;
  const north = -sin(latitude) * meridian + cos(latitude) * z;
  const up = cos(latitude) * meridian + sin(latitude) * z - Number(parallax);
  return { azimuth: wrap(angle(east, north)), altitude: angle(up, Math.hypot(north, east)) };
}

export function position(body, date, city) {
  const d = days(date);
  const sun = elements.Sun(d);
  let vector;
  if (body === 'Sun') {
    vector = orbit(sun);
  } else if (body === 'Moon') {
    vector = lunarOrbit(elements.Moon(d), sun);
  } else {
    const solar = orbit(sun);
    vector = orbit(elements[body](d)).map((component, index) => component + solar[index]);
  }
  const [x, y, z] = vector;
  const tilt = 23.4393 - 3.563e-7 * d;
  return horizontal([x, y * cos(tilt) - z * sin(tilt), y * sin(tilt) + z * cos(tilt)], sidereal(d, city), city.lat, body === 'Moon');
}

export function fixedStar([ra, dec], date, city) {
  // Precess J2000 catalog directions to the observation date.
  const d = days(date);
  const t = (d - 1.5) / 36525;
  const zeta = (2306.2181 * t + 0.30188 * t ** 2 + 0.017998 * t ** 3) / 3600;
  const z = (2306.2181 * t + 1.09468 * t ** 2 + 0.018203 * t ** 3) / 3600;
  const tilt = (2004.3109 * t - 0.42665 * t ** 2 - 0.041833 * t ** 3) / 3600;
  const a = cos(dec) * sin(ra + zeta);
  const b = cos(tilt) * cos(dec) * cos(ra + zeta) - sin(tilt) * sin(dec);
  const c = sin(tilt) * cos(dec) * cos(ra + zeta) + cos(tilt) * sin(dec);
  const rightAscension = angle(a, b) + z;
  const planar = Math.hypot(a, b);
  return horizontal([planar * cos(rightAscension), planar * sin(rightAscension), c], sidereal(d, city), city.lat);
}

export const planets = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
export const polaris = [37.95456, 89.26411];
export const constellations = [
  { name: 'Orion', stars: [[88.793, 7.407], [81.283, 6.350], [84.053, -1.202], [85.190, -1.943], [83.002, -0.299], [78.634, -8.202], [86.939, -9.670]], edges: [[0,2],[2,3],[3,4],[4,1],[4,5],[3,6]] },
  { name: 'Big Dipper', stars: [[165.932,61.751],[165.460,56.382],[178.457,53.695],[183.857,57.033],[193.507,55.960],[200.981,54.926],[206.885,49.313]], edges:[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]] },
  { name: 'Cassiopeia', stars: [[2.295,59.150],[10.127,56.537],[14.177,60.717],[21.454,60.235],[28.599,63.670]], edges:[[0,1],[1,2],[2,3],[3,4]] },
  { name: 'Cygnus', stars: [[310.358,45.280],[305.557,40.257],[292.680,27.960],[296.244,45.131],[311.553,33.970]], edges:[[0,1],[1,2],[1,3],[1,4]] },
];

function localCalendar(zone) {
  const calendar = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, calendar: 'iso8601', numberingSystem: 'latn',
    year: 'numeric', month: '2-digit', day: '2-digit',
  });
  return instant => {
    const parts = Object.fromEntries(calendar.formatToParts(instant).map(part => [part.type, part.value]));
    return [parts.year, parts.month, parts.day].join('-');
  };
}

export function localDate(instant, zone) {
  return localCalendar(zone)(instant);
}

export function localDay(date, zone) {
  const clock = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const dateAt = localCalendar(zone);
  const utcMidnight = Date.parse(date + 'T00:00:00Z');
  const startOfDate = utc => {
    const target = new Date(utc).toISOString().slice(0, 10);
    // Search for the first instant on this local date, including midnight transitions.
    let lower = utc - 36 * 3600000;
    let upper = utc + 36 * 3600000;
    while (upper - lower > 1) {
      const middle = Math.floor((lower + upper) / 2);
      if (dateAt(middle) < target) lower = middle;
      else upper = middle;
    }
    return upper;
  };
  const start = startOfDate(utcMidnight);
  const end = startOfDate(utcMidnight + 86400000);
  return { start, end, clock, dateAt, minutes: Math.ceil((end - start) / 60000) };
}

function riseSetWindow(day, location, body, horizon, maxDuration) {
  const altitude = instant => position(body, new Date(instant), location).altitude - horizon;
  function crossing(start, end, rising) {
    let left = start;
    for (let right = Math.min(left + 120000, end); left < end; right = Math.min(left + 120000, end)) {
      if ((altitude(left) >= 0) !== rising && (altitude(right) >= 0) === rising) {
        while (right - left > 100) {
          const middle = Math.floor((left + right) / 2);
          if ((altitude(middle) >= 0) === rising) right = middle;
          else left = middle;
        }
        return right;
      }
      left = right;
    }
    return null;
  }

  const start = crossing(day.start - 1, day.end - 1, true);
  const end = start === null ? null : crossing(start, start + maxDuration, false);
  return end === null ? null : { start, end };
}

export function civilDaylight(day, location) {
  const window = riseSetWindow(day, location, 'Sun', -6, 86400000);
  return window && { dawn: window.start, dusk: window.end };
}

export function moonVisibility(day, location) {
  // The topocentric altitude already includes parallax. Approximate the
  // visible upper limb with 34 arcminutes of refraction and a 16-arcminute radius.
  return riseSetWindow(day, location, 'Moon', -50 / 60, 26 * 3600000);
}

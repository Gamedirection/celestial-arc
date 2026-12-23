// Local coordinates are approximate kilometers east and north of each city center.
// These lightweight city packs use schematic shorelines and street networks.
export const cities = {
  sf: {
    name: 'San Francisco, CA', lat: 37.7749, lon: -122.4194, zone: 'America/Los_Angeles',
    center: [-0.55, 0.05], water: [[4.8, 2.62, 'SAN FRANCISCO BAY'], [-8.5, -1.5, 'PACIFIC OCEAN']],
    land: [
      [[-8,-10],[-7.2,-4],[-6.7,-2.4],[-6.52,-.6],[-6.65,.5],[-6.45,1.1],[-6.35,1.62],[-5.49,1.76],[-5.12,2.31],[-4.68,2.48],[-4.39,2.94],[-3.84,3.24],[-3.08,3.19],[-2.73,3.87],[-2.27,3.77],[-2.12,3.15],[-1.44,3.06],[-1.05,2.84],[-.43,2.96],[.01,3.02],[.32,3.10],[.52,3.24],[.8,3.21],[1.17,3.05],[1.43,2.9],[1.84,2.97],[1.99,2.64],[2.42,2.38],[2.87,2.11],[3.22,1.87],[3.45,1.53],[3.65,1.25],[3.64,.87],[3.38,.68],[3.56,.28],[3.52,.09],[3.69,-.11],[3.58,-.42],[3.66,-.66],[3.38,-.88],[3.4,-1.17],[3.18,-1.58],[3.38,-1.94],[3.77,-2.1],[3.65,-2.4],[4.12,-2.63],[4.22,-3.04],[3.88,-3.33],[4.03,-3.78],[3.75,-4.23],[4.66,-4.86],[4.51,-5.62],[6.5,-10]],
      [[-10,10],[2,10],[.72,7.93],[-.34,7.59],[-1.72,6.94],[-2.49,6.3],[-3.36,6.0],[-3.8,5.51],[-3.1,5.24],[-3.63,4.86],[-4.41,5.13],[-5.01,4.95],[-5.56,5.29],[-6.06,5.3],[-6.49,5.83],[-7.6,5.62],[-8.48,6.13]],
      [[2.66,6.34],[2.98,6.79],[3.45,6.9],[3.65,7.2],[3.96,6.87],[3.8,6.28],[3.19,6.05],[3.06,5.76],[2.74,6.12]],
      [[-.21,4.76],[.07,4.89],[.29,4.81],[.18,4.56],[-.12,4.6]],
      [[5.67,3.2],[5.67,3.6],[5.99,4.06],[6.25,4.05],[6.55,3.61],[6.55,3.26],[6.26,2.99],[6.09,3.2]],
      [[8.42,-1.75],[8.62,-.73],[8.39,-.21],[8.76,.7],[8.31,1.35],[8.81,1.91],[8.43,2.53],[8.89,3.28],[9.28,4.57],[9.09,5.99],[12,9],[15,9],[15,-8],[10,-8]],
    ],
    parks: [
      [[-6.56,.04],[-3.25,.12],[-3.16,-.18],[-1.66,-.16],[-1.62,-.37],[-3.19,-.41],[-3.17,-.83],[-6.55,-.91]],
      [[-4.5,2.5],[-3.69,3.16],[-3.17,3.19],[-2.72,3.86],[-2.25,3.71],[-2.15,3.04],[-1.75,2.94],[-1.69,2.05],[-2.21,1.62],[-2.94,1.7],[-3.17,1.43],[-4.43,1.51]],
      [[-2.71,-2.34],[-1.81,-2.16],[-1.39,-2.5],[-1.61,-3.12],[-2.54,-3.19],[-3.08,-2.65]],
      [[-.45,-1.63],[-.11,-1.63],[-.11,-1.97],[-.44,-1.99]], [[-1.87,-.69],[-1.52,-.68],[-1.41,-1.14],[-1.81,-1.19]],
      [[-6.32,1.29],[-5.78,1.58],[-4.97,1.54],[-5.1,1.26],[-5.82,1.2]], [[-6.39,-2.6],[-5.62,-2.45],[-5.49,-3.28],[-6.62,-3.56]],
      [[-5.55,-4.53],[-4.78,-4.39],[-4.92,-5.08],[-5.35,-5.37],[-5.67,-5.03]], [[.11,-3.2],[.76,-3.27],[.59,-3.72],[.16,-3.8],[-.05,-3.57]],
    ],
    highways: [
      [[-3.65,6.4],[-2.45,5.9],[-2.57,4.91],[-2.73,3.82],[-2.96,2.84],[-2.83,1.55],[-3.76,.3],[-3.8,-1.42],[-3.7,-2.99],[-4.18,-4.8],[-4.1,-7]],
      [[3.28,1.38],[2.68,.82],[2.03,.25],[1.87,-.36],[2.45,-.74],[2.66,-2.28],[1.88,-4.32],[2.82,-6.98]],
      [[3.28,1.38],[4.76,2.53],[5.84,3.35],[6.28,3.32],[8.53,2.38],[9.56,1.74]],
      [[1.87,-.36],[.5,-.68],[.36,-1.75],[.5,-3.63],[-.39,-5.37],[-.81,-7.22]],
    ],
    avenues: [
      [[-6.46,.27],[-3.22,.39],[-1.56,.43],[-.91,.52],[.25,.55],[1.48,1.45],[2.8,2.14]],
      [[-6.15,1.1],[-2.76,1.05],[-.6,1.14],[1.56,1.39],[2.61,2.06]],
      [[-6.45,-1.03],[-3.16,-.96],[-1.86,-.61],[-1.08,-.37],[-.4,-.14],[.37,.28],[1.69,1.32],[3.07,2.06]],
      [[-5.1,1.73],[-4.8,.12],[-4.66,-1.41],[-4.45,-2.9],[-4.27,-4.4]],
      [[-1.15,2.84],[-1.01,1.83],[-.81,.42],[-.74,-.87],[-.46,-2.63],[-.46,-3.73]],
      [[-5.62,-3.72],[-3.26,-3.55],[-2.63,-3.45],[-1.62,-3.67],[.63,-3.68],[2.18,-3.72],[3.53,-3.66]],
      [[-5.89,1.48],[-4.06,1.42],[-2.36,1.42],[-1.69,2.28],[.23,2.27],[1.95,2.54]],
    ],
    labels: [[-.2,1.78,'SAN FRANCISCO',1],[-4.8,-1.98,'SUNSET DISTRICT'],[-4.67,.79,'RICHMOND DISTRICT'],[-2.48,-.47,'HAIGHT-ASHBURY'],[.29,-1.42,'MISSION DISTRICT'],[2.53,.59,'SOMA'],[.85,2.6,'NORTH BEACH'],[-2.56,2.47,'PRESIDIO'],[-4.9,-.44,'GOLDEN GATE PARK'],[-.8,-3.44,'NOE VALLEY'],[3.06,-3.08,'BAYVIEW'],[6.33,3.44,'YERBA BUENA ISLAND'],[-4.75,5.57,'MARIN HEADLANDS']],
    points: [[-3.42,-.36,'Conservatory of Flowers'],[-4.08,-.38,'de Young Museum'],[-2.77,-2.96,'Twin Peaks'],[-.44,-1.72,'Mission Dolores Park'],[.44,1.18,'Union Square'],[1.57,2.39,'Coit Tower'],[2.95,1.71,'Ferry Building'],[-1.61,2.5,'Palace of Fine Arts'],[-2.08,-.47,'Haight-Ashbury'],[1.76,-2.36,'Potrero Hill'],[.38,3.01,'Ghirardelli Square']],
  },
  nyc: {
    name: 'New York, NY', lat: 40.7128, lon: -74.006, zone: 'America/New_York',
    center: [.25,.25], water: [[-2.1,1.3,'HUDSON RIVER'],[2.1,-1.27,'EAST RIVER'],[-2.7,-4.4,'UPPER BAY']],
    land: [
      [[-1.07,.13],[-1.08,-.58],[-.78,-1.06],[-.43,-1.08],[.21,-.69],[.8,-.28],[1.34,.42],[1.57,1.18],[1.91,1.75],[2.44,2.65],[3.85,3.15],[4.64,4.85],[5.68,6.45],[7.9,9],[5.2,10],[3.07,6.5],[1.8,4.2],[.66,2.88],[-.25,1.7],[-.57,.69]],
      [[-12,8],[-.2,9],[.7,7],[-.62,4.8],[-1.38,3.1],[-2.2,2.63],[-2.41,1.38],[-2.58,.51],[-3.02,-.19],[-2.88,-.91],[-3.46,-1.38],[-3.27,-2.79],[-3.6,-3.22],[-4.8,-4.9],[-7,-8],[-12,-8]],
      [[-1.6,-9],[-1.26,-6.63],[-.88,-5.33],[-.63,-3.61],[-.27,-2.5],[.47,-2.4],[.77,-2.13],[1.14,-2.03],[1.43,-1.21],[2.86,-.12],[3.07,.69],[2.96,1.43],[3.64,2.07],[4.9,2.43],[5.72,3.15],[6.55,2.81],[7.26,3.54],[9,3.28],[12,3],[12,-9]],
    ],
    parks: [[[3.0,5.15],[3.85,6.36],[4.48,5.93],[3.57,4.68]],[[3.11,-4.8],[4.21,-4.58],[4.62,-5.67],[3.7,-5.92]], [[.42,1.2],[.81,1.32],[.92,.97],[.5,.84]]],
    highways: [[[2.98,4.88],[1.71,3.1],[.77,2.23],[-.47,.94],[-.85,-.35],[-.54,-.97],[.59,-.29],[1.63,1.32],[3.15,3.14]],[[.39,.04],[1.05,-.45],[1.6,-.95],[2.45,-1.24],[3.18,-1.65],[4.75,-2.45]],[[.62,1.18],[2.24,.73],[3.9,.14],[6.46,.72]]],
    avenues: [[[-.73,-.49],[.21,.16],[.11,.72],[1.04,2.28],[1.99,3.63],[3.35,5.57]], [[-.54,.35],[.21,.58],[.81,1.86],[1.75,2.86],[3.41,4.38]], [[2,-2.1],[3.29,-2.91],[4.92,-3.45],[6.21,-3.63]], [[-2.8,1.41],[-3.5,.04],[-3.83,-1.12],[-4.4,-2.17]]],
    bridges: [
      [[.39,.04],[1.05,-.45],[1.6,-.95],[2.07,-1.28]],
      [[.62,1.18],[2.24,.73],[3.22,.55]],
    ],
    labels: [[.07,.95,'LOWER MANHATTAN',1],[1.89,2.99,'MIDTOWN'],[-4.25,.14,'JERSEY CITY'],[-2.61,2.76,'HOBOKEN'],[2.2,-2.25,'BROOKLYN',1],[3.57,.22,'WILLIAMSBURG'],[4.38,1.99,'LONG ISLAND CITY'],[5.9,-1.91,'BUSHWICK'],[3.83,5.58,'CENTRAL PARK']],
    points: [[-.55,-.68,'Battery Park'],[.99,-.48,'Brooklyn Bridge'],[.15,.15,'City Hall Park'],[.18,.97,'Washington Square Park'],[.99,1.85,'Union Square'],[2.04,3.15,'Empire State Building'],[1.58,-1.08,'DUMBO'],[2.38,-1.79,'Brooklyn Heights Promenade'],[3.12,-2.34,'Fort Greene Park']],
  },
  la: {
    name: 'Los Angeles, CA', lat: 34.0522, lon: -118.2437, zone: 'America/Los_Angeles',
    center: [-.3,.1], water: [],
    land: [[[-25,-13],[25,-13],[25,13],[-25,13]]],
    parks: [[[-6,3.8],[-4.65,4.52],[-3.24,4.12],[-2.25,2.69],[-3.02,2.42],[-4.72,2.61]],[[-2.89,2.57],[-2.52,3.54],[-1.57,4.12],[-.97,3.07],[-1.22,2.68],[-1.64,2.33]],[[-.53,2.51],[-.14,3.48],[.53,3.79],[.89,2.99],[.28,2.46]],[[-3.42,-.67],[-2.67,-.77],[-2.51,-1.68],[-3.55,-1.53]],[[-1.44,-.73],[-1.17,-.63],[-1.03,-1.1],[-1.37,-1.13]],[[1.1,-3.51],[1.71,-3.38],[1.89,-4.01],[1.27,-4.22]]],
    highways: [[[-6,3.31],[-3.95,2.71],[-2.79,2],[-1.95,1.2],[.09,.8],[.91,.76],[1.7,.91],[2.76,1.74],[4.18,1.73],[6.92,1.86]],[[-1.26,7],[-1.54,3.59],[-.43,2.12],[.63,1.76],[1.17,.87],[1.94,-.56],[2.3,-1.28],[3.42,-2.19],[4.45,-4.8]],[[-6,-2.43],[-2.47,-2.54],[-1.37,-2.38],[-1.13,-1.64],[-1.32,.45],[-1.82,1.22]], [[-1.37,-2.38],[-1.37,-4.94],[-1.08,-6.59]]],
    avenues: [[[-7,1.01],[-3.9,.76],[-2.7,.3],[-1.56,-.31],[-.83,-.43],[.43,.52],[1.84,1.83]], [[-6,-1.5],[-3.06,-1.58],[-2.33,-1.44],[-.94,-1.12],[.01,-.43],[1.41,.55],[2.69,1.46]],[[.52,3.89],[.14,2.03],[.04,1.16],[.89,.28],[1.57,-.76],[2.19,-2.59]], [[-4.83,-5],[-4.54,-3.49],[-4.51,-1.01],[-4.69,.7]]],
    labels: [[-.36,-.08,'DOWNTOWN LA',1],[-3.54,1.55,'WESTLAKE'],[1.13,.91,'LITTLE TOKYO'],[-2.58,2.13,'ECHO PARK'],[.4,2.97,'ELYSIAN PARK'],[-5.21,2.13,'SILVER LAKE'],[3.74,-.67,'BOYLE HEIGHTS'],[-1.5,-2.8,'SOUTH PARK'],[1.38,-1.05,'ARTS DISTRICT'],[-5.03,-.68,'KOREATOWN']],
    points: [[-.04,-.27,'Walt Disney Concert Hall'],[.18,-.3,'The Broad'],[.23,.18,'Grand Park'],[-.33,-.75,'Grand Central Market'],[.48,.65,'Union Station'],[.03,2.06,'Dodger Stadium'],[-2.58,2.25,'Echo Park Lake'],[-1.7,-1.94,'LA Live'],[1.39,-.29,'Arts District'],[-2.74,-1.03,'MacArthur Park']],
  },
  cleveland: {
    name: 'Cleveland, OH', lat: 41.4993, lon: -81.6944, zone: 'America/New_York',
    center: [-.3,.15], water: [[-2.5,3.5,'LAKE ERIE']],
    land: [[[-14,-9],[14,-9],[14,6.8],[8,5.0],[6.2,3.8],[4.4,3.22],[3.2,2.73],[1.72,2.35],[.84,2.15],[.41,1.75],[.24,1.51],[-.28,1.66],[-.66,1.2],[-1.16,1.27],[-1.62,1.17],[-1.9,.94],[-2.97,.93],[-3.7,.75],[-4.55,1.19],[-5.68,1.42],[-6.23,.93],[-8.22,1.08],[-10.56,1.9],[-14,2.1]]],
    inlandWater: [[[-1.53,1.24],[-1.25,1.24],[-1.27,.54],[-.98,.27],[-.89,-.16],[-.9,-.52],[-1.29,-.83],[-1.39,-1.2],[-.79,-1.29],[-.59,-1.57],[-.79,-2.02],[-.33,-2.36],[-.05,-2.65],[.14,-3.11],[.08,-3.44],[.48,-3.72],[.41,-4.67],[.13,-4.67],[.21,-3.82],[-.2,-3.52],[-.14,-3.13],[-.31,-2.82],[-.55,-2.56],[-1.08,-2.2],[-.88,-1.62],[-1.68,-1.35],[-1.55,-.73],[-1.15,-.38],[-1.15,.13],[-1.56,.44]]],
    parks: [[[-5.84,.94],[-5.22,.86],[-5.06,.47],[-5.63,.39],[-6.06,.61]], [[.18,1.21],[.58,1.3],[.69,1.04],[.22,.86]], [[.45,-.78],[.95,-.71],[1.21,-1.25],[.53,-1.43]], [[-2.38,-2.31],[-1.93,-2.14],[-1.91,-2.65],[-2.43,-2.9]]],
    highways: [[[-7,-2.55],[-4.44,-2.04],[-3.13,-2.13],[-2.06,-2.35],[-.78,-1.94],[.75,-1.46],[1.47,-.53],[2.86,-.02],[4.15,.75],[6.5,1.3]], [[-1.63,.96],[-1.06,.95],[-.11,1.2],[.68,1.5],[1.85,1.51],[3.7,1.13],[5.22,.81]], [[-2.53,-6.64],[-2.19,-4.89],[-1.66,-3.23],[-.78,-1.94],[.1,-1.05],[.68,-1.06],[1.47,-.53]]],
    avenues: [[[-6,-.92],[-3.66,-.89],[-2.31,-.59],[-1.44,-.43],[-.87,-.21],[.31,.32],[1.14,.62],[2.97,.71],[5.63,.88]], [[-5.4,-1.61],[-2.88,-1.31],[-1.35,-1.53],[.03,-.71],[1.09,-.33],[2.78,-.34],[5.79,-.43]], [[-2.48,.4],[-2.36,-.43],[-2.02,-1.41],[-1.87,-2.54],[-1.76,-4.5]], [[.34,1.15],[.16,.45],[.05,.04],[-.33,-.59],[-.48,-1.1]]],
    bridges: [[[-1.9,.84],[-1.39,.9],[-.85,.83]], [[-1.8,-.5],[-1.24,-.31],[-.69,-.05]], [[-1.93,-1.68],[-1.28,-1.53],[-.55,-1.2]]],
    labels: [[.12,.21,'DOWNTOWN CLEVELAND',1],[-1.88,-.53,'THE FLATS'],[-2.64,-1.33,'OHIO CITY'],[-1.18,-3,'TREMONT'],[1.8,.5,'PLAYHOUSE SQUARE'],[3.97,.16,'MIDTOWN'],[-5.52,.61,'EDGEWATER'],[.1,1.02,'NORTH COAST HARBOR']],
    points: [[-.14,.06,'Public Square'],[.49,1.04,'Rock & Roll Hall of Fame'],[.26,.98,'Great Lakes Science Center'],[.48,-.55,'Progressive Field'],[.31,-.38,'Rocket Arena'],[-1.8,-1.04,'West Side Market'],[-1.42,.43,'Greater Cleveland Aquarium'],[1.18,.12,'Playhouse Square'],[-5.48,.62,'Edgewater Park']],
  },
};

export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export const majorCities = Object.fromEntries([
  ['amsterdam', 'Amsterdam, Netherlands', 52.3676, 4.9041, 'Europe/Amsterdam'],
  ['anchorage', 'Anchorage, AK', 61.2181, -149.9003, 'America/Anchorage'],
  ['athens', 'Athens, Greece', 37.9838, 23.7275, 'Europe/Athens'],
  ['atlanta', 'Atlanta, GA', 33.7490, -84.3880, 'America/New_York'],
  ['bangkok', 'Bangkok, Thailand', 13.7563, 100.5018, 'Asia/Bangkok'],
  ['beijing', 'Beijing, China', 39.9042, 116.4074, 'Asia/Shanghai'],
  ['berlin', 'Berlin, Germany', 52.5200, 13.4050, 'Europe/Berlin'],
  ['boston', 'Boston, MA', 42.3601, -71.0589, 'America/New_York'],
  ['buenos-aires', 'Buenos Aires, Argentina', -34.6037, -58.3816, 'America/Argentina/Buenos_Aires'],
  ['cairo', 'Cairo, Egypt', 30.0444, 31.2357, 'Africa/Cairo'],
  ['cape-town', 'Cape Town, South Africa', -33.9249, 18.4241, 'Africa/Johannesburg'],
  ['chicago', 'Chicago, IL', 41.8781, -87.6298, 'America/Chicago'],
  ['dallas', 'Dallas, TX', 32.7767, -96.7970, 'America/Chicago'],
  ['delhi', 'Delhi, India', 28.6139, 77.2090, 'Asia/Kolkata'],
  ['denver', 'Denver, CO', 39.7392, -104.9903, 'America/Denver'],
  ['dubai', 'Dubai, United Arab Emirates', 25.2048, 55.2708, 'Asia/Dubai'],
  ['dublin', 'Dublin, Ireland', 53.3498, -6.2603, 'Europe/Dublin'],
  ['honolulu', 'Honolulu, HI', 21.3069, -157.8583, 'Pacific/Honolulu'],
  ['houston', 'Houston, TX', 29.7604, -95.3698, 'America/Chicago'],
  ['istanbul', 'Istanbul, Türkiye', 41.0082, 28.9784, 'Europe/Istanbul'],
  ['lagos', 'Lagos, Nigeria', 6.5244, 3.3792, 'Africa/Lagos'],
  ['lima', 'Lima, Peru', -12.0464, -77.0428, 'America/Lima'],
  ['lisbon', 'Lisbon, Portugal', 38.7223, -9.1393, 'Europe/Lisbon'],
  ['london', 'London, United Kingdom', 51.5072, -0.1276, 'Europe/London'],
  ['madrid', 'Madrid, Spain', 40.4168, -3.7038, 'Europe/Madrid'],
  ['mexico-city', 'Mexico City, Mexico', 19.4326, -99.1332, 'America/Mexico_City'],
  ['miami', 'Miami, FL', 25.7617, -80.1918, 'America/New_York'],
  ['minneapolis', 'Minneapolis, MN', 44.9778, -93.2650, 'America/Chicago'],
  ['mumbai', 'Mumbai, India', 19.0760, 72.8777, 'Asia/Kolkata'],
  ['nairobi', 'Nairobi, Kenya', -1.2921, 36.8219, 'Africa/Nairobi'],
  ['new-orleans', 'New Orleans, LA', 29.9511, -90.0715, 'America/Chicago'],
  ['orlando', 'Orlando, FL', 28.5383, -81.3792, 'America/New_York'],
  ['paris', 'Paris, France', 48.8566, 2.3522, 'Europe/Paris'],
  ['phoenix', 'Phoenix, AZ', 33.4484, -112.0740, 'America/Phoenix'],
  ['portland', 'Portland, OR', 45.5152, -122.6784, 'America/Los_Angeles'],
  ['rome', 'Rome, Italy', 41.9028, 12.4964, 'Europe/Rome'],
  ['san-juan', 'San Juan, Puerto Rico', 18.4655, -66.1057, 'America/Puerto_Rico'],
  ['sao-paulo', 'São Paulo, Brazil', -23.5505, -46.6333, 'America/Sao_Paulo'],
  ['seattle', 'Seattle, WA', 47.6062, -122.3321, 'America/Los_Angeles'],
  ['seoul', 'Seoul, South Korea', 37.5665, 126.9780, 'Asia/Seoul'],
  ['singapore', 'Singapore', 1.3521, 103.8198, 'Asia/Singapore'],
  ['sydney', 'Sydney, Australia', -33.8688, 151.2093, 'Australia/Sydney'],
  ['tampa', 'Tampa, FL', 27.9506, -82.4572, 'America/New_York'],
  ['tokyo', 'Tokyo, Japan', 35.6762, 139.6503, 'Asia/Tokyo'],
  ['toronto', 'Toronto, Canada', 43.6532, -79.3832, 'America/Toronto'],
  ['vancouver', 'Vancouver, Canada', 49.2827, -123.1207, 'America/Vancouver'],
  ['warsaw', 'Warsaw, Poland', 52.2297, 21.0122, 'Europe/Warsaw'],
  ['washington', 'Washington, DC', 38.9072, -77.0369, 'America/New_York'],
  ['wellington', 'Wellington, New Zealand', -41.2866, 174.7756, 'Pacific/Auckland'],
].map(([key, name, lat, lon, zone]) => [key, { name, lat, lon, zone }]));

export function nearbyCityMap({ lat, lon }) {
  for (const city of Object.values(cities)) {
    const longitudeDelta = ((lon - city.lon + 540) % 360) - 180;
    const origin = [longitudeDelta * 111.32 * Math.cos(city.lat * Math.PI / 180), (lat - city.lat) * 111.32];
    if (Math.hypot(...origin) <= 8) return { city, origin };
  }
  return null;
}

function inside([x, y], shape) {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[i];
    const [bx, by] = shape[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

export function streetNetwork(city) {
  const land = point => city.land.some(shape => inside(point, shape)) &&
    !city.parks.some(shape => inside(point, shape)) &&
    !(city.inlandWater ?? []).some(shape => inside(point, shape));
  const streetPoint = (col, row) => {
    const x = col * .245;
    const y = row * .203;
    const twist = city === cities.sf ? Math.max(0, Math.min(1, (x + .72) / 3)) * .54
      : city === cities.nyc ? .49 : Math.max(0, 1 - Math.abs(x) / 4) * .48;
    return [
      x * Math.cos(twist) - y * Math.sin(twist) + .04 * Math.sin(row * .43) + .026 * Math.sin(col * .57),
      y * Math.cos(twist) + x * Math.sin(twist) + .05 * Math.sin(col * .43) + .03 * Math.sin(row * .39),
    ];
  };
  const nodes = [];
  const byCell = new Map();
  for (let col = -53; col <= 53; col++) {
    for (let row = -35; row <= 39; row++) {
      const point = streetPoint(col, row);
      if (!land(point)) continue;
      const node = { point, links: [], index: nodes.length };
      nodes.push(node);
      byCell.set(col + ',' + row, node);
    }
  }
  const streets = [];
  for (const [cell, node] of byCell) {
    const [col, row] = cell.split(',').map(Number);
    for (const [nextCol, nextRow, major] of [[col + 1, row, row % 5 === 0], [col, row + 1, col % 5 === 0]]) {
      const neighbor = byCell.get(nextCol + ',' + nextRow);
      if (!neighbor) continue;
      if ([.25, .5, .75].some(fraction => !land(node.point.map((value, axis) =>
        value + (neighbor.point[axis] - value) * fraction)))) continue;
      const length = distance(node.point, neighbor.point);
      node.links.push([neighbor, length]);
      neighbor.links.push([node, length]);
      streets.push({ a: node.point, b: neighbor.point, major });
    }
  }
  const nearest = point => nodes.reduce((best, node) =>
    distance(node.point, point) < distance(best.point, point) ? node : best);
  for (const bridge of city.bridges ?? []) {
    const ends = [nearest(bridge[0]), nearest(bridge.at(-1))];
    const crossing = bridge.slice(1, -1).map(point => {
      const node = { point, links: [], index: nodes.length };
      nodes.push(node);
      return node;
    });
    const chain = [ends[0], ...crossing, ends[1]];
    for (let i = 1; i < chain.length; i++) {
      const a = chain[i - 1], b = chain[i];
      const length = distance(a.point, b.point);
      a.links.push([b, length]);
      b.links.push([a, length]);
      streets.push({ a: a.point, b: b.point, major: true });
    }
  }
  return { streets, nodes };
}

export function downloadedStreetNetwork(ways) {
  const nodes = [];
  const byId = new Map();
  function getNode(id, point) {
    if (!byId.has(id)) {
      const node = { point, links: [], index: nodes.length };
      byId.set(id, node);
      nodes.push(node);
    }
    return byId.get(id);
  }
  for (const { points, properties } of ways) {
    const { highway, foot, access, motorroad, nodeIds } = properties;
    if (!highway || ['motorway', 'motorway_link'].includes(highway) || motorroad === 'yes') continue;
    const privateAccess = ['no', 'private', 'customers'].includes(foot || access);
    if (privateAccess || (highway === 'cycleway' && !['yes', 'designated', 'permissive'].includes(foot))) continue;
    if (nodeIds?.length !== points.length || !nodeIds.every(Number.isSafeInteger)) continue;
    let previous;
    for (const [i, point] of points.entries()) {
      const current = getNode(nodeIds[i], point);
      if (previous && current !== previous) {
        const length = distance(previous.point, current.point);
        if (length > 0) {
          previous.links.push([current, length]);
          current.links.push([previous, length]);
        }
      }
      previous = current;
    }
  }
  return nodes.some(node => node.links.length) ? { nodes } : null;
}

function distanceAlong(point, start, end, length) {
  const east = end[0] - start[0], north = end[1] - start[1];
  return Math.max(0, Math.min(length, ((point[0] - start[0]) * east + (point[1] - start[1]) * north) / length));
}

function edgePoint(start, end, fraction) {
  return start.map((value, axis) => value + (end[axis] - value) * fraction);
}

const lastRoadSearch = new WeakMap();

function searchFromStreet(origin, network) {
  const cached = lastRoadSearch.get(network);
  if (cached && distance(cached.origin, origin) === 0) return cached.result;
  let anchor = null;
  let connector = .28;
  let ends;
  for (const node of network.nodes) {
    for (const [neighbor, length] of node.links) {
      if (neighbor.index <= node.index || !length) continue;
      const along = distanceAlong(origin, node.point, neighbor.point, length);
      const point = edgePoint(node.point, neighbor.point, along / length);
      const separation = distance(origin, point);
      if (separation >= connector) continue;
      anchor = point;
      connector = separation;
      ends = [[node, along], [neighbor, length - along]];
    }
  }
  if (!anchor) {
    lastRoadSearch.set(network, { origin, result: null });
    return null;
  }

  const costs = new Float64Array(network.nodes.length).fill(Infinity);
  const previous = new Array(network.nodes.length);
  const frontier = ends.map(([node, length]) => {
    const cost = connector + length;
    costs[node.index] = cost;
    return { node, cost };
  });
  while (frontier.length) {
    frontier.sort((a, b) => b.cost - a.cost);
    const { node, cost } = frontier.pop();
    if (cost !== costs[node.index]) continue;
    for (const [neighbor, length] of node.links) {
      const nextCost = cost + length;
      if (nextCost >= costs[neighbor.index]) continue;
      costs[neighbor.index] = nextCost;
      previous[neighbor.index] = node;
      frontier.push({ node: neighbor, cost: nextCost });
    }
  }
  const result = { anchor, connector, ends, costs, previous };
  lastRoadSearch.set(network, { origin, result });
  return result;
}

function roadPoints(origin, destination, budget, network) {
  const search = searchFromStreet(origin, network);
  if (!search || search.connector >= budget) return null;
  const { anchor, connector, ends, costs, previous } = search;
  let best = null;
  const consider = (start, end, length, cost, via) => {
    if (length <= 0 || cost >= budget) return;
    const along = Math.min(budget - cost, distanceAlong(destination, start, end, length));
    const traveled = cost + along;
    if (traveled <= connector + 1e-9) return;
    const point = edgePoint(start, end, along / length);
    const gap = distance(point, destination);
    if (!best || gap < best.gap - 1e-9 || (Math.abs(gap - best.gap) <= 1e-9 && traveled < best.traveled)) {
      best = { gap, traveled, point, via };
    }
  };
  for (const [end, length] of ends) consider(anchor, end.point, length, connector, null);
  for (const node of network.nodes) {
    const cost = costs[node.index];
    if (cost >= budget) continue;
    for (const [neighbor, length] of node.links) consider(node.point, neighbor.point, length, cost, node);
  }
  if (!best) return null;
  const waypoints = [];
  for (let node = best.via; node; node = previous[node.index]) waypoints.push(node.point);
  const raw = [origin, anchor, ...waypoints.reverse(), best.point];
  return raw.filter((point, index) => !index || distance(point, raw[index - 1]) > 1e-9);
}

const earthRadius = 6371.0088;
const radiansPerDegree = Math.PI / 180;
export const kilometersPerMile = 1.609344;

export function destinationAt(location, heading, kilometers) {
  const theta = heading * radiansPerDegree;
  const latitude = location.lat * radiansPerDegree;
  const angularDistance = kilometers / earthRadius;
  const lat = Math.asin(Math.sin(latitude) * Math.cos(angularDistance) +
    Math.cos(latitude) * Math.sin(angularDistance) * Math.cos(theta));
  const longitudeShift = Math.atan2(Math.sin(theta) * Math.sin(angularDistance) * Math.cos(latitude),
    Math.cos(angularDistance) - Math.sin(latitude) * Math.sin(lat));
  return {
    lat: lat / radiansPerDegree,
    lon: ((location.lon + longitudeShift / radiansPerDegree + 540) % 360) - 180,
  };
}

export function geographicOffset(location, lat, lon) {
  const phi = location.lat * radiansPerDegree;
  const target = lat * radiansPerDegree;
  const delta = (lon - location.lon) * radiansPerDegree;
  const east = Math.cos(target) * Math.sin(delta);
  const north = Math.cos(phi) * Math.sin(target) - Math.sin(phi) * Math.cos(target) * Math.cos(delta);
  const dot = Math.sin(phi) * Math.sin(target) + Math.cos(phi) * Math.cos(target) * Math.cos(delta);
  const scale = earthRadius * Math.atan2(Math.hypot(east, north), dot) / (Math.hypot(east, north) || 1);
  return [east * scale, north * scale];
}

export function walkingPath(origin, heading, kilometers, network = null, targetDistance = kilometers) {
  const radians = heading * radiansPerDegree;
  const distanceToTarget = network ? targetDistance : Math.min(kilometers, targetDistance);
  const destination = [origin[0] + distanceToTarget * Math.sin(radians), origin[1] + distanceToTarget * Math.cos(radians)];
  const points = network ? roadPoints(origin, destination, kilometers, network) : [origin, destination];
  if (!points) return null;
  const lengths = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const edge = distance(points[i - 1], points[i]);
    const remaining = kilometers - length;
    if (edge > remaining + 1e-9) {
      points[i] = points[i - 1].map((value, axis) => value + (points[i][axis] - value) * remaining / edge);
      points.length = i + 1;
      lengths.push(remaining);
      length = kilometers;
      break;
    }
    lengths.push(edge);
    length += edge;
  }
  return { points, lengths, length };
}

export function trackingPath(origin, observer, kilometersPerHour, departure, durationMs, bearingAt) {
  const points = [origin];
  const lengths = [];
  let location = observer;
  for (let elapsed = 0; elapsed < durationMs;) {
    const step = Math.min(60000, durationMs - elapsed);
    const distance = kilometersPerHour * step / 3600000;
    // Estimate the mid-step heading from the location reached halfway through the step.
    const startBearing = bearingAt(departure + elapsed, location);
    const midpoint = destinationAt(location, startBearing, distance / 2);
    const heading = bearingAt(departure + elapsed + step / 2, midpoint);
    location = destinationAt(location, heading, distance);
    const offset = geographicOffset(observer, location.lat, location.lon);
    points.push(offset.map((value, axis) => value + origin[axis]));
    lengths.push(distance);
    elapsed += step;
  }
  return { points, lengths, length: kilometersPerHour * durationMs / 3600000, destination: location };
}

export function pointAlongWalk(path, traveled) {
  let remaining = Math.max(0, traveled);
  for (const [index, length] of path.lengths.entries()) {
    if (remaining <= length) {
      const start = path.points[index], next = path.points[index + 1];
      return start.map((value, axis) => value + (next[axis] - value) * remaining / length);
    }
    remaining -= length;
  }
  return path.points.at(-1);
}

export function nearbyPoints(city, lines) {
  const distanceToSegment = (point, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const fraction = Math.max(0, Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    return distance(point, [a[0] + fraction * dx, a[1] + fraction * dy]);
  };
  return city.points.map(([x, y, name]) => {
    const point = [x, y];
    let nearest = Infinity;
    for (const line of lines) {
      for (let i = 1; i < line.length; i++) nearest = Math.min(nearest, distanceToSegment(point, line[i - 1], line[i]));
    }
    return { name, point, distance: nearest };
  }).filter(point => point.distance <= .70).sort((a, b) => a.distance - b.distance);
}

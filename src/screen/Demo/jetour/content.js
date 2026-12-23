// Jetour T2 concept page: facts come from the public Euro Motors T2 page, copy is our own.
export const DIR = '/images/demo/jetour';
export const OFFICIAL = 'https://www.euromotors.lk/jetour-t2.html';

/* The scroll film: six shots (see shots.js). `CUT` = the places in the scroll, 0-1, where one gives way to the next. */
export const CUT = [0.092, 0.283, 0.46, 0.605, 0.79];
// The two accent colours the panels take in each shot.
export const TINTS = [['#8fd0ff', '#ffb27a'], ['#e9dccb', '#8fd0ff'], ['#a9c8ff', '#ffb9a0'], ['#ff7a52', '#8a94b8'], ['#9fd4ff', '#dfe9f5'], ['#ffe2b0', '#8fc0e8']];

export const SCENES = [
  { id: 'width', at: 0.2, from: 0.115, to: 0.278, side: 'l', h: 'Two metres wide', p: 'The T2 is 2,006 mm across, with squared shoulders and a wide track.' },
  { id: 'length', at: 0.38, from: 0.3, to: 0.452, side: 'l', h: '4,785 mm, nose to tail', p: 'It stands 1,875 mm tall, with an upright windscreen, a flat roof and roof rails with yellow tie-down points.' },
  { id: 'rear', at: 0.535, from: 0.477, to: 0.597, side: 'r', h: 'One big back door', p: 'The tailgate is powered and swings out to the side, carrying the hard case with it.' },
  { id: 'body', at: 0.735, from: 0.622, to: 0.782, side: 'l', h: 'Steel under the paint', p: 'High-strength steel makes up 80% of the body structure.', facts: [['32,000 N·m/deg', 'torsional stiffness'], ['147 kN', 'roof load resistance']] },
  { id: 'power', at: 0.88, from: 0.805, to: 0.955, side: 'l', h: 'Fuel and battery together', p: 'A 1.5-litre turbo petrol engine and two electric motors give a combined range of over 1,000 km.', facts: [['280 kW', 'combined power'], ['610 N·m', 'combined torque'], ['139 km', 'on battery alone (NEDC)']] },
];

export const PLACES = [
  { img: 'river', h: 'Water', p: 'River crossing below the mountains', pos: '78% 50%' },
  { img: 'shore', h: 'Rock and sand', p: 'Hot dunes and loose sand', pos: '70% 50%' },
  { img: 'climb', h: 'Steep ground', p: 'Loose stone, nose up', pos: '50% 50%' },
  { img: 'desert', h: 'Open tarmac', p: 'Roof rack loaded, long way to go', pos: '50% 78%' },
];

export const TECH = [
  ['A 15.6-inch screen', 'It runs on a Snapdragon 8155 chip. Your phone charges beside it on a 50 W wireless pad.'],
  ['See through the floor', 'The 540° camera joins a full surround view with a 180° view of the ground under the car.'],
  ['Help on the highway', 'Level 2 assistance keeps the lane, holds the gap to the car ahead and brakes for a hazard.'],
  ['Power for the campsite', 'The car can run your equipment from its own battery, up to 3.3 kW.'],
];

export const COLOURS = [
  { key: 'snow', name: 'Silver Snow', c: '#c3c8ce' },
  { key: 'gray', name: 'Highway Gray', c: '#7d8fa8' },
  { key: 'black', name: 'Night Black', c: '#15171a' },
];

export const SPECS = [
  ['Size', [['Length', '4,785 mm'], ['Width', '2,006 mm'], ['Height', '1,875 mm'], ['Storage spaces', '50+']]],
  ['Power', [['System', 'i-DM plug-in hybrid'], ['Engine', '1.5 TGDI petrol'], ['Drive', 'Dual motor, 3-speed DHT'], ['Battery', '18.5 kWh'], ['Combined output', '280 kW, 610 N·m'], ['Power to equipment', '3.3 kW']]],
  ['Range', [['Combined', '1,000 km+'], ['Battery only (NEDC)', '139 km'], ['Fast charging', '35 min']]],
  ['Cabin', [['Centre screen', '15.6 in'], ['Sunroof', '64 in panoramic'], ['Audio', '12-channel Sony'], ['Seats', 'Suede-style trim'], ['Rear seats', 'Fold flat for sleeping']]],
];

/* Driver aids. `key` picks the 3D scene; `codes` are the names used on the dealer's page. */
export const AIDS = [
  { key: 'park', name: 'Park with the cameras', codes: '540° camera', p: 'Cameras all round the car build a picture from above, and a 180° view shows the ground under the floor. You steer; the picture shows you where the wheels will go.' },
  { key: 'brake', name: 'Brake for a hazard', codes: 'FCW and AEB', p: 'Radar and a camera measure the gap ahead. If it closes too fast the car warns you first, then brakes.' },
  { key: 'lane', name: 'Stay in the lane', codes: 'LDW and LKA', p: 'The camera reads the lane lines. Drift towards one and the car warns you, then steers back to the middle.' },
  { key: 'gap', name: 'Follow the traffic', codes: 'ACC and TJA', p: 'Set a speed and a distance. The car slows with the traffic and picks up again when it clears.' },
  { key: 'blind', name: 'Watch the blind spot', codes: 'BSD and DOW', p: 'Sensors cover both rear corners. They warn you before you change lane, or before you open a door into passing traffic.' },
  { key: 'cross', name: 'Reverse out safely', codes: 'RCTA', p: 'Backing out between parked cars, the sensors see traffic coming from the side before you can.' },
];
export const PARK_TITLES = ['Find a space', 'Turn the wheel', 'Reverse in', 'Straighten', 'Parked'];

// Every photo in the viewer. The first six are shown before "View all".
export const PHOTOS = [
  { id: 'road', set: 'out', h: 'On the road', p: 'Upright, square-shouldered and 2,006 mm wide.' },
  { id: 'grill', set: 'out', h: 'Front lights', p: 'Matrix LED headlamps either side of a lit name.' },
  { id: 'tail', set: 'out', h: 'Back door', p: 'Upright LED tail lamps and a hard case on the door.' },
  { id: 'copilot', set: 'in', h: 'Front seats', p: 'Suede-style trim, with a wide armrest between the seats.' },
  { id: 'seats', set: 'in', h: 'Rear seats', p: 'Three seats that recline, or fold flat for sleeping.' },
  { id: 'camera', set: 'aid', h: '540° camera', p: 'The view from above, with the car drawn see-through.' },
  { id: 'corner', set: 'out', h: 'Front corner', p: '4,785 mm long and 1,875 mm tall.' },
  { id: 'rails', set: 'out', h: 'Roof rails', p: 'Rails with yellow tie-down points for your load.' },
  { id: 'woods', set: 'out', h: 'In the woods', p: 'All-wheel drive for the last stretch of track.' },
  { id: 'glass', set: 'in', h: 'Glass roof from above', p: 'A 64-inch panoramic sunroof.' },
  { id: 'sky', set: 'in', h: 'Glass roof from inside', p: 'The view from the back seat.' },
  { id: 'console', set: 'in', h: 'Centre console', p: 'The gear selector and the drive mode dial.' },
  { id: 'wheel', set: 'in', h: 'Driver’s display', p: 'The dials sit behind the wheel, with the main screen beside them.' },
  { id: 'charge', set: 'in', h: 'Wireless charging', p: 'A 50 W pad for your phone.' },
  { id: 'handle', set: 'in', h: 'Grab handle', p: 'A solid handle, and a strapped pocket in the door.' },
  { id: 'sony', set: 'in', h: 'Sony sound', p: 'A 12-channel system with speakers all round the cabin.' },
  { id: 'radar', set: 'aid', h: 'Sensors all round', p: 'The car tracks what is ahead, behind and beside it.' },
  { id: 'screen', set: 'aid', h: '15.6-inch screen', p: 'Climate, cameras and car settings in one place.' },
];
export const SETS = [['all', 'Everything'], ['out', 'Outside'], ['in', 'Inside'], ['aid', 'Technology']];

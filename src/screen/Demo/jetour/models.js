// T1 and T2 as printed in the two Euro Motors brochures (Sri Lanka). Labels are put in plain words; values are unchanged.
export const DUO = '/images/demo/jetour/duo';

export const MODELS = {
  T1: {
    lead: 'Shorter, lower and lighter', price: 'Lane, braking and cruise aids come with every package.',
    size: [['Length', '4,705 mm'], ['Width', '1,967 mm'], ['Height', '1,840 mm'], ['Luggage', '574 litres']],
    paint: [['a', 'Pearl White', '#dcdad3'], ['b', 'Night Black', '#17191c'], ['c', 'Electroplated Green', '#6f9488'], ['d', 'Sand Gold', '#a39a87'], ['e', 'Snow Silver', '#c9cbce']],
    trim: [['t1-seats', 'Black with orange stitching'], ['t1-green', 'Green with black']],
  },
  T2: {
    lead: 'Squarer, with the hard case on the back', price: 'Taller off the ground, with the spare wheel carried on the back door.',
    size: [['Length', '4,785 mm'], ['Width', '2,006 mm'], ['Height', '1,880 mm'], ['Luggage', '580 litres']],
    paint: [['green', 'Electroplated Green', '#8fb9ae'], ['white', 'Pearl White', '#dcdad6'], ['silver', 'Snow Silver', '#9b9ea8'], ['black', 'Night Black', '#17181b']],
    trim: [['t2-blue', 'Blue with white'], ['t2-red', 'Black with red']],
  },
};

/* What sits under the bodywork. */
export const PARTS = [
  { id: 'chassis', h: 'Four-wheel drive', p: 'A sixth-generation BorgWarner system moves power between the front and rear axles, and an electronic differential shares it between the back wheels. It comes with the Luxury Plus package.' },
  { id: 'crawl', h: 'Slow, rough ground', p: 'On mud and ruts the car sends power to the wheels that still have grip.' },
  { id: 'modes', h: 'Drive modes', p: 'The T2 Luxury Plus has sport, economy, normal, snow, dirt, sand and rock, plus X mode, which chooses for you.' },
  { id: 'under', h: 'Suspension', p: 'MacPherson struts at the front and a multi-link axle at the back, on both cars and in every package.' },
  { id: 'petrol', h: 'Petrol engines', p: 'A 1.5-litre turbo with 125 kW in the Comfort package, or a 2.0-litre turbo with 180 kW in the Luxury Plus.' },
  { id: 'hybrid', h: 'Hybrid engine', p: 'The Luxury package pairs its own 1.5-litre turbo with electric motors: 115 kW plus 165 kW in the T2, 100 kW plus 150 kW in the T1.' },
  { id: 'gearbox', h: 'Hybrid gearbox', p: 'Built around the electric drive, with three speeds in the T2 and one in the T1.' },
  { id: 'battery', h: 'Battery', p: 'An 18.4 kWh lithium iron phosphate pack. The brochures give up to 92 km on electric power alone.' },
  { id: 'cage', h: 'Steel body', p: 'A steel cage surrounds the cabin.' },
  { id: 'roof', h: 'Roof beams', p: 'Closely spaced cross-beams hold the roof up.' },
];

/* Where to look inside the T1. lon = turn, lat = up or down, in degrees. */
export const LOOKS = [['Dashboard', 0, -10], ['Driver’s side', -58, -14], ['Back seats', 180, -14], ['Glass roof', 180, 42]];

export const T1_PLACES = [['t1-hill', 'Rough ground', 'It clears a 28° slope in front and 29° behind.'], ['t1-water', 'Water', 'It can wade through 600 mm.'], ['t1-sand', 'Sand', 'There is a drive mode for it.'], ['t1-climb', 'Loose stone', 'Four-wheel drive comes with the Luxury Plus.']];

export const PACKS = ['Comfort', 'Luxury', 'Luxury Plus'];
const Y = true; const N = false;
const all = (k, v) => [k, v, v, v];
const both = 'Driver and passenger'; const chip = 'Snapdragon SA8155P'; const usb = 'Front and back: 1 USB, 1 Type-C each';
const mirror = 'Electric, folding, heated'; const voice = 'Media, phone, climate, sunroof';

const aids = ['Rear collision warning', 'Tyre pressure monitor', 'ISOFIX child seat mounts', 'Door open warning', 'Anti-lock brakes (ABS)', 'Brake force distribution (EBD)', 'Brake assist (EBA)', 'Traction control (TCS)', 'Stability control (ESC)', 'Blind spot detection', 'Roll movement intervention', 'Cornering brake control'].map((k) => all(k, Y));
const bags = [all('Front airbags', both), all('Front side airbags', 'Driver'), all('Head airbags', 'Front and back'), all('Emergency seat belt lock', 'Back row')];
const outside = (glass) => [all('Panoramic sunroof', Y), all('Aluminium wheels', Y), all('Electric tailgate', Y), all('Electronic engine immobiliser', Y), all('Keyless start', Y), all('Side step', 'Fixed'), ['Battery preheating', N, Y, N], all('Power windows, front and back', Y), all('Anti-pinch windows', Y), all('Sound-insulating glass', Y), ...glass, all('Rain-sensing front wipers', Y), all('Rear wiper', Y), all('Automatic demisting', Y)];
const inside = (wheel) => [all('Leather steering wheel', Y), wheel, all('Steering wheel buttons', Y), ['Paddle shifters', Y, N, Y], all('Headlining', 'Black knitted fabric'), all('Digital dials', '10.25 in'), all('Bluetooth noise reduction', Y), all('Wireless charging', '50 W'), all('Luggage anchor points', Y), all('Luggage storage box', Y), all('Luggage cover', Y)];
const lights = (extra) => [all('Headlamps', 'Matrix LED'), all('LED daytime running lights', Y), ...extra, all('Front LED fog lamps', Y), all('Adjustable headlamp height', Y), all('Headlamp off delay', Y), all('Ambient light inside', Y), all('LED tail lamps', Y)];
const chassis = (tyre, brakes, spare) => [['Drive', 'Front wheels', 'Front wheels', 'Four-wheel, full time'], ['Centre differential', N, N, 'Limited slip'], ['Rear limited-slip differential', N, N, 'Electronic'], all('Front suspension', 'MacPherson'), all('Rear suspension', 'Multi-link'), all('Brakes', brakes), all('Parking brake', 'Electronic'), tyre, all('Spare wheel', spare)];

export const TABLE = {
  T1: [
    ['Engine and battery', [['Engine', '1.5 turbo', '1.5 turbo hybrid', '2.0 turbo'], ['Engine power', '125 kW', '100 kW', '180 kW'], ['at engine speed', '5,500 rpm', '5,200 rpm', '5,500 rpm'], ['Engine torque', '270 N·m', '220 N·m', '375 N·m'], ['at engine speed ', '2,000–3,500 rpm', '2,500 rpm', '1,750–4,000 rpm'], ['Electric motor power', N, '150 kW', N], ['Electric motor torque', N, '310 N·m', N], ['Battery', N, '18.4 kWh LFP', N], ['Gearbox', '7-speed dual clutch', '1-speed hybrid', '7-speed dual clutch'], all('Top speed', '180 km/h')]],
    ['Size and weight', [all('Length', '4,705 mm'), all('Width', '1,967 mm'), all('Height', '1,840 mm'), all('Wheelbase', '2,800 mm'), all('Front track', '1,690 mm'), all('Rear track', '1,700 mm'), ['Ground clearance', '200 mm', '190 mm', '190 mm'], all('Fuel tank', '70 litres'), all('Luggage', '574 litres'), ['Kerb weight', '1,660 kg', '1,973 kg', '1,811 kg'], ['Gross weight', '2,035 kg', '2,348 kg', '2,186 kg'], all('Body', 'Monocoque')]],
    ['Drive, brakes and tyres', chassis(all('Tyres', '235/60 R19'), 'Ventilated front, disc rear', 'Small spare')],
    ['Driving', [['Drive modes', 'Sport, economy, standard', 'Sport, economy, standard, off-road, EV, HEV', 'Sport, economy, standard, off-road, snow, sediment, rock'], ['Crawl control', N, N, Y], ['Off-road display', N, N, Y], ['Wading sensor', N, N, Y], all('Stop-start', Y), all('Auto hold', Y), all('Hill start assist', Y), all('Hill descent control', Y), all('Electronic gear selector', Y)]],
    ['Safety and driver aids', [all('Cruise control', 'Adaptive'), all('Lane departure warning', Y), all('Lane keeping assist', Y), all('Emergency braking (AEB)', Y), all('Forward collision warning', Y), all('Traffic jam assist', Y), all('Integrated cruise assist', Y), ['Parking sensors', 'Back', 'Front and back', 'Front and back'], all('Parking camera', '540°'), ...bags, ...aids]],
    ['Seats', [['Seat trim', 'Synthetic leather', 'Cortex', 'Synthetic leather'], ['Driver’s seat', 'Electric, 6-way', 'Electric, 10-way', 'Electric, 10-way'], ['Passenger seat', 'Manual, 4-way', 'Electric, 4-way', 'Electric, 4-way'], all('Ventilated front seats', Y), ['Seat memory', N, 'Driver', 'Driver'], all('Heated and cooled cup holder', Y)]],
    ['Screen and sound', [['Centre screen', '12.8 in', '15.6 in', '15.6 in'], ['Sound', 'Standard', 'Sony', 'Sony'], ['Speakers', '8', '9', '9'], all('Processor', chip), all('CarPlay and Android Auto', Y), all('Bluetooth phone', Y), all('Voice control from', 'Every seat'), all('Voice control of', `${voice}, windows`), all('Charging ports', usb), all('12 V socket in the back (180 W)', Y)]],
    ['Outside and glass', outside([['Door mirrors', mirror, `${mirror}, spotlight`, `${mirror}, spotlight`], all('Inside mirror', 'Manual dimming'), all('Rear privacy glass', Y)])],
    ['Inside', inside(['Steering wheel adjustment', 'Manual, 4-way', 'Manual, 19-way', 'Manual, 4-way'])],
    ['Lights', lights([])],
  ],
  T2: [
    ['Engine and battery', [['Engine', '1.5 turbo', '1.5 turbo hybrid', '2.0 turbo'], ['Engine power', '125 kW', '115 kW', '180 kW'], ['at engine speed', '5,500 rpm', '5,200 rpm', '5,500 rpm'], ['Engine torque', '270 N·m', '220 N·m', '375 N·m'], ['at engine speed ', '2,000–3,500 rpm', '2,500 rpm', '1,750–4,000 rpm'], ['Electric motor power', N, '165 kW', N], ['Electric motor torque', N, '390 N·m', N], ['Battery', N, '18.4 kWh LiFePO4', N], ['Electric range (NEDC)', N, '92 km', N], ['Electricity use', N, '23.5 kWh/100 km', N], ['Gearbox', '7-speed dual clutch', '3-speed hybrid', '7-speed dual clutch'], ['Top speed', '165 km/h', '197 km/h', '180 km/h']]],
    ['Size and weight', [all('Length', '4,785 mm'), all('Length without spare cover', '4,612 mm'), all('Width', '2,006 mm'), all('Height', '1,880 mm'), all('Wheelbase', '2,800 mm'), ['Front track', '1,885 mm', '1,685 mm', '1,685 mm'], ['Rear track', '1,700 mm', '1,695 mm', '1,695 mm'], all('Front overhang', '892 mm'), all('Rear overhang', '1,093 mm'), ['Ground clearance', '220 mm', '205 mm', '220 mm'], all('Fuel tank', '70 litres'), all('Luggage', '580 litres'), ['Kerb weight', '1,700 kg', '2,087 kg', '1,880 kg'], ['Gross weight', '2,075 kg', '2,485 kg', '2,255 kg'], all('Body', 'Monocoque')]],
    ['Drive, brakes and tyres', chassis(['Tyres', '255/55 R20', '255/55 R20', '255/60 R19'], 'Disc, front and rear', 'Small spare and wheel cover')],
    ['Driving', [['Drive modes', 'Sport, economy, normal', 'Sport, economy, normal, snow, EV, HEV', 'Sport, economy, normal, snow, dirt, sand, rock, X'], ['Crawl control', N, N, 'Not stated'], ['Off-road display', N, N, Y], ['Wading sensor', N, Y, Y], ['Stop-start', Y, N, Y], all('Auto hold', Y), all('Hill start assist', Y), all('Hill descent control', Y), all('Electronic gear selector', Y), ['Brake energy recovery', N, Y, N], ['Adjustable energy recovery', N, Y, N]]],
    ['Safety and driver aids', [['Cruise control', 'Standard', 'Adaptive', 'Adaptive'], ['Lane departure warning', N, Y, Y], ['Lane keeping assist', N, Y, Y], ['Emergency braking (AEB)', N, Y, Y], ['Forward collision warning', N, Y, Y], ['Traffic jam assist', N, Y, Y], ['Integrated cruise assist', N, Y, Y], ['Parking sensors', 'Back', 'Front and back', 'Front and back'], all('Parking camera', '540°'), ...bags, ...aids]],
    ['Seats', [all('Seat trim', 'Synthetic leather'), all('Driver’s seat', 'Electric, 6-way'), ['Passenger seat', 'Manual, 4-way', 'Electric, 4-way', 'Electric, 4-way'], all('Ventilated front seats', Y), ['Seat memory', 'Driver', both, both], all('Heated and cooled cup holder', Y)]],
    ['Screen and sound', [all('Centre screen', '15.6 in'), ['Sound', 'Standard', 'Sony', 'Sony'], ['Speakers', '6', '12', '12'], ['Subwoofer', N, Y, Y], all('Processor', chip), all('CarPlay and Android Auto', Y), all('Bluetooth phone', Y), all('Voice control from', 'Every seat'), all('Voice control of', voice), all('Charging ports', usb), all('12 V socket in the back (180 W)', Y)]],
    ['Outside and glass', outside([all('Door mirrors', mirror), ['Inside mirror', 'Manual dimming', 'Automatic dimming', 'Manual dimming'], ['Rear privacy glass', Y, Y, N]])],
    ['Inside', inside(all('Steering wheel adjustment', 'Manual, 4-way'))],
    ['Lights', lights([['Lit JETOUR name', N, Y, Y], ['Adaptive main beam', N, Y, Y], all('Nine-block front lights', Y)])],
  ],
};
export const WARRANTY = {
  T1: ['Vehicle: 7 years or 250,000 km', 'Battery and motor: 8 years or 160,000 km'],
  T2: ['Engine and gearbox: 7 years or 250,000 km', 'Battery and motor: 8 years or 160,000 km'],
};

export type BikeId = 'magenta' | 'sapphire' | 'copper' | 'violet';

export type RideModeId = 'track' | 'street' | 'midnight';

export interface SignatureStat {
  id: string;
  value: string;
  numericTarget?: number;
  suffix?: string;
  decimalPlaces?: number;
  useDotSeparator?: boolean;
  label: string;
  insightTitle: string;
  insightDetail: string;
  telemetryTag: string;
  barPercent: number;
}

export interface RideModeSpec {
  leanAngle: number;
  throttleResponse: string;
  throttlePercent: number;
  tractionLevel: string;
  tractionPercent: number;
  launchRpm: string;
  powerToWeight: string;
  powerWeightPercent: number;
  topVibe: string;
}

export interface BikeSpec {
  id: BikeId;
  code: string;
  name: string;
  colorName: string;
  tagline: string;
  image: string;
  framing: 'profile';
  swatchHex: string;
  accentGlow: string;
  /** CSS gradient background synchronized to bike color */
  bgGradient: string;
  /** Radial studio spotlight tint behind the motorcycle */
  spotlightColor: string;
  /** Ground reflection ellipse tint */
  shadowTint: string;
  /** Optional subtle visual framing label */
  viewBadge: string;
  /** Core frosted-white glass spec panel data (editable) */
  specs: {
    engineLayout: string;
    topSpeed: string;
    acceleration: string;
    range: string;
    coolingSystem: string;
    seatingCapacity: string;
  };
  /** Extra biker metrics */
  horsepower: string;
  torque: string;
  dryWeight: string;
  redlineRpm: number;
  basePitchHz: number;
  /** Signature @image2-inspired bottom stats bar items (all clickable) */
  signatureStats: SignatureStat[];
  /** Gen-Z clickable ride mode specs */
  rideModes: Record<RideModeId, RideModeSpec>;
}

export const MAIN_HEADLINE = 'OWN THE APEX';

export const BIKES: BikeSpec[] = [
  {
    id: 'magenta',
    code: 'GV-01',
    name: 'Apex R Magenta',
    colorName: 'Magenta',
    tagline: 'CUT THE CURVE',
    image: 'assets/magenta.png',
    framing: 'profile',
    swatchHex: '#D92A89',
    accentGlow: 'rgba(217, 42, 137, 0.55)',
    bgGradient:
      'radial-gradient(ellipse 75% 65% at 50% 42%, #8d1b59 0%, #3a0d2a 48%, #10070e 100%)',
    spotlightColor: 'rgba(255, 78, 174, 0.28)',
    shadowTint: 'rgba(24, 4, 16, 0.85)',
    viewBadge: 'FULL PROFILE',
    specs: {
      engineLayout: '998 cc V4 Desmo, 90°',
      topSpeed: '318 km/h (198 mph)',
      acceleration: '0–100 km/h in 2.6 s',
      range: '265 km (16 L Tank)',
      coolingSystem: 'Liquid-Cooled Dual-Core',
      seatingCapacity: '1 Rider (Mono-Posto)',
    },
    horsepower: '214 HP',
    torque: '124 Nm',
    dryWeight: '174 kg',
    redlineRpm: 14000,
    basePitchHz: 112,
    signatureStats: [
      {
        id: 'power',
        value: '14.000 RPM',
        numericTarget: 14000,
        suffix: ' RPM',
        useDotSeparator: true,
        label: 'POWER',
        insightTitle: '214 HP @ 14,000 RPM Peak',
        insightDetail:
          'Counter-rotating crankshaft slashes gyroscopic inertia so direction changes hit instant razor precision.',
        telemetryTag: 'DYNO PEAK',
        barPercent: 93,
      },
      {
        id: 'transmission',
        value: '6-SPEED',
        label: 'TRANSMISSION',
        insightTitle: 'Up/Down Bi-Directional Quickshift',
        insightDetail:
          'Clutchless full-throttle upshifts in 42 ms with auto-blip rev matching heading deep into hairpins.',
        telemetryTag: 'EVO QS 3.0',
        barPercent: 88,
      },
      {
        id: 'capacity',
        value: '998 CC',
        numericTarget: 998,
        suffix: ' CC',
        label: 'CAPACITY',
        insightTitle: '81 × 48.4 mm Bore & Stroke',
        insightDetail:
          'Oversquare titanium-valve V4 architecture built for high-RPM canyon runs and straight-line scream.',
        telemetryTag: 'STRADALE V4',
        barPercent: 90,
      },
      {
        id: 'technology',
        value: 'INJECTION TECHNO',
        label: 'TECHNOLOGY',
        insightTitle: 'Ride-by-Wire Twin Injector Array',
        insightDetail:
          '6-axis IMU governs cornering ABS, slide control, wheelie mitigation, and launch-gated fuel maps.',
        telemetryTag: '6-AXIS IMU',
        barPercent: 96,
      },
    ],
    rideModes: {
      track: {
        leanAngle: 62,
        throttleResponse: 'RACE DIRECT',
        throttlePercent: 98,
        tractionLevel: 'DTC 2 / SLIDE',
        tractionPercent: 34,
        launchRpm: '10,500 RPM',
        powerToWeight: '1.23 HP/kg',
        powerWeightPercent: 95,
        topVibe: 'Full scream. Zero compromise on corner exit.',
      },
      street: {
        leanAngle: 51,
        throttleResponse: 'SPORT SMOOTH',
        throttlePercent: 72,
        tractionLevel: 'DTC 5 / SAFE',
        tractionPercent: 68,
        launchRpm: '8,200 RPM',
        powerToWeight: '1.08 HP/kg',
        powerWeightPercent: 80,
        topVibe: 'Linear pull tuned for traffic sprints & twisties.',
      },
      midnight: {
        leanAngle: 48,
        throttleResponse: 'VELVET TORQUE',
        throttlePercent: 60,
        tractionLevel: 'DTC 6 / GRIP',
        tractionPercent: 84,
        launchRpm: '7,400 RPM',
        powerToWeight: '0.99 HP/kg',
        powerWeightPercent: 72,
        topVibe: 'Cold-asphalt grip with deep low-end bark.',
      },
    },
  },
  {
    id: 'sapphire',
    code: 'GV-02',
    name: 'Cobalt S Sapphire',
    colorName: 'Sapphire',
    tagline: 'CHASE THE BLUE',
    image: 'assets/sapphire.png',
    framing: 'profile',
    swatchHex: '#1D6BE8',
    accentGlow: 'rgba(29, 107, 232, 0.58)',
    bgGradient:
      'radial-gradient(ellipse 75% 65% at 50% 42%, #0e4a9e 0%, #092046 48%, #050a14 100%)',
    spotlightColor: 'rgba(69, 155, 255, 0.30)',
    shadowTint: 'rgba(2, 10, 26, 0.88)',
    viewBadge: 'FULL PROFILE',
    specs: {
      engineLayout: '998 cc V4 Stradale R',
      topSpeed: '324 km/h (201 mph)',
      acceleration: '0–100 km/h in 2.5 s',
      range: '280 km (16.5 L Tank)',
      coolingSystem: 'Liquid + Oil Heat Exchanger',
      seatingCapacity: '1 Rider (Track Cowl)',
    },
    horsepower: '221 HP',
    torque: '126 Nm',
    dryWeight: '172 kg',
    redlineRpm: 14500,
    basePitchHz: 122,
    signatureStats: [
      {
        id: 'power',
        value: '14.500 RPM',
        numericTarget: 14500,
        suffix: ' RPM',
        useDotSeparator: true,
        label: 'POWER',
        insightTitle: '221 HP @ 14,500 RPM Peak',
        insightDetail:
          'Variable-length velocity stacks open smoothly past 11k RPM for relentless top-end velocity.',
        telemetryTag: 'HIGH-REV R',
        barPercent: 97,
      },
      {
        id: 'transmission',
        value: '6-SPEED',
        label: 'TRANSMISSION',
        insightTitle: 'Close-Ratio Track Cassette Box',
        insightDetail:
          'Tall 1st gear hits 138 km/h before clicking 2nd with laser-crisp titanium shift forks.',
        telemetryTag: 'RACE BOX',
        barPercent: 92,
      },
      {
        id: 'capacity',
        value: '998 CC',
        numericTarget: 998,
        suffix: ' CC',
        label: 'CAPACITY',
        insightTitle: 'Forged Pistons & Con-Rods',
        insightDetail:
          'Low-friction DLC coating keeps oil shear rock steady across back-to-back circuit laps.',
        telemetryTag: 'DLC INTERNAL',
        barPercent: 94,
      },
      {
        id: 'technology',
        value: 'INJECTION TECHNO',
        label: 'TECHNOLOGY',
        insightTitle: 'Aero-Linked Dynamic Mapping',
        insightDetail:
          'Live wheel-speed telemetry trims front lift at 280+ km/h without choking drive force.',
        telemetryTag: 'AERO ECU',
        barPercent: 98,
      },
    ],
    rideModes: {
      track: {
        leanAngle: 64,
        throttleResponse: 'APEX INSTANT',
        throttlePercent: 100,
        tractionLevel: 'DTC 1 / PRO',
        tractionPercent: 25,
        launchRpm: '11,000 RPM',
        powerToWeight: '1.28 HP/kg',
        powerWeightPercent: 98,
        topVibe: 'Built for straight-aways over 320 km/h.',
      },
      street: {
        leanAngle: 52,
        throttleResponse: 'FLOW CRISP',
        throttlePercent: 76,
        tractionLevel: 'DTC 4 / BAL',
        tractionPercent: 60,
        launchRpm: '8,500 RPM',
        powerToWeight: '1.12 HP/kg',
        powerWeightPercent: 84,
        topVibe: 'Highway dominance with crisp mid-range punch.',
      },
      midnight: {
        leanAngle: 49,
        throttleResponse: 'CALM BLUE',
        throttlePercent: 64,
        tractionLevel: 'DTC 6 / LOCK',
        tractionPercent: 86,
        launchRpm: '7,600 RPM',
        powerToWeight: '1.02 HP/kg',
        powerWeightPercent: 74,
        topVibe: 'Cool neon-lit sweep with planted front feel.',
      },
    },
  },
  {
    id: 'copper',
    code: 'GV-03',
    name: 'Ember X Copper',
    colorName: 'Copper',
    tagline: 'BURN THE DUSK',
    image: 'assets/copper.png',
    framing: 'profile',
    swatchHex: '#C46C34',
    accentGlow: 'rgba(196, 108, 52, 0.58)',
    bgGradient:
      'radial-gradient(ellipse 75% 65% at 50% 42%, #8a4319 0%, #3b1c0b 48%, #100805 100%)',
    spotlightColor: 'rgba(255, 146, 74, 0.30)',
    shadowTint: 'rgba(20, 8, 3, 0.90)',
    viewBadge: 'FULL PROFILE',
    specs: {
      engineLayout: '1,103 cc V4 Torque Spec',
      topSpeed: '309 km/h (192 mph)',
      acceleration: '0–100 km/h in 2.7 s',
      range: '295 km (17 L Tank)',
      coolingSystem: 'Dual-Flow Liquid Radiator',
      seatingCapacity: '2 Riders (Removable Cowl)',
    },
    horsepower: '208 HP',
    torque: '132 Nm',
    dryWeight: '176 kg',
    redlineRpm: 13200,
    basePitchHz: 96,
    signatureStats: [
      {
        id: 'power',
        value: '13.200 RPM',
        numericTarget: 13200,
        suffix: ' RPM',
        useDotSeparator: true,
        label: 'POWER',
        insightTitle: '132 Nm Broad Torque Plateau',
        insightDetail:
          'Massive mid-range shove rockets out of switchbacks without waiting for stratospheric revs.',
        telemetryTag: 'TORQUE KING',
        barPercent: 91,
      },
      {
        id: 'transmission',
        value: '6-SPEED',
        label: 'TRANSMISSION',
        insightTitle: 'Hydraulic Slipper Race Clutch',
        insightDetail:
          'Butter-light lever effort with zero rear-wheel chatter under brutal canyon trail braking.',
        telemetryTag: 'SLIP-ASSIST',
        barPercent: 86,
      },
      {
        id: 'capacity',
        value: '1103 CC',
        numericTarget: 1103,
        suffix: ' CC',
        label: 'CAPACITY',
        insightTitle: 'Long-Stroke Dusk Cruiser Core',
        insightDetail:
          'Extra displacement adds effortless two-up passing power and deeper exhaust resonance.',
        telemetryTag: 'HYPER V4',
        barPercent: 95,
      },
      {
        id: 'technology',
        value: 'INJECTION TECHNO',
        label: 'TECHNOLOGY',
        insightTitle: 'Elliptical Throttle Bodies',
        insightDetail:
          'Progressive fueling calibrates micro-inputs through golden-hour gravel-dusted bends.',
        telemetryTag: 'DUAL-MAP EFI',
        barPercent: 90,
      },
    ],
    rideModes: {
      track: {
        leanAngle: 60,
        throttleResponse: 'BRUTE SNAP',
        throttlePercent: 94,
        tractionLevel: 'DTC 2 / DRIFT',
        tractionPercent: 40,
        launchRpm: '9,800 RPM',
        powerToWeight: '1.18 HP/kg',
        powerWeightPercent: 90,
        topVibe: 'Thick midrange stomp with golden-hour fire.',
      },
      street: {
        leanAngle: 50,
        throttleResponse: 'EMBER FLOW',
        throttlePercent: 74,
        tractionLevel: 'DTC 4 / TOUR',
        tractionPercent: 64,
        launchRpm: '7,800 RPM',
        powerToWeight: '1.06 HP/kg',
        powerWeightPercent: 78,
        topVibe: 'Built to chase sunsets across mountain passes.',
      },
      midnight: {
        leanAngle: 46,
        throttleResponse: 'SMOOTH DUSK',
        throttlePercent: 58,
        tractionLevel: 'DTC 6 / STEADY',
        tractionPercent: 88,
        launchRpm: '6,900 RPM',
        powerToWeight: '0.96 HP/kg',
        powerWeightPercent: 69,
        topVibe: 'Deep V4 thunder rolling soft through the city.',
      },
    },
  },
  {
    id: 'violet',
    code: 'GV-04',
    name: 'Nocturne V Violet',
    colorName: 'Violet',
    tagline: 'RULE THE NIGHT',
    image: 'assets/violet.png',
    framing: 'profile',
    swatchHex: '#8C4CE8',
    accentGlow: 'rgba(140, 76, 232, 0.62)',
    bgGradient:
      'radial-gradient(ellipse 75% 65% at 50% 42%, #5929a0 0%, #241046 48%, #090512 100%)',
    spotlightColor: 'rgba(166, 110, 255, 0.32)',
    shadowTint: 'rgba(10, 3, 22, 0.90)',
    viewBadge: 'FULL PROFILE',
    specs: {
      engineLayout: '998 cc V4 Stealth Spec',
      topSpeed: '316 km/h (196 mph)',
      acceleration: '0–100 km/h in 2.6 s',
      range: '270 km (16 L Tank)',
      coolingSystem: 'Liquid + Active Ducting',
      seatingCapacity: '1 Rider (Carbon Tail)',
    },
    horsepower: '218 HP',
    torque: '125 Nm',
    dryWeight: '170 kg',
    redlineRpm: 14200,
    basePitchHz: 118,
    signatureStats: [
      {
        id: 'power',
        value: '14.200 RPM',
        numericTarget: 14200,
        suffix: ' RPM',
        useDotSeparator: true,
        label: 'POWER',
        insightTitle: '218 HP Ultra-Light Package',
        insightDetail:
          'Dry carbon fairings and lithium battery drop 4 kg off the nose for telepathic night flicks.',
        telemetryTag: 'NIGHT SPEC',
        barPercent: 95,
      },
      {
        id: 'transmission',
        value: '6-SPEED',
        label: 'TRANSMISSION',
        insightTitle: 'Track-Reverse GP Shift Ready',
        insightDetail:
          'Tool-free shift linkage flips between standard street and MotoGP 1-up 5-down pattern.',
        telemetryTag: 'GP PATTERN',
        barPercent: 91,
      },
      {
        id: 'capacity',
        value: '998 CC',
        numericTarget: 998,
        suffix: ' CC',
        label: 'CAPACITY',
        insightTitle: 'Titanium Exhaust Full-Line',
        insightDetail:
          'Hand-welded heat-blued headers shed heat faster and emit an unmistakable metallic howl.',
        telemetryTag: 'TI-SYSTEM',
        barPercent: 93,
      },
      {
        id: 'technology',
        value: 'INJECTION TECHNO',
        label: 'TECHNOLOGY',
        insightTitle: 'Matrix LED + Adaptive ECU',
        insightDetail:
          'Corner-tracking beams pierce pitch-black tarmac while smart fuel trim adapts to cool night air.',
        telemetryTag: 'STEALTH OS',
        barPercent: 97,
      },
    ],
    rideModes: {
      track: {
        leanAngle: 63,
        throttleResponse: 'RAZOR ULTRA',
        throttlePercent: 99,
        tractionLevel: 'DTC 2 / EDGE',
        tractionPercent: 30,
        launchRpm: '10,800 RPM',
        powerToWeight: '1.28 HP/kg',
        powerWeightPercent: 97,
        topVibe: 'Carbon featherweight ripping neon tunnels.',
      },
      street: {
        leanAngle: 52,
        throttleResponse: 'AGILE SNAP',
        throttlePercent: 78,
        tractionLevel: 'DTC 4 / URBAN',
        tractionPercent: 62,
        launchRpm: '8,400 RPM',
        powerToWeight: '1.11 HP/kg',
        powerWeightPercent: 82,
        topVibe: 'Head-turning metal-flake presence everywhere.',
      },
      midnight: {
        leanAngle: 54,
        throttleResponse: 'APEX STEALTH',
        throttlePercent: 82,
        tractionLevel: 'DTC 3 / FLOW',
        tractionPercent: 48,
        launchRpm: '9,100 RPM',
        powerToWeight: '1.17 HP/kg',
        powerWeightPercent: 89,
        topVibe: 'Home turf. Cold air, empty avenues, pure violet.',
      },
    },
  },
];

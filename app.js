/* ==========================================================================
   Solrim Web — Living Alpine Atmosphere & Interactive 24h Dial Preview
   Zero external dependencies. Runs 100% locally in the browser.
   ========================================================================== */

(() => {
  'use strict';

  // --------------------------------------------------------------------------
  // LAUNCH SWITCH: Paste your live Apple App Store URL below once approved.
  // Leaving this empty cleanly displays "Coming Soon on the App Store".
  // --------------------------------------------------------------------------
  const APP_STORE_URL = '';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Standard mid-latitude reference for instant, permission-free web preview
  const DEMO_LAT = 48.0;
  const DEMO_WAKE_MIN = 7 * 60;
  const DEMO_SLEEP_MIN = 23 * 60;

  // Read-only sample schedule (demonstrates multi-lane overlap & reminder dot)
  const DEMO_EVENTS = [
    { id: 'ev1', title: 'Morning Run', startMinute: 450, endMinute: 510, color: '#60A5FA' },
    { id: 'ev2', title: 'Studio Review', startMinute: 600, endMinute: 690, color: '#818CF8' },
    { id: 'ev3', title: 'Design Sync', startMinute: 840, endMinute: 930, color: '#38BDF8' },
    { id: 'ev4', title: 'Client Call', startMinute: 870, endMinute: 960, color: '#F472B6' },
    { id: 'ev5', title: 'Dinner', startMinute: 1110, endMinute: 1200, color: '#F59E0B' },
  ];

  const DEMO_REMINDERS = [
    { id: 'rem1', title: 'Evening walk', dueMinute: 1050, completed: false },
  ];

  // Exact DIAL_TOKENS from src/theme/tokens.ts
  const DIAL_TOKENS = {
    solarRingRadius: 0.90,
    tickInnerRadius: 0.795,
    tickOuterRadius: 0.835,
    eventRingRadius: 0.69,
    reminderRingRadius: 0.745,
    wakeRingRadius: 0.56,
    solarStrokeDay: 11.5,
    solarStrokeNight: 3.5,
    eventStroke: 6.5,
    eventHoverStroke: 9,
    wakeStroke: 2.5,
    reminderDotRadius: 3.5,
    needleInnerRatio: 0.45,
    needleOuterRatio: 0.965,
    needleStroke: 2.2,
    sunDotRadius: 5.2,
    loupeRadius: 7.4,
  };

  // Exact Alpine optical palette from src/theme/atmosphere.ts
  const ALPINE_COLORS = {
    deepNight: '#1D2D49',
    nauticalTwilight: '#315482',
    civilTwilight: '#946C9E',
    goldenHour: '#F59E42',
    daylight: '#FFE799',
    wakeArc: '#7DD3FC',
    sleepTrack: 'rgba(255, 255, 255, 0.18)',
    needle: '#FFFFFF',
    accent: '#FBBF24',
    reminderDot: '#4ADE80',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(241, 246, 252, 0.84)',
    textMuted: 'rgba(216, 229, 243, 0.62)',
    pastDeltaGrey: '#94A3B8',
  };

  // Exact Alpine Horizon Scene geometry & elevation stops from alpineHorizon.ts
  const SCENE = {
    viewBoxWidth: 393,
    viewBoxHeight: 852,
    horizonY: 590,

    // Core 0..393 mountain ridges seamlessly extended into panoramic wings for wide viewports
    farPeaksRim:
      'M -1200 584 L -1040 554 L -880 578 L -730 538 L -580 572 L -440 546 L -300 582 L -175 544 L -86 578 ' +
      'L -6 604 L 26 576 L 54 544 L 84 568 L 116 534 L 154 576 L 196 592 L 236 572 L 274 526 L 308 558 L 340 538 L 372 568 L 399 586 ' +
      'L 468 552 L 542 578 L 624 536 L 716 574 L 826 542 L 948 580 L 1090 546 L 1250 576 L 1430 550 L 1600 584',

    midRidgeRim:
      'M -1200 618 L -980 604 L -760 624 L -560 602 L -370 628 L -200 604 L -94 620 ' +
      'L -6 626 L 42 598 L 84 612 L 164 606 L 222 636 L 294 600 L 352 624 L 399 608 ' +
      'L 474 622 L 566 604 L 688 630 L 818 606 L 968 626 L 1148 608 L 1368 624 L 1600 614',

    nearRidgeRim:
      'M -1200 636 L -920 622 L -660 644 L -420 626 L -220 644 L -92 628 ' +
      'L -6 640 L 42 626 L 112 648 L 198 636 L 274 648 L 334 612 L 366 610 L 399 622 ' +
      'L 480 638 L 584 620 L 724 644 L 884 624 L 1084 642 L 1324 626 L 1600 638',

    foregroundRim:
      'M -1200 692 Q -960 680 -720 696 Q -480 708 -240 688 Q -120 676 -6 676 ' +
      'Q 38 692 98 704 Q 198 712 296 704 T 399 698 ' +
      'Q 560 688 740 704 Q 980 712 1260 694 Q 1440 686 1600 696',

    farPeakFacets: [
      'M 54 544 L 84 568 L 62 592 L 46 574 Z',
      'M 116 534 L 154 576 L 122 594 L 106 566 Z',
      'M 274 526 L 308 558 L 284 588 L 260 564 Z',
      'M 340 538 L 372 568 L 348 594 L 328 570 Z',
    ],

    stars: [
      // Cassiopeia
      { x: 20, y: 68, r: 1.05, opacity: 0.78 },
      { x: 44, y: 98, r: 1.35, opacity: 0.94, tint: '#FFF2DC', bright: true },
      { x: 68, y: 76, r: 1.3, opacity: 0.92, tint: '#E2F0FF', bright: true },
      { x: 90, y: 102, r: 1.05, opacity: 0.8 },
      { x: 110, y: 80, r: 0.95, opacity: 0.72 },
      // Polaris
      { x: 188, y: 46, r: 1.45, opacity: 0.96, tint: '#FFF8E8', bright: true },
      // Ursa Major
      { x: 260, y: 88, r: 1.4, opacity: 0.95, tint: '#FFF0D6', bright: true },
      { x: 256, y: 120, r: 1.15, opacity: 0.84 },
      { x: 294, y: 126, r: 1.1, opacity: 0.82 },
      { x: 300, y: 96, r: 0.95, opacity: 0.72 },
      { x: 324, y: 84, r: 1.3, opacity: 0.92, bright: true },
      { x: 348, y: 70, r: 1.25, opacity: 0.9, tint: '#E6F2FF', bright: true },
      { x: 372, y: 62, r: 1.15, opacity: 0.86 },
      // Lyra / Vega
      { x: 26, y: 184, r: 1.4, opacity: 0.94, tint: '#DCEEFF', bright: true },
      { x: 42, y: 198, r: 0.8, opacity: 0.56 },
      { x: 32, y: 212, r: 0.75, opacity: 0.52 },
      { x: 46, y: 216, r: 0.8, opacity: 0.54 },
      // Pleiades
      { x: 346, y: 190, r: 0.85, opacity: 0.72, tint: '#D9EEFF' },
      { x: 354, y: 186, r: 1.05, opacity: 0.86, tint: '#E3F2FF', bright: true },
      { x: 360, y: 194, r: 0.8, opacity: 0.68, tint: '#D9EEFF' },
      { x: 351, y: 198, r: 0.75, opacity: 0.62, tint: '#D9EEFF' },
      { x: 365, y: 200, r: 0.7, opacity: 0.54, tint: '#D9EEFF' },
      { x: 344, y: 202, r: 0.65, opacity: 0.48, tint: '#D9EEFF' },
      // Orion
      { x: 24, y: 444, r: 1.4, opacity: 0.92, tint: '#FFD8B0', bright: true },
      { x: 68, y: 452, r: 1.15, opacity: 0.82, tint: '#E2F0FF' },
      { x: 38, y: 482, r: 1.1, opacity: 0.84, tint: '#E8F3FF' },
      { x: 48, y: 478, r: 1.2, opacity: 0.88, tint: '#EEF6FF', bright: true },
      { x: 58, y: 474, r: 1.05, opacity: 0.82, tint: '#E8F3FF' },
      { x: 32, y: 516, r: 0.95, opacity: 0.7 },
      { x: 74, y: 510, r: 1.45, opacity: 0.94, tint: '#D4EAFF', bright: true },
      // Core field stars
      { x: 146, y: 34, r: 0.7, opacity: 0.4 },
      { x: 226, y: 54, r: 0.75, opacity: 0.44 },
      { x: 136, y: 130, r: 0.75, opacity: 0.4 },
      { x: 244, y: 138, r: 0.7, opacity: 0.38 },
      { x: 18, y: 138, r: 0.75, opacity: 0.42 },
      { x: 372, y: 136, r: 0.8, opacity: 0.48 },
      { x: 18, y: 312, r: 0.7, opacity: 0.38 },
      { x: 374, y: 304, r: 0.8, opacity: 0.46 },
      { x: 368, y: 392, r: 0.8, opacity: 0.46 },
      { x: 356, y: 478, r: 0.85, opacity: 0.5 },
      { x: 298, y: 492, r: 0.8, opacity: 0.46 },
      { x: 236, y: 518, r: 0.75, opacity: 0.42 },
      { x: 152, y: 514, r: 0.75, opacity: 0.4 },
      // Panoramic wing field stars (visible on wide desktop screens)
      { x: -72, y: 74, r: 1.1, opacity: 0.76, tint: '#E6F2FF' },
      { x: -135, y: 148, r: 0.9, opacity: 0.62 },
      { x: -210, y: 92, r: 1.3, opacity: 0.88, tint: '#FFF2DC', bright: true },
      { x: -288, y: 210, r: 0.85, opacity: 0.52 },
      { x: -348, y: 118, r: 1.05, opacity: 0.7 },
      { x: -425, y: 265, r: 0.9, opacity: 0.55 },
      { x: -165, y: 365, r: 0.95, opacity: 0.58 },
      { x: -290, y: 412, r: 1.1, opacity: 0.68, tint: '#DCEEFF' },
      { x: 462, y: 96, r: 1.25, opacity: 0.86, tint: '#E2F0FF', bright: true },
      { x: 528, y: 172, r: 0.85, opacity: 0.58 },
      { x: 604, y: 82, r: 1.15, opacity: 0.8, tint: '#FFF4DE' },
      { x: 682, y: 224, r: 0.9, opacity: 0.54 },
      { x: 760, y: 128, r: 1.2, opacity: 0.82, bright: true },
      { x: 544, y: 342, r: 0.85, opacity: 0.52 },
      { x: 658, y: 418, r: 1.0, opacity: 0.62 },
      { x: 830, y: 295, r: 0.85, opacity: 0.48 },
    ],

    foliage: [
      {
        id: 'mid-left-pine',
        depth: 'mid',
        x: 84,
        y: 614,
        scale: 0.64,
        swayClass: 'pine-sway-mid',
        paths: [
          'M 24.8 48 L 25.3 39 L 20.0 37.6 L 24.7 33.4 L 19.6 31.8 L 24.5 27.2 L 21.2 25.6 L 25.6 19.8 L 23.4 18.4 L 26.2 12.2 L 28.8 18.4 L 26.8 19.6 L 31.0 25.4 L 27.6 27.0 L 32.4 31.6 L 27.4 33.2 L 31.8 37.4 L 27.0 38.8 L 27.4 48 Z',
        ],
      },
      {
        id: 'near-right-pine',
        depth: 'near',
        x: 348,
        y: 612,
        scale: 1.0,
        swayClass: 'pine-sway-near',
        paths: [
          'M 24.4 48 L 25.2 39 L 19.2 37.4 L 24.6 33.0 L 18.0 31.4 L 24.2 26.4 L 20.6 24.6 L 26.0 17.2 L 29.6 24.0 L 27.0 25.6 L 33.6 30.2 L 27.6 32.0 L 35.0 36.6 L 27.4 38.4 L 27.8 48 Z',
          'M 16.4 47 L 17.4 40.4 L 13.0 39.2 L 17.0 35.8 L 15.4 34.2 L 19.0 30.4 L 21.6 35.4 L 20.0 37.0 L 22.8 40.0 L 20.0 47 Z',
        ],
      },
      {
        id: 'fg-left-pine',
        depth: 'foreground',
        x: 6,
        y: 682,
        scale: 1.68,
        swayClass: 'pine-sway-fg',
        paths: [
          'M 23.6 50 L 24.4 39 L 13.5 36.8 L 22.8 31.2 L 12.2 28.8 L 22.4 22.6 L 15.6 20.2 L 23.8 14.0 L 19.6 11.8 L 26.2 4.2 L 32.2 11.6 L 28.2 13.6 L 36.4 19.6 L 29.8 22.2 L 40.4 28.2 L 30.2 30.8 L 41.8 36.4 L 29.2 38.6 L 29.6 50 Z',
        ],
      },
    ],

    skyTopStops: [
      [-16, '#050812'], [-8, '#0B162C'], [-3, '#172546'], [0, '#1D3766'],
      [3, '#1B4E8A'], [12, '#1A5292'], [35, '#184E8E'],
    ],
    skyMidStops: [
      [-16, '#0A1224'], [-8, '#162849'], [-3, '#41395E'], [0, '#7A546B'],
      [3, '#4684BE'], [12, '#4A8EC7'], [35, '#4E94CE'],
    ],
    skyHorizonStops: [
      [-16, '#132038'], [-8, '#263B5E'], [-3, '#98565C'], [0, '#E89052'],
      [3, '#E6C9A6'], [12, '#BDDDF0'], [35, '#CBE5F4'],
    ],
    farPeaksStops: [
      [-16, '#0F1B30'], [-8, '#1C2D49'], [-3, '#3E3958'], [0, '#6B4E62'],
      [3, '#5D80A4'], [12, '#6590B5'],
    ],
    farFacetStops: [
      [-16, '#223659'], [-8, '#324B73'], [-3, '#7C546A'], [0, '#E0966B'],
      [3, '#E6D6C3'], [12, '#DCEBF7'],
    ],
    midRidgeStops: [
      [-16, '#0A1324'], [-8, '#132037'], [-3, '#27243D'], [0, '#3D2E44'],
      [3, '#365575'], [12, '#385C7E'],
    ],
    nearRidgeStops: [
      [-16, '#070C18'], [-8, '#0D1728'], [-3, '#19192C'], [0, '#241D30'],
      [3, '#1E344B'], [12, '#1E3850'],
    ],
    foregroundStops: [
      [-16, '#04070E'], [-8, '#080F1B'], [-3, '#0F111E'], [0, '#141320'],
      [3, '#112030'], [12, '#102132'],
    ],
    sunGlowStops: [
      [-6, '#9B5662'], [-1, '#E87E45'], [2.5, '#F5B869'], [10, '#FFF1CC'],
    ],
  };

  // Exact Nordic Aurora spectra from TransientAuroraLayer.tsx
  const AURORA_SPECTRA = [
    ['#34D399', '#10B981', '#065F46', '#2DD4BF', '#0EA5E9', '#1E3A8A'],
    ['#2DD4BF', '#38BDF8', '#1E3A8A', '#34D399', '#0284C7', '#172554'],
    ['#4ADE80', '#2DD4BF', '#0F766E', '#818CF8', '#6366F1', '#312E81'],
    ['#38BDF8', '#2DD4BF', '#115E59', '#60A5FA', '#4F46E5', '#1E1B4B'],
  ];

  // --------------------------------------------------------------------------
  // Color & Math Helpers
  // --------------------------------------------------------------------------

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function parseHex(hex) {
    const h = hex.replace('#', '');
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
    };
  }

  function sampleColorRamp(value, stops) {
    if (value <= stops[0][0]) return stops[0][1];
    if (value >= stops[stops.length - 1][0]) return stops[stops.length - 1][1];
    for (let i = 0; i < stops.length - 1; i++) {
      const [v0, c0] = stops[i];
      const [v1, c1] = stops[i + 1];
      if (value >= v0 && value <= v1) {
        const t = (value - v0) / (v1 - v0);
        const a = parseHex(c0);
        const b = parseHex(c1);
        const r = Math.round(a.r + (b.r - a.r) * t);
        const g = Math.round(a.g + (b.g - a.g) * t);
        const bl = Math.round(a.b + (b.b - a.b) * t);
        return `rgb(${r},${g},${bl})`;
      }
    }
    return stops[stops.length - 1][1];
  }

  function getContinuousSolarColor(elevation) {
    return sampleColorRamp(elevation, [
      [-16, ALPINE_COLORS.deepNight],
      [-10, ALPINE_COLORS.nauticalTwilight],
      [-4.5, ALPINE_COLORS.civilTwilight],
      [0.5, ALPINE_COLORS.goldenHour],
      [10, ALPINE_COLORS.daylight],
    ]);
  }

  function getContinuousSolarStroke(elevation) {
    const t = Math.max(0, Math.min(1, (elevation + 12) / 16));
    return DIAL_TOKENS.solarStrokeNight + (DIAL_TOKENS.solarStrokeDay - DIAL_TOKENS.solarStrokeNight) * t;
  }

  function clampMinute(m) {
    return Math.max(0, Math.min(1439, m));
  }

  function formatClock(minute) {
    const m = ((Math.round(minute) % 1440) + 1440) % 1440;
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function formatDuration(totalMinutes) {
    const m = Math.max(0, Math.round(totalMinutes));
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (h === 0) return `${rem}m`;
    if (rem === 0) return `${h}h`;
    return `${h}h ${rem}m`;
  }

  function formatDeltaEyebrow(deltaMinutes) {
    const rounded = Math.round(deltaMinutes);
    if (rounded === 0) return 'NOW';
    const sign = rounded > 0 ? '+' : '\u2212';
    return `${sign}${formatDuration(Math.abs(rounded))}`;
  }

  function classifySolarPhase(elev) {
    if (elev >= 10) return 'Daylight';
    if (elev >= 0) return 'Golden hour';
    if (elev >= -6) return 'Civil twilight';
    if (elev >= -12) return 'Nautical twilight';
    if (elev >= -18) return 'Astronomical twilight';
    return 'Deep night';
  }

  // --------------------------------------------------------------------------
  // Clean Standard Solar & Lunar Model (No Geolocation Prompt)
  // --------------------------------------------------------------------------

  function getDayOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    return Math.floor((date - start) / 86400000);
  }

  function computeSolarElevation(minuteOfDay, latDeg, dayOfYear) {
    const rad = Math.PI / 180;
    const declDeg = -23.44 * Math.cos((2 * Math.PI / 365) * (dayOfYear + 10));
    const hourAngleDeg = ((minuteOfDay - 720) / 4); // solar noon at 12:00
    const sinElev =
      Math.sin(latDeg * rad) * Math.sin(declDeg * rad) +
      Math.cos(latDeg * rad) * Math.cos(declDeg * rad) * Math.cos(hourAngleDeg * rad);
    return Math.asin(Math.max(-1, Math.min(1, sinElev))) / rad;
  }

  function buildSolarDay(date) {
    const doy = getDayOfYear(date);
    const samples = [];
    for (let m = 0; m < 1440; m += 10) {
      samples.push({ minute: m, elevation: computeSolarElevation(m, DEMO_LAT, doy) });
    }

    let sunriseMinute = null;
    let sunsetMinute = null;
    for (let m = 0; m < 1440; m += 1) {
      const e0 = computeSolarElevation(m, DEMO_LAT, doy);
      const e1 = computeSolarElevation(m + 1, DEMO_LAT, doy);
      if (sunriseMinute === null && e0 < -0.833 && e1 >= -0.833) {
        sunriseMinute = m + (-0.833 - e0) / (e1 - e0);
      }
      if (sunsetMinute === null && e0 >= -0.833 && e1 < -0.833) {
        sunsetMinute = m + (-0.833 - e0) / (e1 - e0);
      }
    }

    const daylightMinutes =
      sunriseMinute !== null && sunsetMinute !== null
        ? Math.max(0, Math.round(sunsetMinute - sunriseMinute))
        : 720;

    return {
      doy,
      samples,
      sunriseMinute,
      sunsetMinute,
      solarNoonMinute: 720,
      daylightMinutes,
    };
  }

  // Synodic lunar phase (0 = New, 0.5 = Full) + clean altitude/azimuth arc
  function computeLunarState(date, minuteOfDay) {
    const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
    const synodicDays = 29.53058867;
    const baseMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const instantMs = baseMidnight + minuteOfDay * 60000;
    const daysSince = (instantMs - knownNewMoonMs) / 86400000;
    const phase = ((daysSince % synodicDays) + synodicDays) % synodicDays / synodicDays;
    const illumination = 0.5 * (1 - Math.cos(2 * Math.PI * phase));

    // Lunar transit lags solar noon by phase * 24h
    const transitMin = (720 + phase * 1440) % 1440;
    let delta = minuteOfDay - transitMin;
    if (delta > 720) delta -= 1440;
    if (delta < -720) delta += 1440;

    const hourAngleRad = (delta / 720) * Math.PI;
    const altitude = 46 * Math.cos(hourAngleRad) - 6;
    const azimuthOffsetDeg = (delta / 720) * 140;

    let phaseName = 'Full Moon';
    if (phase < 0.03 || phase > 0.97) phaseName = 'New Moon';
    else if (phase < 0.22) phaseName = 'Waxing Crescent';
    else if (phase < 0.28) phaseName = 'First Quarter';
    else if (phase < 0.47) phaseName = 'Waxing Gibbous';
    else if (phase < 0.53) phaseName = 'Full Moon';
    else if (phase < 0.72) phaseName = 'Waning Gibbous';
    else if (phase < 0.78) phaseName = 'Last Quarter';
    else phaseName = 'Waning Crescent';

    return { phase, illumination, altitude, azimuthOffsetDeg, phaseName };
  }

  function describeMoonLitPath(cx, cy, r, phase) {
    if (phase < 0.015 || phase > 0.985) return '';
    if (Math.abs(phase - 0.5) < 0.015) {
      return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
    }
    const waxing = phase < 0.5;
    const cosP = Math.cos(phase * 2 * Math.PI);
    const rx = Math.max(0.2, Math.abs(cosP) * r);
    const outerSweep = waxing ? 1 : 0;
    const innerSweep = waxing ? (phase < 0.25 ? 0 : 1) : (phase < 0.75 ? 0 : 1);
    return (
      `M ${cx.toFixed(2)} ${(cy - r).toFixed(2)} ` +
      `A ${r} ${r} 0 0 ${outerSweep} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} ` +
      `A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} Z`
    );
  }

  // --------------------------------------------------------------------------
  // Polar SVG Geometry Helpers (Matches DaylightDial.tsx)
  // --------------------------------------------------------------------------

  const DIAL_SIZE = 340;
  const CX = DIAL_SIZE / 2;
  const CY = DIAL_SIZE / 2;
  const OUTER_R = DIAL_SIZE * 0.415;
  const INNER_HUB_R = OUTER_R * DIAL_TOKENS.wakeRingRadius;

  function minuteToAngleDeg(minute) {
    const frac = Math.max(0, Math.min(1, minute / 1440));
    return 90 + frac * 360; // midnight at bottom (6 o'clock)
  }

  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeArc(cx, cy, r, startDeg, endDeg) {
    const sweep = Math.min(359.9, Math.max(0.1, endDeg - startDeg));
    const start = polarToCartesian(cx, cy, r, startDeg);
    const end = polarToCartesian(cx, cy, r, startDeg + sweep);
    const largeArc = sweep > 180 ? 1 : 0;
    return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  }

  function describeWedge(cx, cy, r, startDeg, sweepDeg) {
    const sweep = Math.min(359.9, Math.max(0.1, sweepDeg));
    const start = polarToCartesian(cx, cy, r, startDeg);
    const end = polarToCartesian(cx, cy, r, startDeg + sweep);
    const largeArc = sweep > 180 ? 1 : 0;
    return `M ${cx.toFixed(2)} ${cy.toFixed(2)} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
  }

  // Assign lanes to overlapping demo events (exact algorithm from DaylightDial.tsx)
  function layoutEventLanes(events) {
    const sorted = [...events].sort((a, b) => a.startMinute - b.startMinute || a.endMinute - b.endMinute);
    const laneEnds = [];
    return sorted.map((ev) => {
      let lane = laneEnds.findIndex((end) => end <= ev.startMinute);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(ev.endMinute);
      } else {
        laneEnds[lane] = ev.endMinute;
      }
      return { ...ev, lane: Math.min(lane, 2) };
    });
  }

  const LANED_EVENTS = layoutEventLanes(DEMO_EVENTS);

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------

  const el = {
    heroStage: document.querySelector('.hero-stage'),
    alpineSvg: document.getElementById('alpine-svg'),
    skyStop0: document.getElementById('skyStop0'),
    skyStop1: document.getElementById('skyStop1'),
    skyStop2: document.getElementById('skyStop2'),
    skyStop3: document.getElementById('skyStop3'),
    sunScatter: document.getElementById('sunScatter'),
    scatterStop0: document.getElementById('scatterStop0'),
    scatterStop1: document.getElementById('scatterStop1'),
    scatterStop2: document.getElementById('scatterStop2'),
    starsGroup: document.getElementById('starsGroup'),
    starGlintGroup: document.getElementById('starGlintGroup'),
    auroraGroup: document.getElementById('auroraGroup'),
    auroraP0: document.getElementById('auroraP0'),
    auroraP1: document.getElementById('auroraP1'),
    auroraP2: document.getElementById('auroraP2'),
    auroraS0: document.getElementById('auroraS0'),
    auroraS1: document.getElementById('auroraS1'),
    auroraS2: document.getElementById('auroraS2'),
    meteorGroup: document.getElementById('meteorGroup'),
    moonHalo: document.getElementById('moonHalo'),
    moonEarthshine: document.getElementById('moonEarthshine'),
    moonLit: document.getElementById('moonLit'),
    sunGroup: document.getElementById('sunGroup'),
    sunCorona: document.getElementById('sunCorona'),
    sunCoronaMid: document.getElementById('sunCoronaMid'),
    sunCoronaEdge: document.getElementById('sunCoronaEdge'),
    sunDisc: document.getElementById('sunDisc'),
    farPeaksFill: document.getElementById('farPeaksFill'),
    farFacetsGroup: document.getElementById('farFacetsGroup'),
    farPeaksRim: document.getElementById('farPeaksRim'),
    birdsGroup: document.getElementById('birdsGroup'),
    foliageMidGroup: document.getElementById('foliageMidGroup'),
    midRidgeFill: document.getElementById('midRidgeFill'),
    midRidgeRim: document.getElementById('midRidgeRim'),
    foliageNearGroup: document.getElementById('foliageNearGroup'),
    nearRidgeFill: document.getElementById('nearRidgeFill'),
    lunarBounce: document.getElementById('lunarBounce'),
    bounceStop0: document.getElementById('bounceStop0'),
    bounceStop1: document.getElementById('bounceStop1'),
    nearRidgeRim: document.getElementById('nearRidgeRim'),
    foliageFgGroup: document.getElementById('foliageFgGroup'),
    foregroundFill: document.getElementById('foregroundFill'),
    foregroundRim: document.getElementById('foregroundRim'),
    farRim0: document.getElementById('farRim0'),
    farRim1: document.getElementById('farRim1'),
    farRim2: document.getElementById('farRim2'),
    midRim0: document.getElementById('midRim0'),
    midRim1: document.getElementById('midRim1'),
    midRim2: document.getElementById('midRim2'),
    nearRim0: document.getElementById('nearRim0'),
    nearRim1: document.getElementById('nearRim1'),
    nearRim2: document.getElementById('nearRim2'),
    fgRim0: document.getElementById('fgRim0'),
    fgRim1: document.getElementById('fgRim1'),
    fgRim2: document.getElementById('fgRim2'),

    ctaBtn: document.getElementById('primary-cta'),
    ctaLabel: document.getElementById('primary-cta-label'),

    todayEyebrow: document.getElementById('today-eyebrow'),
    daylightStatus: document.getElementById('daylight-status'),
    dialInteractive: document.getElementById('dial-interactive'),
    dialBacking: document.getElementById('dialBacking'),
    dialStaticLayer: document.getElementById('dialStaticLayer'),
    dialScheduleLayer: document.getElementById('dialScheduleLayer'),
    dialHubGlowGroup: document.getElementById('dialHubGlowGroup'),
    hubGlow0: document.getElementById('hubGlow0'),
    hubGlow1: document.getElementById('hubGlow1'),
    hubGlow2: document.getElementById('hubGlow2'),
    hubGlowRing: document.getElementById('hubGlowRing'),
    dialWakeLayer: document.getElementById('dialWakeLayer'),
    dialRealNowGroup: document.getElementById('dialRealNowGroup'),
    dialNeedleGroup: document.getElementById('dialNeedleGroup'),

    hubClockView: document.getElementById('hub-clock-view'),
    hubSolarView: document.getElementById('hub-solar-view'),
    hubLiveDot: document.getElementById('hub-live-dot'),
    hubEyebrow: document.getElementById('hub-eyebrow'),
    hubClock: document.getElementById('hub-clock'),
    hubSub: document.getElementById('hub-sub'),
    solarCountdownEyebrow: document.getElementById('solar-countdown-eyebrow'),
    solarCountdownPrimary: document.getElementById('solar-countdown-primary'),
    solarCountdownSecondary: document.getElementById('solar-countdown-secondary'),

    astroWhisper: document.getElementById('astro-whisper'),
    solarTimesRow: document.getElementById('solar-times-row'),
    sunriseReadout: document.getElementById('sunrise-readout'),
    sunsetReadout: document.getElementById('sunset-readout'),
    returnNowBtn: document.getElementById('return-now-btn'),
    nowArrowLeft: document.getElementById('now-arrow-left'),
    nowArrowRight: document.getElementById('now-arrow-right'),
    nowClockReadout: document.getElementById('now-clock-readout'),
    themeColorMeta: document.querySelector('meta[name="theme-color"]'),
  };

  // --------------------------------------------------------------------------
  // App Store CTA Wiring
  // --------------------------------------------------------------------------

  function initCTA() {
    if (APP_STORE_URL && APP_STORE_URL.trim().length > 0) {
      el.ctaBtn.href = APP_STORE_URL.trim();
      el.ctaBtn.target = '_blank';
      el.ctaBtn.rel = 'noopener noreferrer';
      el.ctaBtn.classList.remove('is-pending');
      el.ctaLabel.textContent = 'Download on the App Store';
    } else {
      el.ctaBtn.removeAttribute('href');
      el.ctaBtn.setAttribute('aria-disabled', 'true');
      el.ctaBtn.classList.add('is-pending');
      el.ctaLabel.textContent = 'Coming Soon on the App Store';
    }
  }

  // --------------------------------------------------------------------------
  // Build Static Alpine SVG Geometry Once
  // --------------------------------------------------------------------------

  const pineNodes = [];
  const facetNodes = [];

  function initAlpineScene() {
    const closeFloor = ' L 1600 880 L -1200 880 Z';
    el.farPeaksFill.setAttribute('d', SCENE.farPeaksRim + closeFloor);
    el.farPeaksRim.setAttribute('d', SCENE.farPeaksRim);
    el.midRidgeFill.setAttribute('d', SCENE.midRidgeRim + closeFloor);
    el.midRidgeRim.setAttribute('d', SCENE.midRidgeRim);
    el.nearRidgeFill.setAttribute('d', SCENE.nearRidgeRim + closeFloor);
    el.nearRidgeRim.setAttribute('d', SCENE.nearRidgeRim);
    el.foregroundFill.setAttribute('d', SCENE.foregroundRim + closeFloor);
    el.foregroundRim.setAttribute('d', SCENE.foregroundRim);

    SCENE.farPeakFacets.forEach((d) => {
      const p = svgEl('path', { d, fill: '#324B73' });
      el.farFacetsGroup.appendChild(p);
      facetNodes.push(p);
    });

    // Render constellations & stars
    SCENE.stars.forEach((st) => {
      const fill = st.tint || '#EEF5FF';
      if (st.bright) {
        const g = svgEl('g', { opacity: (st.opacity * 0.38).toFixed(3) });
        g.appendChild(svgEl('line', {
          x1: st.x - 3.2, y1: st.y, x2: st.x + 3.2, y2: st.y,
          stroke: fill, 'stroke-width': 0.55, 'stroke-linecap': 'round',
        }));
        g.appendChild(svgEl('line', {
          x1: st.x, y1: st.y - 3.2, x2: st.x, y2: st.y + 3.2,
          stroke: fill, 'stroke-width': 0.55, 'stroke-linecap': 'round',
        }));
        el.starsGroup.appendChild(g);
      }
      el.starsGroup.appendChild(svgEl('circle', {
        cx: st.x, cy: st.y, r: st.r, fill, opacity: st.opacity,
      }));
    });

    // Render 3 Alpine pines in their exact depth planes
    const targetByDepth = {
      mid: el.foliageMidGroup,
      near: el.foliageNearGroup,
      foreground: el.foliageFgGroup,
    };

    SCENE.foliage.forEach((spec) => {
      const container = svgEl('g', {
        transform: `translate(${spec.x}, ${spec.y}) scale(${spec.scale})`,
      });
      const swayWrap = svgEl('g', { class: spec.swayClass });
      // Shift root pivot (26, 42) to origin (0, 0) so CSS rotation anchors in the ridge
      const localShift = svgEl('g', { transform: 'translate(-26, -42)' });

      const rimGroup = svgEl('g', { opacity: 0 });
      const bodyGroup = svgEl('g');

      spec.paths.forEach((d) => {
        rimGroup.appendChild(svgEl('path', { d, fill: '#D6EAFF' }));
        bodyGroup.appendChild(svgEl('path', { d, fill: '#0D1728' }));
      });

      localShift.appendChild(rimGroup);
      localShift.appendChild(bodyGroup);
      swayWrap.appendChild(localShift);
      container.appendChild(swayWrap);
      targetByDepth[spec.depth].appendChild(container);

      pineNodes.push({ spec, rimGroup, bodyGroup });
    });
  }

  // Responsive Alpine viewBox framing: crisp 1:1 on iPhone, panoramic sky+ridges on desktop
  function syncAlpineViewport() {
    const rect = el.heroStage.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const aspect = w / h;
    const baseAspect = SCENE.viewBoxWidth / SCENE.viewBoxHeight;

    let vbW;
    let vbH;
    let vbX;
    let vbY;

    if (aspect >= baseAspect) {
      vbH = SCENE.viewBoxHeight;
      vbW = Math.min(2400, vbH * aspect);
      vbX = SCENE.viewBoxWidth / 2 - vbW / 2;
      vbY = 0;
    } else {
      vbW = SCENE.viewBoxWidth;
      vbH = vbW / aspect;
      vbX = 0;
      vbY = SCENE.viewBoxHeight - vbH;
    }

    el.alpineSvg.setAttribute(
      'viewBox',
      `${vbX.toFixed(1)} ${vbY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`
    );
  }

  // --------------------------------------------------------------------------
  // State & Live Clock
  // --------------------------------------------------------------------------

  const nowDate = new Date();
  const solarDay = buildSolarDay(nowDate);
  let currentMinute = nowDate.getHours() * 60 + nowDate.getMinutes();
  let activeMinute = currentMinute;
  let isManual = false;
  let hubMode = 'clock';
  let hubResetTimer = null;
  let lastElevation = 0;
  let lastStarOpacity = 0;
  let lastMidRidgeColor = '#132037';
  let heroVisible = true;

  // Format date eyebrow (matches TodayScreen.tsx)
  function formatTodayEyebrow(date) {
    const weekday = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    const month = date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    return `TODAY  \u00B7  ${weekday} ${date.getDate()} ${month}`;
  }

  // --------------------------------------------------------------------------
  // Render Static Dial Layers (Solar Arc, Spent Wedge, Ticks, Wake Ring)
  // --------------------------------------------------------------------------

  function renderDialStaticLayer() {
    el.dialStaticLayer.innerHTML = '';

    const zeroDeg = minuteToAngleDeg(0);
    const pastSweepDeg = (currentMinute / 1440) * 360;
    const aheadStartDeg = zeroDeg + pastSweepDeg;
    const aheadSweepDeg = 360 - pastSweepDeg;

    if (aheadSweepDeg >= 0.4) {
      el.dialStaticLayer.appendChild(svgEl('path', {
        d: describeWedge(CX, CY, OUTER_R * 0.985, aheadStartDeg, aheadSweepDeg),
        fill: '#DCEBFF',
        opacity: 0.028,
      }));
    }

    // Continuous 24h solar elevation ring
    const solarGroup = svgEl('g');
    solarDay.samples.forEach((sample) => {
      const startDeg = minuteToAngleDeg(sample.minute);
      const endDeg = startDeg + 2.85;
      solarGroup.appendChild(svgEl('path', {
        d: describeArc(CX, CY, OUTER_R * DIAL_TOKENS.solarRingRadius, startDeg, endDeg),
        stroke: getContinuousSolarColor(sample.elevation),
        'stroke-width': getContinuousSolarStroke(sample.elevation).toFixed(2),
        'stroke-linecap': 'butt',
        fill: 'none',
      }));
    });
    el.dialStaticLayer.appendChild(solarGroup);

    // Spent-day dimming wedge
    if (pastSweepDeg >= 0.4) {
      el.dialStaticLayer.appendChild(svgEl('path', {
        d: describeWedge(CX, CY, OUTER_R * 0.985, zeroDeg, pastSweepDeg),
        fill: '#01040A',
        opacity: 0.54,
      }));
    }

    // Midnight seam
    const zIn = polarToCartesian(CX, CY, OUTER_R * 0.56, zeroDeg);
    const zOut = polarToCartesian(CX, CY, OUTER_R * 0.99, zeroDeg);
    el.dialStaticLayer.appendChild(svgEl('line', {
      x1: zIn.x, y1: zIn.y, x2: zOut.x, y2: zOut.y,
      stroke: '#FFFFFF', 'stroke-width': 1, opacity: 0.26,
    }));

    // Live-now seam
    if (pastSweepDeg >= 0.4 && aheadSweepDeg >= 0.4) {
      const nIn = polarToCartesian(CX, CY, OUTER_R * 0.44, aheadStartDeg);
      const nOut = polarToCartesian(CX, CY, OUTER_R * 0.985, aheadStartDeg);
      el.dialStaticLayer.appendChild(svgEl('line', {
        x1: nIn.x, y1: nIn.y, x2: nOut.x, y2: nOut.y,
        stroke: '#FFFFFF', 'stroke-width': 1.2, opacity: 0.36,
      }));
    }

    // Sunrise & sunset ticks
    [solarDay.sunriseMinute, solarDay.sunsetMinute].forEach((m) => {
      if (m === null) return;
      const deg = minuteToAngleDeg(m);
      const p1 = polarToCartesian(CX, CY, OUTER_R * (DIAL_TOKENS.solarRingRadius - 0.055), deg);
      const p2 = polarToCartesian(CX, CY, OUTER_R * (DIAL_TOKENS.solarRingRadius + 0.055), deg);
      el.dialStaticLayer.appendChild(svgEl('line', {
        x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y,
        stroke: '#FFFFFF', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.85,
      }));
    });

    // Hour ticks & cardinal labels
    [0, 3, 6, 9, 12, 15, 18, 21].forEach((h) => {
      const deg = minuteToAngleDeg(h * 60);
      const isMidnight = h === 0;
      const isCardinal = h % 6 === 0;
      const innerScale = isMidnight
        ? DIAL_TOKENS.tickInnerRadius - 0.052
        : isCardinal
          ? DIAL_TOKENS.tickInnerRadius - 0.015
          : DIAL_TOKENS.tickInnerRadius;
      const outerScale = isMidnight ? DIAL_TOKENS.tickOuterRadius + 0.018 : DIAL_TOKENS.tickOuterRadius;
      const p1 = polarToCartesian(CX, CY, OUTER_R * innerScale, deg);
      const p2 = polarToCartesian(CX, CY, OUTER_R * outerScale, deg);

      el.dialStaticLayer.appendChild(svgEl('line', {
        x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y,
        stroke: isMidnight ? '#FFFFFF' : isCardinal ? ALPINE_COLORS.textSecondary : ALPINE_COLORS.textMuted,
        'stroke-width': isMidnight ? 1.75 : isCardinal ? 1.5 : 1,
        'stroke-linecap': 'round',
        opacity: isMidnight ? 0.92 : isCardinal ? 0.88 : 0.55,
      }));

      if (isCardinal) {
        const lbl = polarToCartesian(CX, CY, OUTER_R * (isMidnight ? 1.13 : 1.115), deg);
        const text = svgEl('text', {
          x: lbl.x.toFixed(2),
          y: (lbl.y + 3.8).toFixed(2),
          fill: isMidnight ? '#FFFFFF' : ALPINE_COLORS.textSecondary,
          'font-size': 11,
          'font-weight': 700,
          'text-anchor': 'middle',
        });
        text.textContent = String(h).padStart(2, '0');
        el.dialStaticLayer.appendChild(text);
      }
    });

    // Wake / sleep ring
    el.dialWakeLayer.innerHTML = '';
    const wakeR = OUTER_R * DIAL_TOKENS.wakeRingRadius;
    const wakeStart = minuteToAngleDeg(DEMO_WAKE_MIN);
    const wakeDuration = (((DEMO_SLEEP_MIN - DEMO_WAKE_MIN) % 1440) + 1440) % 1440;
    const wakeEnd = wakeStart + (wakeDuration / 1440) * 360;
    const wakePt = polarToCartesian(CX, CY, wakeR, wakeStart);
    const sleepPt = polarToCartesian(CX, CY, wakeR, wakeEnd);

    el.dialWakeLayer.appendChild(svgEl('circle', {
      cx: CX, cy: CY, r: wakeR.toFixed(2),
      stroke: ALPINE_COLORS.sleepTrack, 'stroke-width': 1.5, 'stroke-dasharray': '2,5',
      fill: 'none', opacity: 0.75,
    }));
    el.dialWakeLayer.appendChild(svgEl('path', {
      d: describeArc(CX, CY, wakeR, wakeStart, wakeEnd),
      stroke: ALPINE_COLORS.wakeArc, 'stroke-width': DIAL_TOKENS.wakeStroke,
      'stroke-linecap': 'round', fill: 'none', opacity: 0.62,
    }));
    el.dialWakeLayer.appendChild(svgEl('circle', {
      cx: wakePt.x, cy: wakePt.y, r: 2.5, fill: ALPINE_COLORS.wakeArc, opacity: 0.95,
    }));
    el.dialWakeLayer.appendChild(svgEl('circle', {
      cx: sleepPt.x, cy: sleepPt.y, r: 2.5, fill: '#0B1422',
      stroke: ALPINE_COLORS.wakeArc, 'stroke-width': 1.6, opacity: 0.95,
    }));
  }

  // --------------------------------------------------------------------------
  // Render Dynamic Atmosphere + Dial Frame
  // --------------------------------------------------------------------------

  function updateAtmosphere(minute) {
    const elev = computeSolarElevation(minute, DEMO_LAT, solarDay.doy);
    const moon = computeLunarState(nowDate, minute);
    lastElevation = elev;

    const skyTop = sampleColorRamp(elev, SCENE.skyTopStops);
    const skyMid = sampleColorRamp(elev, SCENE.skyMidStops);
    const skyHorizon = sampleColorRamp(elev, SCENE.skyHorizonStops);
    const farPeaks = sampleColorRamp(elev, SCENE.farPeaksStops);
    const farFacets = sampleColorRamp(elev, SCENE.farFacetStops);
    const midRidge = sampleColorRamp(elev, SCENE.midRidgeStops);
    const nearRidge = sampleColorRamp(elev, SCENE.nearRidgeStops);
    const foreground = sampleColorRamp(elev, SCENE.foregroundStops);
    const sunGlowColor = sampleColorRamp(elev, SCENE.sunGlowStops);
    lastMidRidgeColor = midRidge;

    // Sync body anchor & iOS Safari chrome theme-color
    document.documentElement.style.setProperty('--fg-anchor', foreground);
    if (el.themeColorMeta) el.themeColorMeta.setAttribute('content', skyTop);

    const isDaylight = elev >= 1.5;
    el.dialBacking.setAttribute(
      'fill',
      isDaylight ? 'rgba(8, 22, 39, 0.34)' : 'rgba(6, 11, 22, 0.42)'
    );
    el.dialBacking.setAttribute(
      'stroke',
      isDaylight ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.14)'
    );

    // Sky stops
    el.skyStop0.setAttribute('stop-color', skyTop);
    el.skyStop1.setAttribute('stop-color', skyMid);
    el.skyStop2.setAttribute('stop-color', skyHorizon);
    el.skyStop3.setAttribute('stop-color', skyHorizon);

    // Sun choreography (matches atmosphere.ts)
    const deltaNoon = minute - solarDay.solarNoonMinute;
    const halfDaySpan =
      solarDay.sunriseMinute !== null && solarDay.sunsetMinute !== null
        ? Math.max(120, (solarDay.sunsetMinute - solarDay.sunriseMinute) / 2)
        : 360;
    const sunXProgress = Math.max(-1.15, Math.min(1.15, deltaNoon / halfDaySpan));
    const sunX = SCENE.viewBoxWidth * (0.5 + sunXProgress * 0.37);

    let sunY;
    if (elev >= -0.833) {
      const elevNorm = Math.pow(Math.min(1, (elev + 0.833) / 46), 0.6);
      sunY = SCENE.horizonY - elevNorm * 470;
    } else {
      const belowNorm = Math.min(1, (-0.833 - elev) / 10);
      sunY = SCENE.horizonY + belowNorm * 95;
    }

    const sunOpacity = Math.max(0, Math.min(1, (elev + 4.5) / 5.5));
    const sunGlowOpacity =
      elev >= -6 ? Math.max(0.18, Math.min(0.62, 0.55 - Math.max(0, elev - 4) * 0.012)) : 0;

    el.sunScatter.setAttribute('cx', sunX.toFixed(1));
    el.sunScatter.setAttribute('cy', Math.min(SCENE.horizonY + 20, sunY).toFixed(1));
    el.scatterStop0.setAttribute('stop-color', sunGlowColor);
    el.scatterStop0.setAttribute('stop-opacity', sunGlowOpacity.toFixed(3));
    el.scatterStop1.setAttribute('stop-color', sunGlowColor);
    el.scatterStop1.setAttribute('stop-opacity', (sunGlowOpacity * 0.32).toFixed(3));
    el.scatterStop2.setAttribute('stop-color', sunGlowColor);

    el.sunGroup.setAttribute('opacity', sunOpacity.toFixed(3));
    el.sunCorona.setAttribute('cx', sunX.toFixed(1));
    el.sunCorona.setAttribute('cy', sunY.toFixed(1));
    el.sunDisc.setAttribute('cx', sunX.toFixed(1));
    el.sunDisc.setAttribute('cy', sunY.toFixed(1));
    el.sunCoronaMid.setAttribute('stop-color', sunGlowColor);
    el.sunCoronaEdge.setAttribute('stop-color', sunGlowColor);

    // Moon choreography
    const moonXProgress = Math.max(-1.08, Math.min(1.08, moon.azimuthOffsetDeg / 110));
    const moonX = SCENE.viewBoxWidth * (0.5 + moonXProgress * 0.4);
    let moonY;
    if (moon.altitude >= 0) {
      const altNorm = Math.pow(Math.min(1, moon.altitude / 62), 0.62);
      moonY = SCENE.horizonY - altNorm * 465;
    } else {
      const belowNorm = Math.min(1, -moon.altitude / 12);
      moonY = SCENE.horizonY + belowNorm * 95;
    }

    const moonAbove = Math.max(0, Math.min(1, (moon.altitude + 3.5) / 4.5));
    const daylightFactor = Math.max(0, Math.min(1, (elev + 6) / 10));
    const nightness = 1 - daylightFactor;

    const dayLitOpacity = Math.max(0, (moon.illumination - 0.14) * 0.42);
    const moonLitOpacity = moonAbove * (dayLitOpacity * daylightFactor + 0.96 * nightness);
    const moonHaloOpacity = moonAbove * Math.pow(nightness, 1.5) * (0.24 + moon.illumination * 0.76);
    const moonEarthOpacity = moonAbove * Math.pow(nightness, 1.7) * 0.11;

    const moonAltFactor = Math.max(0, Math.min(1, (moon.altitude + 1) / 18));
    const ml = moonAltFactor * Math.pow(nightness, 1.35) * (0.18 + moon.illumination * 0.82);

    el.moonHalo.setAttribute('cx', moonX.toFixed(1));
    el.moonHalo.setAttribute('cy', moonY.toFixed(1));
    el.moonHalo.setAttribute('opacity', moonHaloOpacity.toFixed(3));
    el.moonEarthshine.setAttribute('cx', moonX.toFixed(1));
    el.moonEarthshine.setAttribute('cy', moonY.toFixed(1));
    el.moonEarthshine.setAttribute('opacity', moonEarthOpacity.toFixed(3));
    el.moonLit.setAttribute('d', describeMoonLitPath(moonX, moonY, 13.5, moon.phase));
    el.moonLit.setAttribute('opacity', moonLitOpacity.toFixed(3));

    // Stars
    const starOpacity = Math.max(0, Math.min(1, (-elev - 1.2) / 8.5));
    lastStarOpacity = starOpacity;
    el.starsGroup.setAttribute('opacity', starOpacity.toFixed(3));

    // Terrain layers
    el.farPeaksFill.setAttribute('fill', farPeaks);
    facetNodes.forEach((p) => p.setAttribute('fill', farFacets));
    el.midRidgeFill.setAttribute('fill', midRidge);
    el.nearRidgeFill.setAttribute('fill', nearRidge);
    el.foregroundFill.setAttribute('fill', foreground);

    // Directional moonlight rims & terrain bounce
    const moonFrac = Math.max(0.06, Math.min(0.94, moonX / SCENE.viewBoxWidth));
    const p0 = `${Math.round(Math.max(0, moonFrac - 0.36) * 100)}%`;
    const p1 = `${Math.round(moonFrac * 100)}%`;
    const p2 = `${Math.round(Math.min(1, moonFrac + 0.36) * 100)}%`;

    [
      [el.farRim0, el.farRim1, el.farRim2, ml * 0.3],
      [el.midRim0, el.midRim1, el.midRim2, ml * 0.36],
      [el.nearRim0, el.nearRim1, el.nearRim2, ml * 0.44],
      [el.fgRim0, el.fgRim1, el.fgRim2, ml * 0.24],
    ].forEach(([s0, s1, s2, op]) => {
      s0.setAttribute('offset', p0);
      s1.setAttribute('offset', p1);
      s2.setAttribute('offset', p2);
      s1.setAttribute('stop-opacity', (ml > 0.03 ? op : 0).toFixed(3));
    });

    el.lunarBounce.setAttribute('cx', (moonFrac * SCENE.viewBoxWidth).toFixed(1));
    el.bounceStop0.setAttribute('stop-opacity', (ml > 0.03 ? ml * 0.14 : 0).toFixed(3));
    el.bounceStop1.setAttribute('stop-opacity', (ml > 0.03 ? ml * 0.04 : 0).toFixed(3));

    // Foliage depth colors & moonlight rim
    const depthColor = { mid: midRidge, near: nearRidge, foreground };
    pineNodes.forEach(({ spec, rimGroup, bodyGroup }) => {
      const col = depthColor[spec.depth];
      bodyGroup.querySelectorAll('path').forEach((p) => p.setAttribute('fill', col));
      const prox = 1 - Math.min(1, Math.abs(moonX - spec.x) / 290) * 0.5;
      const factor = spec.depth === 'near' ? 0.44 : spec.depth === 'foreground' ? 0.34 : 0.24;
      const rimOp = ml * prox * factor;
      const dir = moonX >= spec.x ? 1 : -1;
      rimGroup.setAttribute('opacity', rimOp > 0.02 ? rimOp.toFixed(3) : '0');
      rimGroup.setAttribute('transform', `translate(${(dir * 0.95).toFixed(2)}, -0.75)`);
    });

    // Clear night-only effects immediately when scrubbed into daylight
    if (elev > -6.5) el.auroraGroup.setAttribute('opacity', '0');
    if (elev > -5.5) el.meteorGroup.setAttribute('opacity', '0');
    if (elev < -2.5) el.birdsGroup.setAttribute('opacity', '0');

    return { elev, moon };
  }

  function renderDialDynamic(minute, elev, moon) {
    const activeEvents = LANED_EVENTS.filter((e) => minute >= e.startMinute && minute <= e.endMinute);
    const activeIds = new Set(activeEvents.map((e) => e.id));
    const primaryEvent = activeEvents[0] || null;
    const activeReminder = !primaryEvent
      ? DEMO_REMINDERS.find((r) => Math.abs(r.dueMinute - minute) <= 18) || null
      : null;
    const nextUpcoming = !primaryEvent && !activeReminder
      ? LANED_EVENTS.find((e) => e.startMinute > minute) || null
      : null;

    if ((primaryEvent || activeReminder) && hubMode === 'solar') {
      setHubMode('clock');
    }

    // Schedule arcs & reminder dot
    el.dialScheduleLayer.innerHTML = '';
    LANED_EVENTS.forEach((ev) => {
      const r = OUTER_R * (DIAL_TOKENS.eventRingRadius - ev.lane * 0.046);
      const sDeg = minuteToAngleDeg(ev.startMinute);
      const span = Math.max(15, ev.endMinute - ev.startMinute);
      const eDeg = sDeg + (span / 1440) * 360;
      const isFocused = activeIds.has(ev.id);
      const isPast = ev.endMinute <= currentMinute;

      let opacity = 0.95;
      if (isFocused) opacity = 1;
      else if (isManual && activeIds.size > 0) opacity = 0.42;
      else if (isPast) opacity = 0.54;

      el.dialScheduleLayer.appendChild(svgEl('path', {
        d: describeArc(CX, CY, r, sDeg, eDeg),
        stroke: ev.color,
        'stroke-width': isFocused ? DIAL_TOKENS.eventHoverStroke : DIAL_TOKENS.eventStroke,
        'stroke-linecap': 'round',
        fill: 'none',
        opacity,
      }));
    });

    DEMO_REMINDERS.forEach((rem) => {
      const deg = minuteToAngleDeg(rem.dueMinute);
      const pt = polarToCartesian(CX, CY, OUTER_R * DIAL_TOKENS.reminderRingRadius, deg);
      const isFocused = activeReminder && activeReminder.id === rem.id;
      el.dialScheduleLayer.appendChild(svgEl('circle', {
        cx: pt.x.toFixed(2),
        cy: pt.y.toFixed(2),
        r: isFocused ? DIAL_TOKENS.reminderDotRadius + 1.5 : DIAL_TOKENS.reminderDotRadius,
        fill: ALPINE_COLORS.reminderDot,
        stroke: ALPINE_COLORS.reminderDot,
        'stroke-width': 1.6,
      }));
    });

    // Subtle color-matched hub glow when needle rests on an event/reminder
    const focusColor =
      hubMode === 'clock'
        ? primaryEvent
          ? primaryEvent.color
          : activeReminder
            ? ALPINE_COLORS.reminderDot
            : null
        : null;

    if (focusColor) {
      el.hubGlow0.setAttribute('stop-color', focusColor);
      el.hubGlow1.setAttribute('stop-color', focusColor);
      el.hubGlow2.setAttribute('stop-color', focusColor);
      el.hubGlowRing.setAttribute('stroke', focusColor);
      el.dialHubGlowGroup.setAttribute('opacity', '1');
    } else {
      el.dialHubGlowGroup.setAttribute('opacity', '0');
    }

    // Real-now marker while manually scrubbing
    const solarR = OUTER_R * DIAL_TOKENS.solarRingRadius;
    el.dialRealNowGroup.innerHTML = '';
    if (isManual) {
      const nowDeg = minuteToAngleDeg(currentMinute);
      const nDot = polarToCartesian(CX, CY, solarR, nowDeg);
      const nIn = polarToCartesian(CX, CY, OUTER_R * (DIAL_TOKENS.solarRingRadius - 0.055), nowDeg);
      const nOut = polarToCartesian(CX, CY, OUTER_R * (DIAL_TOKENS.solarRingRadius + 0.055), nowDeg);
      el.dialRealNowGroup.appendChild(svgEl('line', {
        x1: nIn.x, y1: nIn.y, x2: nOut.x, y2: nOut.y,
        stroke: '#FFFFFF', 'stroke-width': 1.35, 'stroke-linecap': 'round',
      }));
      el.dialRealNowGroup.appendChild(svgEl('circle', {
        cx: nDot.x, cy: nDot.y, r: 3.4, fill: '#FFFFFF',
      }));
      el.dialRealNowGroup.setAttribute('opacity', '0.68');
    } else {
      el.dialRealNowGroup.setAttribute('opacity', '0');
    }

    // Active needle or inspecting loupe reticle
    el.dialNeedleGroup.innerHTML = '';
    const needleDeg = minuteToAngleDeg(minute);
    const nIn = polarToCartesian(CX, CY, OUTER_R * DIAL_TOKENS.needleInnerRatio, needleDeg);
    const nOut = polarToCartesian(CX, CY, OUTER_R * DIAL_TOKENS.needleOuterRatio, needleDeg);
    const sunDot = polarToCartesian(CX, CY, solarR, needleDeg);

    if (isManual) {
      const innerStop = polarToCartesian(CX, CY, solarR - DIAL_TOKENS.loupeRadius - 1, needleDeg);
      const outerStart = polarToCartesian(CX, CY, solarR + DIAL_TOKENS.loupeRadius + 1, needleDeg);
      const outerTip = polarToCartesian(CX, CY, OUTER_R * 1.025, needleDeg);

      el.dialNeedleGroup.appendChild(svgEl('line', {
        x1: nIn.x, y1: nIn.y, x2: innerStop.x, y2: innerStop.y,
        stroke: '#FFFFFF', 'stroke-width': 1.35, 'stroke-linecap': 'round', opacity: 0.78,
      }));
      el.dialNeedleGroup.appendChild(svgEl('line', {
        x1: outerStart.x, y1: outerStart.y, x2: outerTip.x, y2: outerTip.y,
        stroke: '#FFFFFF', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: 0.95,
      }));
      el.dialNeedleGroup.appendChild(svgEl('circle', {
        cx: sunDot.x, cy: sunDot.y, r: DIAL_TOKENS.loupeRadius,
        fill: 'none', stroke: 'rgba(4, 10, 20, 0.62)', 'stroke-width': 3.6,
      }));
      el.dialNeedleGroup.appendChild(svgEl('circle', {
        cx: sunDot.x, cy: sunDot.y, r: DIAL_TOKENS.loupeRadius,
        fill: 'none', stroke: '#FFFFFF', 'stroke-width': 1.85,
      }));
      el.dialNeedleGroup.appendChild(svgEl('circle', {
        cx: sunDot.x, cy: sunDot.y, r: 1.7, fill: '#FFFFFF',
      }));
    } else {
      el.dialNeedleGroup.appendChild(svgEl('line', {
        x1: nIn.x, y1: nIn.y, x2: nOut.x, y2: nOut.y,
        stroke: '#FFFFFF', 'stroke-width': DIAL_TOKENS.needleStroke, 'stroke-linecap': 'round',
      }));
      el.dialNeedleGroup.appendChild(svgEl('circle', {
        cx: sunDot.x, cy: sunDot.y, r: DIAL_TOKENS.sunDotRadius,
        fill: '#FFFFFF', stroke: '#080F1B', 'stroke-width': 2,
      }));
    }

    // Center hub readouts
    const delta = Math.round(minute - currentMinute);
    const isLive = !isManual;
    el.hubLiveDot.classList.toggle('is-hidden', !isLive);
    el.hubEyebrow.textContent = isLive ? 'NOW' : formatDeltaEyebrow(delta);
    el.hubEyebrow.style.color =
      isLive || delta === 0
        ? ALPINE_COLORS.textPrimary
        : delta < 0
          ? ALPINE_COLORS.pastDeltaGrey
          : ALPINE_COLORS.accent;
    el.hubClock.textContent = formatClock(minute);

    el.hubSub.innerHTML = '';
    if (primaryEvent) {
      const extra = activeEvents.length - 1;
      const t = document.createElement('div');
      t.className = 'hub-event-title';
      t.textContent = primaryEvent.title;
      const w = document.createElement('div');
      w.className = 'hub-event-when';
      const range = `${formatClock(primaryEvent.startMinute)}\u2013${formatClock(primaryEvent.endMinute)}`;
      w.textContent = extra > 0 ? `${range} \u00B7 +${extra}` : range;
      el.hubSub.append(t, w);
    } else if (activeReminder) {
      const t = document.createElement('div');
      t.className = 'hub-event-title';
      t.textContent = activeReminder.title;
      const w = document.createElement('div');
      w.className = 'hub-event-when';
      w.style.color = ALPINE_COLORS.reminderDot;
      w.textContent = formatClock(activeReminder.dueMinute);
      el.hubSub.append(t, w);
    } else if (nextUpcoming) {
      const h = document.createElement('div');
      h.className = 'hub-next-hint';
      h.textContent = `Next \u00B7 ${formatClock(nextUpcoming.startMinute)}`;
      el.hubSub.appendChild(h);
    }

    // Solar countdown view
    const sr = solarDay.sunriseMinute;
    const ss = solarDay.sunsetMinute;
    if (sr !== null && minute < sr) {
      el.solarCountdownEyebrow.textContent = 'SUNRISE IN';
      el.solarCountdownPrimary.textContent = sr - minute < 1 ? 'Now' : formatDuration(sr - minute);
      el.solarCountdownSecondary.textContent = `at ${formatClock(sr)}`;
    } else if (ss !== null && minute < ss) {
      el.solarCountdownEyebrow.textContent = 'SUNSET IN';
      el.solarCountdownPrimary.textContent = ss - minute < 1 ? 'Now' : formatDuration(ss - minute);
      el.solarCountdownSecondary.textContent = `at ${formatClock(ss)}`;
    } else if (sr !== null) {
      const untilNext = 1440 - minute + sr;
      el.solarCountdownEyebrow.textContent = 'SUNRISE IN';
      el.solarCountdownPrimary.textContent = formatDuration(untilNext);
      el.solarCountdownSecondary.textContent = `at ${formatClock(sr)}`;
    }

    // Top daylight status & astro whisper (matches TodayScreen.tsx)
    if (sr !== null && ss !== null) {
      if (minute < sr) {
        el.daylightStatus.textContent = `Sunrise in ${formatDuration(sr - minute)}`;
      } else if (minute < ss) {
        el.daylightStatus.textContent = `${formatDuration(ss - minute)} of daylight remaining`;
      } else {
        el.daylightStatus.textContent = `${formatDuration(solarDay.daylightMinutes)} of daylight today`;
      }
    }

    const phase = classifySolarPhase(elev);
    const sunSign = elev >= 0 ? '+' : '\u2212';
    const illumPct = Math.round(moon.illumination * 100);
    el.astroWhisper.textContent = `${phase}  \u00B7  Sun ${sunSign}${Math.abs(elev).toFixed(1)}\u00B0  \u00B7  ${moon.phaseName} ${illumPct}%`;

    // Footer sunrise/sunset vs NOW return pill
    el.solarTimesRow.classList.toggle('is-hidden', isManual);
    el.returnNowBtn.classList.toggle('is-hidden', !isManual);
    if (isManual) {
      el.nowClockReadout.textContent = formatClock(currentMinute);
      el.nowArrowLeft.classList.toggle('is-hidden', !(minute - currentMinute >= 1));
      el.nowArrowRight.classList.toggle('is-hidden', !(currentMinute - minute >= 1));
    }

    el.dialInteractive.setAttribute('aria-valuenow', String(Math.round(minute)));
    el.dialInteractive.setAttribute('aria-valuetext', `${formatClock(minute)}, ${phase}`);
  }

  function renderAll() {
    const { elev, moon } = updateAtmosphere(activeMinute);
    renderDialDynamic(activeMinute, elev, moon);
  }

  function setHubMode(target) {
    if (hubResetTimer) {
      clearTimeout(hubResetTimer);
      hubResetTimer = null;
    }
    hubMode = target;
    el.hubClockView.classList.toggle('is-hidden', hubMode !== 'clock');
    el.hubSolarView.classList.toggle('is-hidden', hubMode !== 'solar');

    if (hubMode === 'solar') {
      hubResetTimer = setTimeout(() => setHubMode('clock'), 5000);
    }
  }

  function returnToNow() {
    isManual = false;
    activeMinute = currentMinute;
    renderAll();
  }

  // --------------------------------------------------------------------------
  // Pointer & Keyboard Scrubbing on Dial Rim
  // --------------------------------------------------------------------------

  let dragZone = 'none';
  let activePointerId = null;
  let downX = 0;
  let downY = 0;
  let lastDragMinute = null;

  function clientToDialCoords(clientX, clientY) {
    const rect = el.dialInteractive.getBoundingClientRect();
    const scaleX = DIAL_SIZE / rect.width;
    const scaleY = DIAL_SIZE / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function pointToMinute(x, y) {
    const deg = (Math.atan2(y - CY, x - CX) * 180) / Math.PI;
    const offset = (((deg - 90) % 360) + 360) % 360;
    return clampMinute((offset / 360) * 1440);
  }

  function initDialInteraction() {
    el.dialInteractive.addEventListener('pointerdown', (evt) => {
      if (evt.button !== 0 && evt.pointerType === 'mouse') return;
      const pt = clientToDialCoords(evt.clientX, evt.clientY);
      const dist = Math.hypot(pt.x - CX, pt.y - CY);

      activePointerId = evt.pointerId;
      downX = pt.x;
      downY = pt.y;
      el.dialInteractive.setPointerCapture(evt.pointerId);

      if (dist < INNER_HUB_R) {
        dragZone = 'center';
        lastDragMinute = null;
        return;
      }

      dragZone = 'rim';
      const rawMin = pointToMinute(pt.x, pt.y);
      const snapped = clampMinute(Math.round(rawMin / 5) * 5);
      lastDragMinute = snapped;
      isManual = true;
      activeMinute = snapped;
      renderAll();
    });

    el.dialInteractive.addEventListener('pointermove', (evt) => {
      if (evt.pointerId !== activePointerId || dragZone === 'none') return;
      const pt = clientToDialCoords(evt.clientX, evt.clientY);

      if (dragZone === 'center') {
        if (Math.hypot(pt.x - downX, pt.y - downY) > 12) dragZone = 'none';
        return;
      }

      let nextMin = pointToMinute(pt.x, pt.y);
      if (lastDragMinute !== null) {
        if (lastDragMinute > 1140 && nextMin < 300) nextMin = 1439;
        else if (lastDragMinute < 300 && nextMin > 1140) nextMin = 0;
      }
      lastDragMinute = nextMin;
      isManual = true;
      activeMinute = nextMin;
      renderAll();
    });

    function endDrag(evt) {
      if (evt.pointerId !== activePointerId) return;
      if (dragZone === 'center') {
        setHubMode(hubMode === 'clock' ? 'solar' : 'clock');
      }
      dragZone = 'none';
      activePointerId = null;
      lastDragMinute = null;
    }

    el.dialInteractive.addEventListener('pointerup', endDrag);
    el.dialInteractive.addEventListener('pointercancel', endDrag);

    el.dialInteractive.addEventListener('keydown', (evt) => {
      if (evt.key === 'ArrowRight' || evt.key === 'ArrowUp') {
        evt.preventDefault();
        isManual = true;
        activeMinute = clampMinute(activeMinute + 15);
        renderAll();
      } else if (evt.key === 'ArrowLeft' || evt.key === 'ArrowDown') {
        evt.preventDefault();
        isManual = true;
        activeMinute = clampMinute(activeMinute - 15);
        renderAll();
      } else if (evt.key === 'Enter' || evt.key === ' ') {
        evt.preventDefault();
        setHubMode(hubMode === 'clock' ? 'solar' : 'clock');
      } else if (evt.key === 'Escape' || evt.key === 'r' || evt.key === 'R') {
        returnToNow();
      }
    });

    el.returnNowBtn.addEventListener('click', returnToNow);
  }

  // --------------------------------------------------------------------------
  // Subtle Ambient Loops (Paused off-screen & under prefers-reduced-motion)
  // --------------------------------------------------------------------------

  function initAmbientEffects() {
    if (REDUCED_MOTION) return;

    const brightStars = SCENE.stars.filter((s) => s.bright);
    let lastStarIdx = -1;
    let lastAuroraIdx = -1;

    function isActive() {
      return heroVisible && !document.hidden;
    }

    // 1. Sporadic star scintillation (StarShineLayer.tsx)
    function scheduleStarGlint() {
      setTimeout(() => {
        if (isActive() && lastStarOpacity > 0.2 && brightStars.length > 0) {
          let idx = Math.floor(Math.random() * brightStars.length);
          if (idx === lastStarIdx) idx = (idx + 1) % brightStars.length;
          lastStarIdx = idx;
          const st = brightStars[idx];
          const col = st.tint || '#F4F9FF';

          el.starGlintGroup.innerHTML = '';
          el.starGlintGroup.appendChild(svgEl('line', {
            x1: st.x, y1: st.y - 7.5, x2: st.x, y2: st.y + 7.5,
            stroke: col, 'stroke-width': 0.75, 'stroke-linecap': 'round', opacity: 0.85,
          }));
          el.starGlintGroup.appendChild(svgEl('line', {
            x1: st.x - 7.5, y1: st.y, x2: st.x + 7.5, y2: st.y,
            stroke: col, 'stroke-width': 0.75, 'stroke-linecap': 'round', opacity: 0.85,
          }));
          el.starGlintGroup.appendChild(svgEl('circle', {
            cx: st.x, cy: st.y, r: 1.8, fill: '#FFFFFF',
          }));

          const start = performance.now();
          function step(now) {
            const elapsed = now - start;
            if (elapsed > 900 || lastStarOpacity <= 0.2) {
              el.starGlintGroup.setAttribute('opacity', '0');
              return;
            }
            const op = elapsed < 210
              ? (elapsed / 210) * 0.92
              : (1 - (elapsed - 210) / 690) * 0.92;
            el.starGlintGroup.setAttribute('opacity', (op * lastStarOpacity).toFixed(3));
            requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        }
        scheduleStarGlint();
      }, 3000 + Math.random() * 3500);
    }

    // 2. Transient Nordic Aurora wave (TransientAuroraLayer.tsx, elev <= -6.5)
    function scheduleAurora() {
      setTimeout(() => {
        if (isActive() && lastElevation <= -6.5) {
          let idx = Math.floor(Math.random() * AURORA_SPECTRA.length);
          if (idx === lastAuroraIdx) idx = (idx + 1) % AURORA_SPECTRA.length;
          lastAuroraIdx = idx;
          const [p0, p1, p2, s0, s1, s2] = AURORA_SPECTRA[idx];
          el.auroraP0.setAttribute('stop-color', p0);
          el.auroraP1.setAttribute('stop-color', p1);
          el.auroraP2.setAttribute('stop-color', p2);
          el.auroraS0.setAttribute('stop-color', s0);
          el.auroraS1.setAttribute('stop-color', s1);
          el.auroraS2.setAttribute('stop-color', s2);

          const baseX = (Math.random() - 0.5) * 140;
          const driftX = (Math.random() < 0.5 ? 1 : -1) * 48;
          const rot = -9 + Math.random() * 18;
          const duration = 18000;
          const start = performance.now();

          function step(now) {
            const t = (now - start) / duration;
            if (t >= 1 || lastElevation > -6.5 || !isActive()) {
              el.auroraGroup.setAttribute('opacity', '0');
              return;
            }
            const op = Math.sin(t * Math.PI) * 0.85;
            const tx = baseX + (t - 0.5) * driftX;
            el.auroraGroup.setAttribute('opacity', op.toFixed(3));
            el.auroraGroup.setAttribute('transform', `translate(${tx.toFixed(1)}, 0) rotate(${rot.toFixed(1)} 196 180)`);
            requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        }
        scheduleAurora();
      }, 14000 + Math.random() * 18000);
    }

    // 3. Occasional shooting star (ShootingStarLayer.tsx, elev <= -5.5)
    function scheduleMeteor() {
      setTimeout(() => {
        if (isActive() && lastElevation <= -5.5) {
          const fromLeft = Math.random() < 0.5;
          const angle = fromLeft ? 18 + Math.random() * 18 : 144 + Math.random() * 18;
          const rad = (angle * Math.PI) / 180;
          const dist = 165;
          const sx = fromLeft ? 20 + Math.random() * 110 : 250 + Math.random() * 120;
          const sy = 55 + Math.random() * 110;
          const start = performance.now();

          function step(now) {
            const t = (now - start) / 560;
            if (t >= 1 || lastElevation > -5.5) {
              el.meteorGroup.setAttribute('opacity', '0');
              return;
            }
            const ease = 1 - Math.pow(1 - t, 3);
            const x = sx + Math.cos(rad) * dist * ease;
            const y = sy + Math.sin(rad) * dist * ease;
            const op = t < 0.16 ? (t / 0.16) * 0.95 : (1 - (t - 0.16) / 0.84) * 0.95;
            el.meteorGroup.setAttribute('opacity', op.toFixed(3));
            el.meteorGroup.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
            requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        }
        scheduleMeteor();
      }, 18000 + Math.random() * 24000);
    }

    // 4. Distant daytime bird flock (DistantBirdsLayer.tsx, elev >= -2.5)
    const flockMembers = [
      { x: 64, y: 12, s: 0.78, op: 1.0, phase: 0 },
      { x: 47, y: 4, s: 0.68, op: 0.9, phase: 1.2 },
      { x: 36, y: 20, s: 0.64, op: 0.85, phase: 2.6 },
      { x: 20, y: 10, s: 0.56, op: 0.76, phase: 0.7 },
      { x: 4, y: 18, s: 0.5, op: 0.68, phase: 2.0 },
    ];
    const leftWingD = 'M 8.2 5.35 Q 4.8 4.0 1.0 5.9 Q 4.8 5.15 8.2 6.65 Z';
    const rightWingD = 'M 7.8 5.35 Q 11.2 4.0 15.0 5.9 Q 11.2 5.15 7.8 6.65 Z';

    const birdParts = flockMembers.map((b) => {
      const g = svgEl('g', {
        transform: `translate(${b.x}, ${b.y}) scale(${b.s})`,
        opacity: b.op,
      });
      const lw = svgEl('path', { d: leftWingD, fill: lastMidRidgeColor });
      const rw = svgEl('path', { d: rightWingD, fill: lastMidRidgeColor });
      g.append(lw, rw);
      el.birdsGroup.appendChild(g);
      return { lw, rw, phase: b.phase };
    });

    function scheduleBirds() {
      setTimeout(() => {
        if (isActive() && lastElevation >= -2.5) {
          const fromLeft = Math.random() < 0.5;
          const startX = fromLeft ? -110 : 500;
          const endX = fromLeft ? 500 : -110;
          const startY = 440 + Math.random() * 44;
          const driftY = (Math.random() - 0.5) * 26;
          const duration = 20000;
          const start = performance.now();

          birdParts.forEach(({ lw, rw }) => {
            lw.setAttribute('fill', lastMidRidgeColor);
            rw.setAttribute('fill', lastMidRidgeColor);
          });

          function step(now) {
            const t = (now - start) / duration;
            if (t >= 1 || lastElevation < -2.5 || !isActive()) {
              el.birdsGroup.setAttribute('opacity', '0');
              return;
            }
            const x = startX + (endX - startX) * t;
            const y = startY + driftY * Math.sin(t * Math.PI);
            const fade = t < 0.12 ? t / 0.12 : t > 0.88 ? (1 - t) / 0.12 : 1;
            const flip = fromLeft ? 1 : -1;

            el.birdsGroup.setAttribute('opacity', (fade * 0.62).toFixed(3));
            el.birdsGroup.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${flip}, 1)`);

            const sec = now * 0.006;
            birdParts.forEach(({ lw, rw, phase }) => {
              const beat = Math.sin(sec + phase);
              const deg = beat > -0.2 ? beat * 24 : -4;
              lw.setAttribute('transform', `rotate(${(-deg).toFixed(1)} 8 6)`);
              rw.setAttribute('transform', `rotate(${deg.toFixed(1)} 8 6)`);
            });
            requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        }
        scheduleBirds();
      }, 14000 + Math.random() * 24000);
    }

    scheduleStarGlint();
    scheduleAurora();
    scheduleMeteor();
    scheduleBirds();
  }

  // --------------------------------------------------------------------------
  // Bootstrap
  // --------------------------------------------------------------------------

  initCTA();
  initAlpineScene();
  syncAlpineViewport();

  el.todayEyebrow.textContent = formatTodayEyebrow(nowDate);
  if (solarDay.sunriseMinute !== null) {
    el.sunriseReadout.textContent = `\u2191 ${formatClock(solarDay.sunriseMinute)}`;
  }
  if (solarDay.sunsetMinute !== null) {
    el.sunsetReadout.textContent = `\u2193 ${formatClock(solarDay.sunsetMinute)}`;
  }

  renderDialStaticLayer();
  renderAll();
  initDialInteraction();
  initAmbientEffects();

  window.addEventListener('resize', syncAlpineViewport, { passive: true });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        heroVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(el.heroStage);
  }

  // Keep live clock synced every 30s when user isn't manually scrubbing
  setInterval(() => {
    const d = new Date();
    const m = d.getHours() * 60 + d.getMinutes();
    if (m !== currentMinute) {
      currentMinute = m;
      renderDialStaticLayer();
      if (!isManual) {
        activeMinute = currentMinute;
      }
      renderAll();
    }
  }, 30000);
})();

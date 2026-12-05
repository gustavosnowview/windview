export type ContinentId = 'sul' | 'norte' | 'europa' | 'asia' | 'oceania' | 'africa';
export type Sport = 'kite' | 'wind' | 'wing';
export type Water = 'ocean' | 'lagoon' | 'lake' | 'river';
export type Level = 'beginner' | 'intermediate' | 'advanced';
/** 8-point compass, the direction the wind blows FROM. */
export type Compass = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

/** Static facts about a spot, from data/spots.json. */
export type Spot = {
  id: string;
  name: string;
  cc: string;
  country: string;
  area: string;
  cont: ContinentId;
  lat: number;
  lon: number;
  water: Water;
  sports: Sport[];
  /** wind directions that work well here */
  dirs: Compass[];
  /** months of the main windy season */
  season: number[];
  level: Level;
  /** 1 = most famous spot in the list */
  rank: number;
  /** 1 = world icon, 2 = internationally known, 3 = known in its region, 4 = local */
  fame: 1 | 2 | 3 | 4;
};

/**
 * Hourly forecast for one spot as stored by scripts/update-weather.mjs. Arrays share one index:
 * hour i is t0 + i hours, in the spot's local time. Marine arrays are null for lakes and rivers,
 * and individual values are null where the marine model has no data.
 */
export type Forecast = {
  /** local time of index 0, "YYYY-MM-DDTHH:00" */
  t0: string;
  /** UTC offset of the spot in seconds */
  off: number;
  elev: number;
  /** wind, knots */
  w: number[];
  /** gusts, knots */
  g: number[];
  /** lowest and highest wind among the weather models (without the most extreme one each side), knots */
  wl?: number[];
  wh?: number[];
  /** wind direction, degrees it blows FROM */
  d: number[];
  /** WMO weather code */
  c: number[];
  /** air temperature, °C */
  tp: number[];
  /** 1 = daylight */
  dy: number[];
  /** precipitation in the hour, mm (missing in snapshots from before it was collected) */
  p?: number[];
  /** chance of precipitation, % */
  pp?: number[];
  /** significant wave height, m */
  wv: (number | null)[] | null;
  /** wave period, s */
  wp: (number | null)[] | null;
  /** direction the waves come FROM, degrees (missing in snapshots from before it was collected) */
  wd?: (number | null)[] | null;
  /** sea level including tide, m */
  sl: (number | null)[] | null;
  /** sea surface temperature, °C */
  sst: number | null;
};

/** One hour as shown on the spot page: [local "HH", wind kn, gust kn, dir °, code, temp °C, daylight, wave m, sea level m, rain mm, rain chance %, wave dir °] */
export type Hour = [string, number, number, number, number, number, number, number | null, number | null, number | null, number | null, number | null];

/** One day: [MM-DD, mean daylight wind kn, max gust kn, dir ° at the windiest daylight hour, worst weather code, rideable daylight hours] */
export type Day = [string, number, number, number, number, number];

export type TideEvent = { k: 'high' | 'low'; time: string; h: number };
export type Tide = { now: number; rising: boolean; next: TideEvent[]; range: number };

export type QualityKey = 'epic' | 'good' | 'fair' | 'poor' | 'storm';

/** A spot with the conditions for the current hour. Serializable and small (used in lists). */
export type SpotView = Spot & {
  /** local time at the spot, "YYYY-MM-DDTHH:MM" */
  time: string;
  wind: number;
  /** spread of the wind between the models this hour, when known */
  windLo?: number;
  windHi?: number;
  gust: number;
  dir: number;
  code: number;
  temp: number;
  isDay: boolean;
  wave: number | null;
  period: number | null;
  /** direction the waves come from, degrees */
  waveDir: number | null;
  sst: number | null;
  tide: Tide | null;
  /** how well the current direction matches the spot */
  dirFit: 'good' | 'ok' | 'bad' | 'unknown';
  inSeason: boolean;
  /** rideable daylight hours over the next 72 h */
  fcstHours: number;
  /** windiest coming hour in the next 72 h (daylight) */
  peak: number;
  days: Day[];
  score: number;
  q: QualityKey;
};

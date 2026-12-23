/** Spellings we are sure about. Anything else goes to a person. */
export const CITY_ALIASES: Record<string, string> = {
  "ft worth": "Fort Worth", "ft. worth": "Fort Worth", "kansas cty": "Kansas City", "k.c.": "Kansas City",
  "indy": "Indianapolis", "ny": "New York", "nyc": "New York", "st louis": "St. Louis", "saint louis": "St. Louis",
  "phila": "Philadelphia", "la": "Los Angeles", "san fran": "San Francisco",
};

export const KNOWN_CITIES = [
  "Atlanta", "Austin", "Baltimore", "Birmingham", "Boston", "Charlotte", "Chicago", "Cincinnati", "Cleveland",
  "Columbus", "Dallas", "Denver", "Detroit", "El Paso", "Fort Worth", "Fresno", "Houston", "Indianapolis",
  "Jacksonville", "Kansas City", "Las Vegas", "Los Angeles", "Louisville", "Memphis", "Miami", "Milwaukee",
  "Minneapolis", "Nashville", "New Orleans", "New York", "Oklahoma City", "Omaha", "Orlando", "Philadelphia",
  "Phoenix", "Pittsburgh", "Portland", "Raleigh", "Richmond", "Sacramento", "San Antonio", "San Diego",
  "San Francisco", "San Jose", "Seattle", "St. Louis", "Tampa", "Tucson", "Tulsa", "Washington",
];

export const SOURCE_ALIASES: Record<string, string> = {
  "county records": "County records", "county record": "County records", "county": "County records",
  "partner feed": "Partner feed", "partner": "Partner feed",
  "agent spreadsheet": "Agent spreadsheet", "agent listing": "Agent spreadsheet", "agent": "Agent spreadsheet",
  "legacy": "Legacy system", "legacy system": "Legacy system",
  "manual entry": "Manual entry", "manual": "Manual entry",
};

/** First three ZIP digits by state, as ranges. */
export const STATE_ZIPS: Record<string, [number, number][]> = {
  AL: [[350, 369]], AK: [[995, 999]], AZ: [[850, 865]], AR: [[716, 729]], CA: [[900, 961]], CO: [[800, 816]],
  CT: [[60, 69]], DE: [[197, 199]], DC: [[200, 205], [569, 569]], FL: [[320, 349]], GA: [[300, 319], [398, 399]],
  HI: [[967, 968]], ID: [[832, 838]], IL: [[600, 629]], IN: [[460, 479]], IA: [[500, 528]], KS: [[660, 679]],
  KY: [[400, 427]], LA: [[700, 714]], ME: [[39, 49]], MD: [[206, 219]], MA: [[10, 27], [55, 55]], MI: [[480, 499]],
  MN: [[550, 567]], MS: [[386, 397]], MO: [[630, 658]], MT: [[590, 599]], NE: [[680, 693]], NV: [[889, 898]],
  NH: [[30, 38]], NJ: [[70, 89]], NM: [[870, 884]], NY: [[5, 5], [63, 63], [100, 149]], NC: [[270, 289]],
  ND: [[580, 588]], OH: [[430, 459]], OK: [[730, 731], [734, 749]], OR: [[970, 979]], PA: [[150, 196]],
  RI: [[28, 29]], SC: [[290, 299]], SD: [[570, 577]], TN: [[370, 385]], TX: [[733, 733], [750, 799], [885, 885]],
  UT: [[840, 847]], VT: [[50, 54], [56, 59]], VA: [[201, 201], [220, 246]], WA: [[980, 994]], WV: [[247, 268]],
  WI: [[530, 549]], WY: [[820, 831]],
};

export const STATE_NAMES: Record<string, string> = {
  alabama: "AL", arizona: "AZ", california: "CA", colorado: "CO", florida: "FL", georgia: "GA", illinois: "IL",
  indiana: "IN", kansas: "KS", missouri: "MO", "new jersey": "NJ", "new york": "NY", ohio: "OH", oklahoma: "OK",
  pennsylvania: "PA", tennessee: "TN", texas: "TX", virginia: "VA", washington: "WA",
};

export const STREET_SUFFIXES: Record<string, string> = {
  street: "St", st: "St", str: "St", avenue: "Ave", ave: "Ave", av: "Ave", lane: "Ln", ln: "Ln", drive: "Dr", dr: "Dr",
  court: "Ct", ct: "Ct", boulevard: "Blvd", blvd: "Blvd", road: "Rd", rd: "Rd", place: "Pl", pl: "Pl",
  terrace: "Ter", ter: "Ter", circle: "Cir", cir: "Cir", parkway: "Pkwy", pkwy: "Pkwy", way: "Way",
  highway: "Hwy", hwy: "Hwy", trail: "Trl", trl: "Trl", square: "Sq", sq: "Sq",
};

export const DIRECTIONS: Record<string, string> = {
  north: "N", n: "N", south: "S", s: "S", east: "E", e: "E", west: "W", w: "W",
  northeast: "NE", ne: "NE", northwest: "NW", nw: "NW", southeast: "SE", se: "SE", southwest: "SW", sw: "SW",
};

/** Limits outside which a value cannot be a normal house for sale. */
export const LIMITS: Partial<Record<string, { min: number; max: number }>> = {
  list_price: { min: 10_000, max: 5_000_000 },
  sqft: { min: 300, max: 10_000 },
  beds: { min: 0, max: 15 },
  baths: { min: 0.5, max: 15 },
  year_built: { min: 1700, max: new Date().getUTCFullYear() + 2 },
  lot_sqft: { min: 300, max: 5_000_000 },
  arv_estimate: { min: 10_000, max: 10_000_000 },
  repair_estimate: { min: 0, max: 2_000_000 },
  rent_estimate_monthly: { min: 100, max: 50_000 },
  days_listed: { min: 0, max: 3_650 },
};

/** A price this far from the after-repair value is possible, but worth a look. */
export const PRICE_TO_ARV = { low: 0.25, high: 1.5 };

/** Other names a file may use for the same column. */
export const COLUMN_ALIASES: Record<string, string> = {
  street_address: "address", property_address: "address", street: "address", addr: "address",
  zipcode: "zip", zip_code: "zip", postal_code: "zip", postcode: "zip",
  town: "city", st: "state", type: "property_type", home_type: "property_type",
  bedrooms: "beds", bed: "beds", bathrooms: "baths", bath: "baths",
  square_feet: "sqft", square_footage: "sqft", sq_ft: "sqft", living_area: "sqft", size: "sqft",
  price: "list_price", asking_price: "list_price", listing_price: "list_price", list_price_usd: "list_price",
  year: "year_built", yr_built: "year_built", lot_size: "lot_sqft", lot: "lot_sqft", arv: "arv_estimate",
  repairs: "repair_estimate", repair_cost: "repair_estimate", rent: "rent_estimate_monthly",
  monthly_rent: "rent_estimate_monthly", dom: "days_listed", days_on_market: "days_listed",
  data_source: "source", feed: "source", listing_date: "listed_date", date_listed: "listed_date", date: "listed_date",
  property_id: "id", listing_id: "id",
};

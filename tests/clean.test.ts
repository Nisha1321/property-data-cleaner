import { describe, expect, it } from "vitest";
import { learnDateFormats, parseDate } from "@/lib/rules/dates";
import { parseAddress, parseNumber } from "@/lib/rules/text";
import { clean } from "./helpers";

const one = (r: Record<string, string>) => clean([r])[0];

describe("city names", () => {
  it.each([["DALLAS", "letter_case"], ["Dallas ", "spaces"], ["Ft Worth", "known_spelling"]])("fixes %s", (city, rule) => {
    const r = one({ city });
    expect(r.values.city).toBe(city.startsWith("Ft") ? "Fort Worth" : "Dallas");
    expect(r.fixes).toContainEqual({ field: "city", from: city, to: r.values.city, rule });
  });
  it("asks about a new misspelling instead of fixing it", () => {
    const r = one({ city: "Huoston" });
    expect(r.values.city).toBeNull();
    expect(r.problems[0]).toMatchObject({ field: "city", kind: "invalid", suggestion: "Houston" });
  });
  it("accepts a real city that is not on our list", () => expect(one({ city: "waxahachie" }).values.city).toBe("Waxahachie"));
});

describe("ZIP codes", () => {
  it("keeps a leading zero", () => expect(one({ city: "Boston", state: "MA", zip: "02108" }).values.zip).toBe("02108"));
  it("suggests a lost leading zero but does not apply it", () => {
    const r = one({ city: "Boston", state: "MA", zip: "2108" });
    expect(r.values.zip).toBeNull();
    expect(r.problems[0].suggestion).toBe("02108");
  });
  it("shortens ZIP+4", () => expect(one({ zip: "75236-9363" }).values.zip).toBe("75236"));
  it("flags a ZIP from another state", () => expect(one({ zip: "30303" }).problems[0].message).toBe("ZIP 30303 is not in TX"));
});

describe("numbers", () => {
  it.each([["$144,000.0", 144000], ["2,282 sqft", 2282], ["144k", 144000], ["1.5", 1.5], ["-5", -5], ["about 5", null], ["12,34", null]])(
    "reads %s", (raw, n) => expect(parseNumber(raw)).toBe(n));
  it.each([["list_price", "12"], ["list_price", "9999999"], ["sqft", "45000"], ["sqft", "120"], ["beds", "2.5"], ["days_listed", "-1"]])(
    "never fixes an impossible %s of %s", (field, raw) => {
      const r = one({ [field]: raw });
      expect(r.values[field as "sqft"]).toBeNull();
      expect(r.problems[0]).toMatchObject({ field, kind: "impossible", raw });
    });
  it("flags a price far below the after-repair value but keeps it", () => {
    const r = one({ list_price: "30000" });
    expect(r.values.list_price).toBe(30000);
    expect(r.problems[0].kind).toBe("unusual");
  });
  it("treats N/A as blank, not as an error", () => expect(one({ beds: "N/A" }).problems[0].kind).toBe("missing"));
});

describe("dates", () => {
  const formats = learnDateFormats(["25-03-2026", "02-04-2026", "3/21/2026"]);
  it("learns that dashes are day first and slashes are month first", () => {
    expect(formats).toEqual({ dash: "day_first", slash: "month_first" });
    expect(parseDate("02-04-2026", formats)).toEqual({ iso: "2026-04-02" });
    expect(parseDate("3/8/2026", formats)).toEqual({ iso: "2026-03-08" });
  });
  it("does not guess when the file proves nothing", () =>
    expect(parseDate("03/04/2025", learnDateFormats(["03/04/2025"]))).toEqual({ unclear: ["2025-03-04", "2025-04-03"] }));
  it("does not guess when the file contradicts itself", () =>
    expect(learnDateFormats(["25-03-2026", "03-25-2026"]).dash).toBe("unproven"));
  it("rejects dates that do not exist", () => expect(parseDate("2026-02-30", formats)).toBeNull());
  it("flags a future date", () => expect(one({ listed_date: "2027-01-05" }).problems[0].kind).toBe("future_date"));
});

describe("addresses", () => {
  it.each([
    ["1238 ASH DR", "1238 Ash Dr"], ["923 Birch Avenue", "923 Birch Ave"], ["5 North  Oak Street", "5 N Oak St"],
    ["100 North St", "100 North St"], ["12 Elm Ct Apt 2a", "12 Elm Ct #2A"], ["12 Elm Ct, #2A", "12 Elm Ct #2A"],
  ])("reads %s", (raw, display) => expect(parseAddress(raw)?.display).toBe(display));
  it("rejects a row with no usable address and says why", () => {
    expect(one({ address: "" }).rejected).toMatch(/No address/);
    expect(one({ address: "Hickory Ln" }).rejected).toMatch(/no house number/);
  });
});

it("keeps the raw row exactly as it arrived", () => expect(one({ city: " DALLAS " }).raw.city).toBe(" DALLAS "));

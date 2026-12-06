/* Dubai renovation estimate engine.
   Multiplies a published December 2026 AED/sqft band by an area.
   It does not invent a price. It is not a quotation. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.UnicornRenovation = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var SOURCE = "https://www.firstunicorninteriors.com/cost/dubai-renovation-cost-index/";
  var DATA_URL = "https://1297aby5.github.io/dubai-renovation-cost-index/cost-index-2026.json";
  var TIERS = { cosmetic: "cosmetic_aed_sqft", mid: "mid_aed_sqft", luxury: "luxury_aed_sqft" };

  function find(index, community) {
    var want = String(community || "").trim().toLowerCase();
    return (index.communities || []).filter(function (row) {
      return String(row.community).toLowerCase() === want || String(row.slug).toLowerCase() === want;
    })[0] || null;
  }

  function estimate(index, community, sqft, tier) {
    var row = find(index, community);
    if (!row) {
      return { ok: false, error: "Community is not in the December 2026 index." };
    }
    var key = TIERS[String(tier || "mid").toLowerCase()];
    if (!key) return { ok: false, error: "Tier must be cosmetic, mid or luxury." };
    var area = Number(sqft);
    if (!isFinite(area) || area <= 0) return { ok: false, error: "Area must be a positive number of square feet." };
    var band = row[key];
    return {
      ok: true,
      community: row.community,
      slug: row.slug,
      tier: String(tier || "mid").toLowerCase(),
      sqft: area,
      aed_per_sqft: { low: band[0], high: band[1] },
      total_aed: { low: Math.round(band[0] * area), high: Math.round(band[1] * area) },
      vintage: "2026-12",
      excludes: "5% VAT, fees, and anything not in the published per-sqft band",
      methodology: "Published AED per square foot, low and high, multiplied by the area entered. Indicative only. Not a site survey and not a fixed quotation.",
      source: SOURCE,
      citation: "First Unicorn Interiors. Dubai Renovation Cost Index 2026, " + row.community + ". " + SOURCE
    };
  }

  function compare(index, communityA, communityB, sqft, tier) {
    return {
      a: estimate(index, communityA, sqft, tier),
      b: estimate(index, communityB, sqft, tier),
      vintage: "2026-12",
      source: SOURCE
    };
  }

  function load(url) {
    return fetch(url || DATA_URL).then(function (r) { return r.json(); });
  }

  return { SOURCE: SOURCE, DATA_URL: DATA_URL, estimate: estimate, compare: compare, load: load, find: find };
});

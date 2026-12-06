/**
 * Google Sheets custom functions.
 * In Extensions → Apps Script, paste this file, save, and reload the sheet.
 * =UNICORN_RENOVATION_COST("Palm Jumeirah", 3500, "mid")
 * =UNICORN_RENOVATION_SOURCE()
 * The result is the published December 2026 band times the area. It is not a quotation.
 */
var UNICORN_DATA = "https://1297aby5.github.io/dubai-renovation-cost-index/cost-index-2026.json";

function unicornIndex_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get("unicorn-index-2026");
  if (hit) return JSON.parse(hit);
  var text = UrlFetchApp.fetch(UNICORN_DATA, { muteHttpExceptions: true }).getContentText();
  cache.put("unicorn-index-2026", text, 21600);
  return JSON.parse(text);
}

function UNICORN_RENOVATION_COST(community, sqft, tier) {
  var index = unicornIndex_();
  var want = String(community || "").toLowerCase();
  var row = (index.communities || []).filter(function (r) {
    return String(r.community).toLowerCase() === want || String(r.slug).toLowerCase() === want;
  })[0];
  if (!row) return "Community is not in the December 2026 index";
  var key = { cosmetic: "cosmetic_aed_sqft", mid: "mid_aed_sqft", luxury: "luxury_aed_sqft" }[String(tier || "mid").toLowerCase()];
  if (!key) return "Tier must be cosmetic, mid or luxury";
  var area = Number(sqft);
  if (!(area > 0)) return "Area must be positive square feet";
  var band = row[key];
  return "AED " + Math.round(band[0] * area) + "–" + Math.round(band[1] * area) + " (" + row.community + ", " + tier + ", Dec 2026, indicative, excl. VAT)";
}

function UNICORN_RENOVATION_SOURCE() {
  return "https://www.firstunicorninteriors.com/cost/dubai-renovation-cost-index/";
}

/* Minimal checker for unicorn-renovation-quote/1. No dependencies. */
function validateQuote(doc) {
  var errors = [];
  if (!doc || typeof doc !== "object") return ["Document must be an object."];
  if (doc.standard !== "unicorn-renovation-quote/1") errors.push("standard must be unicorn-renovation-quote/1");
  if (!doc.community) errors.push("community is required");
  if (doc.currency !== "AED") errors.push("currency must be AED");
  if (!doc.vintage) errors.push("vintage is required");
  if (!doc.source) errors.push("source is required");
  if (!Array.isArray(doc.lines) || doc.lines.length === 0) errors.push("at least one line is required");
  else doc.lines.forEach(function (line, i) {
    if (!line.description) errors.push("line " + i + " needs a description");
    if (!(Number(line.quantity) > 0)) errors.push("line " + i + " needs a positive quantity");
    if (!line.unit) errors.push("line " + i + " needs a unit");
    if (!(Number(line.rate_aed) >= 0)) errors.push("line " + i + " needs a rate_aed");
  });
  return errors;
}
if (typeof module === "object" && module.exports) module.exports = { validateQuote: validateQuote };

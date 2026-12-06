# Renovation gravity tools

These tools do one job: other software can ask for an indicative Dubai renovation range, and the answer is the published December 2026 band times the area entered.

Nothing here is a quotation, a permit, or a new price.

- `engine.js` is the calculator. `estimate(index, community, sqft, tier)`.
- `index.html` is the same calculator in a browser.
- `UnicornRenovation.gs` adds `UNICORN_RENOVATION_COST` to Google Sheets.
- `../mcp/server.py` is a read-only MCP server for an AI client.
- `../wordpress/unicorn-renovation/` is a plugin. Shortcode: `[unicorn_renovation]`.
- `renovation-quote.schema.json` is a file format for a quote. `validate.js` checks it.
- `approvals.json` copies the approval notes already published. It is not a statute.
- `knowledge-graph.jsonld` connects those same published fields.

Not in this folder, because the numbers do not exist here yet: a monthly inflation index, a villa-by-villa layout genome, purchase-plus-renovation prices, supplier material prices, and a 1,000-question verified benchmark. Those need operating records, not a rewritten spreadsheet.

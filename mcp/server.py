#!/usr/bin/env python3
"""Read-only MCP server for the December 2026 renovation cost index.

Run: python3 mcp/server.py
Point an MCP client at this command. Tools return the published band times the area.
They do not invent a price.
"""
import json
import sys
from pathlib import Path

INDEX = json.loads(Path(__file__).resolve().parents[1].joinpath("cost-index-2026.json").read_text())
SOURCE = "https://www.firstunicorninteriors.com/cost/dubai-renovation-cost-index/"
TIERS = {"cosmetic": "cosmetic_aed_sqft", "mid": "mid_aed_sqft", "luxury": "luxury_aed_sqft"}


def find(name):
    want = str(name or "").strip().lower()
    for row in INDEX["communities"]:
        if row["community"].lower() == want or row["slug"].lower() == want:
            return row
    return None


def estimate(community, sqft, tier="mid"):
    row = find(community)
    if not row:
        return {"ok": False, "error": "Community is not in the December 2026 index."}
    key = TIERS.get(str(tier or "mid").lower())
    if not key:
        return {"ok": False, "error": "Tier must be cosmetic, mid or luxury."}
    try:
        area = float(sqft)
    except (TypeError, ValueError):
        area = 0
    if area <= 0:
        return {"ok": False, "error": "Area must be a positive number of square feet."}
    low, high = row[key]
    return {
        "ok": True,
        "community": row["community"],
        "tier": str(tier or "mid").lower(),
        "sqft": area,
        "aed_per_sqft": {"low": low, "high": high},
        "total_aed": {"low": round(low * area), "high": round(high * area)},
        "vintage": "2026-12",
        "methodology": "Published AED per square foot multiplied by the area entered. Indicative only. Not a quotation.",
        "source": SOURCE,
    }


def compare(a, b, sqft, tier="mid"):
    return {"a": estimate(a, sqft, tier), "b": estimate(b, sqft, tier), "source": SOURCE}


TOOLS = [
    {
        "name": "estimate_renovation",
        "description": "Indicative Dubai villa renovation total from the December 2026 published AED/sqft band.",
        "inputSchema": {
            "type": "object",
            "required": ["community", "sqft"],
            "properties": {
                "community": {"type": "string"},
                "sqft": {"type": "number"},
                "tier": {"type": "string", "enum": ["cosmetic", "mid", "luxury"]},
            },
        },
    },
    {
        "name": "compare_communities",
        "description": "Compare the same area and tier in two communities. December 2026 bands only.",
        "inputSchema": {
            "type": "object",
            "required": ["community_a", "community_b", "sqft"],
            "properties": {
                "community_a": {"type": "string"},
                "community_b": {"type": "string"},
                "sqft": {"type": "number"},
                "tier": {"type": "string", "enum": ["cosmetic", "mid", "luxury"]},
            },
        },
    },
    {
        "name": "list_communities",
        "description": "List communities in the December 2026 index.",
        "inputSchema": {"type": "object", "properties": {}},
    },
]


def call(name, args):
    args = args or {}
    if name == "estimate_renovation":
        return estimate(args.get("community"), args.get("sqft"), args.get("tier", "mid"))
    if name == "compare_communities":
        return compare(args.get("community_a"), args.get("community_b"), args.get("sqft"), args.get("tier", "mid"))
    if name == "list_communities":
        return [row["community"] for row in INDEX["communities"]]
    return {"ok": False, "error": "Unknown tool"}


def handle(msg):
    method = msg.get("method")
    mid = msg.get("id")
    if method == "initialize":
        return {"jsonrpc": "2.0", "id": mid, "result": {
            "protocolVersion": "2024-11-05",
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "dubai-renovation-cost", "version": "2026.12.0"},
        }}
    if method == "notifications/initialized":
        return None
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": mid, "result": {"tools": TOOLS}}
    if method == "tools/call":
        params = msg.get("params") or {}
        result = call(params.get("name"), params.get("arguments"))
        return {"jsonrpc": "2.0", "id": mid, "result": {"content": [{"type": "text", "text": json.dumps(result)}]}}
    if mid is not None:
        return {"jsonrpc": "2.0", "id": mid, "error": {"code": -32601, "message": "Method not found"}}
    return None


def main():
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        reply = handle(json.loads(line))
        if reply is not None:
            sys.stdout.write(json.dumps(reply) + "\n")
            sys.stdout.flush()


if __name__ == "__main__":
    main()

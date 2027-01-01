#!/usr/bin/env python3
"""CLI — détecteur de fenêtres Family GO (compatible v1).

Usage:
    python reader.py --from-dir public --out public --home gammarth-port.json \
                     [--min-hours 4] [--max-hours 6]

Par défaut min/max viennent de rules.yaml (window_hours, 4–6 h).
"""

from __future__ import annotations

import argparse
import json
import logging
import os
from pathlib import Path

from fable.windows import run_reader


def resolve_home(directory: Path, value: str | None) -> str | None:
    """Accept a configured slug or filename, never a free-form location."""
    if not value:
        return None
    catalog = json.loads((directory / "sites.normalized.json").read_text(encoding="utf-8"))
    for site in catalog["sites"]:
        if value in (site["slug"], site["path"]):
            return site["path"]
    raise ValueError("Port d’attache inconnu dans le catalogue des sites")


def main() -> None:
    ap = argparse.ArgumentParser(description="FABLE reader — détecteur de fenêtres Family GO")
    ap.add_argument("--from-dir", default="public", type=Path)
    ap.add_argument("--out", default="public", type=Path)
    ap.add_argument("--home", default=None, help="Fichier JSON du port d'attache (ex: gammarth-port.json)")
    ap.add_argument("--min-hours", default=None, type=int)
    ap.add_argument("--max-hours", default=None, type=int)
    args = ap.parse_args()

    logging.basicConfig(
        level=os.getenv("LOG_LEVEL", "INFO"),
        format="%(asctime)s [%(levelname)s] %(message)s",
    )
    try:
        home = resolve_home(args.from_dir, args.home)
    except (ValueError, OSError) as error:
        ap.error(str(error))
    run_reader(args.from_dir, args.out, home, args.min_hours, args.max_hours)


if __name__ == "__main__":
    main()

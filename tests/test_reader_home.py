import json
from pathlib import Path

import pytest
import yaml

from reader import resolve_home


def test_reader_home_uses_published_catalog(tmp_path):
    site = {"slug": "gammarth-port", "path": "gammarth-port.json"}
    (tmp_path / "sites.normalized.json").write_text(json.dumps({"sites": [site]}))
    assert resolve_home(tmp_path, "") is None
    assert resolve_home(tmp_path, site["slug"]) == site["path"]
    assert resolve_home(tmp_path, site["path"]) == site["path"]
    with pytest.raises(ValueError, match="inconnu"):
        resolve_home(tmp_path, "unknown.json")


def test_collect_passes_home_as_data():
    workflow = Path(__file__).resolve().parents[1] / ".github/workflows/collect.yml"
    steps = yaml.safe_load(workflow.read_text(encoding="utf8"))["jobs"]["build"]["steps"]
    step = next(s for s in steps if "python reader.py" in s.get("run", ""))
    assert "inputs.reader_home" in step["env"]["READER_HOME"]
    assert "inputs." not in step["run"]
    assert '--home="$READER_HOME"' in step["run"]


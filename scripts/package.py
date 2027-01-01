"""Check or bundle the single Academic Reviewer skill. Standard library only."""
from __future__ import annotations

import argparse
import base64
import gzip
import hashlib
import io
import json
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "academic-reviewer"
GUIDES = (
    "association", "audit", "cases", "comparison", "contribution", "example", "measurement",
    "mechanism", "prediction", "resource", "verdict",
)
INDEX = "assets/case-index.js"
FILES = {"SKILL.md", "agents/openai.yaml", "scripts/search.js", "scripts/engine.js",
         "assets/cases.html", INDEX} | {f"references/{s}.md" for s in GUIDES}
FORBIDDEN = re.compile(
    r"(?i)[/]Users/|[/]private/|[/]home/|\b[A-Z]:\\|file://|corpus-local|AR-\d{4}|"
    r"https?://|BEGIN [A-Z ]*PRIVATE KEY|github[_]pat_|gh[pousr]_[A-Za-z0-9]{16,}|"
    r"[\w.+-]+@[\w.-]+\.[a-z]{2,}|\[TODO"
)


def require(ok: bool, message: str) -> None:
    if not ok:
        raise ValueError(message)


def check_index(raw: bytes) -> None:
    # Parse a single data declaration without ever evaluating JavaScript.
    match = re.fullmatch(rb'const reviewCaseGzip = "([A-Za-z0-9+/=]+)";\n', raw)
    require(match is not None, "Unexpected case data wrapper")
    text = gzip.decompress(base64.b64decode(match[1], validate=True)).decode()
    require("@" not in text and not FORBIDDEN.search(text), "Check case data for private material")
    data = json.loads(text)
    require(set(data) == {"schema", "topics", "papers", "layers"} and data["schema"] == 1, "Index schema")
    ps = data["papers"]
    require(len(ps) == len(set(p["doi"] for p in ps)) == 3310, "Invalid DOI inventory")
    require(sum(len(p["reports"]) for p in ps) == 20851 and sum(p["rounds"] for p in ps) == 7807,
            "Invalid report inventory")
    require(len(data["topics"]) == 18 and len(set(p["journal"] for p in ps)) == 25, "Missing filters")
    allowed = set("doi title format journal question summary limit rounds reports points limited excluded".split())
    report_fields = set("stage turn who summary refs shared echo".split())
    unit_fields = set("loc tags layer indirect brief essential kind note parts prev mixed peer lesson reply".split())
    for p in ps:
        require(p.keys() <= allowed and re.fullmatch(r"10\.1038/[a-z0-9-]+", p["doi"]), "Unexpected paper")
        for report in p["reports"].values():
            require(report.keys() <= report_fields and report["refs"]
                    and set(report["refs"]) <= p["points"].keys(), "Invalid report or reference")
        for unit in p["points"].values():
            require(unit.keys() <= unit_fields, "Unknown evidence field")
            require(all(s.keys() == {"tags", "text", "loc"} for s in unit.get("parts", [])), "Subpoint keys")
            if "reply" in unit:
                require(unit["reply"].keys() == {"loc", "text"}, "Unexpected reply field")


def check(directory: Path = SKILL) -> dict[str, bytes]:
    """Only ship files on the explicit inventory. Reject links and broken references."""
    require(directory.name == "academic-reviewer" and not directory.is_symlink(), "Unexpected skill root")
    files = {}
    for item in sorted(directory.rglob("*")):
        name = item.relative_to(directory).as_posix()
        require(not item.is_symlink(), f"Symlink in skill: {name}")
        if item.is_dir():
            require(name in {"references", "agents", "assets", "scripts"}, f"Unexpected directory: {name}")
            continue
        if item.name == ".DS_Store":
            continue
        require(item.is_file() and name in FILES, f"Unexpected file: {name}")
        files[name] = item.read_bytes()
        if name == INDEX:
            check_index(files[name])
            continue
        text = files[name].decode()
        # The only outbound links are DOI links opened at the reader's request.
        scanned = text.replace("'https://doi.org/'", "''") if name == "scripts/engine.js" else text
        require(bool(text.strip()) and not FORBIDDEN.search(scanned), f"Check content of {name}")
        refs = re.findall(r"\]\(([^)]+)\)", text) if item.suffix == ".md" else []
        if item.suffix == ".html":
            refs = re.findall(r'<script src="([^"]+)"', text)
            require(refs == ["case-index.js", "../scripts/engine.js"], "Unexpected browser dependencies")
        for ref in refs:
            require((item.parent / ref).resolve() in {(directory / f).resolve() for f in FILES},
                    f"Nonlocal or missing link in {name}")
    require(set(files) == FILES, f"Missing files: {sorted(FILES - files.keys())}")
    entry = files["SKILL.md"].decode()
    require(entry.startswith("---\nname: academic-reviewer\ndescription: ") and "\n---\n" in entry,
            "Check skill frontmatter")
    require(set(re.findall(r"\]\((references/[^)]+)\)", entry)) ==
            {f for f in FILES if f.startswith("references/")}, "Check guide links")
    require(re.findall(rb"\$[a-z][a-z-]+", files["agents/openai.yaml"]) == [b"$academic-reviewer"],
            "Only the main skill should be invoked")
    return files


def build(files: dict[str, bytes]) -> bytes:
    """One installable root and one copy of the case data, shared by both interfaces."""
    payload = io.BytesIO()
    with zipfile.ZipFile(payload, "w", compression=zipfile.ZIP_STORED) as z:
        for key, raw in sorted(files.items()):
            rec = zipfile.ZipInfo("academic-reviewer/" + key)
            if key == INDEX:
                rec.compress_type = zipfile.ZIP_DEFLATED
            rec.create_system = 3
            rec.external_attr = 0o100644 << 16
            z.writestr(rec, raw)
    with zipfile.ZipFile(payload) as z:
        require(z.testzip() is None, "ZIP check failed")
        require(z.namelist() == ["academic-reviewer/" + k for k in sorted(FILES)], "Unexpected ZIP entries")
        for k, raw in files.items():
            require(z.read("academic-reviewer/" + k) == raw, "ZIP content mismatch")
    return payload.getvalue()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--version", help="Release version such as 1.0.0. Without it, only check the skill.")
    parser.add_argument("--out", type=Path, default=ROOT / "dist")
    args = parser.parse_args()
    files = check()
    payload = build(files)
    digest = hashlib.sha256(payload).hexdigest()
    print(f"Checked {len(files)} files. Archive SHA-256 {digest}")
    if args.version is None:
        return
    require(bool(re.fullmatch(r"\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?", args.version)), "Invalid version")
    args.out.mkdir(exist_ok=True, parents=True)
    bundle = args.out / f"academic-reviewer-v{args.version}.zip"
    receipt = bundle.with_suffix(".zip.sha256")
    entries = {bundle: payload, receipt: f"{digest}  {bundle.name}\n".encode()}
    for path, data in entries.items():
        require(not path.is_symlink() and (not path.exists() or path.read_bytes() == data),
                f"Conflicting output at {path}. Choose a new version or output directory.")
    for path, data in entries.items():
        if not path.exists():
            with path.open("xb") as handle:
                handle.write(data)
        print(path.name)


if __name__ == "__main__":
    main()

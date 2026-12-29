"""Validate or package Academic Reviewer. Standard library only, Python 3.10+."""
from __future__ import annotations

import argparse
import hashlib
import io
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SKILL = ROOT / "academic-reviewer"
GUIDES = (
    "association", "comparison", "contribution", "example", "measurement",
    "mechanism", "prediction", "resource", "verdict",
)
FILES = {"SKILL.md", "agents/openai.yaml"} | {f"references/{s}.md" for s in GUIDES}
FORBIDDEN = re.compile(
    r"(?i)[/]Users/|[/]private/tmp/|[/]home/|[A-Z]:\\|file://|corpus-local|AR-\d{4}|"
    r"https?://|BEGIN [A-Z ]*PRIVATE KEY|github[_]pat_|gh[pousr]_[A-Za-z0-9]{16,}|"
    r"[\w.+-]+@[\w.-]+\.[a-z]{2,}|\[TODO"
)


def require(ok: bool, message: str) -> None:
    if not ok:
        raise ValueError(message)


def check(directory: Path = SKILL) -> dict[str, bytes]:
    """Only ship files on the explicit inventory. Reject links and broken references."""
    require(directory.name == "academic-reviewer" and not directory.is_symlink(), "Unexpected skill root")
    files = {}
    for item in sorted(directory.rglob("*")):
        name = item.relative_to(directory).as_posix()
        require(not item.is_symlink(), f"Symlink in skill: {name}")
        if item.is_dir():
            require(name in {"references", "agents"}, f"Unexpected directory: {name}")
            continue
        if item.name == ".DS_Store":
            continue
        require(item.is_file() and name in FILES, f"Unexpected file: {name}")
        text = item.read_text(encoding="utf-8")
        require(bool(text.strip()) and not FORBIDDEN.search(text), f"Check content of {name}")
        for ref in re.findall(r"\]\(([^)]+)\)", text):
            require((item.parent / ref).resolve() in {(directory / f).resolve() for f in FILES},
                    f"Nonlocal or missing link in {name}")
        files[name] = text.encode("utf-8")
    require(set(files) == FILES, f"Missing files: {sorted(FILES - files.keys())}")
    entry = files["SKILL.md"].decode()
    require(entry.startswith("---\nname: academic-reviewer\ndescription: ") and "\n---\n" in entry,
            "Check skill frontmatter")
    require(set(re.findall(r"\]\((references/[^)]+)\)", entry)) ==
            {f for f in FILES if f.startswith("references/")}, "Check guide links")
    require(b"$academic-reviewer" in files["agents/openai.yaml"], "Check invocation prompt")
    return files


def build(files: dict[str, bytes]) -> bytes:
    """Store text without compression so the archive is byte-stable across zlib versions."""
    payload = io.BytesIO()
    with zipfile.ZipFile(payload, "w", compression=zipfile.ZIP_STORED) as z:
        for key, raw in sorted(files.items()):
            rec = zipfile.ZipInfo("academic-reviewer/" + key)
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

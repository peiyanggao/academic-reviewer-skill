"""Compile the local review annotations into a portable, text-only case index.

Development only. Reads the frozen database and record metadata, never PDFs,
manuscript text or response letters. The shipped skill only needs the result.
"""
from __future__ import annotations

import base64
from collections import defaultdict, Counter
import gzip
import hashlib
import json
from pathlib import Path
import re
import sqlite3

ROOT = Path(__file__).resolve().parents[1]
FIRST, LATER, METHODS = (ROOT / "corpus-local" / f"phase{i}" for i in (1, 2, 3))
OUT = ROOT / "academic-reviewer" / "assets" / "case-index.js"


def check(cond, reason):
    if not cond:
        raise ValueError(reason)


def read(path, digest=None):
    raw = path.read_bytes()
    if digest:
        check(hashlib.sha256(raw).hexdigest() == digest, f"Source changed: {path.name}")
    return json.loads(gzip.decompress(raw) if path.suffix == ".gz" else raw)


def metadata(frozen):
    result = {}
    for b in range(1, 68):
        path = FIRST / "records.json" if b == 1 else LATER / "records" / f"B{b:02}.json.gz"
        data = read(path, frozen["batchSHA"][str(b)])
        for row in data["cases" if b == 1 else "records"]:
            m = row if b == 1 else row["meta"]
            n = int(m["n"])
            check(n not in result and re.fullmatch(r"10\.1038/[a-zA-Z0-9-]+", m["doi"]), "DOI or paper")
            check(m["format"] in {"PDF", "DOCX"}, "Unknown review format")
            result[n] = {k: m[k] for k in ("doi", "title", "format", "journal")}
    return result


def brief_id(gid):
    # Keep only a within-article locator. The public key is the paper DOI.
    return gid.split("-", 2)[-1]


def bundle(db, papers):
    sql = db.execute
    labels = read(LATER / "records" / "dictionary.json")
    withdrawals = read(METHODS / "withdrawals.json")
    mixed = read(METHODS / "partial.json")["mixed"]
    check(len(withdrawals) == 74 and len(mixed) == 37, "Unexpected curated cases")
    held = {row[0] for row in sql("SELECT DISTINCT n FROM isolated WHERE kind != '社区旁证'")}
    for p in sql("SELECT * FROM paper"):
        case = papers[p["n"]]
        check(case["journal"] == p["journal"], "Journal mismatch")
        case.update(question=p["question"], summary=p["reading"], limit=p["boundary"],
                    rounds=p["rounds"], reports={}, points={})
        if p["gaps"]:
            case["limited"] = True
        if p["n"] in held:
            case["excluded"] = True
    for r in sql("SELECT * FROM report ORDER BY n,stage,rid"):
        report = dict(stage=r["stage"], turn=r["turn"], who=r["who"], summary=r["lesson"], refs=[])
        if r["shared"]:
            report["shared"] = papers[int(r["shared"].split("-")[1])]["doi"]
        if r["echo"]:
            report["echo"] = True
        papers[r["n"]]["reports"][brief_id(r["rid"])] = report

    prev = defaultdict(list)
    needs = {v for w in withdrawals.values() for v in w["peer"]}
    for gid, earlier in sql("SELECT gid,prior FROM related ORDER BY gid,prior"):
        check(gid.split("-")[1] == earlier.split("-")[1], "Cross-paper relation")
        prev[gid].append(brief_id(earlier))
        needs.add(earlier)
    sub = defaultdict(list)
    for g, code, text, loc in sql("""
        SELECT gid,action||topic,content,local FROM usage
        WHERE content != '' AND personal = 1 ORDER BY gid,src,idx
    """):
        sub[g].append(dict(tags=code, text=text, loc=loc))
    counts = Counter()
    for row in sql("""SELECT i.*,r.n FROM item i JOIN report r USING(rid)
                      ORDER BY r.n,r.stage,i.gid"""):
        g = row["gid"]
        paper = papers[row["n"]]
        key = brief_id(g)
        rid = brief_id(row["rid"])
        check(key.split(".")[0] == rid, "Report locator mismatch")
        if row["focus"]:
            paper["reports"][rid]["refs"].append(key)
        # Don't manufacture prose for positions which only have a topic label.
        # Retain those anchors when they support a report, subpoint or later review.
        if not (row["focus"] or row["brief"] or row["essential"] or row["note"]
                or g in needs or g in sub or g in mixed):
            continue
        unit = dict(loc=row["loc"], tags=row["co"])
        if row["layer"] not in ("body", "review"):
            unit["layer"] = row["layer"]
        if row["indirect"]:
            unit["indirect"] = True
        for field in ("brief", "essential", "kind", "note"):
            if row[field]:
                unit[field] = row[field]
        if g in sub:
            unit["parts"] = sub[g]
        if g in prev:
            unit["prev"] = prev[g]
        if row["kind"] == "X":
            w = withdrawals[g]
            check(w["note"] == row["note"] and set(w["prev"]) == set("AR-%04d-" % row["n"] + x for x in prev[g]),
                  "Withdrawal mismatch")
            unit["lesson"] = w["transfer"]
            if w["peer"]:
                check(all(x.startswith(g[:8]) for x in w["peer"]), "Cross-paper context")
                unit["peer"] = [brief_id(x) for x in w["peer"]]
        if g in mixed:
            v = mixed[g]
            check(v["question"] == row["essential"], "Mixed case mismatch")
            unit["mixed"] = [brief_id(a["id"]) for a in v["later"]]
            unit["lesson"] = v["takeaway"]
            counts["mixed"] += 1
        paper["points"][key] = unit
        counts[row["kind"]] += 1
    for paper in papers.values():
        pts = paper["points"]
        reports = paper["reports"]
        stage = lambda key: reports[key.split(".")[0]]["stage"]
        check(all(r["refs"] and set(r["refs"]) <= pts.keys() for r in reports.values()), "Missing source")
        check(len({r["stage"] for r in reports.values()}) == paper["rounds"], "Missing stage")
        for key, u in pts.items():
            if u.get("kind") == "P":
                check(u.get("prev"), "Unlinked P")
            for p in u.get("prev", []):
                check(p in pts and stage(p) < stage(key), "Broken or reversed edge")
            for p in u.get("peer", []):
                check(p in pts and stage(p) == stage(key), "Broken same-round reference")
            if "mixed" in u:
                late = [pts[k] for k in u["mixed"]]
                check(all(x.get("kind") == "P" and x["prev"] == [key] for x in late)
                      and {x["tags"][0] for x in late} == {"=", ">"}, "Mixed evidence missing")
    check((counts["P"], counts["X"], counts["mixed"]) == (13435, 74, 37), "Coverage mismatch")
    check(len({x["doi"] for x in papers.values()}) == 3310
          and sum(len(x["reports"]) for x in papers.values()) == 20851, "Missing paper or report")
    # A small number of hand-checked paraphrases add detail, including precise
    # reply locations. A string overlap in the source is never an author reply.
    by_doi = {p["doi"]: p for p in papers.values()}
    for doi, entries in read(ROOT / "scripts" / "case_notes.json").items():
        for ref, updates in entries.items():
            unit = by_doi[doi]["points"][ref]
            check(updates.keys() <= {"brief", "note", "reply"}, "Invalid annotation")
            if "reply" in updates:
                reply = updates["reply"]
                check(reply.keys() == {"loc", "text"} and
                      re.fullmatch(r"\d+\.\d+–\d+\.\d+", reply["loc"]), "Missing response locator")
            unit.update(updates)
    return dict(schema=1, topics={k: r[0] for k, r in labels["rules"].items()},
                layers={**labels["layer"], "attach": "附件", "pdf_note": "PDF 批注"},
                papers=sorted(papers.values(), key=lambda x: x["doi"]))


def main():
    frozen = read(METHODS / "inputs.json")
    source = METHODS / "evidence.sqlite"
    check(hashlib.sha256(source.read_bytes()).hexdigest() == frozen["db"], "Database has changed")
    papers = metadata(frozen)
    db = sqlite3.connect(source.resolve().as_uri() + "?mode=ro&immutable=1", uri=True)
    db.row_factory = sqlite3.Row
    try:
        db.execute("PRAGMA query_only=ON")
        db.execute("PRAGMA temp_store=MEMORY")
        data = bundle(db, papers)
    finally:
        db.close()
    body = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    check(not re.search(r"(?i)file://|https?://|/users/|/private/|/home/|@|AR-\d{4}|corpus-local", body),
          "Private identifier or link detected")
    gz = gzip.compress(body.encode("utf-8"), compresslevel=6, mtime=0)
    out = b'const reviewCaseGzip = "' + base64.b64encode(gz) + b'";\n'
    OUT.parent.mkdir(exist_ok=True)
    check(not OUT.is_symlink(), "Unexpected output link")
    if not OUT.exists() or OUT.read_bytes() != out:
        OUT.write_bytes(out)
    print(f"{len(papers):,} papers · {sum(len(p['points']) for p in papers.values()):,} locators · "
          f"{len(out):,} bytes · {hashlib.sha256(out).hexdigest()}")


if __name__ == "__main__":
    main()

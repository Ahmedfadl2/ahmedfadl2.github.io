#!/usr/bin/env python3
"""Update version.json from a published GitHub Release.

Runs in GitHub Actions (see .github/workflows/update-version.yml).
Reads the release through the GitHub API (gh api), finds the .apk asset,
and rewrites version.json so the landing page, download page and the app
itself always point at the newest release — no manual editing.

Env:
  GH_TOKEN     token for gh api (github.token in Actions)
  RELEASE_TAG  tag to use; empty = latest published release
  DRY_RUN      "1" = print the new version.json, don't write it
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request

REPO = os.environ.get("GITHUB_REPOSITORY", "Ahmedfadl2/ahmedfadl2.github.io")
VERSION_FILE = os.environ.get("VERSION_FILE", "version.json")


def gh_api(path):
    out = subprocess.run(
        ["gh", "api", path], capture_output=True, text=True, check=True
    )
    return json.loads(out.stdout)


def fetch_release(tag):
    if tag:
        return gh_api(f"repos/{REPO}/releases/tags/{tag}")
    return gh_api(f"repos/{REPO}/releases/latest")


def parse_notes(body, fallback):
    notes = []
    for line in (body or "").splitlines():
        line = line.strip()
        line = re.sub(r"^[-*•]\s*", "", line).strip()
        if line and not line.startswith("#"):
            notes.append(line)
    return notes or fallback


def asset_sha256(asset):
    digest = asset.get("digest") or ""
    if digest.startswith("sha256:"):
        return digest.split(":", 1)[1]
    # Older releases have no digest: download and hash.
    req = urllib.request.Request(
        asset["browser_download_url"], headers={"User-Agent": "update-version"}
    )
    h = hashlib.sha256()
    with urllib.request.urlopen(req) as resp:
        for chunk in iter(lambda: resp.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def build_version(release, current):
    tag = release["tag_name"]
    version_name = tag[1:] if tag.startswith("v") else tag
    apk = next(
        (a for a in release.get("assets", []) if a["name"].endswith(".apk")), None
    )
    if apk is None:
        raise SystemExit(f"release {tag} has no .apk asset, nothing to publish")
    if version_name == current.get("versionName"):
        version_code = current.get("versionCode", 1)
    else:
        version_code = int(current.get("versionCode", 0)) + 1
    return {
        "versionName": version_name,
        "versionCode": version_code,
        "apkUrl": apk["browser_download_url"],
        "publishedAt": release.get("published_at") or current.get("publishedAt", ""),
        "notes": parse_notes(release.get("body"), current.get("notes", [])),
        "size": apk["size"],
        "sha256": asset_sha256(apk),
    }


def main():
    tag = os.environ.get("RELEASE_TAG", "").strip()
    release = fetch_release(tag)
    try:
        with open(VERSION_FILE, encoding="utf-8") as f:
            current = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        current = {}
    new = build_version(release, current)
    text = json.dumps(new, ensure_ascii=False, indent=2) + "\n"
    if os.environ.get("DRY_RUN") == "1":
        print(text)
        return
    if new == current:
        print("version.json already up to date")
        return
    with tempfile.NamedTemporaryFile(
        "w", encoding="utf-8", dir=".", delete=False
    ) as tmp:
        tmp.write(text)
        tmp_path = tmp.name
    os.replace(tmp_path, VERSION_FILE)
    print(f"version.json updated to {new['versionName']} ({new['versionCode']})")


if __name__ == "__main__":
    main()

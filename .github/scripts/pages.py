"""Helpers for deploy-pages.yml. Standard library only.

  overlay SITE BASE     copy what main changed since BASE onto the package
  check SITE            refuse an incomplete package or one older than the live site
  previous FILE         save the live sitemaps before a deployment
  wait SITE             wait until the website serves this package
  submit SITE FILE      tell IndexNow about new and changed addresses
"""
import json
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

HOST = "quantarenas.com"
KEY = "eb5705b902437f617771f2c39101b998"
REQUIRED = ("index.html", "404.html", "CNAME", "robots.txt", "sitemap.xml", f"{KEY}.txt", "data/performance.json", "data/ai_daily.json")
FEWEST_PAGES, MOST_BYTES = 5_000, 1_000_000_000


def git(*args):
    return subprocess.run(["git", *args], check=True, capture_output=True).stdout


def overlay(site, base, head="HEAD"):
    """Files that main changed after BASE win over the package. Settings under .github never do."""
    changed = git("diff", "--name-status", "--no-renames", "-z", base, head).decode().split("\0")[:-1]
    done = []
    for status, name in zip(changed[::2], changed[1::2]):
        target = (site / name).resolve()
        if name.startswith(".github/") or site.resolve() not in target.parents:
            continue
        if status == "D":
            target.unlink(missing_ok=True)
        else:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(git("show", f"{head}:{name}"))
        done.append(name)
    return done


def read_live(path, timeout=30):
    request = urllib.request.Request(f"https://{HOST}/{path}?t={time.time_ns()}", headers={"Cache-Control": "no-cache"})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read()


def data_date(raw):
    return json.loads(raw)["generatedAt"]


def problems(site, live):
    """Reasons not to deploy; LIVE is the performance.json the website serves now."""
    missing = [name for name in REQUIRED if not (site / name).is_file()]
    if missing:
        return ["missing " + ", ".join(missing)]
    found = []
    if (site / "CNAME").read_text().strip() != HOST:
        found.append("wrong domain in CNAME")
    files = [path for path in site.rglob("*") if path.is_file()]
    pages, size = sum(path.suffix == ".html" for path in files), sum(path.stat().st_size for path in files)
    print(f"{len(files)} files, {pages} pages, {size / 1e6:.0f} MB")
    if pages < FEWEST_PAGES:
        found.append(f"only {pages} pages")
    if size > MOST_BYTES:
        found.append(f"{size} bytes is over the limit of GitHub Pages")
    ours, theirs = data_date((site / "data/performance.json").read_bytes()), data_date(live)
    print(f"Package data {ours}; live data {theirs}")
    if ours < theirs:
        found.append("the package is older than the website")
    return found


def addresses(texts):
    found = {}
    for text in texts:
        for block in re.findall(r"<url>(.*?)</url>", text, re.S):
            place = re.search(r"<loc>\s*([^<\s]+)\s*</loc>", block)
            changed = re.search(r"<lastmod>([^<]+)</lastmod>", block)
            if place and place[1].startswith(f"https://{HOST}/"):
                found[place[1]] = changed[1].strip() if changed else ""
    return found


def previous():
    index = read_live("sitemap.xml").decode()
    maps = re.findall(rf"<loc>\s*https://{re.escape(HOST)}/(sitemaps/[\w.-]+\.xml)\s*</loc>", index)
    return addresses([index, *(read_live(path).decode() for path in maps)])


def local_addresses(site):
    return addresses(path.read_text(encoding="utf-8") for path in [site / "sitemap.xml", *sorted((site / "sitemaps").glob("*.xml"))])


def wait(site, attempts=60, pause=15):
    names = ("data/performance.json", "data/ai_daily.json")
    for _ in range(attempts):
        try:
            if all(read_live(name) == (site / name).read_bytes() for name in names):
                return True
        except (urllib.error.URLError, TimeoutError):
            pass
        time.sleep(pause)
    return False


def submit(site, before):
    now = local_addresses(site)
    urls = sorted(place for place, changed in now.items() if before.get(place) != changed)
    print(f"{len(urls)} new or changed addresses of {len(now)}")
    for start in range(0, len(urls), 10_000):
        body = json.dumps({"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt", "urlList": urls[start:start + 10_000]}).encode()
        request = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
        with urllib.request.urlopen(request, timeout=60) as response:
            print(f"IndexNow answered HTTP {response.status}")


def main(command, first, second=None):
    if command == "overlay":
        print(f"{len(overlay(Path(first), second))} files newer on main")
    elif command == "check":
        found = problems(Path(first), read_live("data/performance.json"))
        if found:
            sys.exit("::error::Not deployed: " + "; ".join(found))
    elif command == "previous":
        Path(first).write_text(json.dumps(previous()))
    elif command == "wait":
        if not wait(Path(first)):
            sys.exit("::error::The website does not serve this package after 15 minutes")
        print("The website serves this package")
    elif command == "submit":
        submit(Path(first), json.loads(Path(second).read_text()))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(*sys.argv[1:])

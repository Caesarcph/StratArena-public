import json
import os
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import pages


class PagesTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.site = self.root / "site"
        for name in pages.REQUIRED:
            (self.site / name).parent.mkdir(parents=True, exist_ok=True)
            (self.site / name).write_text("{}")
        (self.site / "CNAME").write_text(pages.HOST + "\n")
        (self.site / "data/performance.json").write_text('{"generatedAt": "2027-01-26T10:00:00+00:00"}')

    def test_overlay_takes_only_what_main_changed(self):
        repo = self.root / "repo"
        repo.mkdir()
        old = os.getcwd()
        os.chdir(repo)
        self.addCleanup(os.chdir, old)

        def commit(**files):
            for name, text in files.items():
                path = repo / name.replace("__", "/")
                path.parent.mkdir(parents=True, exist_ok=True)
                path.unlink() if text is None else path.write_text(text)
            pages.git("add", "-A")
            pages.git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "x")
            return pages.git("rev-parse", "HEAD").decode().strip()

        subprocess.run(["git", "init", "-q"], check=True)
        base = commit(same="old", gone="old", data__league="1")
        commit(gone=None, data__league="2", new__page="hello", **{".github__x": "y"})
        for name, text in (("same", "from the build"), ("gone", "old"), ("data/league", "1")):
            (self.site / name).write_text(text)
        self.assertEqual(sorted(pages.overlay(self.site, base)), ["data/league", "gone", "new/page"])
        self.assertEqual((self.site / "same").read_text(), "from the build")
        self.assertEqual((self.site / "data/league").read_text(), "2")
        self.assertEqual((self.site / "new/page").read_text(), "hello")
        self.assertFalse((self.site / "gone").exists())
        self.assertFalse((self.site / ".github").exists())

    def test_incomplete_or_older_packages_are_refused(self):
        same, newer = b'{"generatedAt": "2027-01-26T10:00:00+00:00"}', b'{"generatedAt": "2027-01-27T10:00:00+00:00"}'
        with patch.object(pages, "FEWEST_PAGES", 2):
            self.assertEqual(pages.problems(self.site, same), [])
            self.assertEqual(pages.problems(self.site, newer), ["the package is older than the website"])
            with patch.object(pages, "MOST_BYTES", 10):
                self.assertEqual(len(pages.problems(self.site, same)), 1)
        self.assertEqual(pages.problems(self.site, same), ["only 2 pages"])
        (self.site / "robots.txt").unlink()
        self.assertEqual(pages.problems(self.site, same), ["missing robots.txt"])

    def test_only_new_and_changed_addresses_are_submitted(self):
        entry = "<url><loc>https://quantarenas.com/{}/</loc><lastmod>{}</lastmod></url>"
        (self.site / "sitemap.xml").write_text("<sitemapindex/>")
        (self.site / "sitemaps").mkdir()
        (self.site / "sitemaps/a.xml").write_text(entry.format("a", "2027-01-01") + entry.format("b", "2027-01-02") + entry.format("c", "2027-01-02"))
        before = pages.addresses([entry.format("a", "2027-01-01") + entry.format("b", "2027-01-01")])
        with patch("urllib.request.urlopen") as opened:
            pages.submit(self.site, before)
        self.assertEqual(json.loads(opened.call_args[0][0].data)["urlList"], ["https://quantarenas.com/b/", "https://quantarenas.com/c/"])


if __name__ == "__main__":
    unittest.main()

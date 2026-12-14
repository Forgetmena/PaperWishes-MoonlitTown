"""Build the standalone HTML and, on Windows, the x64 WebView2 host."""
import argparse
import base64
import os
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
VENDOR = ROOT / "vendor" / "WebView2"
DIST = ROOT / "dist"
NAME = "Paper Wishes - Moonlit Town"
MODULES = ("engine", "riddles", "effects", "studio", "town", "game")


def read(filename):
    return (SRC / filename).read_text(encoding="utf-8-sig")


def web():
    script = "\n".join(read(name + ".js") for name in MODULES)
    html = read("template.html").rstrip().replace("@styles@", read("base.css") + read("moon.css") + "\n")
    for name in ("scene", "koi", "motifs", "window", "river", "night", "blue", "fire", "town"):
        tag = "@" + name + "@"
        if html.count(tag) != 1:
            raise ValueError(f"Expected a single {tag} in the template")
        data = base64.b64encode((ASSETS / (name + ".png")).read_bytes()).decode("ascii")
        html = html.replace(tag, "data:image/png;base64," + data)
    out = DIST / (NAME + ".html")
    out.write_bytes(html.replace("@game@", "\n" + script + "\n").encode("utf-8"))
    print(out)
    return out


def windows(html):
    csc = Path(os.environ["WINDIR"]) / "Microsoft.NET/Framework64/v4.0.30319/csc.exe"
    out = DIST / (NAME + ".exe")
    args = [str(csc), "/nologo", "/target:winexe", "/platform:x64", "/optimize+",
            "/codepage:65001", "/win32icon:" + str(ASSETS / "icon.ico"), "/out:" + str(out)]
    for part in ("Core", "WinForms"):
        lib = "Microsoft.Web.WebView2." + part
        dll = VENDOR / (lib + ".dll")
        args.extend([f"/reference:{dll}", f"/resource:{dll},{lib}"])
    for filename, key in (("WebView2Loader.dll", "loader"), ("LICENSE.txt", "license"),
                          ("NOTICE.txt", "notice")):
        args.append(f"/resource:{VENDOR / filename},{key}")
    args.extend([f"/resource:{html},html", str(SRC / "Moon.cs")])
    subprocess.run(args, check=True)
    print(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--html-only", action="store_true", help="Skip the Windows wrapper")
    args = parser.parse_args()
    DIST.mkdir(exist_ok=True)
    page = web()
    if os.name == "nt" and not args.html_only:
        windows(page)


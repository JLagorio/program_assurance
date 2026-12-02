"""The version bar's framed apps: v1.html (prototype-v1.html), new.html (the v10 copy) and v4.html (the v10 copy with v4's
work-first layer switched on, window.PA_V4), beside prototype.html.

Each is the app as built, with one script first that keeps its storage apart from the Flow Study's (the three apps share a
page origin and their key names), so a change made in one app never reaches another. Run after building v10 or this copy,
then publish both files with index.html: python3 -I ver_frames.py
"""
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent
SOURCES = {
    "v1.html": (OUT / "prototype-v1.html", "v1:", ""),
    "new.html": (OUT.parent / "vanta-v10" / "prototype.html", "v10:", ""),
    "v4.html": (OUT.parent / "vanta-v10" / "prototype.html", "v4:", "window.PA_V4=1;"),
}
SHIM = (
    "<script>%s(function(){var P=%r;['getItem','setItem','removeItem'].forEach(function(m){"
    "var f=Storage.prototype[m];Storage.prototype[m]=function(k){var a=[].slice.call(arguments);a[0]=P+k;"
    "return f.apply(this,a);};});})();</script>\n"
)

for name, (src, prefix, pre) in SOURCES.items():
    html = src.read_text(encoding="utf-8")
    if not html.lstrip().lower().startswith("<!doctype"):
        html = "<!DOCTYPE html>\n" + html
    head, rest = html.split("\n", 1)
    framed = head + "\n" + SHIM % (pre, prefix) + rest
    (OUT / name).write_text(framed, encoding="utf-8")
    if (HERE / "out").is_dir():  # beside a local build's prototype.html too, so its version bar finds them
        (HERE / "out" / name).write_text(framed, encoding="utf-8")
    print(name, len(html))

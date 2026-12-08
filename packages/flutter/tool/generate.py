#!/usr/bin/env python3
"""Compile all source SVGs into layered, deterministic Flutter icon fonts.

Python >=3.10; install tool/requirements.txt. Run from any directory.
Codepoints are append-only. Layer 0 uses the original BMP registry; layer 1
uses the corresponding supplementary private-use codepoint (plane 15).
"""
import argparse
from io import BytesIO
from functools import lru_cache
from hashlib import sha1
import json
from pathlib import Path
import subprocess
import shutil
from tempfile import TemporaryDirectory
import xml.etree.ElementTree as ET

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.roundingPen import RoundingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.misc.roundTools import otRound
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
import pathops
import cffsubr
from PIL import Image, ImageChops, ImageStat
import resvg_py

ROOT = Path(__file__).resolve().parents[3]
PACKAGE = ROOT / "packages/flutter"
STYLES = ("line", "duocolor", "duotone", "fill", "bulk")
RADII = ("sharp", "regular", "round")
VARIANTS = [(style, radius) for style in STYLES for radius in RADII]
UPEM = 2400  # 100 font units per SVG unit; CFF preserves fractional coordinates.
SECONDARY_BASE = 0xF0000
STROKE = {"stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round"}
PAINTS = [STROKE, {**STROKE, "stroke-opacity": "0.4"}, {"fill": "currentColor"}, {"fill": "currentColor", "fill-opacity": "0.2"}, {"fill": "currentColor", "fill-opacity": "0.4"}]
OPACITY = (1, 0.4, 1, 0.2, 0.4)


def dart_name(name):
    first, *rest = name.split("-")
    return first + "".join(word[:1].upper() + word[1:] for word in rest) + "Icon"


def family(style, radius):
    return "Coolicons" + style.title() + radius.title()


def read_nodes(icon, style, radius):
    label = f"{style}/{radius}/{icon['name']}.svg"
    source = (ROOT / "icons/svg" / label).read_bytes()
    if sha1(source).hexdigest()[:12] != icon["files"][f"{style}/{radius}"]:
        raise ValueError(f"SVG fingerprint differs from manifest: {label}")
    svg = ET.fromstring(source)
    if svg.tag != "{http://www.w3.org/2000/svg}svg" or svg.attrib != {"width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none"}:
        raise ValueError(f"Unsupported SVG frame: {label}")
    if not 1 <= len(svg) <= 2:
        raise ValueError(f"Expected one or two layers: {label}")
    nodes = []
    for element in svg:
        attrs = dict(element.attrib)
        d = attrs.pop("d", None)
        if element.tag != "{http://www.w3.org/2000/svg}path" or not d or attrs not in PAINTS:
            raise ValueError(f"Unsupported SVG path: {label}: {element.attrib}")
        nodes.append((PAINTS.index(attrs), d))
    return nodes


class _RoundingPen(RoundingPen):
    def qCurveTo(self, *points):
        self._outPen.qCurveTo(*[None if point is None else
                               (self.roundFunc(point[0]), self.roundFunc(point[1]))
                               for point in points])


def _raster(path):
    source = '<svg width="384" height="384" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' + path + '</svg>'
    png = resvg_py.svg_to_bytes(source, background='#ffffff', skip_system_fonts=True)
    return Image.open(BytesIO(png)).convert('L')


def _normalize_stroke(outline, d):
    original = ET.Element('path', {**STROKE, "d": d})
    original.set('stroke', '#000000')
    reference = _raster(ET.tostring(original, encoding='unicode'))
    # Font rasterizers require non-overlapping contours. Validate each union
    # independently: Skia may silently lose contours at coincident intersections.
    best_error = 1.0
    for decimals in (3, 2, 1, 0):
        rounded = pathops.Path()
        outline.draw(_RoundingPen(rounded.getPen(), roundFunc=lambda n: round(n, decimals)))
        try:
            candidate = pathops.simplify(rounded)
        except pathops.PathOpsError:
            continue
        pen = SVGPathPen(None)
        candidate.draw(TransformPen(pen, (0.01, 0, 0, 0.01, 0, 0)))
        rendered = _raster('<path d="' + pen.getCommands() + '" fill="#000000"/>')
        error = ImageStat.Stat(ImageChops.difference(reference, rendered)).mean[0] / 255
        best_error = min(best_error, error)
        if error < 0.003:
            return candidate
    raise ValueError(f"Stroke normalization cannot preserve source geometry: {best_error:.4%} error")


@lru_cache(maxsize=None)
def compile_glyph(stroked, d):
    outline = pathops.Path()
    parse_path(d, outline.getPen())
    outline = outline.transform(100, 0, 0, 100, 0, 0)
    if stroked:
        # Expand at 100x resolution so Skia does not approximate curves
        # with its native 24 px stroke tolerance. Width remains 2 SVG units.
        outline.stroke(200, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    outline.convertConicsToQuads(0.1)
    if stroked:
        outline = _normalize_stroke(outline, d)
    pen = T2CharStringPen(UPEM, None, roundTolerance=0)
    outline.draw(TransformPen(pen, (1, 0, 0, -1, 0, UPEM)))
    glyph = pen.getCharString()
    if not outline.verbs:
        raise ValueError(f"Empty outline: {d}")
    return glyph


def save_font(name, glyphs, cmap):
    empty = T2CharStringPen(UPEM, None).getCharString()
    glyphs = {".notdef": empty, **glyphs}
    fb = FontBuilder(UPEM, isTTF=False)
    fb.setupGlyphOrder(list(glyphs))
    fb.setupCharacterMap(cmap)
    fb.setupCFF(name, {}, glyphs, {})
    # Preserve the SVG's horizontal origin. Zero bearings shift every drawing.
    fb.setupHorizontalMetrics({key: (UPEM, otRound((glyph.calcBounds(None) or (0, 0, 0, 0))[0])) for key, glyph in glyphs.items()})
    fb.setupHorizontalHeader(ascent=UPEM, descent=0)
    fb.setupNameTable({
        "familyName": name, "styleName": "Regular", "uniqueFontIdentifier": name,
        "fullName": name, "psName": name, "version": "Version 5.5.0",
        "copyright": "Copyright (c) 2026 Kryston Schwarze",
        "licenseDescription": "MIT License. See the accompanying LICENSE file.",
        "licenseInfoURL": "https://github.com/krystonschwarze/coolicons/blob/main/LICENSE",
    })
    fb.setupOS2(sTypoAscender=UPEM, sTypoDescender=0, sTypoLineGap=0, usWinAscent=UPEM, usWinDescent=0, fsType=0)
    fb.setupPost()
    fb.font["head"].created = fb.font["head"].modified = 2082844800
    fb.font.recalcTimestamp = False
    # CFF rasterizers can derive ascent/descent from FontBBox. Keep the original
    # 24x24 viewbox, including empty margins, rather than a tight glyph bounding box.
    fb.font.recalcBBoxes = False
    cffsubr.subroutinize(fb.font)
    fb.font["CFF "].cff.topDictIndex[0].FontBBox = [0, 0, UPEM, UPEM]
    for key, value in (("xMin", 0), ("yMin", 0), ("xMax", UPEM), ("yMax", UPEM)):
        setattr(fb.font["head"], key, value)
    fb.save(PACKAGE / "fonts" / f"{name}.otf")


def main():
    (PACKAGE / "fonts").mkdir(parents=True, exist_ok=True)
    manifest = json.loads((ROOT / "icons/manifest.json").read_text())
    if manifest["styles"] != list(STYLES) or manifest["radii"] != list(RADII):
        raise ValueError("Manifest variants differ from the Flutter API")
    icons = manifest["icons"]
    registry_path = PACKAGE / "tool/codepoints.json"
    registry = json.loads(registry_path.read_text()) if registry_path.exists() else {}
    used = set(registry.values())
    if len(used) != len(registry) or any(type(code) is not int or not 0xE000 <= code <= 0xF8FF for code in used):
        raise ValueError("Invalid or duplicate codepoints in registry")
    next_code = max(used, default=0xDFFF) + 1
    for icon in icons:
        if icon["name"] not in registry:
            if next_code > 0xF8FF:
                raise ValueError("Private Use Area exhausted")
            registry[icon["name"]] = next_code
            next_code += 1
    names = [dart_name(icon["name"]) for icon in icons]
    if len(names) != len(set(names)):
        raise ValueError("Dart identifier collision")
    data = {icon["name"]: [] for icon in icons}
    for style, radius in VARIANTS:
        name = family(style, radius)
        glyphs, cmap = {}, {}
        for icon in icons:
            layers = []
            for index, (paint, d) in enumerate(read_nodes(icon, style, radius)):
                code = registry[icon["name"]]
                if index == 1:
                    code = SECONDARY_BASE + code - 0xE000
                key = "g" + sha1((str(paint < 2) + d).encode()).hexdigest()
                if key not in glyphs:
                    try:
                        glyphs[key] = compile_glyph(paint < 2, d)
                    except Exception as error:
                        raise ValueError(f"{style}/{radius}/{icon['name']}: {error}") from error
                cmap[code] = key
                props = f", secondary: true, opacity: {OPACITY[paint]}" if OPACITY[paint] != 1 else ""
                layers.append(f"CooliconsLayer(IconData(0x{code:x}, fontFamily: '{name}', fontPackage: 'coolicons_iconfont'){props})")
            data[icon["name"]].append("CooliconsGlyph([" + ", ".join(layers) + "])")
        save_font(name, glyphs, cmap)
        print(f"{name}: {len(cmap)} mapped layers, {len(glyphs)} unique glyphs", flush=True)
    output = ["// Generated by tool/generate.py. Do not edit.", "import 'package:flutter/widgets.dart';", "import '../icon_data.dart';", "", "/// Every source icon, in all five styles and three corner radii.", "@staticIconProvider", "abstract final class Coolicons {"]
    for icon, identifier in zip(icons, names):
        alias = f" Alias of {icon['aliasOf']}." if icon.get("aliasOf") else ""
        output += [f"  /// {icon['name']} ({icon['category']}).{alias}", f"  static const {identifier} = CooliconsIconData(", f"    name: '{icon['name']}', category: '{icon['category']}',", "    glyphs: [", *[f"      {entry}," for entry in data[icon["name"]]], "    ],", "  );"]
    output += ["}", ""]
    generated = PACKAGE / "lib/src/generated"
    generated.mkdir(parents=True, exist_ok=True)
    (generated / "coolicons.dart").write_text("\n".join(output))
    catalog = ["// Generated by tool/generate.py. Do not edit.", "import '../icon_data.dart';", "import 'coolicons.dart';", "", "/// Complete catalog. Import dynamic.dart only when name lookup is needed.", "abstract final class CooliconsCatalog {", "  static const byName = <String, CooliconsIconData>{", *[f"    '{icon['name']}': Coolicons.{identifier}," for icon, identifier in zip(icons, names)], "  };", "", "  static CooliconsIconData lookup(String name) {", "    final icon = byName[name];", "    if (icon == null) throw ArgumentError.value(name, 'name', 'Unknown Coolicons icon');", "    return icon;", "  }", "}", ""]
    (generated / "catalog.dart").write_text("\n".join(catalog))
    # Preserve the original Fill-only API and its stable codepoints.
    for radius in RADII:
        name = family("fill", radius)
        output = ["// Generated by tool/generate.py. Do not edit.", "import 'package:flutter/widgets.dart';", "", f"/// Monochrome Fill icons with {radius} corners.", "@staticIconProvider", f"abstract final class {name} {{"]
        for icon, identifier in zip(icons, names):
            output += [f"  /// {icon['name']}.", f"  static const {identifier} = IconData(0x{registry[icon['name']]:x}, fontFamily: '{name}', fontPackage: 'coolicons_iconfont');"]
        (PACKAGE / "lib" / f"coolicons_fill_{radius}.dart").write_text("\n".join([*output, "}", ""]))
    pubspec = PACKAGE / "pubspec.yaml"
    text = pubspec.read_text()
    start, end = "  # BEGIN GENERATED FONTS\n", "  # END GENERATED FONTS"
    before, remainder = text.split(start)
    _, after = remainder.split(end)
    fonts = ["  fonts:"]
    for style, radius in VARIANTS:
        name = family(style, radius)
        fonts += [f"    - family: {name}", "      fonts:", f"        - asset: fonts/{name}.otf"]
    pubspec.write_text(before + start + "\n".join(fonts) + "\n" + end + after)
    registry_path.write_text(json.dumps(registry, indent=2, sort_keys=True) + "\n")
    subprocess.run(["dart", "format", "--language-version=3.6", str(PACKAGE / "lib")], check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify regenerated files without changing the checkout")
    args = parser.parse_args()
    if args.check:
        original = PACKAGE
        with TemporaryDirectory(prefix="coolicons-flutter-") as temporary:
            PACKAGE = Path(temporary)
            (PACKAGE / "tool").mkdir()
            for relative in ("pubspec.yaml", "tool/codepoints.json"):
                shutil.copyfile(original / relative, PACKAGE / relative)
            main()
            changed = [str(file.relative_to(PACKAGE)) for file in PACKAGE.rglob("*") if file.is_file()
                       and (not (original / file.relative_to(PACKAGE)).exists()
                            or file.read_bytes() != (original / file.relative_to(PACKAGE)).read_bytes())]
            if changed:
                parser.exit(1, "Regeneration differs: " + ", ".join(changed) + "\n")
            print("All generated files are up to date")
    else:
        main()

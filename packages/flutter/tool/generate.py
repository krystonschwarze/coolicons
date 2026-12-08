#!/usr/bin/env python3
"""Generate monochrome Fill fonts and Dart constants from the checked-in SVGs.

Install the pinned dependencies in requirements.txt before running.
The codepoint registry is append-only: never reassign or remove entries.
"""
import json
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path

ROOT = Path(__file__).resolve().parents[3]
PACKAGE = ROOT / 'packages/flutter'
registry_path = PACKAGE / 'tool/codepoints.json'
registry = json.loads(registry_path.read_text()) if registry_path.exists() else {}
icons = json.loads((ROOT / 'icons/manifest.json').read_text())['icons']
used = set(registry.values())
if len(used) != len(registry) or any(not 0xE000 <= code <= 0xF8FF for code in used):
    raise ValueError('Invalid or duplicate codepoints in registry')
next_code = max(used, default=0xE000) + (1 if used else 0)
for icon in icons:
    if icon['name'] not in registry:
        while next_code in used:
            next_code += 1
        if next_code > 0xF8FF:
            raise ValueError('Private Use Area exhausted')
        registry[icon['name']] = next_code
        used.add(next_code)
registry_path.write_text(json.dumps(registry, indent=2, sort_keys=True) + '\n')

def dart_name(name):
    parts = name.split('-')
    return parts[0] + ''.join(part[:1].upper() + part[1:] for part in parts[1:]) + 'Icon'

names = [dart_name(icon['name']) for icon in icons]
if len(names) != len(set(names)):
    raise ValueError('Dart identifier collision')

for radius in ('sharp', 'regular', 'round'):
    family = 'CooliconsFill' + radius.title()
    order = ['.notdef'] + [icon['name'] for icon in icons]
    glyphs = {}
    for name in order:
        pen = TTGlyphPen(None)
        if name != '.notdef':
            svg = ET.parse(ROOT / 'icons/svg/fill' / radius / (name + '.svg')).getroot()
            for path in svg:
                if path.tag != '{http://www.w3.org/2000/svg}path' or path.get('fill') != 'currentColor':
                    raise ValueError(f'Unsupported SVG in {name}: {ET.tostring(path)}')
                # SVG has its origin at the top; fonts have it at the baseline.
                transform = TransformPen(Cu2QuPen(pen, 1, reverse_direction=True), (1000/24, 0, 0, -1000/24, 0, 1000))
                parse_path(path.attrib['d'], transform)
        glyphs[name] = pen.glyph()
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap({registry[icon['name']]: icon['name'] for icon in icons})
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({name: (1000, 0) for name in order})
    fb.setupHorizontalHeader(ascent=1000, descent=0)
    fb.setupNameTable({'familyName': family, 'styleName': 'Regular', 'uniqueFontIdentifier': family, 'fullName': family, 'psName': family})
    fb.setupOS2(sTypoAscender=1000, sTypoDescender=0, usWinAscent=1000, usWinDescent=0)
    fb.setupPost()
    fb.setupMaxp()
    fb.font['head'].created = fb.font['head'].modified = 2082844800
    fb.font.recalcTimestamp = False
    fb.save(PACKAGE / 'fonts' / (family + '.ttf'))
    lines = ["import 'package:flutter/widgets.dart';", '', '/// Coolicons Fill icons with ' + radius + ' corners.', 'abstract final class CooliconsFill' + radius.title() + ' {', "  static const _family = '" + family + "';", "  static const _package = 'coolicons_flutter';", '']
    for icon, identifier in zip(icons, names):
        lines += ['  /// ' + icon['name'] + '.', '  static const ' + identifier + ' = IconData(0x' + format(registry[icon['name']], 'x') + ', fontFamily: _family, fontPackage: _package);']
    lines += ['}', '']
    (PACKAGE / 'lib' / ('coolicons_fill_' + radius + '.dart')).write_text('\n'.join(lines))

subprocess.run(['dart', 'format', str(PACKAGE / 'lib')], check=True)

"""Verify every mapped layer and compare decoded font outlines to source SVGs.

Both shapes use the independent resvg renderer, isolating contour fidelity from
platform text rasterization. No source path normalization is shared with the
font generator by this test.
"""
from io import BytesIO
import json
from pathlib import Path
import unittest
import xml.etree.ElementTree as ET

from fontTools.misc.roundTools import otRound
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageChops, ImageStat
import resvg_py

PACKAGE = Path(__file__).resolve().parents[1]
ROOT = PACKAGE.parents[1]
SVG = '<svg width="384" height="384" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">{}</svg>'


def raster(element):
    png = resvg_py.svg_to_bytes(SVG.format(element), background='#ffffff', skip_system_fonts=True)
    return Image.open(BytesIO(png)).convert('L')


class FontCoverageTest(unittest.TestCase):
    def test_every_svg_layer_has_faithful_contours_and_correct_metrics(self):
        manifest = json.loads((ROOT / 'icons/manifest.json').read_text())
        registry = json.loads((PACKAGE / 'tool/codepoints.json').read_text())
        self.assertEqual(len(set(registry.values())), len(registry))
        checked = set()
        total = 0
        worst = (0, '')
        for style in manifest['styles']:
            for radius in manifest['radii']:
                family = 'Coolicons' + style.title() + radius.title()
                with TTFont(PACKAGE / 'fonts' / f'{family}.otf') as font:
                    cmap = font.getBestCmap()
                    glyphset = font.getGlyphSet()
                    expected = set()
                    self.assertEqual(font['head'].unitsPerEm, 2400)
                    self.assertEqual(font['hhea'].ascent, 2400)
                    self.assertEqual(font['hhea'].descent, 0)
                    self.assertEqual(font['CFF '].cff.topDictIndex[0].FontBBox, [0, 0, 2400, 2400])
                    self.assertEqual(font['OS/2'].fsType, 0)
                    for icon in manifest['icons']:
                        svg = ET.parse(ROOT / 'icons/svg' / style / radius / f"{icon['name']}.svg").getroot()
                        for index, element in enumerate(svg):
                            with self.subTest(style=style, radius=radius, name=icon['name'], layer=index):
                                total += 1
                                code = registry[icon['name']]
                                if index:
                                    code = 0xF0000 + code - 0xE000
                                expected.add(code)
                                self.assertIn(code, cmap)
                                name = cmap[code]
                                glyph = glyphset[name]
                                bounds = font['CFF '].cff.topDictIndex[0].CharStrings[name].calcBounds(None)
                                self.assertIsNotNone(bounds)
                                self.assertEqual(font['hmtx'][name][0], 2400)
                                self.assertLessEqual(abs(font['hmtx'][name][1] - otRound(bounds[0])), 1)
                                if icon.get('aliasOf'):
                                    alias_code = registry[icon['aliasOf']]
                                    if index:
                                        alias_code = 0xF0000 + alias_code - 0xE000
                                    self.assertEqual(cmap[code], cmap[alias_code])
                                key = (name, element.attrib['d'], 'stroke' in element.attrib)
                                if key in checked:
                                    continue
                                source = ET.Element('path', {
                                    key: value.replace('currentColor', '#000000')
                                    for key, value in element.attrib.items() if not key.endswith('-opacity')
                                })
                                pen = SVGPathPen(None)
                                glyph.draw(TransformPen(pen, (0.01, 0, 0, -0.01, 0, 24)))
                                before = raster(ET.tostring(source, encoding='unicode'))
                                after = raster(f'<path d="{pen.getCommands()}" fill="#000000"/>')
                                error = ImageStat.Stat(ImageChops.difference(before, after)).mean[0] / 255
                                if error > worst[0]:
                                    worst = (error, f"{style}/{radius}/{icon['name']}/{index}")
                                if error >= 0.003:
                                    directory = PACKAGE / 'build/outline-failures'
                                    directory.mkdir(parents=True, exist_ok=True)
                                    prefix = f"{style}-{radius}-{icon['name']}-{index}"
                                    before.save(directory / f'{prefix}-svg.png')
                                    after.save(directory / f'{prefix}-font-outline.png')
                                self.assertLess(error, 0.003, 'Decoded outline differs from source by more than 0.3%')
                                checked.add(key)
                    self.assertEqual(set(cmap), expected)
        expected_total = sum(len(ET.parse(path).getroot()) for path in (ROOT / 'icons/svg').glob('*/*/*.svg'))
        self.assertEqual(total, expected_total)
        print(f"Validated {total} mapped layers; {len(checked)} unique outlines. Worst resvg error: {worst[0]:.5%} ({worst[1]})")


if __name__ == '__main__':
    unittest.main()

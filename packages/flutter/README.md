# Coolicons for Flutter

All 1,918 source icon names, including aliases, in **Line, Duocolor, Duotone, Fill and Bulk**, each with **Sharp, Regular and Round** corners. Every icon has all 15 combinations.

This package renders bundled OpenType icon fonts. Each SVG path becomes its own glyph; the widget paints the glyphs in source order, preserving secondary colors and opacity. SVG parsing and network access are not required at runtime.

## Installation

Before the first release, use the local installation below. Once the maintainer publishes version 5.5.0 on pub.dev, install the hosted package from your app directory:

```sh
flutter pub add coolicons_iconfont:^5.5.0
```

### Local installation

Development is currently local; this package has not been published on pub.dev. Add the package directory to your app:

```yaml
dependencies:
  coolicons_iconfont:
    path: /absolute/path/to/coolicons/packages/flutter
```

Requires Flutter 3.27 or newer and Dart 3.6 or newer. Validation currently uses Flutter 3.44.4.

Run the following command from your Flutter app directory after updating `pubspec.yaml`:

```sh
flutter pub get
```

Fonts are registered by the package; no manual font configuration is needed in your app.

## Use

```dart
import 'package:coolicons_iconfont/coolicons_iconfont.dart';
import 'package:flutter/material.dart';

const CooliconsIcon(
  Coolicons.houseIcon,
  variant: CooliconsVariant.duotone,
  radius: CooliconsRadius.round,
  size: 32,
  color: Colors.teal,
  secondaryColor: Colors.orange,
  secondaryOpacity: 0.3,
  semanticLabel: 'Home',
);
```

Change any property when rebuilding the widget. Each icon can use its own style, radius, size and colors, independently of neighboring icons.

| Property | Default | Behavior |
| --- | --- | --- |
| Positional `icon` | Required | A constant such as `Coolicons.calendarEventIcon` |
| `variant` | `CooliconsVariant.line` | `line`, `duocolor`, `duotone`, `fill`, `bulk` |
| `radius` | `CooliconsRadius.regular` | `sharp`, `regular`, `round` |
| `size` | `IconTheme.size`, then `24` | Square size in logical pixels; scales the entire drawing |
| `color` | `IconTheme.color`, then black | Primary color; also the secondary color when no override is given |
| `secondaryColor` | Primary color | Color of source paths marked as secondary |
| `secondaryOpacity` | Source opacity | `0.4` for Duocolor and Bulk; `0.2` for Duotone |
| `semanticLabel` | None | One accessible label; individual glyph characters are hidden |

When a parent imposes a larger icon slot (for example a text-field prefix or a fixed-size button), the drawing keeps its requested size and is centered within that slot.

`IconTheme.opacity` multiplies each path's alpha once. `secondaryOpacity` changes only secondary paths; Line, Fill and icons without a secondary path ignore it. The source 2 px stroke is baked into the fonts and scales with `size`; there is no independent `strokeWidth` property. Text scaling, bold text and RTL direction do not distort or mirror the drawings.

An icon font and an SVG renderer can smooth edge pixels differently, particularly at small sizes. The fonts preserve the vector geometry and layered paints; raster output is not promised to be pixel-identical across renderers or devices.

## Names and lookup

Every source filename has a lower camel case constant with an `Icon` suffix: `calendar-event` becomes `Coolicons.calendarEventIcon`. Aliases retain their original source names and drawing.

```dart
// Import the complete catalog only when lookup is needed.
import 'package:coolicons_iconfont/dynamic.dart';

final icon = CooliconsIcon(
  CooliconsCatalog.lookup('calendar-event'),
  variant: CooliconsVariant.bulk,
  radius: CooliconsRadius.sharp,
  size: 40,
);

final names = CooliconsCatalog.byName.keys;
final category = CooliconsCatalog.byName['calendar-event']!.category;
```

Unknown names throw `ArgumentError`. Name lookup and catalog browsing retain all icon definitions. Prefer direct constants when icons are known in advance. All glyph references are constant `IconData`, allowing Flutter's release font subsetting. An icon definition retains its variants so switching style at runtime continues to work.

`CooliconsFillSharp`, `CooliconsFillRegular` and `CooliconsFillRound` remain available for monochrome use with Flutter's built-in `Icon` widget.

Custom font collections can construct `CooliconsIconData`, `CooliconsGlyph` and `CooliconsLayer` using their own registered `IconData`. Supply 15 glyph groups in style-major, then radius order. Layers are painted in list order; `secondary` determines which customization properties apply.

Import `coolicons_iconfont.dart` for direct constants. Import `dynamic.dart` to access `CooliconsCatalog`; that entry point retains the full catalog.

## Interactive example

The [example](https://github.com/krystonschwarze/coolicons/tree/main/packages/flutter/example) browses the entire catalog and provides style, corner, size and secondary paint controls:

```sh
cd packages/flutter/example
flutter run -d chrome
```

## Generate and verify

From the repository root, use Python 3.10 or newer and the Flutter SDK:

```sh
python3 -m venv /tmp/coolicons-fonts
/tmp/coolicons-fonts/bin/python -m pip install -r packages/flutter/tool/requirements.txt
/tmp/coolicons-fonts/bin/python packages/flutter/tool/generate.py
/tmp/coolicons-fonts/bin/python packages/flutter/tool/generate.py --check
/tmp/coolicons-fonts/bin/python packages/flutter/tool/test_fonts.py
cd packages/flutter
flutter pub get
flutter analyze
flutter test
```

The generator checks the SVG fingerprints in the manifest, expands source strokes at 100 times the design resolution with round caps and joins, and writes compressed CFF OpenType fonts with fractional outline coordinates. Stroke outlines are normalized for font rasterizers, and every normalization is checked against the original SVG with an independent renderer before the glyph is accepted. Filled paths preserve their original winding. The original source paint order and opacity are recorded in generated Dart constants.

`tool/codepoints.json` is append-only. Never reassign existing codepoints, including those belonging to removed icons. First layers retain the original registry; second layers use supplementary Private Use Area codepoints. Fonts include the source copyright and MIT license metadata.

`--check` regenerates into a temporary directory and compares outputs without modifying the checkout. The Python verification checks every mapped layer and compares decoded font outlines against source SVGs using an independent renderer. Flutter tests cover the public properties, source manifest and SVG rendering comparisons. For a raster comparison of the entire catalog, run:

```sh
COOLICONS_FULL_VISUAL=1 flutter test test/source_parity_test.dart
```

Sample previews and failed raster comparisons are written to `build/visual/`. Exact outline checks and raster comparisons use separate tolerances because font rasterization and SVG edge smoothing differ.

Maintainers: see the [release guide](https://github.com/krystonschwarze/coolicons/blob/main/packages/flutter/RELEASING.md) for validation, account setup and manual publication. The npm publisher does not publish this package. Generation and source verification require the full repository checkout; these tools are not shipped in the pub.dev archive.

MIT © Kryston Schwarze. See [LICENSE](LICENSE). Brand names and logos remain the property of their respective owners.

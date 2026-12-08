# Coolicons for Flutter

Use the Coolicons Fill style in Flutter with sharp, regular, or round corners. Each icon is a constant `IconData`, so Flutter can tree-shake unused glyphs in release builds.

This package currently covers the monochrome **Fill** style only. Line, Duocolor, Duotone, and Bulk are not included. Multi-layer opacity cannot be represented by a conventional monochrome icon font.

## Use

Add this package to your Flutter app. Until a package is published on pub.dev, it can be used from a Git checkout:

```yaml
dependencies:
  coolicons_flutter:
    git:
      url: https://github.com/krystonschwarze/coolicons.git
      path: packages/flutter
      ref: <commit-containing-flutter-package>
```

```dart
import 'package:coolicons_flutter/coolicons_flutter.dart';

Icon(CooliconsFillRegular.houseIcon, size: 24);
Icon(CooliconsFillRound.houseIcon, color: Colors.blue);
Icon(CooliconsFillSharp.houseIcon);
```

Names follow the SVG filenames in lower camel case with an `Icon` suffix. The icons inherit the color and size of Flutter's `Icon` widget.

## Generate

From the repository root, install the pinned Python dependencies in a virtual environment and run:

```sh
python3 -m pip install -r packages/flutter/tool/requirements.txt
python3 packages/flutter/tool/generate.py
```

The generator reads the manifest and Fill SVGs. `tool/codepoints.json` is an append-only registry: existing codepoints, including those of removed icons, must never be reassigned. Commit the regenerated fonts and Dart files alongside the registry.

MIT © Kryston Schwarze. See [LICENSE](LICENSE). Brand names and logos remain the property of their respective owners.

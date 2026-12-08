import 'dart:io';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:coolicons_iconfont/dynamic.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:flutter_test/flutter_test.dart';

// The SVG renderer is test-only. Production rendering uses the bundled fonts.
// COOLICONS_FULL_VISUAL=1 compares the entire source catalog at 48 px.
const _sample = [
  'house',
  'calendar-event',
  'folder',
  'butterfly',
  'github',
  'behance',
  'shield-off',
  'circle-progress-half',
  'arrow-u-turn-up-left',
  'font',
  'circle',
  'square',
  'check',
  'minus',
  'database-sync-corner',
  'heart',
];

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    for (final variant in CooliconsVariant.values) {
      for (final radius in CooliconsRadius.values) {
        final family = Coolicons.houseIcon
            .glyph(variant: variant, radius: radius)
            .layers
            .first
            .icon
            .fontFamily!;
        final data = File('fonts/$family.otf').readAsBytesSync();
        await (FontLoader('packages/coolicons_iconfont/$family')
              ..addFont(Future.value(ByteData.sublistView(data))))
            .load();
      }
    }
  });

  final full = Platform.environment['COOLICONS_FULL_VISUAL'] == '1';
  final names = full ? CooliconsCatalog.byName.keys.toList() : _sample;
  for (final variant in CooliconsVariant.values) {
    for (final radius in CooliconsRadius.values) {
      testWidgets(
          '${variant.name}/${radius.name} matches original SVG geometry',
          (tester) async {
        var worst = 0.0;
        String worstName = '';
        for (final size in full ? [48] : [24, 48, 96]) {
          for (var start = 0; start < names.length; start += 64) {
            final batch =
                names.sublist(start, math.min(start + 64, names.length));
            final expected = await _capture(
                tester, batch, size, variant, radius,
                reference: true);
            final actual = await _capture(tester, batch, size, variant, radius,
                reference: false);
            for (var i = 0; i < batch.length; i++) {
              final error = _error(expected, actual, i, size);
              if (error > worst) {
                worst = error;
                worstName = '${batch[i]}@$size';
              }
              // Native font and SVG rasterizers use different edge smoothing.
              // Exact outline fidelity is checked separately by tool/test_fonts.py.
              if (error > 0.08) {
                final prefix =
                    'build/visual/${variant.name}-${radius.name}-${batch[i]}-$size';
                await tester.runAsync(() => expected.save('$prefix-svg.png'));
                await tester.runAsync(() => actual.save('$prefix-font.png'));
                fail(
                    '${batch[i]} at $size px: ${(error * 100).toStringAsFixed(3)}% RGB error; see $prefix-*.png');
              }
            }
            // Keep a human-readable pair for manual inspection.
            if (variant == CooliconsVariant.duotone &&
                radius == CooliconsRadius.round &&
                size == 48 &&
                start == 0) {
              await tester.runAsync(
                  () => expected.save('build/visual/preview-svg.png'));
              await tester
                  .runAsync(() => actual.save('build/visual/preview-font.png'));
            }
          }
        }
        // ignore: avoid_print
        print(
            '${variant.name}/${radius.name}: worst ${(100 * worst).toStringAsFixed(3)}% RGB error ($worstName)');
      }, timeout: const Timeout(Duration(minutes: 10)));
    }
  }

  testWidgets('custom colors, alpha, opacity, and theme match the SVG layers',
      (tester) async {
    for (final variant in CooliconsVariant.values) {
      final names = ['calendar-event', 'folder', 'house', 'heart'];
      final expected = await _capture(
          tester, names, 96, variant, CooliconsRadius.regular,
          reference: true, custom: true);
      final actual = await _capture(
          tester, names, 96, variant, CooliconsRadius.regular,
          reference: false, custom: true);
      for (var i = 0; i < names.length; i++) {
        expect(_error(expected, actual, i, 96), lessThan(0.01),
            reason: '${variant.name}/${names[i]} custom paint');
      }
    }
  });
}

class _Raster {
  _Raster(this.width, this.height, this.rgba);
  final int width;
  final int height;
  final Uint8List rgba;

  Future<void> save(String path) async {
    final completer = ui.ImmutableBuffer.fromUint8List(rgba);
    final buffer = await completer;
    final descriptor = ui.ImageDescriptor.raw(buffer,
        width: width, height: height, pixelFormat: ui.PixelFormat.rgba8888);
    final codec = await descriptor.instantiateCodec();
    final frame = await codec.getNextFrame();
    final bytes = await frame.image.toByteData(format: ui.ImageByteFormat.png);
    final file = File(path)..parent.createSync(recursive: true);
    file.writeAsBytesSync(bytes!.buffer.asUint8List());
    frame.image.dispose();
    codec.dispose();
    descriptor.dispose();
    buffer.dispose();
  }
}

Future<_Raster> _capture(WidgetTester tester, List<String> names, int size,
    CooliconsVariant variant, CooliconsRadius radius,
    {required bool reference, bool custom = false}) async {
  const columns = 8;
  final rows = (names.length / columns).ceil();
  tester.view.resetPhysicalSize();
  tester.view.physicalSize =
      Size((columns * size).toDouble(), (rows * size).toDouble());
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
  final key = GlobalKey();
  await tester.pumpWidget(Directionality(
    textDirection: TextDirection.ltr,
    child: RepaintBoundary(
      key: key,
      child: ColoredBox(
        color: const Color(0xFFFFFFFF),
        child: Wrap(children: [
          for (final name in names)
            SizedBox.square(
                dimension: size.toDouble(),
                child: reference
                    ? SvgPicture.string(_svg(name, variant, radius, custom))
                    : IconTheme(
                        data: IconThemeData(opacity: custom ? 0.7 : 1),
                        child: CooliconsIcon(
                          CooliconsCatalog.byName[name]!,
                          variant: variant,
                          radius: radius,
                          size: size.toDouble(),
                          color: custom
                              ? const Color(0xB0225588)
                              : const Color(0xFF000000),
                          secondaryColor:
                              custom ? const Color(0xCCDC4520) : null,
                          secondaryOpacity: custom ? 0.65 : null,
                        ),
                      )),
        ]),
      ),
    ),
  ));
  await tester.pumpAndSettle();
  return (await tester.runAsync(() async {
    final boundary =
        key.currentContext!.findRenderObject()! as RenderRepaintBoundary;
    final image = await boundary.toImage();
    final bytes = await image.toByteData(format: ui.ImageByteFormat.rawRgba);
    final result =
        _Raster(image.width, image.height, bytes!.buffer.asUint8List());
    image.dispose();
    return result;
  }))!;
}

String _svg(String name, CooliconsVariant variant, CooliconsRadius radius,
    bool custom) {
  final source =
      File('../../icons/svg/${variant.name}/${radius.name}/$name.svg')
          .readAsStringSync();
  if (!custom) return source.replaceAll('currentColor', '#000000');
  return source.replaceAllMapped(RegExp(r'<path[^>]+/>'), (match) {
    var path = match[0]!;
    final secondary = path.contains('-opacity=');
    final stroke = path.contains('stroke=');
    const primary = Color(0xB0225588);
    const accent = Color(0xCCDC4520);
    final color = secondary ? accent : primary;
    final opacity = color.a * 0.7 * (secondary ? 0.65 : 1);
    final hex = color.toARGB32().toRadixString(16).padLeft(8, '0').substring(2);
    path = path.replaceAll(RegExp(r' (?:fill|stroke)-opacity="[^"]*"'), '');
    return path.replaceAll('currentColor', '#$hex').replaceFirst(
        '/>', ' ${stroke ? 'stroke' : 'fill'}-opacity="$opacity"/>');
  });
}

double _error(_Raster expected, _Raster actual, int index, int size) {
  expect(actual.width, expected.width);
  expect(actual.height, expected.height);
  const columns = 8;
  final left = (index % columns) * size;
  final top = (index ~/ columns) * size;
  var sum = 0;
  for (var y = top; y < top + size; y++) {
    for (var x = left; x < left + size; x++) {
      final offset = (y * expected.width + x) * 4;
      for (var channel = 0; channel < 3; channel++) {
        sum += (expected.rgba[offset + channel] - actual.rgba[offset + channel])
            .abs();
      }
    }
  }
  return sum / (size * size * 3 * 255);
}

import 'dart:convert';
import 'dart:io';

import 'package:coolicons_iconfont/dynamic.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('catalog covers the source manifest and every style/radius', () {
    final manifest =
        jsonDecode(File('../../icons/manifest.json').readAsStringSync())
            as Map<String, dynamic>;
    final source = manifest['icons'] as List<dynamic>;
    expect(CooliconsCatalog.byName.keys,
        source.map((dynamic icon) => icon['name']));
    for (final dynamic entry in source) {
      final icon = CooliconsCatalog.byName[entry['name']]!;
      expect(icon.category, entry['category']);
      expect(icon.glyphs, hasLength(15));
      for (final variant in CooliconsVariant.values) {
        for (final radius in CooliconsRadius.values) {
          final glyph = icon.glyph(variant: variant, radius: radius);
          expect(glyph.layers.length, inInclusiveRange(1, 2));
          for (final layer in glyph.layers) {
            expect(layer.icon.fontPackage, 'coolicons_iconfont');
            expect(layer.icon.fontFamily!.toLowerCase(),
                'coolicons${variant.name}${radius.name}');
          }
        }
      }
    }
  });

  test('variants share a codepoint and specify their own font', () {
    expect(CooliconsFillSharp.houseIcon.codePoint,
        CooliconsFillRegular.houseIcon.codePoint);
    expect(CooliconsFillRound.houseIcon.codePoint,
        CooliconsFillRegular.houseIcon.codePoint);
    expect(CooliconsFillRegular.houseIcon.fontFamily, 'CooliconsFillRegular');
    expect(CooliconsFillRegular.houseIcon.fontPackage, 'coolicons_iconfont');
  });

  testWidgets('icons build in all three radii', (tester) async {
    await tester.pumpWidget(const Directionality(
      textDirection: TextDirection.ltr,
      child: Row(children: [
        Icon(CooliconsFillSharp.houseIcon),
        Icon(CooliconsFillRegular.houseIcon),
        Icon(CooliconsFillRound.houseIcon),
      ]),
    ));
    expect(find.byType(Icon), findsNWidgets(3));
    expect(tester.takeException(), isNull);
  });

  testWidgets('props change the style, corners, size and secondary paint',
      (tester) async {
    Future<void> pump(CooliconsVariant variant, CooliconsRadius radius) =>
        tester.pumpWidget(Directionality(
          textDirection: TextDirection.ltr,
          child: Center(
              child: CooliconsIcon(
            Coolicons.calendarEventIcon,
            variant: variant,
            radius: radius,
            size: 37,
            color: const Color(0xFF112233),
            secondaryColor: const Color(0x80445566),
            secondaryOpacity: 0.5,
          )),
        ));
    await pump(CooliconsVariant.duotone, CooliconsRadius.round);
    expect(tester.getSize(find.byType(CooliconsIcon)), const Size(37, 37));
    var spans = tester
        .widgetList<RichText>(find.byType(RichText))
        .map((text) => text.text as TextSpan)
        .toList();
    expect(spans, hasLength(2));
    expect(spans.first.style!.fontFamily,
        'packages/coolicons_iconfont/CooliconsDuotoneRound');
    expect(spans.first.style!.color, const Color(0x40445566));
    expect(spans.last.style!.color, const Color(0xFF112233));
    await pump(CooliconsVariant.fill, CooliconsRadius.sharp);
    spans = tester
        .widgetList<RichText>(find.byType(RichText))
        .map((text) => text.text as TextSpan)
        .toList();
    expect(spans, hasLength(1));
    expect(spans.single.style!.fontFamily,
        'packages/coolicons_iconfont/CooliconsFillSharp');
    expect(spans.single.style!.color, const Color(0xFF112233));
  });

  testWidgets('inherits IconTheme without text scaling or synthetic bold',
      (tester) async {
    await tester.pumpWidget(const Directionality(
      textDirection: TextDirection.rtl,
      child: MediaQuery(
        data: MediaQueryData(textScaler: TextScaler.linear(3)),
        child: IconTheme(
          data: IconThemeData(size: 32, color: Color(0x804488CC), opacity: 0.5),
          child: Center(child: CooliconsIcon(Coolicons.houseIcon)),
        ),
      ),
    ));
    expect(tester.getSize(find.byType(CooliconsIcon)), const Size(32, 32));
    final text = tester.widget<RichText>(find.byType(RichText));
    expect(text.textScaler, TextScaler.noScaling);
    expect(text.textDirection, TextDirection.ltr);
    expect(text.text.style!.color, const Color(0x404488CC));
    expect(text.text.style!.inherit, false);
  });

  testWidgets('exposes a single accessible label and hides decorative glyphs',
      (tester) async {
    final semantics = tester.ensureSemantics();
    await tester.pumpWidget(const Directionality(
      textDirection: TextDirection.ltr,
      child: CooliconsIcon(Coolicons.houseIcon,
          variant: CooliconsVariant.bulk, semanticLabel: 'Home'),
    ));
    expect(find.bySemanticsLabel('Home'), findsOneWidget);
    expect(
        find.text(
            String.fromCharCode(CooliconsFillRegular.houseIcon.codePoint)),
        findsNothing);
    semantics.dispose();
  });

  test('name lookup accepts aliases and rejects unknown names', () {
    expect(
        CooliconsCatalog.lookup('case-sensitive'), Coolicons.caseSensitiveIcon);
    for (final variant in CooliconsVariant.values) {
      for (final radius in CooliconsRadius.values) {
        final alias =
            Coolicons.caseSensitiveIcon.glyph(variant: variant, radius: radius);
        final target =
            Coolicons.fontIcon.glyph(variant: variant, radius: radius);
        expect(alias.layers.map((layer) => layer.secondary),
            target.layers.map((layer) => layer.secondary));
      }
    }
    expect(() => CooliconsCatalog.lookup('not-an-icon'), throwsArgumentError);
    expect(() => CooliconsIcon(Coolicons.houseIcon, size: -1),
        throwsAssertionError);
    expect(() => CooliconsIcon(Coolicons.houseIcon, size: double.nan),
        throwsAssertionError);
    expect(() => CooliconsIcon(Coolicons.houseIcon, secondaryOpacity: 1.1),
        throwsAssertionError);
  });
}

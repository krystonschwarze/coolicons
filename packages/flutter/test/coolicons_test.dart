import 'package:coolicons_flutter/coolicons_flutter.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('variants share a codepoint and specify their own font', () {
    expect(CooliconsFillSharp.houseIcon.codePoint,
        CooliconsFillRegular.houseIcon.codePoint);
    expect(CooliconsFillRound.houseIcon.codePoint,
        CooliconsFillRegular.houseIcon.codePoint);
    expect(CooliconsFillRegular.houseIcon.fontFamily, 'CooliconsFillRegular');
    expect(CooliconsFillRegular.houseIcon.fontPackage, 'coolicons_flutter');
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
}

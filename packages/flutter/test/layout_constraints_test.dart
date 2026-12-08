import 'package:coolicons_iconfont/coolicons_iconfont.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  for (final variant in [
    CooliconsVariant.line,
    CooliconsVariant.fill,
    CooliconsVariant.duotone,
  ]) {
    testWidgets('${variant.name} stays centered inside a larger icon slot',
        (tester) async {
      const slot = Key('icon-slot');
      await tester.pumpWidget(Directionality(
        textDirection: TextDirection.ltr,
        child: Center(
          child: SizedBox(
            key: slot,
            width: 56,
            height: 48,
            child: CooliconsIcon(
              Coolicons.calendarEventIcon,
              variant: variant,
              size: 20,
            ),
          ),
        ),
      ));
      final expectedCenter = tester.getCenter(find.byKey(slot));
      for (final layer in find.byType(RichText).evaluate()) {
        final finder = find.byWidget(layer.widget);
        expect(tester.getSize(finder), const Size(20, 20));
        expect(tester.getCenter(finder), expectedCenter);
      }
    });
  }
}

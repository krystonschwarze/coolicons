import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import 'icon_data.dart';

/// Renders a Coolicons icon using the original SVG layer order and opacity.
///
/// Size and primary color inherit from [IconTheme]. Text scaling, text styling,
/// and reading direction do not distort or mirror the original drawing.
class CooliconsIcon extends StatelessWidget {
  const CooliconsIcon(
    this.icon, {
    super.key,
    this.variant = CooliconsVariant.line,
    this.radius = CooliconsRadius.regular,
    this.size,
    this.color,
    this.secondaryColor,
    this.secondaryOpacity,
    this.semanticLabel,
  })  : assert(size == null || (size >= 0 && size < double.infinity)),
        assert(secondaryOpacity == null ||
            (secondaryOpacity >= 0 && secondaryOpacity <= 1));

  final CooliconsIconData icon;
  final CooliconsVariant variant;
  final CooliconsRadius radius;
  final double? size;
  final Color? color;
  final Color? secondaryColor;
  final double? secondaryOpacity;
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final theme = IconTheme.of(context);
    final resolvedSize = size ?? theme.size ?? 24;
    final primary = color ?? theme.color ?? const Color(0xFF000000);
    final opacity = theme.opacity ?? 1;
    final layers = icon.glyph(variant: variant, radius: radius).layers;
    assert(layers.isNotEmpty, 'An icon must contain at least one layer');

    return Semantics(
      label: semanticLabel,
      image: semanticLabel != null && semanticLabel!.isNotEmpty,
      child: ExcludeSemantics(
        // Icon slots (input prefixes, buttons) can force a larger size than
        // the glyph. Loosen those constraints and center the requested square.
        child: Center(
          widthFactor: 1,
          heightFactor: 1,
          child: SizedBox.square(
            dimension: resolvedSize,
            child: Stack(
              fit: StackFit.expand,
              clipBehavior: Clip.none,
              children: [
                for (final layer in layers)
                  RichText(
                    textDirection: TextDirection.ltr,
                    textAlign: TextAlign.center,
                    textScaler: TextScaler.noScaling,
                    overflow: TextOverflow.visible,
                    text: TextSpan(
                      text: String.fromCharCode(layer.icon.codePoint),
                      style: TextStyle(
                        inherit: false,
                        fontSize: resolvedSize,
                        fontFamily: layer.icon.fontFamily,
                        package: layer.icon.fontPackage,
                        fontFamilyFallback: layer.icon.fontFamilyFallback,
                        height: 1,
                        leadingDistribution: TextLeadingDistribution.even,
                        color: _paint(
                          layer.secondary ? secondaryColor ?? primary : primary,
                          opacity *
                              (layer.secondary
                                  ? secondaryOpacity ?? layer.opacity
                                  : layer.opacity),
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  static Color _paint(Color color, double opacity) =>
      color.withValues(alpha: color.a * opacity);

  @override
  void debugFillProperties(DiagnosticPropertiesBuilder properties) {
    super.debugFillProperties(properties);
    properties
      ..add(StringProperty('icon', icon.name))
      ..add(EnumProperty('variant', variant))
      ..add(EnumProperty('radius', radius))
      ..add(DoubleProperty('size', size, defaultValue: null));
  }
}

import 'package:flutter/widgets.dart';

/// Drawing style, in the same order as the source manifest.
enum CooliconsVariant { line, duocolor, duotone, fill, bulk }

/// Corner treatment, independent of the drawing style.
enum CooliconsRadius { sharp, regular, round }

/// A glyph and the paint applied to its original SVG path.
@immutable
class CooliconsLayer {
  const CooliconsLayer(
    this.icon, {
    this.secondary = false,
    this.opacity = 1,
  }) : assert(opacity >= 0 && opacity <= 1);

  final IconData icon;
  final bool secondary;
  final double opacity;
}

/// Ordered layers for one style and radius. Later layers paint on top.
@immutable
class CooliconsGlyph {
  const CooliconsGlyph(this.layers);

  final List<CooliconsLayer> layers;
}

/// One icon with all 15 style/radius combinations.
///
/// Custom font collections can supply their own constant data. [glyphs] uses
/// style-major order: each [CooliconsVariant], then each [CooliconsRadius].
@immutable
class CooliconsIconData {
  const CooliconsIconData({
    required this.name,
    required this.glyphs,
    this.category = '',
  });

  final String name;
  final String category;
  final List<CooliconsGlyph> glyphs;

  CooliconsGlyph glyph({
    CooliconsVariant variant = CooliconsVariant.line,
    CooliconsRadius radius = CooliconsRadius.regular,
  }) {
    assert(glyphs.length == 15, 'Expected all 15 style/radius combinations');
    return glyphs[variant.index * CooliconsRadius.values.length + radius.index];
  }
}

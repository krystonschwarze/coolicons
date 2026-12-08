import 'package:coolicons_iconfont/dynamic.dart';
import 'package:flutter/material.dart';

void main() => runApp(const CooliconsGallery());

class CooliconsGallery extends StatelessWidget {
  const CooliconsGallery({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Coolicons for Flutter',
        theme: ThemeData(colorSchemeSeed: const Color(0xFF245C4B)),
        home: const _Gallery(),
      );
}

class _Gallery extends StatefulWidget {
  const _Gallery();

  @override
  State<_Gallery> createState() => _GalleryState();
}

class _GalleryState extends State<_Gallery> {
  CooliconsVariant _variant = CooliconsVariant.line;
  CooliconsRadius _radius = CooliconsRadius.regular;
  double _size = 32;
  double _opacity = 0.4;
  bool _customize = false;
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final icons = CooliconsCatalog.byName.values
        .where(
          (icon) =>
              icon.name.contains(_query) ||
              icon.category.toLowerCase().contains(_query),
        )
        .toList();
    return Scaffold(
      appBar: AppBar(title: const Text('Coolicons for Flutter')),
      body: Column(children: [
        Padding(
          padding: const EdgeInsets.all(16),
          child: Column(children: [
            TextField(
              decoration: const InputDecoration(
                  labelText: 'Search icons or categories',
                  prefixIcon: Icon(Icons.search),
                  border: OutlineInputBorder()),
              onChanged: (value) =>
                  setState(() => _query = value.trim().toLowerCase()),
            ),
            const SizedBox(height: 16),
            Wrap(
                spacing: 16,
                runSpacing: 12,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  DropdownButton<CooliconsVariant>(
                    value: _variant,
                    items: [
                      for (final value in CooliconsVariant.values)
                        DropdownMenuItem(value: value, child: Text(value.name))
                    ],
                    onChanged: (value) => setState(() => _variant = value!),
                  ),
                  DropdownButton<CooliconsRadius>(
                    value: _radius,
                    items: [
                      for (final value in CooliconsRadius.values)
                        DropdownMenuItem(value: value, child: Text(value.name))
                    ],
                    onChanged: (value) => setState(() => _radius = value!),
                  ),
                  Text('${_size.round()} px'),
                  SizedBox(
                      width: 180,
                      child: Slider(
                        min: 16,
                        max: 64,
                        divisions: 12,
                        value: _size,
                        label: '${_size.round()} px',
                        onChanged: (value) => setState(() => _size = value),
                      )),
                  Row(mainAxisSize: MainAxisSize.min, children: [
                    Switch(
                        value: _customize,
                        onChanged: (value) =>
                            setState(() => _customize = value)),
                    const Text('Custom secondary paint'),
                  ]),
                  if (_customize)
                    SizedBox(
                        width: 220,
                        child: Row(children: [
                          Text('${(_opacity * 100).round()}%'),
                          Expanded(
                              child: Slider(
                            value: _opacity,
                            divisions: 10,
                            onChanged: (value) =>
                                setState(() => _opacity = value),
                          )),
                        ])),
                  Text('${icons.length} icons'),
                ]),
          ]),
        ),
        Expanded(
            child: icons.isEmpty
                ? const Center(child: Text('No matching icons'))
                : GridView.builder(
                    padding: const EdgeInsets.all(12),
                    gridDelegate:
                        const SliverGridDelegateWithMaxCrossAxisExtent(
                            maxCrossAxisExtent: 160,
                            mainAxisExtent: 132,
                            mainAxisSpacing: 8,
                            crossAxisSpacing: 8),
                    itemCount: icons.length,
                    itemBuilder: (context, index) {
                      final icon = icons[index];
                      return Card(
                          child: Tooltip(
                        message: '${icon.name} · ${icon.category}',
                        child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              CooliconsIcon(icon,
                                  variant: _variant,
                                  radius: _radius,
                                  size: _size,
                                  color: const Color(0xFF245C4B),
                                  secondaryColor: _customize
                                      ? const Color(0xFFC35628)
                                      : null,
                                  secondaryOpacity:
                                      _customize ? _opacity : null,
                                  semanticLabel: icon.name),
                              const SizedBox(height: 12),
                              Padding(
                                  padding:
                                      const EdgeInsets.symmetric(horizontal: 8),
                                  child: Text(icon.name,
                                      maxLines: 2,
                                      overflow: TextOverflow.ellipsis,
                                      textAlign: TextAlign.center)),
                            ]),
                      ));
                    },
                  )),
      ]),
    );
  }
}

# Publishing the Flutter package

This package is published independently of the npm packages. Merging a pull request or creating an existing `v*` tag does not publish it. Run the following steps from a clean checkout of the approved commit on `main`.

## First release

The package is named `coolicons_iconfont` because `coolicons_flutter` is already registered by another account. The pub.dev API returned 404 for `coolicons_iconfont` when checked on 2026-12-08; this is not a reservation. Recheck availability before publishing. Do not publish under the existing package name without its owner's authorization.

Version `5.5.0` deliberately follows the source icon set version. Future Flutter-only fixes can use patch versions independently; record the source icon version in the changelog and avoid reusing any published version.

Use the repository owner's Google account for the first upload. If using a verified publisher, transfer the package to that publisher after the first upload, following the [official publishing guide](https://dart.dev/tools/pub/publishing). No credentials belong in this repository.

## Validate the approved checkout

From the repository root:

```sh
python3 -m venv /tmp/coolicons-fonts
/tmp/coolicons-fonts/bin/python -m pip install -r packages/flutter/tool/requirements.txt
/tmp/coolicons-fonts/bin/python packages/flutter/tool/generate.py --check
/tmp/coolicons-fonts/bin/python packages/flutter/tool/test_fonts.py
cd packages/flutter
flutter pub get
flutter analyze
flutter test
COOLICONS_FULL_VISUAL=1 flutter test test/source_parity_test.dart
flutter pub publish --dry-run
```

CI checks the declared minimum Flutter SDK as well as the pinned validation SDK. Inspect the dry-run file list: it must include `LICENSE`, `CHANGELOG.md`, `README.md`, `pubspec.yaml`, `lib/`, all 15 `.otf` fonts and the example. Repository-only verification tools and tests are excluded because they rely on the monorepo's source SVGs. They must be run from the checkout, not the downloaded package.

Resolve all validation warnings before uploading. Uncommitted-change warnings are expected during PR development but not in the release checkout. Check the package name and version on pub.dev again immediately before upload.

## Upload manually

Only the maintainer performs this step, after approving and merging the change:

```sh
cd packages/flutter
flutter pub publish
```

Review the archive listing and confirm the interactive upload. Authenticate with the intended maintainer account when prompted. Verify the resulting pub.dev package page, install the hosted version in a fresh Flutter app and build that app before announcing the release.

After the first successful upload, remove the unpublished notice from both READMEs and change the root Flutter badge to a pub.dev version badge if desired. Automated publishing can be configured later through pub.dev; the existing npm workflow requires no pub.dev secrets and does not upload this package.

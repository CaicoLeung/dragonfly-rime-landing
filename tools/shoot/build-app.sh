#!/usr/bin/env bash
#
# Build Dragonfly.app for the simulator from a clean snapshot of the app repository,
# without touching any of that repository's checkouts, indexes or worktrees.
#
#   tools/shoot/build-app.sh [--repo PATH] [--ref REF] [--work DIR]
#
#   --repo  the dragonfly-rime clone to read from      (default: ../../dragonfly-rime)
#   --ref   the commit, tag or branch to shoot         (default: origin/main)
#   --work  scratch directory for the snapshot, the
#           build and its DerivedData                  (default: /tmp/df-landing-shoot)
#
# Prints the path of the built .app. The screenshots on the site are taken from a build of a
# specific commit; record it in DEVELOPMENT.md when you re-shoot.
#
# The build is ad-hoc signed on purpose. `CODE_SIGNING_ALLOWED=NO` compiles and links, which
# is what the app's DEVELOPMENT.md uses for CLI verification, but an unsigned binary carries
# no entitlements: the app is then refused its App Group container ("client is not entitled")
# and the bundled 万象标准版 never materialises, so the home sits on "未能准备万象标准版".
# Signing with a local identity, an empty team and no profile needs no developer account and
# embeds the entitlements; App Groups are not enforced on the simulator.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# A sibling clone of the app is the usual layout; override with --repo or DF_APP_REPO.
REPO="${DF_APP_REPO:-$(cd "$HERE/../.." && pwd)/../dragonfly-rime}"
REF="origin/main"
WORK="${DF_SHOOT_WORK:-/tmp/df-landing-shoot}"

while [[ $# -gt 0 ]]; do
	case "$1" in
		--repo) REPO="$2"; shift 2 ;;
		--ref) REF="$2"; shift 2 ;;
		--work) WORK="$2"; shift 2 ;;
		-h | --help)
			sed -n '2,24p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
			exit 0
			;;
		*)
			echo "unknown argument: $1" >&2
			exit 2
			;;
	esac
done

if [[ -z "$REPO" || ! -d "$REPO/.git" ]]; then
	echo "error: --repo must point at a dragonfly-rime clone (no .git found in '$REPO')" >&2
	exit 1
fi

for tool in xcodegen xcodebuild; do
	command -v "$tool" >/dev/null 2>&1 || {
		echo "error: $tool not found (brew install xcodegen; Xcode's command line tools)" >&2
		exit 1
	}
done

SHA="$(git -C "$REPO" rev-parse --verify "$REF^{commit}")"
echo "==> $REF resolves to $SHA"

# 1) A read-only snapshot: `git archive` reads the object store and writes nothing back.
SRC="$WORK/src"
echo "==> exporting snapshot to $SRC"
rm -rf "$SRC"
mkdir -p "$SRC"
git -C "$REPO" archive --format=tar "$SHA" | tar -x -C "$SRC"

# 2) Build inputs that git ignores and xcodegen or the pre-build gates require.
missing=()
copy() { [[ -f "$1" ]] || missing+=("$1"); }
for framework in librime boost_atomic boost_filesystem boost_regex boost_system libleveldb libmarisa libopencc libyaml-cpp; do
	[[ -d "$REPO/engine/dist/ios/$framework.xcframework" ]] || missing+=("engine/dist/ios/$framework.xcframework")
done
copy "$REPO/engine/dist/opencc-ocd2/STCharacters.ocd2"
copy "$REPO/engine/dist/opencc-ocd2/STPhrases.ocd2"
copy "$REPO/engine/src/opencc/data/config/s2t.json"
copy "$REPO/app/Resources/AppOwnedAssets/opencc/s2t.json"
copy "$REPO/app/Resources/AppOwnedAssets/lua/dragonfly/charset_priority.lua"
if [[ ${#missing[@]} -gt 0 ]]; then
	echo "error: gitignored build inputs are missing from $REPO; build the engine there first (see its DEVELOPMENT.md):" >&2
	printf '         %s\n' "${missing[@]}" >&2
	exit 1
fi
# Xcode 27 rejects XCFrameworks behind symlinks, so these are real copies.
mkdir -p "$SRC/engine/dist/opencc-ocd2" "$SRC/engine/src/opencc/data/config" "$SRC/app/Resources/AppOwnedAssets"
cp -R "$REPO/engine/dist/ios" "$SRC/engine/dist/ios"
cp "$REPO/engine/dist/opencc-ocd2/STCharacters.ocd2" "$REPO/engine/dist/opencc-ocd2/STPhrases.ocd2" "$SRC/engine/dist/opencc-ocd2/"
cp "$REPO/engine/src/opencc/data/config/s2t.json" "$SRC/engine/src/opencc/data/config/"
cp -R "$REPO/app/Resources/AppOwnedAssets/opencc" "$REPO/app/Resources/AppOwnedAssets/lua" "$SRC/app/Resources/AppOwnedAssets/"

# 3) Project and build. The simulator slice of the engine is arm64 only.
echo "==> xcodegen generate"
(cd "$SRC" && xcodegen generate >/dev/null)

echo "==> xcodebuild (this takes a few minutes the first time)"
xcodebuild -project "$SRC/Dragonfly.xcodeproj" -scheme Dragonfly \
	-configuration Debug \
	-destination 'generic/platform=iOS Simulator' ARCHS=arm64 \
	-derivedDataPath "$WORK/DerivedData" \
	CODE_SIGN_STYLE=Manual CODE_SIGN_IDENTITY=- DEVELOPMENT_TEAM= PROVISIONING_PROFILE_SPECIFIER= \
	build >"$WORK/build.log" 2>&1 || {
	tail -40 "$WORK/build.log" >&2
	exit 1
	}

APP="$WORK/DerivedData/Build/Products/Debug-iphonesimulator/Dragonfly.app"
[[ -d "$APP" ]] || {
	echo "error: build reported success but $APP is missing" >&2
	exit 1
}
echo "==> built $APP from $SHA"
echo "$APP"

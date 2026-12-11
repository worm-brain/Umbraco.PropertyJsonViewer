# 0006 Add an Umbraco 19 package line on .NET 11

Status: accepted (2026-12-11). Amends [0001](0001-one-package-per-umbraco-major.md).

## Context

Umbraco 19 was released on 2026-12-10. It targets `net11.0` and is a short-term-support release (supported to
Dec 2027); 17 stays the LTS release (to Nov 2028). The package standard gives every package a 19 line next to
17 and 18, built from the same source tree, and records the rules for it. A review of this package against 19
found no compile break in the C#; the differences are in 19's data shapes and in its backoffice.

## Decision

- Add a `19.x` line. `UmbracoMajor=19` targets `net11.0`, the range `[19.0.0, 20.0.0)` and the dev version
  19.0.0. One SDK, 11.0.101 in `global.json`, builds every major; CI installs the .NET 10 SDK beside it for the
  .NET 10 runtime of the 17/18 tests and sites and for CSharpier.
- Paired files keep ADR 0001's rule and add a third major: a file is named after the earliest major it serves
  and its guard lists every major it serves. Code 18 and 19 share stays in `*.V18.cs` under
  `#if UMBRACO_18 || UMBRACO_19`; where 19 differs and 17 and 18 agree, the pair is `*.V17.cs`
  (`#if UMBRACO_17 || UMBRACO_18`) and `*.V19.cs`. Today only the sample content seeder needs a pair: 19 stores
  a `key` on each block layout item.
- Security pins are per major: the 10.0.x pins apply to 17 and 18 only (19 already resolves newer versions,
  so they would be downgrades), and 19 pins only what its restore flags (`Microsoft.Bcl.Cryptography` 11.0.1).
  Only the tests and sample sites reference them.
- `Site19` follows the 19 project template: no Views folder, no ImageSharp suppressions, no
  `AllowEditInvariantFromNonDefault` or `SanitizeTinyMce`. It keeps the shared development HMAC key, which is
  canonical Base64, as .NET 11 requires.
- The client stays one bundle for every major. It calls the package's endpoints through core's `umbHttpClient`,
  which the backoffice configures itself for each major (a bearer placeholder on 17 and 18, the session cookie
  on 19), so the `security: [{ scheme: "bearer" }]` entries stay: on 19 core's client has no `auth` callback and
  sends no header, and on 17 and 18 dropping them would send no token at all.
- The API keeps its `segment` parameter on 19. 19 removed `segment` from the document variant models (names
  and publish state), but property values still vary by segment and core still stores them per segment.

## Consequences

- Build and test three majors: `dotnet build`, `-p:UmbracoMajor=18` and `-p:UmbracoMajor=19`. CI, e2e and the
  NuGet audit run as a 17/18/19 matrix; the release workflow accepts `v19.*` tags.
- A solution build restores the other majors' sample sites against its own Umbraco, so a skipped site does not
  run the NuGet audit (`samples/Directory.Build.targets`); each site is audited on its own major.
- 19 is STS: the 19 line ends with 19's support, and a 20 line will follow the same pattern.

# Additive simulated HW2 demo fixture (L5.53/L5.54)

Do not rerun `npm run seed`: the existing seed deletes all reels. This separate command never inserts/deletes reels or accesses signatures/chat for writes. It accepts only an explicit MongoDB ID for the **unique** existing seed pair `Sample reel 1` + `/videos/sample-1.mp4`; a missing, duplicate, mismatched or non-sample target stops without a write. Sample identity is checked against the existing seed's exact title/URL, not inferred from a client `clip-01` ID or a real person's name.

```powershell
npm.cmd run fixture:hw2 -- --reel-id <24-hex-id> --dry-run
npm.cmd run fixture:hw2 -- --reel-id <same-id> --apply --review-token <reviewToken-from-dry-run>
```

Dry-run is the default and reports the exact reel, previous/next fixture fields, protected fields and collection counts. Review that scope before applying. The token binds the reviewed ID, sample identity and previous/next fixture data; a changed plan requires a fresh dry-run. Apply performs one conditional `$set` of **only** `fpsSamples` and `simulatedTimeline`, with `timestamps: false`, `upsert: false` and validators enabled. Existing scalar telemetry, `_id`, URL, timestamps, endorsements, signatures and chat are not written. A matching installed fixture is a no-op, including when the previous successful apply command is run again. A concurrent target/fixture change stops without retry; external concurrent counter changes are not overwritten and may appear in the before/after report.

Fixed simulated samples are `(0ms,60fps)`, `(500ms,59fps)`, `(1000ms,58fps)`: sampleCount 3, min 58, max 60, mean 59, range 2. Fixed UTC start is `2026-01-01T12:00:00.000Z`, ban `12:00:05.000Z`, end `12:00:10.000Z`: WITHIN_HANDCAM, delta 5000ms. API DTOs and command reports explicitly label these as **SIMULATED DATA - coursework only**. These are descriptive FPS statistics and fictional timeline events, not frame-interval jitter or authenticated footage.

Configuration is read privately from `.env`. Errors never print driver exceptions or connection strings. On a timeout/failure after apply was requested, inspect with dry-run; do not assume the write did or did not happen. The command disables automatic collection/index creation and has no background timer after completion. No new dependency is needed.

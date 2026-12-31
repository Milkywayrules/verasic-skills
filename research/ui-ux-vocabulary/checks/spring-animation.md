# Fact check: spring-animation (2026-12-31)

One row per claim. Source ids are those in the edited entry.

| claim | source | verdict | note |
|---|---|---|---|
| Spring replaces earlier spring and keeps velocity | s1 | corrected | True; source moved to the duration/bounce method page, which the iOS line actually names |
| interpolatingSpring parameters, bounce range, defaults 0.5 s / 0 | s2 | supported | It adds overlapping animations rather than replacing; added |
| Spring methods are iOS 13+ | s1, s2 | supported | |
| SwiftUI default animation uses spring(duration:bounce:) | s11 | corrected | Spring with response 0.55, damping fraction 1.0, from iOS 17; ease-in-out before |
| Bounce 0 default; 0.15, 0.3, above 0.4 | s3 | corrected | 0.15 is "not very bouncy, brisker tail", not "snappier" |
| Stay near 0 to 0.3 on Apple | s3 | corrected | Apple's caution starts around 0.4 |
| Settling time unpredictable; do not wait on it | s3 | supported | |
| linear() approximates spring and bounce; browser versions | s4 | supported | |
| "No native spring type" in CSS | s4 | corrected | Reworded to no spring timing function |
| Fixed duration; fallback; opacity flicker; Motion/GSAP | s5 | supported | |
| Long CSS from many stops | s5 | corrected | Was cited to s4, which does not say it |
| "Skip springs for web work needing a precise end time: linear() has fixed duration" | s3, s5 | corrected | Logic reversed; the JS physics spring is what lacks a predictable end |
| JS libraries provide true physics springs | s12 | corrected | Motion duration springs ignore velocity |
| Views constants, default MEDIUM_BOUNCY, setStartVelocity, retargeting | s6 | supported | |
| Keep damping at MEDIUM_BOUNCY or LOW_BOUNCY for modest bounce | s6 | removed | Page gives no such advice |
| Compose: set damping ratio "above 0" to get overshoot | s7, s18 | corrected | Overshoot needs a ratio below 1; default is 1.0 |
| Compose defaults, velocity continuity, default for animate*AsState | s7 | supported | |
| Use a spring for user-driven motion rather than keyframes | s7 | removed | Page compares springs with splines for user-driven points only |
| Use duration easing for fades and small changes; springs only for gestures | s7, s8 | removed | Neither says it; Material has effects springs for opacity |
| Material effects springs no overshoot; token values | s8 | supported | Via WebFetch summary |
| Material advises speed by size "rather than defaulting to a spring" | s8 | removed | Speed is a choice among springs |
| Apple and Compose treat springs as normal choice vs Material | s3, s7, s8 | removed | Not a documented disagreement |
| WCAG 2.3.3, AAA | s9 | supported | |
| Reduced motion: remove or replace | s5, s10 | supported | |
| cubic-bezier is non-overshooting, a spring "can exceed 0 to 1" | s17 | corrected | cubic-bezier overshoots when control-point y is outside 0 to 1 |
| Bounce easing: fixed curve, set bounce count | s14, s15 | corrected | Now: rebounds off the end value without passing it |
| Overshoot is the effect, spring one way | s16, s2 | supported | |
| Agent prompt: bounce 0.15 equals damping 0.75, stiffness medium | s3, s18 | corrected | Now 0.85 and StiffnessLow (my approximation); web added |
| Desktop "(no source)" | s1, s13 | corrected | Filled for macOS and Windows |
| search_id phrases | none | not checkable | Replaced stiff ones; "transisinya patah-patah" is jank, removed |
| linear() has no velocity input | none | not checkable | Marked as inference |

Added: sources s11 to s18. All not_this and related ids exist in data/terms.json.

## Remaining doubts

- Indonesian phrases are judgment only; searches gave no usage evidence.
- The bounce-to-damping-ratio match (1 minus bounce) is inference. The damping line printed on the WWDC page does not work numerically.
- m3.material.io did not load, so Material 3's current stance on springs versus easing is unknown.
- WebFetch-only sources (s3 partly, s4, s5, s8, s9, s10, s12, s13, s15, s17) were read through a small model's summary; s3 was also checked with curl.
- "Skip for progress bars, spinners, ambient loops" has no source.
- terms.json gives overshoot the aliases "back easing, elastic, pop"; elastic oscillates like a spring, so that entry may need a look.

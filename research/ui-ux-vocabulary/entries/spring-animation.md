---
id: spring-animation
term: Spring animation
aliases: [spring physics, spring easing]
category: Motion
subcategory: Physics-based motion
meaning: "Motion driven by a simulated spring that can overshoot and settle, with no fixed end time."
search_en: [bouncy animation, animation that wobbles, natural feeling motion, animation that overshoots then settles, springy motion, feels like a real object, physics animation, snappy animation, animation keeps going after release, why does my animation feel robotic, smooth interrupt animation, jelly effect]
search_id: [animasinya mantul-mantul, efek mantul-mantul, animasi mantul, animasinya membal, animasi kayak per, efek pegas, animasi pegas, animasi kayak karet, animasinya kenyal, goyang dikit pas berhenti, animasinya kaku, kok gerakannya kaku banget, animasinya kurang luwes, animasinya kurang natural]
not_this:
  - id: bounce-easing
    pick: "Pick bounce easing for a fixed, pre-drawn curve that hits the end value and rebounds from it, like a dropped ball [s14][s15]; pick a spring when it may pass the target and settle, or must carry velocity when interrupted [s3][s7]."
  - id: overshoot
    pick: "Overshoot is the visible effect of going past the target and coming back [s16]; a spring is one way to get it, and a spring with bounce 0 has none [s2]. Say overshoot when you only care about that look."
  - id: cubic-bezier-curve
    pick: "Pick a cubic-bezier curve for a fixed-duration easing; it can overshoot once when a control point's y is outside 0 to 1 [s17], but it has no physics or velocity input (our inference)."
related: [damping-and-stiffness, bounce-easing, overshoot, interruptible-animation, momentum, easing, cubic-bezier-curve, reduced-motion, duration-scale, jank]
agent_prompt: "Animate this element with a spring, duration 0.5 s and bounce 0.15: SwiftUI .spring(duration: 0.5, bounce: 0.15); web with Motion type spring, visualDuration 0.5, bounce 0.15; Compose spring(dampingRatio = 0.85f, stiffness = Spring.StiffnessLow), an approximate match. If the user interrupts, retarget from the current position and velocity, and when reduced motion is on replace the movement with a short opacity fade."
platforms:
  web: "CSS has no spring timing function; linear() takes sampled stops that approximate a spring or bounce curve [s4] and runs for a fixed duration [s5]. Browser support as stated by Chrome: Chrome 113, Edge 113, Firefox 112, Safari 17.2 (page checked 2026-12-31) [s4]. Declare a plain easing first so older browsers fall back to it [s5]. JavaScript libraries such as Motion or GSAP are the alternative [s5]; Motion has physics springs (stiffness, damping, mass) and duration or bounce springs, and a spring set with duration ignores velocity, while one set with visualDuration keeps it [s12]."
  ios: "SwiftUI has spring(duration:bounce:) [s1] and interpolatingSpring(duration:bounce:initialVelocity:) [s2], both iOS 13 and later [s1][s2]. The first replaces an earlier spring on the same property and keeps its velocity [s1]; the second adds overlapping animations together [s2]. Since iOS 17 the default SwiftUI animation is a spring with response 0.55 and damping fraction 1.0 [s11]. UIKit and Core Animation also accept duration and bounce [s3]."
  android: "Views: SpringAnimation with DAMPING_RATIO_* and STIFFNESS_* constants, setStartVelocity to carry touch velocity and animateToFinalPosition to retarget [s6]. Compose: spring(dampingRatio, stiffness) as an AnimationSpec [s7]."
  desktop: "macOS 10.15 and later has the same SwiftUI spring methods [s1][s2]. Windows: WinUI composition has SpringNaturalMotionAnimation, set with DampingRatio and Period [s13]. Electron and other web shells follow the web line (no source)."
confidence: medium
checked: 2026-12-31
sources:
  - id: s1
    title: "spring(duration:bounce:blendDuration:)"
    authors: []
    publisher: "Apple"
    site: "Apple Developer Documentation"
    type: official documentation
    published: null
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://developer.apple.com/documentation/swiftui/animation/spring(duration:bounce:blendduration:)
    supports: "Duration and bounce parameters; iOS 13 and macOS 10.15; a successor spring replaces the earlier one and keeps velocity."
  - id: s2
    title: "interpolatingSpring(duration:bounce:initialVelocity:)"
    authors: []
    publisher: "Apple"
    site: "Apple Developer Documentation"
    type: official documentation
    published: null
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://developer.apple.com/documentation/swiftui/animation/interpolatingspring(duration:bounce:initialvelocity:)
    supports: "Duration is a perceptual length; bounce 0 is critically damped, 1 is undamped, negative is overdamped; default duration 0.5 s and bounce 0; initial velocity parameter; adds overlapping animations; iOS 13 and macOS 10.15."
  - id: s3
    title: "Animate with springs"
    authors: []
    publisher: "Apple"
    site: "Apple Developer Videos (WWDC23)"
    type: talk
    published: "2023-06-09"
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://developer.apple.com/videos/play/wwdc2023/10158/
    supports: "Springs are configured with duration and bounce rather than mass, stiffness and damping; bounce 0 as the general default; about 0.15 and 0.3; caution above about 0.4; unpredictable settling duration; velocity continuity on gesture hand-off and retargeting; UIKit and Core Animation forms; stiffness formula."
  - id: s4
    title: "Create complex animation curves in CSS with the linear() easing function"
    authors: ["Bramus"]
    publisher: "Google"
    site: "Chrome for Developers"
    type: article
    published: null
    updated: "2023-05-25"
    version: null
    accessed: "2026-12-31"
    url: https://developer.chrome.com/docs/css-ui/css-linear-easing-function
    supports: "linear() draws straight segments between stops, so sampled spring or bounce curves can be approximated; more stops are smoother; browser versions; generator tool."
  - id: s5
    title: "Physics Based Easing"
    authors: []
    publisher: "Google"
    site: "Chrome for Developers (Modern Web Guidance)"
    type: official documentation
    published: null
    updated: "2026-08-27"
    version: null
    accessed: "2026-12-31"
    url: https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/physics-based-easing
    supports: "A fixed duration is still required with linear(); bounce on opacity can flicker; more stops mean larger CSS; prefers-reduced-motion example; fallback declarations; Motion and GSAP."
  - id: s6
    title: "Animate movement using spring physics"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-10-23"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/develop/ui/views/animations/spring-animation
    supports: "Damping ratio meanings (greater than 1 overdamped, 1 critical, below 1 underdamped, 0 undamped); DAMPING_RATIO and STIFFNESS constants with MEDIUM_BOUNCY default; STIFFNESS_MEDIUM default; setStartVelocity; animateToFinalPosition for retargeting."
  - id: s7
    title: "Customize animations"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-12-24"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/develop/ui/compose/animation/customize
    supports: "spring takes dampingRatio and stiffness; defaults NoBouncy damping and Medium stiffness; springs keep velocity continuous on interruption and are the default for animate*AsState and updateTransition; recommended for user-driven motion."
  - id: s8
    title: "Motion"
    authors: []
    publisher: "Google"
    site: "Material Components for Android docs"
    type: official documentation
    published: null
    updated: "2023-01-23"
    version: null
    accessed: "2026-12-31"
    url: https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md
    supports: "Spring and curve systems; spatial and effects springs; example token values; effects springs are for properties that should not overshoot; speed chosen by component size."
  - id: s9
    title: "Understanding Success Criterion 2.3.3: Animation from Interactions"
    authors: []
    publisher: "W3C Web Accessibility Initiative"
    site: "WCAG 2.1 Understanding Docs"
    type: official documentation
    published: null
    updated: "2025-09-16"
    version: "WCAG 2.1"
    accessed: "2026-12-31"
    url: https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html
    supports: "Interaction-triggered motion must be turn-off-able unless essential; level AAA; respect the reduce-motion setting."
  - id: s10
    title: "prefers-reduced-motion CSS media feature"
    authors: []
    publisher: "Mozilla"
    site: "MDN Web Docs"
    type: official documentation
    published: null
    updated: "2026-12-10"
    version: null
    accessed: "2026-12-31"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
    supports: "reduce means the user prefers motion removed, reduced or replaced; example swaps in a dissolve."
  - id: s11
    title: "default"
    authors: []
    publisher: "Apple"
    site: "Apple Developer Documentation"
    type: official documentation
    published: null
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://developer.apple.com/documentation/swiftui/animation/default
    supports: "Default animation is a spring from iOS 17 and macOS 14 (response 0.55, damping fraction 1.0), ease-in-out before."
  - id: s12
    title: "Transitions"
    authors: []
    publisher: "Motion"
    site: "Motion for React documentation"
    type: official documentation
    published: null
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://motion.dev/docs/react-transitions
    supports: "Physics and duration springs; bounce range and default; duration springs ignore velocity, visualDuration springs keep it."
  - id: s13
    title: "Spring animations"
    authors: []
    publisher: "Microsoft"
    site: "Microsoft Learn"
    type: official documentation
    published: null
    updated: "2026-03-17"
    version: null
    accessed: "2026-12-31"
    url: https://learn.microsoft.com/en-us/windows/apps/develop/composition/spring-animations
    supports: "DampingRatio and Period; recommended values; springs framed as playful and livelier than cubic-bezier."
  - id: s14
    title: "BounceInterpolator"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-12-17"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/reference/android/view/animation/BounceInterpolator
    supports: "Bounce easing bounces at the end."
  - id: s15
    title: "Bounce easing"
    authors: ["Matt Perry"]
    publisher: "Motion"
    site: "Motion Tutorials"
    type: tutorial
    published: "2025-02-18"
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://motion.dev/tutorials/js-bounce-easing
    supports: "The bounce function returns values from 0 to 1, so it rebounds without passing the target."
  - id: s16
    title: "OvershootInterpolator"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-12-17"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/reference/android/view/animation/OvershootInterpolator
    supports: "Overshoot goes past the last value and comes back."
  - id: s17
    title: "cubic-bezier() CSS function"
    authors: []
    publisher: "Mozilla"
    site: "MDN Web Docs"
    type: official documentation
    published: null
    updated: "2026-04-18"
    version: null
    accessed: "2026-12-31"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function/cubic-bezier
    supports: "y values outside 0 to 1 make the value pass the final state and return."
  - id: s18
    title: "Spring"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-12-08"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/reference/kotlin/androidx/compose/animation/core/Spring
    supports: "Numeric damping ratio and stiffness constants."
---

## When to use it

- Motion that follows a gesture, or a state change the user may interrupt [s3][s7], for example drags, sheets and toggles (our examples).
- Retargeting mid-flight, where velocity should stay continuous [s3][s7].
- Skip it for progress bars, spinners and looping ambient motion, which want a fixed duration or constant speed (no source).
- Skip a JavaScript physics spring when something must finish at an exact time, because a spring's settling time is hard to predict [s3].

## Best practices

- Apple: when unsure, use bounce 0. Around 0.15 is not very bouncy but feels brisker, 0.3 is noticeably bouncy, and above about 0.4 may be too much for UI [s3].
- Compose: defaults are DampingRatioNoBouncy (1.0) and StiffnessMedium (1500) [s7][s18]. Overshoot needs a damping ratio below 1: 0.75 is LowBouncy, 0.5 MediumBouncy, 0.2 HighBouncy [s18].
- Android views: the defaults are MEDIUM_BOUNCY and STIFFNESS_MEDIUM, so set NO_BOUNCY if you want no overshoot; pass gesture velocity to setStartVelocity [s6].
- Matching platforms (our inference, approximate): damping ratio is about 1 minus bounce, and with mass 1 stiffness is (2π ÷ duration)² [s3]. For 0.5 s that is about 158, near StiffnessLow (200) [s18].
- Material effects springs (colour, opacity) are for values that should not overshoot; spatial springs move things. Examples: fast spatial damping 0.9, stiffness 1400; default effects damping 1, stiffness 1600 [s8].
- Web: generate linear() stops with a tool [s4]. Animate transform and opacity, and do not bounce opacity [s5].
- Accessibility: under prefers-reduced-motion, remove the movement or replace it with a fade [s5][s10]. Interaction-triggered motion must be possible to disable unless essential (WCAG 2.3.3, level AAA) [s9].

## Trade-offs

- Gain: continuity when interrupted, because the new motion starts from the current velocity [s1][s3][s7].
- Cost: the settling time is hard to predict. Apple's duration is a perceptual value, so user-facing changes should not wait for the spring to settle [s3].
- Cost on web: linear() is a sampled, fixed-duration timeline [s5] with no velocity input (our inference).
- Cost on web: more stops give a smoother curve but larger CSS [s5].

## Common mistakes

- Very high bounce on UI. Fix: stay at about 0.4 or less with Apple's parameter [s3].
- Assuming numbers carry across platforms. Fix: Apple's usual controls are duration and bounce [s3], Android and Compose use damping ratio and stiffness [s6][s7], and Windows uses damping ratio and period [s13].
- Bouncing opacity, which can flicker when the value passes 0 or 1 [s5]. Fix: use a non-overshooting spring for opacity and colour [s8].
- Expecting every spring to keep velocity. Fix: in Motion, use visualDuration or physics values, not a duration spring, for gesture hand-off [s12].
- Ignoring reduced motion. Fix: check the setting and fall back to a fade [s9][s10].

## Examples

- Apple SwiftUI: the default animation has been a spring since iOS 17 [s11].
- Android Compose: springs are the default spec for animate*AsState and updateTransition [s7].
- Material Components for Android: spring tokens for spatial and effects motion [s8].
- Windows: recommended spring values for offset and scale in WinUI, with damping ratios from 0.6 to 0.85 [s13].
- Named production websites using spring motion: none confirmed.

## Demo idea

- A card that is dragged and released. Show a spring with bounce 0 next to bounce 0.3, a bounce easing and a cubic-bezier ease-out, at the same duration.
- Let the user tap mid-flight to retarget, so the velocity handoff is visible.
- Settings to change: bounce (Apple), damping ratio and stiffness (Compose), and the reduced-motion toggle, which should swap to a fade.

## Where professionals disagree

- Character. Apple treats bounce 0 as the general-purpose choice [s3]. Microsoft presents springs mainly as playful, livelier motion than a cubic-bezier, and recommends underdamped values [s13]. Material splits by property: effects springs for values that should not overshoot, spatial springs for movement [s8].
- Defaults differ: Compose is critically damped by default [s7], Android views default to MEDIUM_BOUNCY [s6]. This is a platform difference rather than a stated argument.

## Gaps

- Native Linux desktop frameworks: not checked.
- Material 3's motion pages on m3.material.io did not load (JavaScript only), so its guidance on springs versus easing is unconfirmed. Token values come from the Android repository docs [s8].
- No documented conversion between bounce and damping ratio was confirmed; the damping formula printed with the WWDC session does not give sensible values as written.
- Indonesian search phrases are unverified: web searches showed no evidence of people typing them. "Animasi pegas" is the wording of Android's Indonesian docs.

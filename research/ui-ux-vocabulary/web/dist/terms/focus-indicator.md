---
id: focus-indicator
term: Focus indicator
aliases: [focus ring, focus-visible, focus outline, focus highlight]
category: Accessibility
subcategory: Keyboard and focus
meaning: "The visible outline, ring or highlight that shows which element currently has keyboard focus. WCAG 2.4.7 requires it to be visible; 1.4.11 requires an author-styled one to contrast 3:1 with adjacent colours."
search_en: ["focus ring", "outline when I press tab", "blue box around button when tabbing", "can't see where the keyboard is", "keyboard focus style", "focus highlight", "tab highlight", "selected box when using keyboard", "focus outline removed css", "accessibility outline on button", "which button is selected with keyboard", "focus state for buttons", "focus visible"]
search_id: ["kok fokus keyboardnya gak keliatan", "kotak biru pas di-tab", "garis di tombol pas pencet tab", "gak tau lagi di tombol mana", "pencet tab tapi gak keliatan pindah ke mana", "outline tombol pas di-tab", "cara ilangin kotak biru di tombol", "kotak di tombol abis diklik", "outline ilang gara-gara css", "border muncul pas pencet tab", "highlight tombol pas pake keyboard", "ring fokus"]
not_this:
  - id: focus-order
    pick: Pick focus order when the question is which element comes next, not how the current one looks.
  - id: focus-trap
    pick: Pick focus trap when focus is kept inside a dialog; the indicator itself is still a focus indicator.
  - id: non-text-contrast
    pick: Pick non-text contrast for the general 3:1 rule on borders and icons; focus indicators are one case of it.
  - id: interactive-states
    pick: Pick interactive states for the full set of looks (hover, pressed, disabled); a focus ring is only one of them.
related: [focus-order, focus-trap, focus-restoration, roving-tabindex, skip-link, non-text-contrast, interactive-states, keyboard-trap]
agent_prompt: "Give every interactive element a visible keyboard focus indicator using :focus-visible: outline 2px solid #1a1a1a, outline-offset 2px, plus box-shadow 0 0 0 6px #fff so it shows on light and dark backgrounds. Keep it at least 3:1 against adjacent colours and never remove the outline without a replacement, because box-shadow disappears in forced-colors (contrast theme) mode. Check that sticky headers do not cover the focused element and that overflow does not clip the ring."
platforms:
  web: "Called the focus indicator in WCAG [s1], often 'focus ring'. Style it with :focus-visible and outline; browsers decide by heuristics when to show it, usually not after a mouse click on a button but yes on a text field [s5] (Baseline widely available since March 2022; checked 2026-12-31). Forced-colors modes reset box-shadow, so a shadow-only ring disappears [s6]."
  ios: "iPadOS 15 and later has a focus system for text fields, text views, sidebars, collection views and custom views. Components show focus with the halo effect (focus ring, UIFocusHaloEffect) or a highlighted appearance, and Apple advises relying on system effects. That focus system is not supported in iOS (iPhone) [s7]. Full Keyboard Access, which covers controls, is available in iOS and iPadOS; Apple advises using it rather than building keyboard navigation for buttons, segmented controls and switches [s8]. I found no Apple developer page describing how its highlight looks on iPhone. Checked 2026-12-31."
  android: "Framework widgets such as Button and EditText are focusable by default and glow or otherwise change appearance when they gain focus from a keyboard or D-pad [s9]."
  desktop: "macOS shows focus with a ring or a highlight; Apple suggests a ring for text and search fields and a highlight in lists and collections [s7]. Full Keyboard Access on macOS reaches every control [s7][s8]. Windows XAML controls have system high visibility focus visuals: a 2px primary border outside a 1px secondary border. Thickness and colours can be changed, or the visuals turned off per control with UseSystemFocusVisuals [s10]."
confidence: medium
checked: 2026-12-31
sources:
  - id: s1
    title: "Understanding Success Criterion 2.4.7: Focus Visible"
    authors: []
    publisher: "W3C Web Accessibility Initiative"
    site: "WCAG 2.2 Understanding Docs"
    type: official documentation
    published: null
    updated: "2026-10-04"
    version: "WCAG 2.2"
    accessed: "2026-12-31"
    url: https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
    supports: "Level AA; a mode of operation with a visible focus indicator; a text-field caret is an example of one; two-colour technique C40."
  - id: s2
    title: "Understanding Success Criterion 2.4.13: Focus Appearance"
    authors: []
    publisher: "W3C Web Accessibility Initiative"
    site: "WCAG 2.2 Understanding Docs"
    type: official documentation
    published: null
    updated: "2026-11-16"
    version: "WCAG 2.2"
    accessed: "2026-12-31"
    url: https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html
    supports: "Level AAA; area and 3:1 change-of-contrast rules, exceptions, inset indicators need to be thicker."
  - id: s3
    title: "Understanding Success Criterion 1.4.11: Non-text Contrast"
    authors: []
    publisher: "W3C Web Accessibility Initiative"
    site: "WCAG 2.2 Understanding Docs"
    type: official documentation
    published: null
    updated: "2026-11-16"
    version: "WCAG 2.2"
    accessed: "2026-12-31"
    url: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
    supports: "Level AA; 3:1 against adjacent colours; unmodified browser focus style exempt from contrast but must be visible."
  - id: s4
    title: "Understanding Success Criterion 2.4.11: Focus Not Obscured (Minimum)"
    authors: []
    publisher: "W3C Web Accessibility Initiative"
    site: "WCAG 2.2 Understanding Docs"
    type: official documentation
    published: null
    updated: "2026-06-15"
    version: "WCAG 2.2"
    accessed: "2026-12-31"
    url: https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
    supports: "Level AA; focused component not entirely hidden by author content; enhanced version is AAA."
  - id: s5
    title: ":focus-visible CSS pseudo-class"
    authors: []
    publisher: "Mozilla"
    site: "MDN Web Docs"
    type: official documentation
    published: null
    updated: "2026-10-16"
    version: null
    accessed: "2026-12-31"
    url: https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible
    supports: "Browser heuristics; button clicks usually show no ring, text fields do; Baseline since March 2022."
  - id: s6
    title: "Foundations: visible focus styles"
    authors: ["Joe Lamyman"]
    publisher: "TetraLogical"
    site: "TetraLogical blog"
    type: article
    published: "2023-01-13"
    updated: null
    version: null
    accessed: "2026-12-31"
    url: https://tetralogical.com/blog/2023/01/13/foundations-visible-focus-styles/
    supports: "White and black double ring with box-shadow; forced colors resets box-shadow, so add an outline fallback. Published 13 Jan 2023."
  - id: s7
    title: "Focus and selection"
    authors: []
    publisher: "Apple"
    site: "Human Interface Guidelines"
    type: official documentation
    published: null
    updated: "2023-10-24"
    version: null
    accessed: "2026-12-31"
    url: https://developer.apple.com/design/human-interface-guidelines/focus-and-selection
    supports: "iPadOS focus system, halo effect, ring vs highlight on iPadOS and macOS; focus system not supported in iOS."
  - id: s8
    title: "Keyboards"
    authors: []
    publisher: "Apple"
    site: "Human Interface Guidelines"
    type: official documentation
    published: null
    updated: "2025-06-09"
    version: null
    accessed: "2026-12-31"
    url: https://developer.apple.com/design/human-interface-guidelines/keyboards
    supports: "Full Keyboard Access available in iOS, iPadOS, macOS and visionOS; do not build keyboard navigation for controls on iPadOS."
  - id: s9
    title: "Support keyboard navigation"
    authors: []
    publisher: "Google"
    site: "Android Developers"
    type: official documentation
    published: null
    updated: "2026-10-23"
    version: null
    accessed: "2026-12-31"
    url: https://developer.android.com/develop/ui/views/touch-and-input/keyboard-input/navigation
    supports: "Framework widgets are focusable and change appearance on focus. Updated 23 Oct 2026."
  - id: s10
    title: "Guidelines for visual feedback"
    authors: []
    publisher: "Microsoft"
    site: "Microsoft Learn"
    type: official documentation
    published: null
    updated: "2026-11-17"
    version: null
    accessed: "2026-12-31"
    url: https://learn.microsoft.com/en-us/windows/apps/develop/input/guidelines-for-visualfeedback
    supports: "Windows high visibility focus visuals: border thickness, colours, UseSystemFocusVisuals. Updated 17 Nov 2026."
---

## When to use it

- Every element a keyboard can reach: links, buttons, form fields and custom controls.
- Use `:focus-visible` when you want the ring for keyboard users without showing it after most mouse clicks [s5].
- Text fields count too. A blinking caret or selected text can itself be the visible indicator under 2.4.7 [s1]; a ring or border change makes it easier to spot (no source).

## Best practices

- Level AA, 2.4.7: a keyboard-operable interface needs a mode of operation where the focus indicator is visible [s1].
- Level AA, 1.4.11: the indicator needs 3:1 contrast against adjacent colours [s3]. An unmodified browser focus style is exempt from the contrast rule but must still be visible [s3].
- Level AAA, 2.4.13 Focus Appearance: an area of the indicator must be at least as large as a 2 CSS px thick perimeter of the unfocused component, and have at least 3:1 contrast between the same pixels in the focused and unfocused states [s2]. It does not apply when neither the indicator nor its background colour is changed by the author, or the author cannot adjust it [s2].
- For 2.4.13, a solid 2px outline around the component is the simplest way to meet the size. Offset is optional but can help visibility; an inset indicator needs to be thicker than 2px [s2].
- Level AA, 2.4.11: author-created content must not entirely hide the focused component [s4]. Keeping it fully unobscured is the AAA enhanced version [s4].
- For backgrounds that can be light or dark, use a two-colour ring such as white and black [s6]. WCAG lists a two-colour indicator as a technique [s1].
- Use a real `outline`, or give a box-shadow ring an outline fallback inside `@media (forced-colors: active)` [s6].

## Trade-offs

- Gain: a two-colour ring holds up on varied backgrounds [s6]. Cost: if it is built from box-shadows, it needs a second rule for forced colours [s6].
- Gain: `:focus-visible` hides the ring after mouse clicks on buttons [s5]. Cost: a browser heuristic decides when to show it [s5].

## Common mistakes

- Mistake: `outline: none` with no replacement. Fix: provide another visible style in the focus rule [s1].
- Mistake: a ring that is only a box-shadow. Fix: add a forced-colors outline fallback [s6].
- Mistake: one colour on a variable background. Fix: add a second contrasting ring [s6].
- Mistake: a sticky header or banner fully covering the focused element. Fix: keep it at least partly visible (2.4.11) [s4].
- Mistake: a parent with `overflow: hidden` clipping the ring. Fix: leave room for it or draw it inset and thicker (no source for the clipping point; thickness [s2]).

## Examples

- Apple iPadOS and macOS draw a focus ring or a highlight, depending on the component [s7].
- Windows XAML controls ship two-border focus visuals [s10].
- Tetralogical's double-ring example uses white and black box-shadows with a forced-colors outline [s6].

## Demo idea

Tab through a page with a dark hero image and a light form. Show the default browser ring, a single-colour outline and a two-colour ring. Vary `outline-offset` between 0 and 2px and the colour pair. Turn on a Windows contrast theme to show a box-shadow-only ring disappearing while an outline survives.

## Where professionals disagree

I did not find a direct disagreement in the sources checked.

## Gaps

- How the Full Keyboard Access highlight looks on iPhone: no Apple developer source found [s8].
- Android custom views and Jetpack Compose focus drawing were not covered by the source used [s9].
- WPF and WinForms focus visuals were not checked; the Windows source covers XAML controls [s10].

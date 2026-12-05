# Antislop Frontend Audit (`audit-001-2026-12-05`)

**Target:** `C:\Users\HP\Desktop\mini\work\src\`
**Mode:** Mode 2 (After — Read-Only Audit)

## Findings

1. **[HIGH | R-02]** **Em-dash (`—`) characters in UI copy:** Used in `src/components/LandingPage.tsx` (lines 456, 483, 613, 721, 735, 749, 760, 764), `src/components/ResumeAuditPanel.tsx` (lines 25, 37), and `src/components/VectorEngineSandbox.tsx` (lines 123, 257). Replace with commas, colons, or parentheses.
2. **[HIGH | R-32]** **Focus outline removal & missing `Escape` key handler:** `focus:outline-none` is applied without an accessible focus ring on inputs/selects/textareas in `src/components/AstVerificationPanel.tsx` (lines 135, 176), `src/components/ResumeAuditPanel.tsx` (lines 123, 134, 171), `src/components/VectorEngineSandbox.tsx` (lines 232, 269), and `src/components/Node3SyllabusAuditor.tsx` (line 60); the auth modal in `src/components/LandingPage.tsx` (line 598) has `role="dialog"` without an `Escape` key close handler.
3. **[HIGH | R-39]** **Missing base `cursor: pointer` and icon `aria-hidden`:** `src/index.css` (`@layer base`) does not set `cursor: pointer` on enabled interactive elements or `cursor: not-allowed` on disabled controls; icon-only buttons in `src/components/LandingPage.tsx` (lines 201–208, 616–623) omit `aria-hidden="true"` on decorative SVGs.
4. **[HIGH | R-03]** **Sub-44px tap targets & crowded 10-tab header:** `src/components/Header.tsx` (line 60, `min-h-[36px]`, 10 horizontal tabs overflowing on smaller viewports), `src/components/LandingPage.tsx` (lines 205, 620), and `src/components/VectorEngineSandbox.tsx` (line 421, `min-h-[32px]`) fall below the 44x44px touch-target minimum.
5. **[HIGH | R-17 / R-36]** **Unverified hardcoded telemetry & demo stats:** `src/App.tsx` (lines 212–218) displays static `"MinHash LSH Gate Latency: 3.4ms"` and `"SQLite + E-Verify Sensor: ACTIVE"`, while `src/components/Node2SkillsPassport.tsx` and `src/components/Node4PortfolioMutator.tsx` present fixed claims (`3.42x Multiplier`, `99.4% unique`) without `[DEMO]` labeling or real measurement backing.
6. **[MEDIUM | R-04]** **Generic AI icons (`Sparkles`, `Zap`) without stated purpose:** `Sparkles` appears in `src/components/LandingPage.tsx` (line 236) and `src/components/ResumeAuditPanel.tsx` (line 92), and `Zap` is used as a generic brand/status glyph in `src/components/Header.tsx` (line 43) and `src/App.tsx` (line 203).
7. **[MEDIUM | R-06]** **AI-default typography (`Plus Jakarta Sans` + overuse of `font-mono`):** `src/index.css` (lines 6, 17) defaults to `Plus Jakarta Sans`, and `font-mono` (`JetBrains Mono`) is applied to body/description paragraphs across workspace cards instead of reserving monospace for code, hashes, and telemetry.
8. **[MEDIUM | R-09]** **Eyebrow capsule badge above H1:** `src/components/LandingPage.tsx` (lines 235–238) places a pill badge (`Built for engineering students & recent grads`) directly above the hero `<h1>`.
9. **[LOW | R-37]** **Missing `DESIGN.md`:** No explicit design direction file exists in `C:\Users\HP\Desktop\mini\work`, leaving the UI on default Tailwind `slate`/`indigo` styling.

# KindBite repository guide

KindBite is a phone-first surplus-food redistribution app for donors, volunteers, and verified recipients in Colombo. Read [README.md](README.md) for the product flow, [DESIGN_SPEC.md](DESIGN_SPEC.md) for mobile design rules, and [WORK_DISTRIBUTION.md](WORK_DISTRIBUTION.md) before changing screens or shared navigation.

## Working in this repo

- Use one shared app shell with role-specific screens and actions. Reuse design tokens and components for typography, colour, spacing, inputs, cards, navigation, and status feedback.
- Use the 390 × 844 px and 440 × 956 px references for design review. Adapt layouts to smaller displays, safe areas, the keyboard, and larger text. Verify both themes and check labels in English, Sinhala, and Tamil.
- Use [design tokens](design/tokens.json) for component styles. Use the documented button variant and text role for each action. Derive style observations from resolved component styles when wiring app tests to the checker.
- Keep the manual listing form available alongside voice input. Let donors review and correct captured fields before submission. Treat the AI result as an advisory listing check.
- Keep the volunteer checklist before pickup verification. Preserve separate QR events for pickup and delivery. Gate ratings and completion rewards on confirmed handover. Award speed bonuses only after checklist completion.
- Restrict food requests to verified recipients. Preserve anonymity where selected, including the map identity and post-delivery review prompts. Use fictional details in examples and prototypes.
- Check the work distribution before changing a screen boundary. Update affected handoffs and documentation when behaviour or design tokens change.

Run the [UI consistency checks](README.md#ui-consistency-checks) after changing tokens, style observations, or the checker. When an app framework is selected, add its setup, run, and verification commands to the README.

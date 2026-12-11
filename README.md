# KindBite

KindBite is a mobile app for redistributing surplus food in urban and suburban Colombo, Sri Lanka. It connects food donors, volunteers, and verified recipients in one role-based app. The goal is to get usable surplus food to people who need it by making donations easier to list, collect, and deliver.

## How it works

1. **Donors list surplus.** They choose packaged or prepared food, add a photo, and confirm details entered by voice or manually. The app uses AI to flag visible concerns and help read packaged-food labels.
2. **Verified recipients request food.** They review availability, quantity, the food photo, and the listing's time window before requesting food with Kindness Coins. Individuals can be vouched for by a senior religious figure or verified through a registered institution. Recipients can choose an anonymous map identity.
3. **Volunteers collect and deliver.** They claim a nearby run, inspect the food using a pickup checklist, and scan QR codes to confirm pickup and delivery. The AI photo check is advisory. The volunteer inspection is a required step.
4. **Participants see the outcome.** After the confirmed handover, participants can send thanks or ratings and receive rewards. Kindness Coins, XP, pets and home upgrades, badges, and role-specific leaderboards encourage continued participation.

The Round 1 concept also proposes a late-night option for requested surplus to go to a farm or animal care centre when no person can use it. The mobile experience is planned for Sinhala, Tamil, and English, with light and dark modes and voice input.

## Repository guide

| File | Purpose |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Instructions for contributors and coding agents |
| [Design specification](DESIGN_SPEC.md) | Mobile UI rules, design tokens, navigation, and flow requirements |
| [Work distribution](WORK_DISTRIBUTION.md) | Screen inventory, team ownership, and cross-owner handoffs |
| [Design tokens](design/tokens.json) | Shared light-theme styles, palette, typography, and layout values |

## UI consistency checks

Run the same checks as GitHub Actions with Python 3. No third-party packages are required.

```sh
python scripts/check_ui.py
python -B -m unittest discover -s scripts -p test_ui.py
```

The default command checks the [reference style data](design/reference/light.json), transcribed from the design rules and labelled using the screen exports. It validates button colours, strokes, dimensions, touch targets, and label text styles, plus the reported text roles. To audit your own style data, use the same JSON structure and run `python scripts/check_ui.py path/to/styles.json`. Report resolved values from the screen or component, using six-digit hex colours, `null` for transparent fills or absent borders, and design units for sizes. Use the `system` text role to check the Inter family where the design supplies no system type scale.

The app framework and data services are pending selection. Once the app exists, have component tests export resolved styles to this checker and add screenshot comparisons for the rendered screens. The current workflow checks reference data on pull requests and pushes to `main`.

**Team NMDD** · Dimanya Perera, Neleesha Peiris, Methoo Gunathilake, and Dasun Jayasanka

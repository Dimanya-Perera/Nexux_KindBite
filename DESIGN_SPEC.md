# KindBite mobile design specification

The Round 2 design PDF supplies the screen inventory, palette, typography, and layout values. The Round 1 project brief supplies the user journeys and behaviour. See [work distribution](WORK_DISTRIBUTION.md) for screen-by-screen responsibilities.

## Mobile layout

Use a **390 × 844 px** reference frame. Treat these values as reference design dimensions and adapt the layout to the actual screen, safe areas, and text size. Use Figma Auto Layout and reusable components for design work.

| Layout element | Reference size |
| --- | --- |
| Screen side margins and section horizontal margins | 20 px |
| Top and bottom content margins | 24 px each |
| Card padding | 16 px |
| Spacing scale | 4, 8, 12, 16, 24, 32, 40 px |
| Primary button height | 52 px |
| Secondary button height | 48 px |
| Text input height | 52 px |
| Card radius | 16 px |
| Button and text input radius | 12 px |
| Small badge radius | 8 px |
| Minimum touch target | 44 × 44 px |

The spacing scale follows the source's 8-point system with 4 px and 12 px steps for smaller gaps.

| Icon usage | Size |
| --- | --- |
| Small inline | 16 × 16 px |
| Bottom navigation, standard action, and card | 24 × 24 px |
| Feature | 32 × 32 px |
| Large decorative | 40–48 px |

## Colours and themes

Green is the primary brand colour, supported by white and black. Provide light and dark appearance modes and a toggle in the shared header.

| Brand swatch | Hex |
| --- | --- |
| Deep green | `#156730` |
| Green | `#4B8514` |
| Olive green | `#728C14` |
| Cream | `#EFEBDF` |
| Lime | `#ADBF15` |

The design PDF shows all five brand swatches at 100% opacity. Surface, text, border, and status colour assignments for each theme are open. Check contrast when mapping swatches to UI roles. Use text or icons alongside colour for food type, urgency, and verification states.

## Typography

Use **Playpen Sans** as the brand typeface. Use readable, script-appropriate fallbacks for Sinhala and Tamil where needed. Check translated labels and larger text on small screens.

| Text style | Size | Weight |
| --- | --- | --- |
| Display heading | 32 px | Bold (700) |
| Page heading (H1) | 28 px | Bold (700) |
| Section heading (H2) | 22 px | SemiBold (600) |
| Subheading (H3) | 18 px | SemiBold (600) |
| Body | 16 px | Regular (400) |
| Secondary body | 14 px | Regular (400) |
| Caption | 12 px | Regular (400) |
| Button | 16 px | SemiBold (600) |
| Navigation label | 12 px | Medium (500) |

## Navigation and screen flow

- **App shell.** The header contains notifications, menu access, the theme toggle, and profile access. Bottom navigation contains Home, Pet, and Leaderboard. The menu contains Settings, Help and Support, and Log Out.
- **Entry.** Loading leads to onboarding and authentication. Registration includes email authentication, role-specific details, and pet selection. Home supports a Create Your Pet state when the user has no pet.
- **Donor.** Home leads to Add Surplus. The donor chooses packaged or prepared food, uploads a photo, and reviews details entered by voice or manually. Show label and expiry information for packaged food and preparation time and the usable window for prepared food. Show the advisory AI result and support confirm, edit, and discard. Donor home also links to Donation History.
- **Volunteer.** Home and the map lead to a mission showing locations, distance, food type, and deadline. Claiming a run opens the route. Complete the manual inspection checklist before scanning the donor QR at pickup. Scan the recipient QR at drop-off. Show verification success and a retry action on failure.
- **Recipient.** Register through a verification route, view food details, and request eligible food using Kindness Coins. Show photo, donor information and rating, advisory check, and remaining usable time before a request. After volunteer acceptance, show status, the route map, and the QR for delivery. A confirmed receipt opens thanks, gifting or rating, and an optional external shop review for eligible recipients.
- **Progression.** Pet care, clothing, and home decoration use Kindness Coins. The shop and level-up pop-up support progression. Profile shows badges, history, XP, and level. Leaderboards show a podium and ranked list by role.

## Product behaviour

- Verified recipients can request food. Offer verification through a registered institution or a senior religious figure. Show an anonymous marker for recipients who choose anonymity, and omit the external shop-review prompt for them.
- Use donor-confirmed listing details and a volunteer pickup inspection. Phrase AI output as a preliminary check and tell the user what happens next.
- Use the map for search, filters, and the no-results state. The brief proposes closest-first discovery alongside matching by need and distance, with extra priority when a recipient repeatedly receives less than requested.
- QR-confirmed handovers unlock ratings and delivery rewards. Keep any time-based bonus behind checklist completion. Kindness Coins are in-app currency.
- Support English, Sinhala, and Tamil, voice input with a manual fallback, large actionable icons, and low-data mobile use.

## Source references

| Source | Where to look |
| --- | --- |
| `NEXUS_UIUX_NMDD_R1.pdf` | PDF pages 7–14 for design implications, journeys, proposed features, and behaviour. Pages 14–16 for early wireframes. |
| `design spec.pdf` (Round 2) | PDF pages 1–3 for responsibilities, page 4 for palette, page 5 for font and theme toggle, and pages 6–10 for layout and typography. |

# Design

Pusat IFP uses the [Carbon Design System](https://github.com/carbon-design-system/carbon) (Apache-2.0), white theme only. When this file is silent, follow Carbon's own guidance. The play board has extra rules in `docs/ifp-design-system.md`, and those win on the board.

## Where things are

| File | Holds |
|---|---|
| `web/carbon.scss` | Carbon's theme, grid, type styles and only the components we use, in the `carbon` cascade layer |
| `web/styles.css` | IBM Plex Sans, the Tailwind colour names that point at Carbon tokens, and the play board |
| `web/components/` | Header, footer, media card, loading and notice screens |

Pictures, animation, characters and 3D follow [visuals/MASTER.md](visuals/MASTER.md).

## Rules

- **Components.** Take them from `@carbon/react`. Add the component's line in `web/carbon.scss` when you use a new one. Give every built-in English label an Indonesian one.
- **Links that look like Carbon parts.** Use `as={Link}` where the component takes it, or put Carbon's class on a router `Link`, so the page does not reload.
- **Icons.** `@carbon/icons-react/es/<Name>`, one import per icon.
- **Layout.** Carbon's `Grid` and `Column` for pages, Tailwind for spacing inside them. Never use Tailwind for a colour, a font or a corner that is not in `styles.css`.
- **Type.** `type-page`, `type-section`, `type-group`, `type-item`, `type-lead`, `type-body`, `type-help`. Titles are plain phrases with no full stop.
- **Colour.** Blue is an action, green is right, red is wrong. Everything else is black, white and grey. Do not name a Tailwind colour `right` or `left`: `bg-right` already means a background position.
- **Corners** are square. A full circle is for things that are round in real life.
- **Less on the page.** One filled button in a view, no box inside a box, no number that nobody acts on, no text that repeats another. See the `simplify-screen` skill.
- **Motion** follows Carbon: about 0.24 seconds, ease out. It stops with the pause button and with the device's reduced motion setting.

# Atelier Design System

## Atelier colors

| Token | Color | Hex |
| --- | --- | --- |
| Background | ![#F5F7F6](https://placehold.co/32x32/F5F7F6/F5F7F6.png) | `#F5F7F6` |
| Surface | ![#FFFFFF](https://placehold.co/32x32/FFFFFF/FFFFFF.png) | `#FFFFFF` |
| Text | ![#202D35](https://placehold.co/32x32/202D35/202D35.png) | `#202D35` |
| Muted text | ![#66777B](https://placehold.co/32x32/66777B/66777B.png) | `#66777B` |
| Border | ![#DFE7E5](https://placehold.co/32x32/DFE7E5/DFE7E5.png) | `#DFE7E5` |
| Primary | ![#126B70](https://placehold.co/32x32/126B70/126B70.png) | `#126B70` |
| Primary soft | ![#E8F5F3](https://placehold.co/32x32/E8F5F3/E8F5F3.png) | `#E8F5F3` |
| Accent | ![#299A98](https://placehold.co/32x32/299A98/299A98.png) | `#299A98` |
| Accent soft | ![#B6DDD4](https://placehold.co/32x32/B6DDD4/B6DDD4.png) | `#B6DDD4` |
| Sidebar | ![#202D35](https://placehold.co/32x32/202D35/202D35.png) | `#202D35` |
| Sidebar text | ![#C9D5D5](https://placehold.co/32x32/C9D5D5/C9D5D5.png) | `#C9D5D5` |
| Sidebar muted | ![#899A9D](https://placehold.co/32x32/899A9D/899A9D.png) | `#899A9D` |
| Sidebar active | `rgba(255, 255, 255, 0.11)` | `rgba(255, 255, 255, 0.11)` |

### CSS variables

```css
.theme-teal {
  --background: #f5f7f6;
  --surface: #ffffff;
  --text: #202d35;
  --muted: #66777b;
  --border: #dfe7e5;
  --primary: #126b70;
  --primary-soft: #e8f5f3;
  --sidebar: #202d35;
  --sidebar-text: #c9d5d5;
  --sidebar-muted: #899a9d;
  --sidebar-active: rgba(255, 255, 255, 0.11);
  --accent: #299a98;
  --accent-soft: #b6ddd4;
}
```

## Atelier font

| Role | Font | Weight |
| --- | --- | --- |
| Heading | **Outfit** | 400–800 |
| Body | **Source Sans 3** | 400–700 |
| Monospace | **JetBrains Mono** | 400–600 |

```css
--font-heading: "Outfit", sans-serif;
--font-body: "Source Sans 3", sans-serif;
--font-mono: "JetBrains Mono", monospace;
```

## Typography

- Headings use Outfit.
- Interface copy and controls use Source Sans 3.
- IDs, dates, and technical labels use JetBrains Mono.
- Use optical hierarchy and compact tracking; avoid excessive letter spacing in long content.
- Maintain a neutral, editorial hierarchy rather than oversized display text.

## Spacing and shape

- Base radius: `12px`
- Sidebar width: `248px`
- Collapsed sidebar width: `76px`
- Standard card padding: `18px–24px`
- Standard control height: `38px–42px`
- Use `8px` spacing increments for layout rhythm.

```css
--radius: 12px;
--shadow:
  0 1px 3px rgba(32, 45, 53, 0.035),
  0 5px 14px rgba(32, 45, 53, 0.025);
```

## Core components

- **Sidebar:** dark teal-gray, with quiet separators and white active navigation text.
- **Cards:** white surface, subtle border, and low-contrast soft shadow.
- **Primary actions:** teal fill with white text.
- **Secondary actions:** white or pale teal surfaces with teal text and a thin border.
- **Status feedback:** use pale accent surfaces for positive states and reserve saturated teal for emphasis.
- **Charts:** primary teal for the selected series, accent teal for supporting data, and light neutral lines for grid structure.

## Usage guidance

- Use the primary color for links, selected controls, key actions, and active states.
- Use accent for success and refreshed/healthy states.
- Use text and muted text for clear information hierarchy.
- Avoid using sidebar or primary colors as large decorative backgrounds.
- Preserve WCAG-friendly contrast; verify text combinations before production use.

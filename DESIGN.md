# Transport Diary design system

## Direction

Build a clean white operations workspace. Use the Claymorphism reference for subtle raised surfaces and quiet inset highlights; use the NShine screenshots and walkthroughs for clear page hierarchy, operational grouping, and readable density. Keep surfaces white, text charcoal, and borders light gray. Use muted cocoa only for primary actions and selected navigation; do not use blue, green, pink, or amber as decorative accents. The result belongs to Transport Diary and must not copy NShine's name, logo, claims, prices, or media.

Use white and soft neutral gray surfaces with restrained cocoa accents. Reserve status colors for real status and validation states. Avoid decorative gradients, glass effects, oversized hero cards, repeated shortcut grids, and nested cards that compete with working data.

Transport Diary is the client-facing brand. Kodewaves appears only as software author/developer attribution where applicable. The public site explains the service, features, and INR plans. Private company operations stay in tenant workspaces; platform-owner controls stay in Platform Admin. No customer portal or customer sign-in.

## Palette

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| Primary ink/accent | `#544A41` | `#D0B18F` | Active links, selected controls, focus |
| Deep accent | `#3A342E` | `#E6C9A7` | Text on light accent surfaces |
| Accent surface | `#F1EFED` | `#3B3028` | Quiet selection and icon surfaces |
| Clay | `#8D6C4F` | `#CF936C` | Small emphasis and active-route marker |
| Page paper | `#F7F8F8` | `#1C1A17` | Workspace and public-site background |
| Raised surface | `#FFFFFF` | `#27241F` | Forms, records, menus, and panels |
| Rule | `#E4E5E6` | `#45413A` | Tables and separators |
| Body ink | `#242424` | `#F2ECE4` | Primary text |
| Secondary ink | `#616161` | `#BBB1A5` | Supporting text |

Primary actions use a dark cocoa fill with white text. Dashboard metrics use neutral white cards; semantic status labels retain their meaning. Preserve accessible contrast and keyboard focus.

## Type and layout

- Use the platform's system sans-serif stack for a familiar, readable operations UI.
- Keep company scope and primary actions visible in the top shell; place every product module in one persistent sidebar.
- Show modules as peer rows at the sidebar root. A module expands to its direct pages only. Do not put section accordions inside modules or duplicate module navigation in page content.
- Keep dashboard hierarchy focused on current work, real activity, and next actions. Avoid duplicate cards that only repeat sidebar destinations.
- Tables, maps, forms, and detail panels stay flat enough for scanning; use raised depth selectively for menus and distinct working surfaces.
- At narrow widths, use the existing drawer, reflow filters and actions, preserve identifiers/status/next action, and horizontally scroll tables that cannot become readable rows.
- Keep headers, dropdowns, drawers, dialogs, messages, and navigation customization above the workspace and usable with keyboard, mouse, and touch.

## Components and behavior

- Use the same warm clay system across the public site, sign-in, company console, finance, warehouse, AI, settings, and Platform Admin while retaining role-specific tasks.
- Tables keep sortable headers and clear labels. Empty, delayed, failed, loading, and disabled states remain visible and named.
- Existing route and API ability checks remain the access boundary. Sidebar visibility must never grant access.
- Destructive actions retain confirmation. Status colors remain semantic rather than becoming brand colors.
- Startup and in-app loading use the Transport Diary route mark and respect reduced-motion preferences.
- Retain required copyright, license, and corresponding-source access without promoting upstream products or exposing internal operator data on marketing pages.

## Product constraints

- Keep existing Admin, vendor, driver-tool, finance, and warehouse workflows and feature gates. The native driver app remains deferred for this release sequence.
- Do not add customer sign-in, a customer portal, Storefront, or commerce.
- New financial records use INR; historical values preserve their stored currency and amount.
- Route illustrations and dashboard figures must be backed by real data or clearly marked as sample data.

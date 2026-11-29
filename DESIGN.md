# Transport Diary signed-in design system

## Direction

Redesign the authenticated Transport Diary workspace from the supplied NShine transport-app walkthrough. Follow its light ERP surfaces, compact data density, persistent sidebar, task-oriented page hierarchy, and orange/peach interaction cues. The NShine walkthrough is the UI reference; Claymorphism is not part of this design.

Keep the product's own identity, labels, data, routes, and permission model. Do not copy NShine assets, brand, claims, prices, or customer data. This design scope is the post-sign-in console: dashboard, operational modules, finance, warehouse, tracking, administration, settings, forms, and details. Public-site work is separate.

## Color and surfaces

| Token | Value | Use |
| --- | --- | --- |
| App canvas | #F5F6F5 | Main workspace background |
| Panel | #FFFFFF | Sidebar, forms, tables, menus, and detail views |
| Primary action | #B65B32 | Create, save, and other primary actions |
| Primary hover | #934526 | Hover/pressed action |
| Active navigation | #FFF1E8 | Selected sidebar row |
| Active ink | #8E4325 | Selected row text and icon |
| Text | #252522 | Main content |
| Muted text | #66645F | Supporting text and labels |
| Divider | #E3E3DF | Table rules and panel boundaries |

Keep status colors semantic for success, warning, failure, and validation. Existing blue links/toggles may remain where their function uses them; blue is not the brand color or primary button fill. Use no dark console theme, decorative gradients, glass, oversized soft cards, inset clay effects, or ornamental shadows.

## Signed-in shell and navigation

- Keep one persistent white sidebar and one slim top header across authenticated panels.
- Start the sidebar with Dashboard, followed by always-visible section headings and direct page links. Use one level only; do not nest accordions or hide pages behind section toggles.
- Keep role filtering authoritative: inaccessible pages must not become links. Show a restricted module only as a locked label where useful.
- Remove the sidebar “Workspace” label, sidebar booking button, and sidebar collapse control. Search belongs in the center of the top bar; put permission-gated Create booking there in place of the locale selector.
- Place the Transport Diary wordmark beside its mark in the header. Keep organization, notifications, messages, and profile controls in the header.
- On narrow screens, retain the menu button and drawer. Keep all pages available through the same one-level sections.

## Panel patterns

- Use a clear page title, relevant primary action, then the page's filters and table/form. Keep a record's key state and permitted next action close to its details.
- Use compact, readable ERP tables with persistent identifiers, status, filters, pagination, and row actions. Use tabs for related records such as maintenance history and documents.
- Use white panels with thin neutral borders and only a shallow shadow where separation needs it. Avoid repeated shortcut-card grids and nested card stacks.
- Every panel must have named loading, empty, error, validation, and access-denied states. Never use invented sample records as live data.
- Keep actions aligned with existing abilities and backend authorization. Hide or disable controls the current role cannot use; a visible menu entry never grants access.
- Preserve keyboard focus, readable contrast, reduced motion, and table overflow behavior at phone widths.

## Product and attribution

Transport Diary is the client-facing product name. Keep Kodewaves in required software-author/copyright attribution, not as the workspace brand. Preserve third-party notices, upstream identifiers needed by the code, and required corresponding-source access.
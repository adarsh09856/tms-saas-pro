# Transport Diary console redesign

Scope: every signed-in web panel. Transport Diary's workflows and branding determine the design. Keep the single sidebar pattern the user approved. Public pages and the driver app are outside this redesign.

## Shared elements

| Element | Design decision |
| --- | --- |
| Color | White panels and navigation, cool near-white canvas (#F6F8FA), slate text (#17212E), subtle borders (#E1E6EC), muted terracotta (#A84C2B) for primary actions, pale terracotta (#FFF0E9) for selection. Reserve green, amber and red for status. Use text and icons alongside color. |
| Header | Logo and Transport Diary wordmark on the left, workspace search centered, one Create booking action, then notifications, organization and profile. Give search a flexible width so utilities stay reachable. At phone widths use labeled icon controls and an expandable search field. |
| Sidebar | Dashboard first, followed by static section headings and direct links for all installed modules the role may use. Remove nested menus, duplicate links and secondary sidebars. Keep one scroll area. Desktop stays open. Phones use the same navigation in a drawer with a keyboard accessible close control. |
| Page header | Page title, optional context such as a record count, and a primary action if the page needs one. Use one Create booking action when the global action is already present. Put view switches beside the list they affect. |
| Lists | Put search, date and status filters on one toolbar. Show active filters, reset and record count. Keep column labels short, currency right aligned and row actions in one predictable place. Keep horizontal scrolling inside wide tables. |
| Forms | Group fields by task. Keep labels visible, show errors next to their fields, preserve input on validation failure, and keep Save and Cancel reachable. Use a single column on phones and move long editors to a full page. |
| Feedback | Provide distinct loading, empty, filtered-empty, permission and error states. Use real counts and actionable empty states. Preserve keyboard focus and show a visible focus ring. |

## Page-by-page plan

| Page | Layout and workflow |
| --- | --- |
| Dashboard | Compact title and dashboard selector. Pack only permitted metrics into the grid so unavailable widgets leave no holes. Put actionable work below the metrics, such as pending dispatch, delivery exceptions and outstanding payments where authorized. Keep the live map in its own panel below the daily work. |
| Orders list, board and map | Open on the searchable Orders table. Keep Table, Board and Map as sibling views with shared filters where supported. Keep status, customer, schedule, assigned resources and row actions easy to scan. |
| Booking create, detail and edit | Lead with customer and booking details, then stops, assignments, service options and proof requirements. Use the map as supporting route context. Show activity, POD and billing as clearly labeled sections on the detail page. |
| Dispatch and Scheduler | Show assignment readiness, conflicts and exceptions before dispatch. Keep schedule controls above the board or calendar. Preserve filters when opening and closing a record. |
| People | Give Customers, Contacts, Drivers and Vendors direct links. Use the same list and editor structure. Show role-specific details such as driver assignment or vendor integration on the relevant record. |
| Fleet, Maintenance and Tracking | Give Vehicles, Trailers, Fleets, Work orders, Inspections, Live tracking and Devices direct entries under their respective headings. Keep status and availability in lists and history on details. Tracking gives the map priority and keeps filters near the map. |
| Finance and Reports | Give Invoices, Payments, Accounting and Reports separate destinations. Display INR consistently. Keep invoice status, amount due and payment history visible in the relevant view. Use filters and export controls on reports. |
| Warehouse | Arrange inventory, products, facilities, purchase and sales orders, stock movements and audits under Warehouse. Show stock on hand and exceptions on the pages where users act on them. |
| AI, integrations and extensions | Separate suggestions and review queues from automation settings. Keep setup state, recent activity, and error recovery visible. Preserve existing permission checks. |
| Team, Settings and Platform Admin | Keep profile and organization settings distinct from platform controls. Give authorized admins a separate section in the same sidebar. Use consistent form sections and explicit save feedback. |

## Implementation and release

1. Inventory destinations and permissions, then implement the shell, dashboard grid and common controls together. Reuse shared components instead of stacking page-specific CSS overrides.
2. Apply the components across Orders, Dispatch, People, Fleet and Tracking. Then apply them across Finance, Warehouse, Settings, Admin and extensions. Audit each module's list, detail, form and state changes.
3. Run one grouped acceptance pass through navigation, booking, assignment, dispatch, delivery/POD and billing, followed by representative warehouse and admin flows. Check desktop and phone layouts, role boundaries, tenant isolation and deep links with fictional data.
4. Build and publish to the existing console on the current VPS. Verify the served release and capture the actual redesigned screens for review.

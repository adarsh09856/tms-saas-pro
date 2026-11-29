# Signed-in architecture and release roadmap

The authenticated Ember console owns the header and workspace sidebar. Engines mounted in `console/app/router.js` own their screens, route guards and local controls. The sidebar combines static routes and extension registrations in `console/app/controllers/console.js`. Laravel API policies are the final authorization boundary. A menu entry is never proof that a user may read or change a record.

| Area | Route owner and entry | Access and acceptance |
| --- | --- | --- |
| Dashboard | Console, `/dashboard` | Authenticated workspace. Verify company switching refreshes the displayed data. |
| Orders and dispatch | Fleet Ops, `/fleet-ops`. Map, table and board are layouts of the same orders route. Board is `?layout=kanban`. | Orders route checks `fleet-ops list order`. Verify direct links and reload for all three layouts and preserve the selected tab while working in Orders. |
| Create booking | Fleet Ops, `/fleet-ops/new` | The route checks `fleet-ops create order` separately from listing. Verify form header, fields and actions at narrow and desktop widths and keep the global sidebar reachable. |
| Fleet, maintenance and tracking | Fleet Ops management, maintenance and connectivity routes | Compare the declared resource permissions to route and API policies. Open each link before retiring duplicate navigation. |
| Finance and reports | Ledger, `/ledger`, plus Fleet Ops analytics | Verify billing and report permissions separately and check INR totals throughout booking, invoice and payment. |
| Warehouse | Pallet, `/pallet` | Verify catalog, facilities, inventory and order links with an enabled warehouse role. Exercise a stock movement. |
| Team, API, extensions and AI | IAM, Developers, Registry Bridge and AI engines | Check extension availability, page permissions and API restrictions independently. Audit destinations registered through extensions. |
| Account and Platform Admin | Host settings and admin routes | The admin route checks `currentUser.isAdmin`. Verify company staff cannot access admin pages by URL. |

## Release order

1. Enumerate each engine's routes and registrations, match them to route guards and API policies, and record missing or duplicate links.
2. Validate the shared white console shell and direct section links with representative roles. Use the NShine walkthrough for workflow and navigation comparison and keep Transport Diary's own visual identity.
3. Review each signed-in workflow from list to detail to action. Start with Orders, dispatch and proof of delivery, then cover fleet, finance, warehouse, team access and automation.
4. Verify onboarding and the public SaaS entry points separately from workspace and platform admin. Keep the driver app deferred and vendor domains out of the current redesign.
5. Verify tenant isolation and the principal workflows on the production build. Push intended sources, publish on the existing VPS, and confirm the served build and authenticated behavior at `https://tms.kodewaves.in`.

The route graph and the Orders, Create booking, and Platform Admin guards above were checked in source. The rest of the matrix defines checks still to be completed. Browser results must identify the role, workspace, URL and served release.

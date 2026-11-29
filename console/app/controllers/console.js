import Controller from '@ember/controller';
import { tracked } from '@glimmer/tracking';
import { inject as service } from '@ember/service';
import { later } from '@ember/runloop';
import { action } from '@ember/object';
import { isArray } from '@ember/array';
import { dasherize } from '@ember/string';
import first from '@fleetbase/ember-core/utils/first';

const workspaceModuleTitles = {
    'fleet-ops': 'Bookings & Dispatch',
    ledger: 'Finance & Reporting',
    pallet: 'Warehouse & Stock',
    iam: 'Team & Access',
    developers: 'Integrations & API',
    'registry-bridge': 'Extensions',
    ai: 'AI & Automation',
};

const defaultWorkspaceModuleOrder = [
    'fleet-ops',
    'fleet-ops-bookings',
    'fleet-ops-fleet',
    'fleet-ops-maintenance',
    'fleet-ops-tracking',
    'fleet-ops-reports',
    'fleet-ops-settings',
    'fleet-ops-tools',
    'ledger',
    'pallet',
    'iam',
    'developers',
    'ai',
    'registry-bridge',
    'workspace-settings',
    'platform-administration',
];

const installedWorkspaceModules = [
    { id: 'fleet-ops', extension: '@fleetbase/fleetops-engine', title: 'Bookings & Dispatch', icon: 'route' },
    { id: 'ledger', extension: '@fleetbase/ledger-engine', title: 'Finance & Reporting', icon: 'file-invoice-dollar' },
    { id: 'pallet', extension: '@fleetbase/pallet-engine', title: 'Warehouse & Stock', icon: 'warehouse' },
    { id: 'iam', extension: '@fleetbase/iam-engine', title: 'Team & Access', icon: 'users' },
    { id: 'developers', extension: '@fleetbase/dev-engine', title: 'Integrations & API', icon: 'plug' },
    { id: 'registry-bridge', extension: '@fleetbase/registry-bridge-engine', title: 'Extensions', icon: 'puzzle-piece' },
    { id: 'ai', extension: '@fleetbase/ai-engine', title: 'AI & Automation', icon: 'wand-magic-sparkles' },
];

const workspaceModuleLinks = {
    'fleet-ops': [
        ['Orders', 'console.fleet-ops.operations.orders', 'Operations', 'map-location-dot'],
        ['Dispatch', 'console.fleet-ops.operations.orchestrator', 'Operations', 'circle-nodes'],
        ['Scheduler', 'console.fleet-ops.operations.scheduler', 'Operations', 'calendar-day'],
        ['Order configuration', 'console.fleet-ops.operations.order-config', 'Operations', 'diagram-project'],
        ['Routes', 'console.fleet-ops.operations.routes', 'Operations', 'route'],
        ['Service rates', 'console.fleet-ops.operations.service-rates', 'Operations', 'file-invoice-dollar'],
        ['Radar', 'console.fleet-ops.management.index', 'Resources', 'satellite-dish'],
        ['Drivers', 'console.fleet-ops.management.drivers', 'Resources', 'id-card'],
        ['Vehicles', 'console.fleet-ops.management.vehicles', 'Resources', 'truck'],
        ['Trailers', 'console.fleet-ops.management.trailers', 'Resources', 'trailer'],
        ['Fleets', 'console.fleet-ops.management.fleets', 'Resources', 'user-group'],
        ['Vendors', 'console.fleet-ops.management.vendors', 'Resources', 'warehouse'],
        ['Integrated vendors', 'console.fleet-ops.management.vendors.integrated', 'Resources', 'handshake'],
        ['Contacts', 'console.fleet-ops.management.contacts', 'Resources', 'address-book'],
        ['Customers', 'console.fleet-ops.management.contacts.customers', 'Resources', 'users'],
        ['Places', 'console.fleet-ops.management.places', 'Resources', 'location-dot'],
        ['Fuel reports', 'console.fleet-ops.management.fuel-reports', 'Resources', 'gas-pump'],
        ['Fuel transactions', 'console.fleet-ops.management.fuel-transactions', 'Resources', 'credit-card'],
        ['Issues', 'console.fleet-ops.management.issues', 'Resources', 'triangle-exclamation'],
        ['Maintenance hub', 'console.fleet-ops.maintenance.index', 'Maintenance', 'wrench'],
        ['Inspection forms', 'console.fleet-ops.maintenance.inspection-forms', 'Maintenance', 'clipboard-check'],
        ['Inspections', 'console.fleet-ops.maintenance.inspection-submissions', 'Maintenance', 'list-check'],
        ['Schedules', 'console.fleet-ops.maintenance.schedules', 'Maintenance', 'calendar-days'],
        ['Work orders', 'console.fleet-ops.maintenance.work-orders', 'Maintenance', 'clipboard-list'],
        ['Maintenance history', 'console.fleet-ops.maintenance.maintenances', 'Maintenance', 'clock-rotate-left'],
        ['Equipment', 'console.fleet-ops.maintenance.equipment', 'Maintenance', 'trailer'],
        ['Parts', 'console.fleet-ops.maintenance.parts', 'Maintenance', 'gear'],
        ['Telematics', 'console.fleet-ops.connectivity.telematics', 'Connectivity', 'satellite-dish'],
        ['Live tracking', 'console.fleet-ops.connectivity.tracking', 'Connectivity', 'location-crosshairs'],
        ['Fuel providers', 'console.fleet-ops.connectivity.fuel-providers', 'Connectivity', 'gas-pump'],
        ['Devices', 'console.fleet-ops.connectivity.devices', 'Connectivity', 'hard-drive'],
        ['Sensors', 'console.fleet-ops.connectivity.sensors', 'Connectivity', 'temperature-full'],
        ['Events', 'console.fleet-ops.connectivity.events', 'Connectivity', 'stream'],
        ['Dashboard', 'console.fleet-ops.analytics.index', 'Analytics', 'chart-line'],
        ['Reports', 'console.fleet-ops.analytics.reports', 'Analytics', 'file-import'],
        ['Settings overview', 'console.fleet-ops.settings.index', 'Settings', 'sliders'],
        ['Navigator app settings', 'console.fleet-ops.settings.navigator-app', 'Settings', 'location-arrow'],
        ['Map', 'console.fleet-ops.settings.map', 'Settings', 'map'],
        ['Payments', 'console.fleet-ops.settings.payments', 'Settings', 'cash-register'],
        ['Notifications', 'console.fleet-ops.settings.notifications', 'Settings', 'bell'],
        ['Routing', 'console.fleet-ops.settings.routing', 'Settings', 'route'],
        ['Dispatch settings', 'console.fleet-ops.settings.orchestrator', 'Settings', 'circle-nodes'],
        ['Scheduling', 'console.fleet-ops.settings.scheduling', 'Settings', 'calendar-days'],
        ['Tracking page', 'console.fleet-ops.settings.tracking-page', 'Settings', 'magnifying-glass-location'],
        ['Telematics settings', 'console.fleet-ops.settings.telematics', 'Settings', 'satellite-dish'],
        ['Custom fields', 'console.fleet-ops.settings.custom-fields', 'Settings', 'pen-to-square'],
        ['Avatars', 'console.fleet-ops.settings.avatars', 'Settings', 'icons'],
    ],
    pallet: [
        ['Warehouse overview', 'console.pallet.home', '', 'warehouse'],
        ['Products', 'console.pallet.catalog.products', 'Catalog', 'box'],
        ['Suppliers', 'console.pallet.catalog.suppliers', 'Catalog', 'truck-field'],
        ['Warehouses', 'console.pallet.facilities.warehouses', 'Facilities', 'warehouse'],
        ['Locations', 'console.pallet.facilities.locations', 'Facilities', 'location-dot'],
        ['Zones', 'console.pallet.facilities.zones', 'Facilities', 'draw-polygon'],
        ['Inventory', 'console.pallet.inventory.index', 'Inventory', 'boxes-stacked'],
        ['Batches', 'console.pallet.inventory.batches', 'Inventory', 'layer-group'],
        ['Stock Adjustments', 'console.pallet.inventory.adjustments', 'Inventory', 'sliders'],
        ['Low Stock', 'console.pallet.inventory.low-stock', 'Inventory', 'triangle-exclamation'],
        ['Expired Stock', 'console.pallet.inventory.expired-stock', 'Inventory', 'calendar-xmark'],
        ['Purchase Orders', 'console.pallet.orders.purchase-orders', 'Orders', 'truck-ramp-box'],
        ['Sales Orders', 'console.pallet.orders.sales-orders', 'Orders', 'file-invoice'],
        ['Transfers', 'console.pallet.operations.transfers', 'Operations', 'right-left'],
        ['Cycle Counts', 'console.pallet.operations.cycle-counts', 'Operations', 'list-check'],
        ['Pick Lists', 'console.pallet.operations.pick-lists', 'Operations', 'clipboard-list'],
        ['Waves', 'console.pallet.operations.waves', 'Operations', 'water'],
        ['Reservations', 'console.pallet.operations.reservations', 'Operations', 'bookmark'],
        ['Reports', 'console.pallet.analytics.reports', 'Analytics', 'chart-column'],
        ['Audits', 'console.pallet.analytics.audits', 'Analytics', 'clipboard-check'],
    ],
    ledger: [
        ['Finance overview', 'console.ledger.home', '', 'gauge-high'],
        ['Invoices', 'console.ledger.billing.invoices', 'Billing', 'file-invoice-dollar'],
        ['Invoice Templates', 'console.ledger.billing.invoice-templates.index', 'Billing', 'file-invoice'],
        ['Wallets', 'console.ledger.payments.wallets', 'Payments', 'wallet'],
        ['Transactions', 'console.ledger.payments.transactions', 'Payments', 'money-bill-transfer'],
        ['Payment gateways', 'console.ledger.payments.gateways', 'Payments', 'credit-card'],
        ['Chart of accounts', 'console.ledger.accounting.accounts', 'Accounting', 'sitemap'],
        ['Journal entries', 'console.ledger.accounting.journal', 'Accounting', 'book'],
        ['General ledger', 'console.ledger.accounting.general-ledger', 'Accounting', 'book-open'],
        ['Reports overview', 'console.ledger.reports.index', 'Reports', 'chart-column'],
        ['Income Statement', 'console.ledger.reports.income-statement', 'Reports', 'chart-line'],
        ['Balance Sheet', 'console.ledger.reports.balance-sheet', 'Reports', 'scale-balanced'],
        ['Trial Balance', 'console.ledger.reports.trial-balance', 'Reports', 'list-ol'],
        ['Cash Flow', 'console.ledger.reports.cash-flow', 'Reports', 'money-bill-transfer'],
        ['AR Aging', 'console.ledger.reports.ar-aging', 'Reports', 'clock'],
        ['Wallet Summary', 'console.ledger.reports.wallet-summary', 'Reports', 'wallet'],
        ['Invoice Settings', 'console.ledger.settings.invoice', 'Settings', 'gear'],
        ['Payment Settings', 'console.ledger.settings.payment', 'Settings', 'credit-card'],
        ['Accounting Settings', 'console.ledger.settings.accounting', 'Settings', 'gear'],
    ],
    iam: [
        ['Access overview', 'console.iam.home', 'People and access', 'gauge-high'],
        ['Users', 'console.iam.users', 'People and access', 'user'],
        ['Groups', 'console.iam.groups', 'People and access', 'people-group'],
        ['Roles', 'console.iam.roles', 'People and access', 'user-tag'],
        ['Policies', 'console.iam.policies', 'People and access', 'file-shield'],
    ],
    developers: [
        ['Developer overview', 'console.developers.home.index', '', 'gauge-high'],
        ['API keys', 'console.developers.api-keys', 'Integrations', 'key'],
        ['Webhooks', 'console.developers.webhooks', 'Integrations', 'globe'],
        ['Sockets', 'console.developers.sockets', 'Activity', 'plug'],
        ['Events', 'console.developers.events', 'Activity', 'bolt'],
        ['Logs', 'console.developers.logs', 'Activity', 'terminal'],
    ],
    'registry-bridge': [
        ['Explore extensions', 'console.extensions.explore', 'Extensions', 'compass'],
        ['Installed extensions', 'console.extensions.installed', 'Extensions', 'puzzle-piece'],
        ['Purchased extensions', 'console.extensions.purchased', 'Extensions', 'receipt'],
        ['Extension catalog', 'console.extensions.developers.extensions.index', 'Developer tools', 'code'],
        ['Extension analytics', 'console.extensions.developers.analytics', 'Developer tools', 'chart-line'],
        ['Extension payments', 'console.extensions.developers.payments.index', 'Developer tools', 'credit-card'],
        ['Registry credentials', 'console.extensions.developers.credentials', 'Developer tools', 'key'],
    ],
    ai: [['AI assistant', 'console.ai.home', 'Assistant', 'wand-magic-sparkles']],
};

const fleetOpsWorkspaceGroups = [
    { id: 'fleet-ops-bookings', title: 'Bookings & Dispatch', icon: 'route' },
    { id: 'fleet-ops-fleet', title: 'Fleet & People', icon: 'truck-fast' },
    { id: 'fleet-ops-maintenance', title: 'Maintenance', icon: 'wrench' },
    { id: 'fleet-ops-tracking', title: 'Tracking & Devices', icon: 'satellite-dish' },
    { id: 'fleet-ops-reports', title: 'Reports', icon: 'chart-line' },
    { id: 'fleet-ops-settings', title: 'Operations Settings', icon: 'sliders' },
    { id: 'fleet-ops-tools', title: 'Operations Tools', icon: 'toolbox' },
];

const fleetOpsWorkspaceGroupForChild = (child) => {
    const route = child.route ?? '';

    if (route === 'console.fleet-ops.management.index' || route.includes('.operations.') || child.section === 'Operations') {
        return 'fleet-ops-bookings';
    }
    if (route.includes('.maintenance.') || child.section === 'Maintenance') {
        return 'fleet-ops-maintenance';
    }
    if (route.includes('.connectivity.') || child.section === 'Connectivity') {
        return 'fleet-ops-tracking';
    }
    if (route.includes('.analytics.') || child.section === 'Analytics') {
        return 'fleet-ops-reports';
    }
    if (route.includes('.settings.') || child.section === 'Settings') {
        return 'fleet-ops-settings';
    }
    if (route.includes('.management.') || child.section === 'Resources') {
        return 'fleet-ops-fleet';
    }

    return 'fleet-ops-tools';
};

const fleetOpsRoutePermissions = {
    'operations.orders': 'fleet-ops list order',
    'operations.orchestrator': 'fleet-ops list order',
    'operations.scheduler': 'fleet-ops list order',
    'operations.order-config': 'fleet-ops list order-config',
    'operations.routes': 'fleet-ops list route',
    'operations.service-rates': 'fleet-ops list service-rate',
    management: 'fleet-ops list driver',
    'management.drivers': 'fleet-ops list driver',
    'management.vehicles': 'fleet-ops list vehicle',
    'management.trailers': 'fleet-ops list trailer',
    'management.fleets': 'fleet-ops list fleet',
    'management.vendors': 'fleet-ops list vendor',
    'management.vendors.integrated': 'fleet-ops list integrated-vendor',
    'management.contacts': 'fleet-ops list contact',
    // Customer records are contact records with type=customer; the list request
    // still uses the contact collection and shares its list permission.
    'management.contacts.customers': 'fleet-ops list contact',
    'management.places': 'fleet-ops list place',
    'management.fuel-reports': 'fleet-ops list fuel-report',
    'management.fuel-transactions': 'fleet-ops list fuel-provider-transaction',
    'management.issues': 'fleet-ops list issue',
    'maintenance.index': 'fleet-ops list work-order',
    'maintenance.inspection-forms': 'fleet-ops list inspection-form',
    'maintenance.inspection-submissions': 'fleet-ops list inspection-submission',
    'maintenance.schedules': 'fleet-ops list maintenance-schedule',
    'maintenance.work-orders': 'fleet-ops list work-order',
    'maintenance.maintenances': 'fleet-ops list maintenance',
    'maintenance.equipment': 'fleet-ops list equipment',
    'maintenance.parts': 'fleet-ops list part',
    'connectivity.telematics': 'fleet-ops list telematic',
    'connectivity.tracking': 'fleet-ops list vehicle',
    'connectivity.fuel-providers': 'fleet-ops list fuel-provider-connection',
    'connectivity.devices': 'fleet-ops list device',
    'connectivity.sensors': 'fleet-ops list sensor',
    'connectivity.events': 'fleet-ops list device-event',
    analytics: 'fleet-ops view analytics',
    'analytics.reports': 'iam list report',
    'settings.navigator-app': 'fleet-ops view navigator-settings',
    'settings.map': 'fleet-ops view map-settings',
    'settings.payments': 'fleet-ops view payments',
    'settings.notifications': 'fleet-ops view notification-settings',
    'settings.routing': 'fleet-ops view routing-settings',
    'settings.orchestrator': 'fleet-ops view routing-settings',
    'settings.scheduling': 'fleet-ops view scheduling-settings',
    'settings.tracking-page': 'fleet-ops view tracking-page-settings',
    'settings.telematics': 'fleet-ops view telematics-settings',
    'settings.custom-fields': 'fleet-ops list custom-field',
    'settings.avatars': 'fleet-ops list avatar',
};

function canViewWorkspaceRoute(abilities, permission) {
    if (!permission) {
        return true;
    }
    try {
        return abilities.can(permission);
    } catch (_) {
        // Navigation is a discovery aid, not an authorization boundary. Keep the
        // destination discoverable if a plugin has not registered its ability yet;
        // route guards and API policies still enforce access before any data loads.
        return true;
    }
}

const ledgerRoutePermissions = {
    'billing.invoices': 'ledger list invoice',
    'billing.invoice-templates': 'ledger list invoice-template',
    'payments.wallets': 'ledger list wallet',
    'payments.transactions': 'ledger list transaction',
    'payments.gateways': 'ledger list gateway',
    'accounting.accounts': 'ledger list account',
    'accounting.journal': 'ledger list journal',
    'accounting.general-ledger': 'ledger view-general-ledger report',
    reports: 'ledger view-dashboard report',
    'reports.income-statement': 'ledger view-income-statement report',
    'reports.balance-sheet': 'ledger view-balance-sheet report',
    'reports.trial-balance': 'ledger view-trial-balance report',
    'reports.cash-flow': 'ledger view-cash-flow report',
    'reports.ar-aging': 'ledger view-ar-aging report',
    'reports.wallet-summary': 'ledger view-wallet-summary report',
    'settings.invoice': 'ledger view invoice-settings',
    'settings.payment': 'ledger view payment-settings',
    'settings.accounting': 'ledger view accounting-settings',
};
const warehouseRoutePermissions = {
    'catalog.products': 'pallet list product',
    'catalog.suppliers': 'pallet list supplier',
    'facilities.warehouses': 'pallet list warehouse',
    'facilities.locations': 'pallet list bin-location',
    'facilities.zones': 'pallet list warehouse-zone',
    inventory: 'pallet list inventory',
    'inventory.batches': 'pallet list batch',
    'inventory.adjustments': 'pallet list stock-adjustment',
    'inventory.low-stock': 'pallet list inventory',
    'inventory.expired-stock': 'pallet list inventory',
    'orders.purchase-orders': 'pallet list purchase-order',
    'orders.sales-orders': 'pallet list sales-order',
    'operations.transfers': 'pallet list stock-transfer',
    'operations.cycle-counts': 'pallet list cycle-count',
    'operations.pick-lists': 'pallet list pick-list',
    'operations.waves': 'pallet list wave',
    'operations.reservations': 'pallet list inventory-reservation',
    'analytics.reports': 'pallet list analytics',
    'analytics.audits': 'pallet list audit',
};

const iamRoutePermissions = {
    users: 'iam list user',
    groups: 'iam list group',
    roles: 'iam list role',
    policies: 'iam list policy',
};

const developerRoutePermissions = {
    'api-keys': 'developers list api-key',
    webhooks: 'developers list webhook',
    sockets: 'developers list socket',
    events: 'developers list event',
    logs: 'developers list log',
};

const registryRoutePermissions = {
    explore: 'registry-bridge list extension',
    installed: 'registry-bridge list extension-install',
    purchased: 'registry-bridge list extension-purchase',
    'developers.extensions': 'registry-bridge list extension-bundle',
    'developers.analytics': 'registry-bridge list extension-analytic',
    'developers.payments': 'registry-bridge list extension-payment',
    'developers.credentials': 'registry-bridge list registry-token',
};

const accountWorkspaceLinks = [
    ['My account', 'console.account', 'Account', 'user'],
    ['Organizations', 'console.account.organizations', 'Account', 'building'],
    ['Sign-in and security', 'console.account.auth', 'Account', 'shield-halved'],
    ['Workspace settings', 'console.settings', 'Preferences', 'gear'],
    ['Notification settings', 'console.settings.notifications', 'Preferences', 'bell'],
    ['Two-factor authentication', 'console.settings.two-fa', 'Preferences', 'key'],
];

const platformAdministrationLinks = [
    ['Overview', 'console.admin.index', 'Platform', 'gauge-high'],
    ['Transport companies', 'console.admin.organizations.index', 'Companies', 'building'],
    ['Plans and subscriptions', 'console.admin.billing-plans', 'Companies', 'credit-card'],
    ['Walkthrough requests', 'console.admin.walkthrough-requests', 'Companies', 'calendar-check'],
    ['API consumers', 'console.admin.api-consumers', 'Access and security', 'users'],
    ['OAuth applications', 'console.admin.oauth-apps', 'Access and security', 'key'],
    ['OAuth settings', 'console.admin.oauth-settings', 'Access and security', 'shield-halved'],
    ['Platform API token', 'console.admin.platform-api-token', 'Access and security', 'fingerprint'],
    ['Rate limits', 'console.admin.rate-limits', 'Access and security', 'gauge'],
    ['SMS guard', 'console.admin.sms-guard', 'Access and security', 'message'],
    ['Two-factor policy', 'console.admin.two-fa-settings', 'Access and security', 'lock'],
    ['Brand settings', 'console.admin.branding', 'Platform settings', 'palette'],
    ['System settings', 'console.admin.config', 'Platform settings', 'sliders'],
    ['Database', 'console.admin.config.database', 'Platform settings', 'database'],
    ['Cache', 'console.admin.config.cache', 'Platform settings', 'bolt'],
    ['File storage', 'console.admin.config.filesystem', 'Platform settings', 'hard-drive'],
    ['Email delivery', 'console.admin.config.mail', 'Platform settings', 'envelope'],
    ['Notification channels', 'console.admin.config.notification-channels', 'Platform settings', 'bell'],
    ['Queue', 'console.admin.config.queue', 'Platform settings', 'layer-group'],
    ['Services', 'console.admin.config.services', 'Platform settings', 'sliders'],
    ['Realtime sockets', 'console.admin.config.socket', 'Platform settings', 'plug'],
    ['Database backups', 'console.admin.database-backups', 'Operations', 'box-archive'],
    ['Schedule monitor', 'console.admin.schedule-monitor', 'Operations', 'clock'],
];

export default class ConsoleController extends Controller {
    @service currentUser;
    @service modalsManager;
    @service session;
    @service fetch;
    @service notifications;
    @service router;
    @service intl;
    @service universe;
    @service('universe/menu-service') menuService;
    @service abilities;
    @service sidebar;
    @service('universe/extension-manager') extensionManager;
    @tracked organizations = [];
    @tracked menuItems = [];
    @tracked userMenuItems = [];
    @tracked organizationMenuItems = [];
    @tracked workspaceNavigationQuery = '';
    @tracked expandedWorkspaceModuleId = null;
    @tracked workspaceModuleExpansionWasChanged = false;
    workspaceNavigationShortcutHandler = null;
    workspaceNavigationShortcutWindow = null;

    get currentRouteClass() {
        return dasherize(this.router.currentRouteName.replace(/\./g, ' '));
    }

    get canCreateWorkspaceBooking() {
        try {
            return this.abilities.can('fleet-ops create order');
        } catch (_) {
            return false;
        }
    }

    @action toggleWorkspaceNavigation() {
        this.sidebar.toggle();
    }

    @action expandWorkspaceNavigation() {
        this.sidebar.show();
    }

    @action updateWorkspaceNavigationQuery(event) {
        this.workspaceNavigationQuery = event.target.value;
    }

    @action clearWorkspaceNavigationQuery() {
        this.workspaceNavigationQuery = '';
        this.workspaceModuleExpansionWasChanged = false;
        this.expandedWorkspaceModuleId = null;
    }

    @action toggleWorkspaceModule(moduleId) {
        const currentlyExpanded = this.workspaceDirectory.find((item) => item.id === moduleId)?.isExpanded ?? false;
        this.workspaceModuleExpansionWasChanged = true;
        this.expandedWorkspaceModuleId = currentlyExpanded ? null : moduleId;
    }

    @action setupWorkspaceNavigationSearch(input) {
        const targetWindow = input.ownerDocument.defaultView;
        if (!targetWindow) {
            return;
        }

        this.workspaceNavigationShortcutHandler = (event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === 'k') {
                event.preventDefault();
                this.sidebar.show();
                input.focus();
                input.select();
            } else if (event.key === 'Escape' && input.ownerDocument.activeElement === input && this.workspaceNavigationQuery) {
                this.clearWorkspaceNavigationQuery();
            }
        };
        this.workspaceNavigationShortcutWindow = targetWindow;
        targetWindow.addEventListener('keydown', this.workspaceNavigationShortcutHandler);
    }

    @action teardownWorkspaceNavigationSearch() {
        if (this.workspaceNavigationShortcutHandler && this.workspaceNavigationShortcutWindow) {
            this.workspaceNavigationShortcutWindow.removeEventListener('keydown', this.workspaceNavigationShortcutHandler);
        }
        this.workspaceNavigationShortcutHandler = null;
        this.workspaceNavigationShortcutWindow = null;
    }

    @action setupWorkspaceSidebar(context) {
        if (globalThis.window?.matchMedia?.('(max-width: 767px)')?.matches) {
            context.hideNow();
        }
    }

    @action closeMobileWorkspaceNavigation(event) {
        this.workspaceModuleExpansionWasChanged = false;
        this.expandedWorkspaceModuleId = null;
        if (globalThis.window?.matchMedia?.('(max-width: 767px)')?.matches && event.target.closest('a[href], [data-workspace-nav-action]')) {
            this.sidebar.hide();
        }
    }

    @action runWorkspaceNavigationItem(event, item) {
        event.preventDefault();
        item.onClick?.();
        this.closeMobileWorkspaceNavigation(event);
    }

    get mainNavigationItems() {
        const visibleItems = [];

        for (const item of this.universe.headerMenuItems ?? []) {
            const abilityId = item._isShortcut && item._parentId ? item._parentId : item.id;

            // Storefront and customer-commerce flows are outside the Transport Diary
            // product scope. Keep the installed engine intact, but do not expose it as
            // an operational module in this workspace.
            if (abilityId === 'storefront') {
                continue;
            }

            let isRestricted = false;
            if (item.permission) {
                try {
                    if (this.abilities.cannot(item.permission)) {
                        isRestricted = true;
                    }
                } catch (_) {
                    // Match SmartNavMenu: an unregistered item permission does not hide it.
                }
            }

            try {
                isRestricted ||= !this.abilities.can(`${abilityId} see extension`);
            } catch (_) {
                // Keep extensions discoverable when their ability has not been registered.
            }

            // Keep installed modules discoverable in the workspace directory. A
            // restricted module renders as a locked label without route links; route
            // guards and API policies remain the access boundary.
            visibleItems.push({ ...item, isRestricted, permission: undefined });
        }

        // Some engines omit a header entry for users without extension-level access.
        // Keep every installed module discoverable, but render restricted modules as
        // locked labels with no child routes.
        const registeredModuleIds = new Set(visibleItems.map((item) => item.id));
        for (const module of installedWorkspaceModules) {
            if (registeredModuleIds.has(module.id)) {
                continue;
            }

            let isInstalled = false;
            try {
                isInstalled = this.extensionManager.isInstalled(module.extension);
            } catch (_) {
                // An unavailable engine manager must not make the workspace unusable.
            }
            let canSeeExtension = false;
            try {
                canSeeExtension = this.abilities.can(`${module.id} see extension`);
            } catch (_) {
                // Route-level permission checks below remain authoritative.
            }

            // Keep the complete product map visible even when an engine is not
            // enabled or this role cannot open it. The sidebar renders these as
            // locked labels, never as links that bypass route/API authorization.
            visibleItems.push({
                ...module,
                label: module.title,
                text: module.title,
                isRestricted: !isInstalled || !canSeeExtension,
                isUnavailable: !isInstalled,
                restrictionReason: !isInstalled ? 'This module is not enabled for this workspace' : 'Access managed by your administrator',
            });
            registeredModuleIds.add(module.id);
        }

        const namedItems = visibleItems.map((item) => {
            const title = workspaceModuleTitles[item.id];
            return title ? { ...item, title, label: title, text: title } : item;
        });
        const byId = new Map(namedItems.map((item) => [item.id, item]));
        const ordered = namedItems;
        const shortcuts = new Map();

        for (const item of ordered) {
            if (item._isShortcut && byId.has(item._parentId)) {
                const children = shortcuts.get(item._parentId) ?? [];
                children.push(item);
                shortcuts.set(item._parentId, children);
            }
        }

        const directory = ordered
            .filter((item) => !item._isShortcut || !byId.has(item._parentId))
            .map((item) => {
                const registeredChildren = shortcuts.get(item.id) ?? [];
                const registeredRoutes = new Set(registeredChildren.map((child) => child.route).filter(Boolean));
                const staticLinks = (workspaceModuleLinks[item.id] ?? []).map(([label, route, section, icon]) => ({
                    id: `${item.id}-${dasherize(label)}`,
                    label,
                    title: label,
                    icon,
                    route,
                    section,
                    routeParams: [],
                    queryParams: {},
                }));
                const extensionLinks = item.id === 'fleet-ops' ? this.registeredFleetOpsWorkspaceLinks : [];
                const extras = [...staticLinks, ...extensionLinks].filter((child) => !child.route || !registeredRoutes.has(child.route));
                const children = (item.isRestricted ? [] : [...registeredChildren, ...extras]).filter((child) => {
                    if (child.route && typeof this.router.hasRoute === 'function' && !this.router.hasRoute(child.route)) {
                        return false;
                    }

                    if (child.permission) {
                        try {
                            if (this.abilities.cannot(child.permission)) {
                                return false;
                            }
                        } catch (_) {
                            // Preserve SmartNavMenu's behavior for unregistered extension permissions.
                        }
                    }

                    if (item.id === 'ledger') {
                        const route = child.route?.replace(/^console\.ledger\./, '').replace(/\.index$/, '');
                        const permission = ledgerRoutePermissions[route];
                        return canViewWorkspaceRoute(this.abilities, permission);
                    }

                    if (item.id === 'pallet') {
                        const route = child.route?.replace(/^console\.pallet\./, '').replace(/\.index$/, '');
                        const permission = warehouseRoutePermissions[route];
                        return canViewWorkspaceRoute(this.abilities, permission);
                    }

                    if (item.id === 'iam') {
                        const route = child.route?.replace(/^console\.iam\./, '').replace(/\.index$/, '');
                        const permission = iamRoutePermissions[route];
                        return canViewWorkspaceRoute(this.abilities, permission);
                    }

                    if (item.id === 'developers') {
                        const route = child.route?.replace(/^console\.developers\./, '').replace(/\.index$/, '');
                        const permission = developerRoutePermissions[route];
                        return canViewWorkspaceRoute(this.abilities, permission);
                    }

                    if (item.id === 'registry-bridge') {
                        const route = child.route?.replace(/^console\.extensions\./, '').replace(/\.index$/, '');
                        const permission = registryRoutePermissions[route];
                        return canViewWorkspaceRoute(this.abilities, permission);
                    }

                    if (item.id === 'fleet-ops') {
                        const route = child.route?.replace(/^console\.fleet-ops\./, '').replace(/\.index$/, '');
                        const permission = fleetOpsRoutePermissions[route];
                        return canViewWorkspaceRoute(this.abilities, permission);
                    }

                    return true;
                });
                const labelledChildren = children.map((child) => {
                    if (item.id === 'fleet-ops' && child.route === 'console.fleet-ops.analytics.index') {
                        return { ...child, label: 'Operations analytics', title: 'Operations analytics' };
                    }
                    return child;
                });
                if (!labelledChildren?.length) {
                    if (item.isRestricted || workspaceModuleLinks[item.id]) {
                        return {
                            ...item,
                            route: undefined,
                            children: [],
                            isRestricted: true,
                            restrictionReason: item.restrictionReason ?? 'Your role does not include pages in this module',
                        };
                    }
                    return item;
                }

                return {
                    ...item,
                    route: undefined,
                    children: labelledChildren,
                };
            })
            .filter(Boolean);
        const workspaceSettingsChildren = accountWorkspaceLinks.map(([label, route, section, icon]) => ({
            id: `workspace-settings-${dasherize(label)}`,
            label,
            title: label,
            route,
            section,
            icon,
            routeParams: [],
            queryParams: {},
        }));
        const appendRegisteredSettings = (items, panels, routeName, fallbackSection) => {
            const appendItem = (menuItem, section) => {
                if (!menuItem || menuItem.visible === false || (menuItem.permission && !canViewWorkspaceRoute(this.abilities, menuItem.permission))) {
                    return;
                }
                const label = menuItem.intl ? this.intl.t(menuItem.intl) : (menuItem.label ?? menuItem.title);
                if (!label) {
                    return;
                }
                workspaceSettingsChildren.push({
                    id: `workspace-settings-${dasherize(section)}-${menuItem.slug ?? dasherize(label)}`,
                    label,
                    title: label,
                    section,
                    icon: menuItem.icon,
                    iconPrefix: menuItem.iconPrefix,
                    permission: menuItem.permission,
                    route: undefined,
                    onClick: () => this.universe.transitionMenuItem(routeName, menuItem),
                });
            };

            for (const menuItem of items ?? []) {
                appendItem(menuItem, fallbackSection);
            }
            for (const panel of panels ?? []) {
                if (panel?.visible === false || (panel?.permission && !canViewWorkspaceRoute(this.abilities, panel.permission))) {
                    continue;
                }
                const section = panel.intl ? this.intl.t(panel.intl) : (panel.title ?? fallbackSection);
                for (const menuItem of panel.items ?? []) {
                    appendItem(menuItem, section);
                }
            }
        };

        appendRegisteredSettings(this.menuService.settingsMenuItems, this.menuService.settingsMenuPanels, 'console.settings.virtual', 'Extensions');
        appendRegisteredSettings(this.menuService.accountMenuItems, this.menuService.accountMenuPanels, 'console.account.virtual', 'Account extensions');
        directory.push({
            id: 'workspace-settings',
            title: 'Workspace settings',
            label: 'Workspace settings',
            icon: 'sliders',
            children: workspaceSettingsChildren,
        });

        if (this.currentUser.isAdmin) {
            const adminChildren = platformAdministrationLinks.map(([label, route, section, icon]) => ({
                id: `platform-administration-${dasherize(label)}`,
                label,
                title: label,
                route,
                section,
                icon,
                routeParams: [],
                queryParams: {},
            }));
            const adminCan = (permission) => canViewWorkspaceRoute(this.abilities, permission);
            for (const menuItem of this.menuService.adminMenuItems ?? []) {
                if (menuItem?.visible === false || !adminCan(menuItem.permission)) {
                    continue;
                }
                const label = menuItem.intl ? this.intl.t(menuItem.intl) : (menuItem.label ?? menuItem.title);
                if (!label) {
                    continue;
                }
                adminChildren.push({
                    id: `platform-admin-extension-${menuItem.slug ?? dasherize(label)}`,
                    label,
                    title: label,
                    section: menuItem.section ?? 'Extensions',
                    icon: menuItem.icon,
                    permission: menuItem.permission,
                    route: menuItem.route,
                    routeParams: menuItem.route ? (menuItem.routeParams ?? []) : undefined,
                    queryParams: menuItem.route ? (menuItem.queryParams ?? {}) : undefined,
                    onClick: menuItem.route ? undefined : () => this.universe.transitionMenuItem('console.admin.virtual', menuItem),
                });
            }
            for (const panel of this.menuService.adminMenuPanels ?? []) {
                if (panel?.visible === false || !adminCan(panel.permission)) {
                    continue;
                }
                const section = panel.intl ? this.intl.t(panel.intl) : (panel.title ?? 'Extensions');
                for (const menuItem of panel.items ?? []) {
                    if (menuItem?.visible === false || !adminCan(menuItem.permission)) {
                        continue;
                    }
                    const label = menuItem.intl ? this.intl.t(menuItem.intl) : (menuItem.label ?? menuItem.title);
                    if (!label) {
                        continue;
                    }
                    adminChildren.push({
                        id: `platform-admin-${panel.slug}-${menuItem.view ?? menuItem.slug ?? dasherize(label)}`,
                        label,
                        title: label,
                        section,
                        icon: menuItem.icon,
                        permission: menuItem.permission,
                        route: undefined,
                        onClick: () => this.universe.transitionMenuItem('console.admin.virtual', menuItem),
                    });
                }
            }
            directory.push({
                id: 'platform-administration',
                title: 'Platform administration',
                label: 'Platform administration',
                icon: 'shield-halved',
                children: adminChildren,
            });
        }

        const moduleOrder = defaultWorkspaceModuleOrder;
        const moduleRank = new Map(moduleOrder.map((id, index) => [id, index]));
        directory.sort((left, right) => {
            const rankDifference = (moduleRank.get(left.id) ?? Number.MAX_SAFE_INTEGER) - (moduleRank.get(right.id) ?? Number.MAX_SAFE_INTEGER);
            return rankDifference || (left.priority ?? 0) - (right.priority ?? 0);
        });

        return directory.flatMap((module) => {
            if (module.id !== 'fleet-ops' || module.isRestricted) {
                return [module];
            }

            const childrenByGroup = new Map(fleetOpsWorkspaceGroups.map((group) => [group.id, []]));
            for (const child of module.children ?? []) {
                const groupId = fleetOpsWorkspaceGroupForChild(child);
                childrenByGroup.get(groupId).push(child);
            }

            const groups = fleetOpsWorkspaceGroups.flatMap((group) => {
                const children = childrenByGroup.get(group.id);
                if (!children.length) {
                    return [];
                }

                return [{
                    ...module,
                    id: group.id,
                    title: group.title,
                    label: group.title,
                    icon: group.icon,
                    route: undefined,
                    children,
                    isRestricted: false,
                    isUnavailable: false,
                    restrictionReason: undefined,
                }];
            });

            return groups.length ? groups : [module];
        });
    }

    get workspaceDirectory() {
        const query = this.workspaceNavigationQuery.trim().toLocaleLowerCase();
        const currentRouteName = this.router.currentRouteName ?? '';
        const isRouteActive = (route) => Boolean(route && (currentRouteName === route || currentRouteName.startsWith(`${route}.`)));

        // Keep every module at the sidebar's first level. Each opens one flat list
        // of pages; do not reintroduce the engine's nested section accordions.
        return this.mainNavigationItems
            .map((module) => {
                const moduleTitle = module.label ?? module.title;
                const moduleText = `${moduleTitle ?? ''}`.toLocaleLowerCase();
                const children = module.children ?? [];
                const moduleMatches = !query || moduleText.includes(query);

                const isKnownModule = defaultWorkspaceModuleOrder.includes(module.id);
                if (module.isRestricted || (!children.length && isKnownModule)) {
                    const label = `${module.label ?? module.title ?? ''} ${(module.keywords ?? []).join(' ')}`.toLocaleLowerCase();
                    return !query || moduleMatches || label.includes(query)
                        ? {
                              ...module,
                              children: [],
                              isRestricted: true,
                              restrictionReason: module.restrictionReason ?? 'No pages are available for this module in your workspace',
                              isModuleGroup: false,
                          }
                        : null;
                }

                if (!children.length) {
                    const label = `${module.label ?? module.title ?? ''} ${(module.keywords ?? []).join(' ')}`.toLocaleLowerCase();
                    return !query || moduleMatches || label.includes(query) ? { ...module, isModuleGroup: false } : null;
                }

                const visibleChildren = children.filter((child) => {
                    if (moduleMatches) {
                        return true;
                    }
                    return `${child.label ?? ''} ${child.title ?? ''} ${(child.keywords ?? []).join(' ')}`.toLocaleLowerCase().includes(query);
                });

                if (!moduleMatches && !visibleChildren.length) {
                    return null;
                }

                const moduleHasActiveRoute = children.some((child) => isRouteActive(child.route));
                const isExpanded = this.workspaceModuleExpansionWasChanged ? this.expandedWorkspaceModuleId === module.id : !query && moduleHasActiveRoute;
                return {
                    ...module,
                    children: visibleChildren,
                    panelId: `workspace-module-pages-${module.id}`,
                    isModuleGroup: true,
                    isActive: moduleHasActiveRoute,
                    isExpanded,
                    isCollapsed: !isExpanded,
                };
            })
            .filter(Boolean);
    }

    get showDashboardNavigationItem() {
        return !this.workspaceNavigationQuery.trim() || 'dashboard'.includes(this.workspaceNavigationQuery.trim().toLocaleLowerCase());
    }

    get showPlatformAdministrationNavigationItem() {
        return this.currentUser.isAdmin && (!this.workspaceNavigationQuery.trim() || 'platform administration'.includes(this.workspaceNavigationQuery.trim().toLocaleLowerCase()));
    }

    get showSettingsNavigationItem() {
        return !this.workspaceNavigationQuery.trim() || 'settings'.includes(this.workspaceNavigationQuery.trim().toLocaleLowerCase());
    }

    get hasWorkspaceNavigationResults() {
        return this.showDashboardNavigationItem || this.showPlatformAdministrationNavigationItem || this.showSettingsNavigationItem || this.workspaceDirectory.length > 0;
    }

    get registeredFleetOpsWorkspaceLinks() {
        const links = [];
        const registerItem = (item, section) => {
            if (!item || item.visible === false || item.renderComponentInPlace) {
                return;
            }

            const label = item.intl ? this.intl.t(item.intl) : (item.title ?? item.label);
            if (!label) {
                return;
            }

            links.push({
                id: `fleet-ops-extension-${item.slug ?? item.id ?? dasherize(label)}`,
                label,
                title: label,
                icon: item.icon,
                iconPrefix: item.iconPrefix,
                section,
                permission: item.permission,
                keywords: [item.slug, item.view, item.section, item.title, item.label, ...(item.keywords ?? [])].filter(Boolean),
                onClick: () => this.universe.transitionMenuItem('console.fleet-ops.virtual', item),
            });
        };

        try {
            for (const item of this.universe.getMenuItemsFromRegistry('engine:fleet-ops') ?? []) {
                registerItem(item, item.section ?? 'Extensions');
            }

            for (const panel of this.universe.getMenuPanelsFromRegistry('engine:fleet-ops') ?? []) {
                if (panel.visible === false || (panel.permission && this.abilities.cannot(panel.permission))) {
                    continue;
                }

                for (const item of panel.items ?? []) {
                    registerItem(item, panel.intl ? this.intl.t(panel.intl) : (panel.title ?? panel.label ?? 'Extensions'));
                }
            }
        } catch (_) {
            // Optional extension registrations must not prevent the main workspace from rendering.
        }

        return links;
    }

    /**
     * Action handler.
     *
     * @void
     */
    @action onAction(action, ...params) {
        if (typeof this[action] === 'function') {
            this[action](...params);
        }
    }

    /**
     * Action to invalidate and log user out
     *
     * @void
     */
    @action async invalidateSession(noop, event) {
        event.preventDefault();
        await this.session.invalidateWithLoader();
    }

    /**
     * Action to create or join an organization.
     *
     * @void
     */
    @action createOrJoinOrg() {
        const currency = 'INR';
        const country = this.currentUser.company?.country ?? this.currentUser.country;
        const timezone = this.currentUser.company?.timezone ?? this.currentUser.whois('timezone');

        this.modalsManager.show('modals/create-or-join-org', {
            title: this.intl.t('console.create-or-join-organization.modal-title'),
            acceptButtonText: this.intl.t('common.confirm'),
            acceptButtonIcon: 'check',
            acceptButtonIconPrefix: 'fas',
            action: 'join',
            next: null,
            name: null,
            decription: null,
            phone: null,
            currency,
            country,
            timezone,
            changeAction: (action) => {
                this.modalsManager.setOption('action', action);
            },
            confirm: async (modal) => {
                modal.startLoading();

                const { action, next, name, description, phone, currency, country, timezone } = modal.getOptions();

                if (action === 'join') {
                    try {
                        await this.fetch.post('auth/join-organization', { next });
                        this.fetch.flushRequestCache('auth/organizations');
                        this.notifications.success(this.intl.t('console.create-or-join-organization.join-success-notification'));
                        return later(
                            this,
                            () => {
                                globalThis.window.location.reload();
                            },
                            900
                        );
                    } catch (error) {
                        modal.stopLoading();
                        return this.notifications.serverError(error);
                    }
                }

                try {
                    await this.fetch.post('auth/create-organization', {
                        name,
                        description,
                        phone,
                        currency,
                        country,
                        timezone,
                    });
                    this.fetch.flushRequestCache('auth/organizations');
                    this.notifications.success(this.intl.t('console.create-or-join-organization.create-success-notification'));
                    return later(
                        this,
                        () => {
                            globalThis.window.location.reload();
                        },
                        900
                    );
                } catch (error) {
                    modal.stopLoading();
                    return this.notifications.serverError(error);
                }
            },
        });
    }

    /**
     * Confirm prompt for user to switch organization
     *
     * @void
     */
    @action switchOrganization(organization) {
        if (isArray(organization)) {
            organization = first(organization);
        }

        this.modalsManager.confirm({
            title: this.intl.t('console.switch-organization.modal-title', { organizationName: organization.name }),
            body: this.intl.t('console.switch-organization.modal-body'),
            acceptButtonText: this.intl.t('console.switch-organization.modal-accept-button-text'),
            acceptButtonScheme: 'primary',
            confirm: async (modal) => {
                modal.startLoading();

                try {
                    await this.fetch.post('auth/switch-organization', { next: organization.uuid });
                    this.fetch.flushRequestCache('auth/organizations');
                    this.notifications.success(this.intl.t('console.switch-organization.success-notification'));
                    return later(
                        this,
                        () => {
                            globalThis.window.location.reload();
                        },
                        900
                    );
                } catch (error) {
                    modal.stopLoading();
                    return this.notifications.serverError(error);
                }
            },
        });
    }

    @action viewChangelog() {
        this.modalsManager.show('modals/changelog', {
            title: this.intl.t('common.changelog'),
            acceptButtonText: this.intl.t('common.ok'),
            hideDeclineButton: true,
        });
    }
}

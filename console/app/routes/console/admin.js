import Route from '@ember/routing/route';
import { inject as service } from '@ember/service';

export default class ConsoleAdminRoute extends Route {
    @service currentUser;
    @service notifications;
    @service router;

    beforeModel() {
        if (!this.currentUser.isAdmin) {
            return this.router.transitionTo('console.home').then(() => {
                this.notifications.error('Platform administration requires administrator access.');
            });
        }
    }
}

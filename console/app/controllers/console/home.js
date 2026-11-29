import Controller from '@ember/controller';
import { inject as service } from '@ember/service';

export default class ConsoleHomeController extends Controller {
    @service currentUser;
    @service abilities;

    get canCreateBooking() {
        try {
            return this.abilities.can('fleet-ops create order');
        } catch (_) {
            return false;
        }
    }
}

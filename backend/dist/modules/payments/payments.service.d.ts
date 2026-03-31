import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { StripeService } from './stripe.service';
import { UsersService } from '../users/users.service';
export declare class PaymentsService {
    private readonly paymentRepository;
    private readonly stripeService;
    private readonly usersService;
    constructor(paymentRepository: Repository<Payment>, stripeService: StripeService, usersService: UsersService);
    createSingleClassPayment(userId: string, amount: number, bookingId?: string): Promise<Payment>;
    confirmPayment(paymentIntentId: string): Promise<Payment>;
    createSubscriptionPayment(userId: string, amount: number, subscriptionId?: string): Promise<Payment>;
    getPaymentByStripeId(stripePaymentIntentId: string): Promise<Payment | null>;
    getUserPayments(userId: string): Promise<Payment[]>;
    handleWebhookEvent(event: any): Promise<void>;
    private handleFailedPayment;
}

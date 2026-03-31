import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
export declare class StripeService {
    private readonly configService;
    private stripe;
    constructor(configService: ConfigService);
    createCustomer(email: string, name: string): Promise<Stripe.Customer>;
    createPaymentIntent(amount: number, currency: string, customerId: string, metadata?: Record<string, string>): Promise<Stripe.PaymentIntent>;
    createSubscription(customerId: string, priceId: string, metadata?: Record<string, string>): Promise<Stripe.Subscription>;
    cancelSubscription(subscriptionId: string): Promise<Stripe.Subscription>;
    getSubscription(subscriptionId: string): Promise<Stripe.Subscription>;
    createPrice(amount: number, currency: string, interval: string): Promise<Stripe.Price>;
    getCustomer(customerId: string): Promise<Stripe.Customer>;
    constructWebhookEvent(payload: Buffer, signature: string): Promise<Stripe.Event>;
    refundPayment(paymentIntentId: string): Promise<Stripe.Refund>;
}

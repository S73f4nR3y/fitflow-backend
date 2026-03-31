import { RawBodyRequest } from '@nestjs/common';
import { Request } from 'express';
import { PaymentsService } from './payments.service';
import { StripeService } from './stripe.service';
export declare class PaymentsController {
    private readonly paymentsService;
    private readonly stripeService;
    constructor(paymentsService: PaymentsService, stripeService: StripeService);
    createPaymentIntent(body: {
        amount: number;
        bookingId?: string;
    }): Promise<{
        clientSecret: string | null;
        paymentId: string;
    }>;
    handleWebhook(signature: string, request: RawBodyRequest<Request>): Promise<{
        received: boolean;
    }>;
}

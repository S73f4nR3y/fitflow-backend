export declare enum PaymentStatus {
    PENDING = "pending",
    SUCCEEDED = "succeeded",
    FAILED = "failed",
    REFUNDED = "refunded"
}
export declare class Payment {
    id: string;
    userId: string;
    amount: number;
    currency: string;
    status: PaymentStatus;
    stripePaymentIntentId: string;
    stripeChargeId: string;
    bookingId: string;
    subscriptionId: string;
    type: string;
    metadata: Record<string, any>;
    createdAt: Date;
}

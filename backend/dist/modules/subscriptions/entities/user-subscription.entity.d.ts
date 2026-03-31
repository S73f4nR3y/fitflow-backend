import { User } from '../../users/entities/user.entity';
import { MembershipPlan } from './membership-plan.entity';
export declare enum SubscriptionStatus {
    ACTIVE = "active",
    PAUSED = "paused",
    CANCELLED = "cancelled",
    EXPIRED = "expired"
}
export declare class UserSubscription {
    id: string;
    userId: string;
    user: User;
    planId: string;
    plan: MembershipPlan;
    status: SubscriptionStatus;
    stripeSubscriptionId: string;
    startDate: Date;
    endDate: Date;
    nextBillingDate: Date;
    nextBillingAmount: number;
    classesUsedThisMonth: number;
    createdAt: Date;
    updatedAt: Date;
}

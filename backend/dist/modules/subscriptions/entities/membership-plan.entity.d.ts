import { UserSubscription } from './user-subscription.entity';
export declare class MembershipPlan {
    id: string;
    name: string;
    description: string;
    price: number;
    durationDays: number;
    features: string[];
    isActive: boolean;
    stripePriceId: string;
    maxClassesPerMonth: number;
    unlimitedClasses: boolean;
    imageUrl: string;
    subscriptions: UserSubscription[];
    createdAt: Date;
    updatedAt: Date;
}

import { User } from '../users/entities/user.entity';
import { SubscriptionsService } from './subscriptions.service';
import { CreatePlanDto } from './dto/subscription.dto';
export declare class SubscriptionsController {
    private readonly subscriptionsService;
    constructor(subscriptionsService: SubscriptionsService);
    getPlans(): Promise<import("./entities/membership-plan.entity").MembershipPlan[]>;
    getPlan(id: string): Promise<import("./entities/membership-plan.entity").MembershipPlan>;
    getMySubscription(req: {
        user: User;
    }): Promise<import("./entities/user-subscription.entity").UserSubscription | null>;
    getMyHistory(req: {
        user: User;
    }): Promise<import("./entities/user-subscription.entity").UserSubscription[]>;
    createSubscription(body: {
        planId: string;
        userId: string;
        stripeSubscriptionId?: string;
    }): Promise<import("./entities/user-subscription.entity").UserSubscription>;
    cancelSubscription(id: string, req: {
        user: User;
    }): Promise<import("./entities/user-subscription.entity").UserSubscription>;
    createPlan(dto: CreatePlanDto): Promise<import("./entities/membership-plan.entity").MembershipPlan>;
}

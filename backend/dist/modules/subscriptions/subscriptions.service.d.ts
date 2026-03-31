import { Repository } from 'typeorm';
import { MembershipPlan } from './entities/membership-plan.entity';
import { UserSubscription } from './entities/user-subscription.entity';
import { UsersService } from '../users/users.service';
export declare class SubscriptionsService {
    private readonly planRepository;
    private readonly subscriptionRepository;
    private readonly usersService;
    constructor(planRepository: Repository<MembershipPlan>, subscriptionRepository: Repository<UserSubscription>, usersService: UsersService);
    getAllPlans(activeOnly?: boolean): Promise<MembershipPlan[]>;
    getPlanById(id: string): Promise<MembershipPlan>;
    createSubscription(data: {
        userId: string;
        planId: string;
        stripeSubscriptionId?: string;
        startDate: Date;
        endDate: Date;
    }): Promise<UserSubscription>;
    getUserActiveSubscription(userId: string): Promise<UserSubscription | null>;
    getUserSubscriptions(userId: string): Promise<UserSubscription[]>;
    cancelSubscription(id: string, userId: string): Promise<UserSubscription>;
    incrementClassesUsed(userId: string): Promise<void>;
    createPlan(data: Partial<MembershipPlan>): Promise<MembershipPlan>;
    updatePlan(id: string, data: Partial<MembershipPlan>): Promise<MembershipPlan>;
}

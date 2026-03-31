import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MembershipPlan } from './entities/membership-plan.entity';
import { UserSubscription, SubscriptionStatus } from './entities/user-subscription.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(MembershipPlan)
    private readonly planRepository: Repository<MembershipPlan>,
    @InjectRepository(UserSubscription)
    private readonly subscriptionRepository: Repository<UserSubscription>,
    private readonly usersService: UsersService,
  ) {}

  async getAllPlans(activeOnly = true): Promise<MembershipPlan[]> {
    return this.planRepository.find({
      where: activeOnly ? { isActive: true } : undefined,
      order: { price: 'ASC' },
    });
  }

  async getPlanById(id: string): Promise<MembershipPlan> {
    const plan = await this.planRepository.findOne({ where: { id } });
    if (!plan) {
      throw new NotFoundException('Plan not found');
    }
    return plan;
  }

  async createSubscription(data: {
    userId: string;
    planId: string;
    stripeSubscriptionId?: string;
    startDate: Date;
    endDate: Date;
  }): Promise<UserSubscription> {
    const plan = await this.getPlanById(data.planId);
    const user = await this.usersService.findById(data.userId);

    const subscription = this.subscriptionRepository.create({
      ...data,
      userId: user.id,
      planId: plan.id,
      status: SubscriptionStatus.ACTIVE,
    });

    return this.subscriptionRepository.save(subscription);
  }

  async getUserActiveSubscription(userId: string): Promise<UserSubscription | null> {
    return this.subscriptionRepository.findOne({
      where: { userId, status: SubscriptionStatus.ACTIVE },
      relations: ['plan'],
      order: { endDate: 'DESC' },
    });
  }

  async getUserSubscriptions(userId: string): Promise<UserSubscription[]> {
    return this.subscriptionRepository.find({
      where: { userId },
      relations: ['plan'],
      order: { createdAt: 'DESC' },
    });
  }

  async cancelSubscription(id: string, userId: string): Promise<UserSubscription> {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id, userId },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    subscription.status = SubscriptionStatus.CANCELLED;
    return this.subscriptionRepository.save(subscription);
  }

  async incrementClassesUsed(userId: string): Promise<void> {
    const subscription = await this.getUserActiveSubscription(userId);
    if (subscription) {
      await this.subscriptionRepository.increment({ id: subscription.id }, 'classesUsedThisMonth', 1);
    }
  }

  async createPlan(data: Partial<MembershipPlan>): Promise<MembershipPlan> {
    const plan = this.planRepository.create(data);
    return this.planRepository.save(plan);
  }

  async updatePlan(id: string, data: Partial<MembershipPlan>): Promise<MembershipPlan> {
    const plan = await this.getPlanById(id);
    Object.assign(plan, data);
    return this.planRepository.save(plan);
  }
}
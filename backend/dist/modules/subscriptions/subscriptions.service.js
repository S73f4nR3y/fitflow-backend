"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const membership_plan_entity_1 = require("./entities/membership-plan.entity");
const user_subscription_entity_1 = require("./entities/user-subscription.entity");
const users_service_1 = require("../users/users.service");
let SubscriptionsService = class SubscriptionsService {
    constructor(planRepository, subscriptionRepository, usersService) {
        this.planRepository = planRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.usersService = usersService;
    }
    async getAllPlans(activeOnly = true) {
        return this.planRepository.find({
            where: activeOnly ? { isActive: true } : undefined,
            order: { price: 'ASC' },
        });
    }
    async getPlanById(id) {
        const plan = await this.planRepository.findOne({ where: { id } });
        if (!plan) {
            throw new common_1.NotFoundException('Plan not found');
        }
        return plan;
    }
    async createSubscription(data) {
        const plan = await this.getPlanById(data.planId);
        const user = await this.usersService.findById(data.userId);
        const subscription = this.subscriptionRepository.create({
            ...data,
            userId: user.id,
            planId: plan.id,
            status: user_subscription_entity_1.SubscriptionStatus.ACTIVE,
        });
        return this.subscriptionRepository.save(subscription);
    }
    async getUserActiveSubscription(userId) {
        return this.subscriptionRepository.findOne({
            where: { userId, status: user_subscription_entity_1.SubscriptionStatus.ACTIVE },
            relations: ['plan'],
            order: { endDate: 'DESC' },
        });
    }
    async getUserSubscriptions(userId) {
        return this.subscriptionRepository.find({
            where: { userId },
            relations: ['plan'],
            order: { createdAt: 'DESC' },
        });
    }
    async cancelSubscription(id, userId) {
        const subscription = await this.subscriptionRepository.findOne({
            where: { id, userId },
        });
        if (!subscription) {
            throw new common_1.NotFoundException('Subscription not found');
        }
        subscription.status = user_subscription_entity_1.SubscriptionStatus.CANCELLED;
        return this.subscriptionRepository.save(subscription);
    }
    async incrementClassesUsed(userId) {
        const subscription = await this.getUserActiveSubscription(userId);
        if (subscription) {
            await this.subscriptionRepository.increment({ id: subscription.id }, 'classesUsedThisMonth', 1);
        }
    }
    async createPlan(data) {
        const plan = this.planRepository.create(data);
        return this.planRepository.save(plan);
    }
    async updatePlan(id, data) {
        const plan = await this.getPlanById(id);
        Object.assign(plan, data);
        return this.planRepository.save(plan);
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(membership_plan_entity_1.MembershipPlan)),
    __param(1, (0, typeorm_1.InjectRepository)(user_subscription_entity_1.UserSubscription)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        users_service_1.UsersService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map
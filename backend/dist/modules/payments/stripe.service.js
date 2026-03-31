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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StripeService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const stripe_1 = require("stripe");
let StripeService = class StripeService {
    constructor(configService) {
        this.configService = configService;
        this.stripe = new stripe_1.default(configService.get('STRIPE_SECRET_KEY', 'sk_test_placeholder'), {
            apiVersion: '2023-10-16',
        });
    }
    async createCustomer(email, name) {
        return this.stripe.customers.create({
            email,
            name,
        });
    }
    async createPaymentIntent(amount, currency, customerId, metadata) {
        return this.stripe.paymentIntents.create({
            amount: Math.round(amount * 100),
            currency,
            customer: customerId,
            metadata,
            automatic_payment_methods: { enabled: true },
        });
    }
    async createSubscription(customerId, priceId, metadata) {
        return this.stripe.subscriptions.create({
            customer: customerId,
            items: [{ price: priceId }],
            payment_behavior: 'default_incomplete',
            metadata,
        });
    }
    async cancelSubscription(subscriptionId) {
        return this.stripe.subscriptions.cancel(subscriptionId);
    }
    async getSubscription(subscriptionId) {
        return this.stripe.subscriptions.retrieve(subscriptionId);
    }
    async createPrice(amount, currency, interval) {
        return this.stripe.prices.create({
            unit_amount: Math.round(amount * 100),
            currency,
            recurring: { interval: interval },
            product_data: { name: 'FitFlow Membership' },
        });
    }
    async getCustomer(customerId) {
        const response = await this.stripe.customers.retrieve(customerId);
        if (response.deleted) {
            throw new Error('Customer has been deleted');
        }
        return response;
    }
    async constructWebhookEvent(payload, signature) {
        const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET', '');
        return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    }
    async refundPayment(paymentIntentId) {
        return this.stripe.refunds.create({ payment_intent: paymentIntentId });
    }
};
exports.StripeService = StripeService;
exports.StripeService = StripeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], StripeService);
//# sourceMappingURL=stripe.service.js.map
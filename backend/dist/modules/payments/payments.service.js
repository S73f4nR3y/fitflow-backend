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
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const payment_entity_1 = require("./entities/payment.entity");
const stripe_service_1 = require("./stripe.service");
const users_service_1 = require("../users/users.service");
let PaymentsService = class PaymentsService {
    constructor(paymentRepository, stripeService, usersService) {
        this.paymentRepository = paymentRepository;
        this.stripeService = stripeService;
        this.usersService = usersService;
    }
    async createSingleClassPayment(userId, amount, bookingId) {
        const user = await this.usersService.findById(userId);
        let stripeCustomerId = user.stripeCustomerId;
        if (!stripeCustomerId) {
            const customer = await this.stripeService.createCustomer(user.email, `${user.firstName} ${user.lastName}`);
            stripeCustomerId = customer.id;
            await this.usersService.update(userId, { stripeCustomerId });
        }
        const paymentIntent = await this.stripeService.createPaymentIntent(amount, 'usd', stripeCustomerId, { userId, type: 'single_class', bookingId: bookingId || '' });
        const payment = this.paymentRepository.create({
            userId,
            amount,
            currency: 'usd',
            status: payment_entity_1.PaymentStatus.PENDING,
            stripePaymentIntentId: paymentIntent.id,
            type: 'single_class',
            bookingId,
        });
        return this.paymentRepository.save(payment);
    }
    async confirmPayment(paymentIntentId) {
        const payment = await this.paymentRepository.findOne({
            where: { stripePaymentIntentId: paymentIntentId },
        });
        if (!payment) {
            throw new common_1.BadRequestException('Payment not found');
        }
        payment.status = payment_entity_1.PaymentStatus.SUCCEEDED;
        return this.paymentRepository.save(payment);
    }
    async createSubscriptionPayment(userId, amount, subscriptionId) {
        const payment = this.paymentRepository.create({
            userId,
            amount,
            currency: 'usd',
            status: payment_entity_1.PaymentStatus.PENDING,
            type: 'subscription',
            subscriptionId,
        });
        return this.paymentRepository.save(payment);
    }
    async getPaymentByStripeId(stripePaymentIntentId) {
        return this.paymentRepository.findOne({ where: { stripePaymentIntentId } });
    }
    async getUserPayments(userId) {
        return this.paymentRepository.find({
            where: { userId },
            order: { createdAt: 'DESC' },
        });
    }
    async handleWebhookEvent(event) {
        switch (event.type) {
            case 'payment_intent.succeeded':
                await this.confirmPayment(event.data.object.id);
                break;
            case 'payment_intent.payment_failed':
                await this.handleFailedPayment(event.data.object.id);
                break;
            default:
                break;
        }
    }
    async handleFailedPayment(paymentIntentId) {
        const payment = await this.getPaymentByStripeId(paymentIntentId);
        if (payment) {
            payment.status = payment_entity_1.PaymentStatus.FAILED;
            await this.paymentRepository.save(payment);
        }
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        stripe_service_1.StripeService,
        users_service_1.UsersService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map
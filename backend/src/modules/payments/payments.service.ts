import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { StripeService } from './stripe.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    private readonly stripeService: StripeService,
    private readonly usersService: UsersService,
  ) {}

  async createSingleClassPayment(userId: string, amount: number, bookingId?: string): Promise<Payment> {
    const user = await this.usersService.findById(userId);

    let stripeCustomerId = user.stripeCustomerId;
    if (!stripeCustomerId) {
      const customer = await this.stripeService.createCustomer(user.email, `${user.firstName} ${user.lastName}`);
      stripeCustomerId = customer.id;
      await this.usersService.update(userId, { stripeCustomerId });
    }

    const paymentIntent = await this.stripeService.createPaymentIntent(
      amount,
      'usd',
      stripeCustomerId,
      { userId, type: 'single_class', bookingId: bookingId || '' },
    );

    const payment = this.paymentRepository.create({
      userId,
      amount,
      currency: 'usd',
      status: PaymentStatus.PENDING,
      stripePaymentIntentId: paymentIntent.id,
      type: 'single_class',
      bookingId,
    });

    return this.paymentRepository.save(payment);
  }

  async confirmPayment(paymentIntentId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { stripePaymentIntentId: paymentIntentId },
    });

    if (!payment) {
      throw new BadRequestException('Payment not found');
    }

    payment.status = PaymentStatus.SUCCEEDED;
    return this.paymentRepository.save(payment);
  }

  async createSubscriptionPayment(userId: string, amount: number, subscriptionId?: string): Promise<Payment> {
    const payment = this.paymentRepository.create({
      userId,
      amount,
      currency: 'usd',
      status: PaymentStatus.PENDING,
      type: 'subscription',
      subscriptionId,
    });

    return this.paymentRepository.save(payment);
  }

  async getPaymentByStripeId(stripePaymentIntentId: string): Promise<Payment | null> {
    return this.paymentRepository.findOne({ where: { stripePaymentIntentId } });
  }

  async getUserPayments(userId: string): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async handleWebhookEvent(event: any): Promise<void> {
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

  private async handleFailedPayment(paymentIntentId: string): Promise<void> {
    const payment = await this.getPaymentByStripeId(paymentIntentId);
    if (payment) {
      payment.status = PaymentStatus.FAILED;
      await this.paymentRepository.save(payment);
    }
  }
}
import { Controller, Post, Body, Headers, RawBodyRequest, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { PaymentsService } from './payments.service';
import { StripeService } from './stripe.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly stripeService: StripeService,
  ) {}

  @Post('create-intent')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create payment intent for single class' })
  async createPaymentIntent(
    @Body() body: { amount: number; bookingId?: string },
  ) {
    const payment = await this.paymentsService.createSingleClassPayment(
      'userId from request',
      body.amount,
      body.bookingId,
    );

    const paymentIntent = await this.stripeService.createPaymentIntent(
      body.amount,
      'usd',
      'customerId from user',
      { paymentId: payment.id },
    );

    return { clientSecret: paymentIntent.client_secret, paymentId: payment.id };
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Stripe webhook endpoint' })
  async handleWebhook(
    @Headers('stripe-signature') signature: string,
    @Req() request: RawBodyRequest<Request>,
  ) {
    if (!request.rawBody) {
      throw new Error('Missing raw body');
    }

    try {
      const event = await this.stripeService.constructWebhookEvent(request.rawBody, signature);
      await this.paymentsService.handleWebhookEvent(event);
      return { received: true };
    } catch (error) {
      console.error('Webhook error:', error);
      throw error;
    }
  }
}
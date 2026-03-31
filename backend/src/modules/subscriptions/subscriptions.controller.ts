import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { User } from '../users/entities/user.entity';
import { SubscriptionsService } from './subscriptions.service';
import { CreatePlanDto } from './dto/subscription.dto';

@ApiTags('Subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('plans')
  @ApiOperation({ summary: 'Get all membership plans' })
  async getPlans() {
    return this.subscriptionsService.getAllPlans();
  }

  @Get('plans/:id')
  @ApiOperation({ summary: 'Get plan by ID' })
  async getPlan(@Param('id') id: string) {
    return this.subscriptionsService.getPlanById(id);
  }

  @Get('my-subscription')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user active subscription' })
  async getMySubscription(@Request() req: { user: User }) {
    return this.subscriptionsService.getUserActiveSubscription(req.user.id);
  }

  @Get('my-history')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user subscription history' })
  async getMyHistory(@Request() req: { user: User }) {
    return this.subscriptionsService.getUserSubscriptions(req.user.id);
  }

  @Post('create')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create subscription (admin)' })
  async createSubscription(@Body() body: { planId: string; userId: string; stripeSubscriptionId?: string }) {
    const now = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    return this.subscriptionsService.createSubscription({
      userId: body.userId,
      planId: body.planId,
      stripeSubscriptionId: body.stripeSubscriptionId,
      startDate: now,
      endDate,
    });
  }

  @Put('cancel/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Cancel subscription' })
  async cancelSubscription(@Param('id') id: string, @Request() req: { user: User }) {
    return this.subscriptionsService.cancelSubscription(id, req.user.id);
  }

  @Post('plans')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create membership plan (admin)' })
  async createPlan(@Body() dto: CreatePlanDto) {
    return this.subscriptionsService.createPlan(dto);
  }
}
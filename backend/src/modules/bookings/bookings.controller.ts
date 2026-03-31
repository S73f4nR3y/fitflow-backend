import { Controller, Get, Post, Put, Body, Param, UseGuards, Request, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/booking.dto';
import { User } from '../users/entities/user.entity';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  async create(@Body() dto: CreateBookingDto, @Request() req: { user: User }) {
    return this.bookingsService.create({
      userId: req.user.id,
      scheduleId: dto.scheduleId,
      amount: dto.amount,
      paymentId: dto.paymentId,
      stripePaymentIntentId: dto.stripePaymentIntentId,
    });
  }

  @Get('my-bookings')
  @ApiOperation({ summary: 'Get current user bookings with pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  async getMyBookings(
    @Request() req: { user: User },
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    return this.bookingsService.findByUserId(req.user.id, page, pageSize);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking by ID' })
  async findOne(@Param('id') id: string) {
    return this.bookingsService.findById(id);
  }

  @Put(':id/cancel')
  @ApiOperation({ summary: 'Cancel a booking' })
  async cancel(@Param('id') id: string, @Request() req: { user: User }, @Query('reason') reason?: string) {
    return this.bookingsService.cancel(id, req.user.id, reason);
  }

  @Get('schedule/:scheduleId')
  @ApiOperation({ summary: 'Get bookings for a schedule' })
  async getBySchedule(@Param('scheduleId') scheduleId: string) {
    return this.bookingsService.getBookingsByScheduleId(scheduleId);
  }
}
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from './entities/booking.entity';
import { ClassSchedule } from '../classes/entities/class-schedule.entity';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { ClassesModule } from '../classes/classes.module';

@Module({
  imports: [TypeOrmModule.forFeature([Booking, ClassSchedule]), ClassesModule],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
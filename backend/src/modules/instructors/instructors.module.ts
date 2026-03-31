import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Instructor } from './entities/instructor.entity';
import { Class } from '../classes/entities/class.entity';
import { ClassSchedule } from '../classes/entities/class-schedule.entity';
import { Booking } from '../bookings/entities/booking.entity';
import { InstructorsController } from './instructors.controller';
import { InstructorsService } from './instructors.service';
import { BookingsModule } from '../bookings/bookings.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Instructor, Class, ClassSchedule, Booking]),
    BookingsModule,
  ],
  controllers: [InstructorsController],
  providers: [InstructorsService],
  exports: [InstructorsService],
})
export class InstructorsModule {}
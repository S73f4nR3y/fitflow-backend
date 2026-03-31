import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking, BookingStatus } from './entities/booking.entity';
import { ClassesService } from '../classes/classes.service';
import { ClassSchedule } from '../classes/entities/class-schedule.entity';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepository: Repository<Booking>,
    @InjectRepository(ClassSchedule)
    private readonly scheduleRepository: Repository<ClassSchedule>,
    private readonly classesService: ClassesService,
  ) {}

  async create(data: {
    userId: string;
    scheduleId: string;
    amount: number;
    paymentId?: string;
    stripePaymentIntentId?: string;
  }): Promise<Booking> {
    // Find schedule by ID directly
    const scheduleEntity = await this.scheduleRepository.findOne({
      where: { id: data.scheduleId },
      relations: ['classEntity'],
    });
    
    if (!scheduleEntity) {
      throw new NotFoundException('Schedule not found');
    }

    const existingBooking = await this.bookingRepository.findOne({
      where: { userId: data.userId, scheduleId: data.scheduleId, status: BookingStatus.CONFIRMED },
    });

    if (existingBooking) {
      throw new ConflictException('You already have a booking for this class');
    }

    const classEntity = scheduleEntity.classEntity;
    if (!classEntity) {
      throw new NotFoundException('Class not found');
    }

    if (scheduleEntity.currentParticipants >= classEntity.maxParticipants) {
      throw new BadRequestException('Class is fully booked');
    }

    const booking = this.bookingRepository.create({
      ...data,
      status: BookingStatus.CONFIRMED,
    });

    const savedBooking = await this.bookingRepository.save(booking);
    await this.classesService.incrementParticipants(data.scheduleId);

    return savedBooking;
  }

  async findByUserId(userId: string, page?: number, pageSize?: number): Promise<any> {
    const pageNum = page || 1;
    const size = pageSize || 10;
    const skip = (pageNum - 1) * size;

    const [bookings, total] = await this.bookingRepository.findAndCount({
      where: { userId },
      relations: ['schedule', 'schedule.classEntity', 'schedule.classEntity.instructor', 'schedule.classEntity.instructor.user'],
      order: { createdAt: 'ASC' },
      take: size,
      skip: skip,
    });

    return {
      data: bookings,
      total,
      page: pageNum,
      pageSize: size,
      totalPages: Math.ceil(total / size),
    };
  }

  async findById(id: string): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
      relations: ['user', 'schedule', 'schedule.classEntity', 'schedule.classEntity.instructor'],
    });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    return booking;
  }

  async cancel(id: string, userId: string, reason?: string): Promise<Booking> {
    const booking = await this.findById(id);

    if (booking.userId !== userId) {
      throw new BadRequestException('You can only cancel your own bookings');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking is already cancelled');
    }

    booking.status = BookingStatus.CANCELLED;
    booking.cancellationReason = reason || undefined;

    const updatedBooking = await this.bookingRepository.save(booking);
    await this.classesService.decrementParticipants(booking.scheduleId);

    return updatedBooking;
  }

  async markAsCompleted(id: string): Promise<Booking> {
    const booking = await this.findById(id);
    booking.status = BookingStatus.COMPLETED;
    booking.wasUsed = true;
    return this.bookingRepository.save(booking);
  }

  async getBookingsByScheduleId(scheduleId: string): Promise<Booking[]> {
    return this.bookingRepository.find({
      where: { scheduleId, status: BookingStatus.CONFIRMED },
      relations: ['user'],
    });
  }

  async findByInstructorId(instructorId: string): Promise<Booking[]> {
    return this.bookingRepository
      .createQueryBuilder('booking')
      .innerJoin('booking.schedule', 'schedule')
      .innerJoin('schedule.classEntity', 'classEntity')
      .where('classEntity.instructorId = :instructorId', { instructorId })
      .andWhere('booking.status = :status', { status: BookingStatus.CONFIRMED })
      .leftJoinAndSelect('booking.user', 'user')
      .leftJoinAndSelect('schedule', 'schedule')
      .leftJoinAndSelect('classEntity', 'classEntity')
      .orderBy('schedule.date', 'ASC')
      .addOrderBy('schedule.startTime', 'ASC')
      .getMany();
  }
}
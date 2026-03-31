import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Instructor } from './entities/instructor.entity';
import { Class } from '../classes/entities/class.entity';
import { Booking, BookingStatus } from '../bookings/entities/booking.entity';

@Injectable()
export class InstructorsService {
  constructor(
    @InjectRepository(Instructor)
    private readonly instructorRepository: Repository<Instructor>,
  ) {}

  async create(data: Partial<Instructor>): Promise<Instructor> {
    const instructor = this.instructorRepository.create(data);
    return this.instructorRepository.save(instructor);
  }

  async findAll(activeOnly = true): Promise<Instructor[]> {
    return this.instructorRepository.find({
      where: activeOnly ? { isActive: true } : undefined,
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Instructor> {
    const instructor = await this.instructorRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!instructor) {
      throw new NotFoundException('Instructor not found');
    }
    return instructor;
  }

  async findByUserId(userId: string): Promise<Instructor | null> {
    return this.instructorRepository.findOne({ where: { userId } });
  }

  async update(id: string, data: Partial<Instructor>): Promise<Instructor> {
    const instructor = await this.findById(id);
    Object.assign(instructor, data);
    return this.instructorRepository.save(instructor);
  }

  async updateRating(id: string, rating: number): Promise<void> {
    const instructor = await this.findById(id);
    instructor.rating = rating;
    await this.instructorRepository.save(instructor);
  }

  async searchBySpecialty(specialty: string): Promise<Instructor[]> {
    return this.instructorRepository
      .createQueryBuilder('instructor')
      .where('instructor.specialties LIKE :specialty', { specialty: `%${specialty}%` })
      .andWhere('instructor.isActive = :active', { active: true })
      .getMany();
  }

  async getInstructorBookings(instructorId: string): Promise<any[]> {
    const classes = await this.instructorRepository
      .createQueryBuilder('instructor')
      .innerJoin(Class, 'class', 'class.instructorId = instructor.id')
      .innerJoin(Booking, 'booking', 'booking.scheduleId = class.id')
      .where('instructor.id = :id', { id: instructorId })
      .andWhere('booking.status = :status', { status: BookingStatus.CONFIRMED })
      .getMany();
    return [];
  }
}
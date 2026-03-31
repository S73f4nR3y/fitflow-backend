import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Class, ClassType } from './entities/class.entity';
import { ClassSchedule } from './entities/class-schedule.entity';

@Injectable()
export class ClassesService {
  constructor(
    @InjectRepository(Class)
    private readonly classRepository: Repository<Class>,
    @InjectRepository(ClassSchedule)
    private readonly scheduleRepository: Repository<ClassSchedule>,
  ) {}

  async create(data: Partial<Class>): Promise<Class> {
    const classEntity = this.classRepository.create(data);
    return this.classRepository.save(classEntity);
  }

  async findAll(filters?: {
    instructorId?: string;
    type?: ClassType;
    activeOnly?: boolean;
    search?: string;
  }): Promise<Class[]> {
    const where: any = {};

    if (filters?.instructorId) where.instructorId = filters.instructorId;
    if (filters?.type) where.type = filters.type;
    if (filters?.activeOnly !== false) where.isActive = true;
    if (filters?.search) {
      where.title = Like(`%${filters.search}%`);
    }

    return this.classRepository.find({
      where,
      relations: ['instructor', 'instructor.user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Class> {
    const classEntity = await this.classRepository.findOne({
      where: { id },
    });
    if (!classEntity) {
      throw new NotFoundException('Class not found');
    }
    return classEntity;
  }

  async update(id: string, data: Partial<Class>): Promise<Class> {
    const classEntity = await this.findById(id);
    Object.assign(classEntity, data);
    return this.classRepository.save(classEntity);
  }

  async createSchedule(scheduleData: Partial<ClassSchedule>): Promise<ClassSchedule> {
    const schedule = this.scheduleRepository.create(scheduleData);
    return this.scheduleRepository.save(schedule);
  }

  async findSchedulesByClassId(classId: string, startDate?: string, endDate?: string): Promise<ClassSchedule[]> {
    const query = this.scheduleRepository
      .createQueryBuilder('schedule')
      .where('schedule.classId = :classId', { classId })
      .orderBy('schedule.date', 'ASC')
      .addOrderBy('schedule.startTime', 'ASC');

    if (startDate) {
      query.andWhere('schedule.date >= :startDate', { startDate });
    }
    if (endDate) {
      query.andWhere('schedule.date <= :endDate', { endDate });
    }

    return query.getMany();
  }

  async findUpcomingSchedules(startDate: string, endDate: string): Promise<ClassSchedule[]> {
    return this.scheduleRepository
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.classEntity', 'class')
      .leftJoinAndSelect('class.instructor', 'instructor')
      .leftJoinAndSelect('instructor.user', 'user')
      .where('schedule.date >= :startDate', { startDate })
      .andWhere('schedule.date <= :endDate', { endDate })
      .andWhere('class.isActive = :active', { active: true })
      .orderBy('schedule.date', 'ASC')
      .addOrderBy('schedule.startTime', 'ASC')
      .getMany();
  }

  async updateSchedule(id: string, data: Partial<ClassSchedule>): Promise<ClassSchedule> {
    const schedule = await this.scheduleRepository.findOne({ where: { id } });
    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }
    Object.assign(schedule, data);
    return this.scheduleRepository.save(schedule);
  }

  async incrementParticipants(scheduleId: string): Promise<void> {
    await this.scheduleRepository.increment({ id: scheduleId }, 'currentParticipants', 1);
  }

  async decrementParticipants(scheduleId: string): Promise<void> {
    await this.scheduleRepository.decrement({ id: scheduleId }, 'currentParticipants', 1);
  }

  async delete(id: string): Promise<void> {
    const classEntity = await this.classRepository.findOne({ where: { id } });
    if (!classEntity) {
      throw new NotFoundException('Class not found');
    }

    // Check if there are any schedules with bookings
    const schedules = await this.scheduleRepository.find({
      where: { classId: id },
      relations: ['bookings'],
    });

    const hasReservations = schedules.some(s => (s as any).bookings?.length > 0);
    if (hasReservations) {
      throw new BadRequestException(
        'No se puede eliminar la clase porque tiene reservas. Cancela las reservas primero.',
      );
    }

    // Delete all schedules first
    await this.scheduleRepository.delete({ classId: id });
    // Then delete the class
    await this.classRepository.delete({ id });
  }
}
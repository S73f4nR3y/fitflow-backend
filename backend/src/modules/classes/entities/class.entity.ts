import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ClassSchedule } from './class-schedule.entity';
import { Booking } from '../../bookings/entities/booking.entity';
import { Instructor } from '../../instructors/entities/instructor.entity';

export enum ClassType {
  GROUP = 'group',
  PRIVATE = 'private',
  WORKSHOP = 'workshop',
}

@Entity('classes')
export class Class {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // instructorId puede ser null inicialmente
  @Column({ nullable: true })
  instructorId: string;

  @ManyToOne(() => Instructor, (instructor) => instructor.classes, { nullable: true })
  @JoinColumn({ name: 'instructorId' })
  instructor: Instructor;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ClassType, default: ClassType.GROUP })
  type: ClassType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Column({ default: 30 })
  durationMinutes: number;

  @Column({ default: 20 })
  maxParticipants: number;

  @Column({ nullable: true })
  coverImageUrl: string;

  @Column({ type: 'simple-array', nullable: true })
  tags: string[];

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'enum', enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' })
  level: string;

  @OneToMany(() => ClassSchedule, (schedule) => schedule.classEntity)
  schedules: ClassSchedule[];

  @OneToMany(() => Booking, (booking) => booking.schedule)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
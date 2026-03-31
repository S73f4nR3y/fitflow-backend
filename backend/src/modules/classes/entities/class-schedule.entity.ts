import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Class } from './class.entity';
import { Booking } from '../../bookings/entities/booking.entity';

@Entity('class_schedules')
export class ClassSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  classId: string;

  @ManyToOne(() => Class, (classEntity) => classEntity.schedules)
  @JoinColumn({ name: 'classId' })
  classEntity: Class;

  @OneToMany(() => Booking, (booking) => booking.schedule)
  bookings: Booking[];

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'time' })
  startTime: string;

  @Column({ type: 'time' })
  endTime: string;

  @Column({ default: 0 })
  currentParticipants: number;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;
}
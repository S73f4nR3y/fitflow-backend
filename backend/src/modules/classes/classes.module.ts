import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Class } from './entities/class.entity';
import { ClassSchedule } from './entities/class-schedule.entity';
import { ClassesController } from './classes.controller';
import { ClassesService } from './classes.service';
import { InstructorsModule } from '../instructors/instructors.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Class, ClassSchedule]),
    forwardRef(() => InstructorsModule),
  ],
  controllers: [ClassesController],
  providers: [ClassesService],
  exports: [ClassesService],
})
export class ClassesModule {}
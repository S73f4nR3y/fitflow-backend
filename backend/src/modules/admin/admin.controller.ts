import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { User } from '../users/entities/user.entity';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get admin stats' })
  async getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all users' })
  async getAllUsers() {
    return this.adminService.getAllUsers();
  }

  @Get('pending-instructors')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get pending instructors' })
  async getPendingInstructors() {
    return this.adminService.getPendingInstructors();
  }

  @Post('instructors')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create an instructor (admin)' })
  async createInstructor(@Body() dto: { email: string; password: string; firstName: string; lastName: string }) {
    return this.adminService.createInstructor(dto);
  }

  @Post('users')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a user (admin)' })
  async createUser(@Body() dto: { email: string; password: string; firstName: string; lastName: string; role: string }) {
    return this.adminService.createUser(dto);
  }

  @Put('approve-instructor/:userId')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Approve an instructor' })
  async approveInstructor(@Param('userId') userId: string) {
    return this.adminService.approveInstructor(userId);
  }

  @Put('suspend-instructor/:userId')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Suspend an instructor' })
  async suspendInstructor(@Param('userId') userId: string) {
    return this.adminService.suspendInstructor(userId);
  }
}
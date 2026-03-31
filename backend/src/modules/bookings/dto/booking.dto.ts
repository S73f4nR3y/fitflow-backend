import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateBookingDto {
  @IsString()
  scheduleId: string;

  @IsNumber()
  amount: number;

  @IsString()
  @IsOptional()
  paymentId?: string;

  @IsString()
  @IsOptional()
  stripePaymentIntentId?: string;
}
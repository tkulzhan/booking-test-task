import { IsInt, IsString } from 'class-validator';

export class ReserveDto {
  @IsInt()
  event_id: number;

  @IsString()
  user_id: string;
}

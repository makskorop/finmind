import {
  IsInt,
  IsNumber,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateWishlistItemDto {
  @IsString()
  @MaxLength(255)
  title: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  price: number;

  @IsInt()
  @Min(24)
  @Max(74)
  coolingOffHours: number;
}

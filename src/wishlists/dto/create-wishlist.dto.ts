import {
  IsString,
  IsNumber,
  MaxLength,
  IsArray,
  ArrayUnique,
  ArrayNotEmpty,
  IsOptional,
  Length,
} from 'class-validator';

export class CreateWishlistDto {
  @IsString()
  @Length(0, 250)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(1500)
  description: string;
  @IsString()
  image: string;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsNumber({}, { each: true })
  itemsId: number[];
}

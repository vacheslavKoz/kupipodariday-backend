import { Expose, Type } from 'class-transformer';
import { UserPublicProfileDto } from '../../users/dto/user-public-profile.dto';
import { OfferPublicDto } from '../../offers/dto/offer-public.dto';

export class WishPublicDto {
  @Expose() id: number;
  @Expose() createdAt: Date;
  @Expose() updatedAt: Date;
  @Expose() name: string;
  @Expose() link: string;
  @Expose() image: string;
  @Expose() price: number;
  @Expose() raised: number;
  @Expose() copied: number;
  @Expose() description: string;

  @Type(() => UserPublicProfileDto) // ← ключевой декоратор
  @Expose()
  owner: UserPublicProfileDto;

  @Type(() => OfferPublicDto)
  @Expose()
  offers: OfferPublicDto[];
}

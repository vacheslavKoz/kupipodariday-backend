import { Expose, Type } from 'class-transformer';
import { UserProfileWithContactsDto } from '../../users/dto/user-public-profile.dto';

export class OfferPublicDto {
  @Expose() id: number;
  @Expose() createdAt: Date;
  @Expose() updatedAt: Date;
  @Expose() amount: number;
  @Expose() hidden: boolean;

  @Type(() => UserProfileWithContactsDto)
  @Expose()
  user: UserProfileWithContactsDto;
}

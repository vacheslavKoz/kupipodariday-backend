import { Expose, Type } from 'class-transformer';
import { UserProfileWithContactsDto,UserPublicProfileDto } from '../../users/dto/user-public-profile.dto';

export class OfferPublicDto {
  @Expose() id: number;
  @Expose() createdAt: Date;
  @Expose() updatedAt: Date;
  @Expose() amount: number;
  @Expose() hidden: boolean;

 // @Type(() => UserProfileWithContactsDto)
  //@Expose()
 // user: UserProfileWithContactsDto;
 @Type(() => UserPublicProfileDto)
 @Expose()
 user?: UserPublicProfileDto;
}

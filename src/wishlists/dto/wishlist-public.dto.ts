import { Expose, Type } from 'class-transformer';
import { UserPublicProfileDto } from '../../users/dto/user-public-profile.dto';
import { WishPartialDto } from '../../wishes/dto/wish-partial.dto';

export class WishlistPublicDto {
  @Expose() id: number;
  @Expose() createdAt: Date;
  @Expose() updatedAt: Date;
  @Expose() name: string;
  @Expose() image: string;

  @Expose()
  description: string;

  @Type(() => UserPublicProfileDto)
  @Expose()
  owner: UserPublicProfileDto;

  @Type(() => WishPartialDto)
  @Expose()
  items: WishPartialDto[];
}

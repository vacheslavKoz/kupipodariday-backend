import { Expose } from 'class-transformer';

export class UserProfileWithContactsDto {
  @Expose() id: number;
  @Expose() username: string;
  @Expose() about: string;
  @Expose() avatar: string;
  @Expose() email: string;
  @Expose() createdAt: Date;
  @Expose() updatedAt: Date;
}

export class UserPublicProfileDto {
  @Expose() id: number;
  @Expose() username: string;
  @Expose() about: string;
  @Expose() avatar: string;
  @Expose() createdAt: Date;
  @Expose() updatedAt: Date;
}

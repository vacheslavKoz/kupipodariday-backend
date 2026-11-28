import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { LocalStrategy } from './local.strategy';
import { JwtStrategy } from './jwt.strategy';
import { YandexStrategy } from './yandex.strategy';
import { SecurityModule } from './security.module';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

@Module({
  imports: [UsersModule, SecurityModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    {
      provide: YandexStrategy,
      useFactory: (configService: ConfigService, usersService: UsersService) =>
        new YandexStrategy(
          configService.get('YANDEX_CLIENT_ID'),
          configService.get('YANDEX_CLIENT_SECRET'),
          'http://localhost:3000/auth/yandex/callback',
          (profile, done) => {
            usersService
              .findOrCreateYandexUser(profile)
              .then((user) => done(null, user))
              .catch((err) => done(err));
          },
        ),
      inject: [ConfigService, UsersService],
    },
  ],
  exports: [AuthService],
})
export class AuthModule {}

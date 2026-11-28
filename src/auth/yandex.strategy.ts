import { Strategy } from 'passport';
import * as passport from 'passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class YandexStrategy extends Strategy {
  constructor(
    private readonly clientId: string,
    private readonly clientSecret: string,
    private readonly redirectUri: string,
    private readonly verify: (
      profile: any,
      done: (err: any, user?: any) => void,
    ) => void,
  ) {
    super();
  }

  private buildAuthUrl(): string {
    const url = new URL('https://oauth.yandex.ru/authorize');
    url.searchParams.set('client_id', this.clientId);
    url.searchParams.set('redirect_uri', this.redirectUri);
    url.searchParams.set('response_type', 'code');
    return url.toString();
  }

  async authenticate(req: any) {
    const code = req.query.code;

    if (!code) {
      return this.redirect(this.buildAuthUrl());
    }

    try {
      const body = new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: this.clientId,
        client_secret: this.clientSecret,
      }).toString();

      const tokenRes = await fetch('https://oauth.yandex.ru/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      const tokenData = await tokenRes.json();

      const profileRes = await fetch(
        'https://login.yandex.ru/info?format=json',
        {
          headers: { Authorization: `OAuth ${tokenData.access_token}` },
        },
      );
      const profile = await profileRes.json();

      this.verify(profile, (err: any, user: any) => {
        if (err) return this.error(err);
        if (!user) return this.fail();
        this.success(user);
      });
    } catch (err) {
      this.error(err);
    }
  }

  onModuleInit() {
    passport.use('yandex', this);
  }
}

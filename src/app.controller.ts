import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  message = 'вава';
  @Get()
  getdata() {
    return this.message;
  }
}

import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus(): string {
    return 'Digital Commerce Ecosystem API';
  }

  getHealth() {
    return {
      status: 'ok',
      service: 'digital-commerce-api',
      timestamp: new Date().toISOString(),
    };
  }
}

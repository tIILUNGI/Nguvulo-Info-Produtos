import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module.js';
import { CommerceService } from './commerce.service.js';
import { AffiliateController, CatalogController, OrdersController, SellerController } from './commerce.controller.js';
import {
  PAYMENT_PROVIDER,
  DemoPaymentProvider,
  type PaymentProvider,
} from './payment.provider.js';

@Module({
  imports: [AuthModule],
  controllers: [CatalogController, OrdersController, SellerController, AffiliateController],
  providers: [
    CommerceService,
    {
      provide: PAYMENT_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService): PaymentProvider => {
        const provider = config.get<string>('PAYMENTS_PROVIDER', 'demo');
        if (provider === 'demo') {
          return new DemoPaymentProvider();
        }
        throw new Error(`PAYMENTS_PROVIDER não suportado: ${provider}`);
      },
    },
  ],
  exports: [CommerceService],
})
export class CommerceModule {}

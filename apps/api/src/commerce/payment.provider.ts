import { Injectable } from '@nestjs/common';
import type { PaymentMethod } from '@prisma/client';
import { randomBytes } from 'node:crypto';

export const PAYMENT_PROVIDER = Symbol('PAYMENT_PROVIDER');

export type ChargeInput = {
  orderId: string;
  orderNumber: string;
  amountMinor: number;
  currency: string;
  method: PaymentMethod;
  customerEmail: string;
  customerPhone: string | null;
};

export type ChargeResult =
  | { status: 'PAID'; reference: string; paidAt: Date }
  | { status: 'FAILED'; reason: string };

export interface PaymentProvider {
  readonly name: string;
  readonly simulated: boolean;
  charge(input: ChargeInput): Promise<ChargeResult>;
}

/**
 * Gateway de demonstração: aprova pagamentos de imediato sem cobrar valores reais.
 * Para produção, substitui este provider por um gateway real (Multicaixa Express,
 * EMIS, cartão) mantendo a mesma interface `PaymentProvider`.
 */
@Injectable()
export class DemoPaymentProvider implements PaymentProvider {
  readonly name = 'demo';
  readonly simulated = true;

  charge(input: ChargeInput): Promise<ChargeResult> {
    return Promise.resolve({
      status: 'PAID',
      reference: `DEMO-${input.orderNumber}-${randomBytes(3)
        .toString('hex')
        .toUpperCase()}`,
      paidAt: new Date(),
    });
  }
}

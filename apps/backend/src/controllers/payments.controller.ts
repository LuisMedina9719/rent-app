import { Body, Controller, Get, Post } from '@nestjs/common'
import { PaymentsService } from '../services/payments.service'

@Controller('payments')
export class PaymentsController {
  constructor(private readonly svc: PaymentsService) {}
  @Get() list() { return this.svc.list() }
  @Post() create(@Body() dto: { tenantRUT: number; amount: number; month: string }) { return this.svc.create(dto) }
}
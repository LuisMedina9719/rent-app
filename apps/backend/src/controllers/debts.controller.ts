import { Controller, Get, Post, Body, Query } from "@nestjs/common";
import { DebtServices } from "src/services/debts.service";
import { PaymentsService } from "src/services/payments.service";

@Controller('debts')
export class DebtsController{
  constructor(private svc: DebtServices, private payments: PaymentsService) {}

  @Get()
  async list(@Query('tenantId') tenantId?: string, @Query('month') month?: string) {
    return this.svc.list({ tenantId, month })
  }

  @Post()
  async create(@Body() Body: { tenantId: string, month: string, items: any[], notes?: string}) {
    return this.svc.create(Body)
  }

  @Get('outstanding')
  async outstanding(@Query('tenantId') tenantId: string, @Query('month') month: string) {
    const totalDebt = await this.svc.totalForTenantMonth(tenantId, month)
    const payments = await this.payments.totalPaidForTenantMonth(tenantId, month)
    return { totalDebt, totalPaid: payments, balance: Math.max(0, totalDebt - payments)}
  }
}
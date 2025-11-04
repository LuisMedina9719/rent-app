import { Controller, Get, Post, Body, Query } from "@nestjs/common";
import { DebtServices } from "src/services/debts.service";
import { PaymentsService } from "src/services/payments.service";
import { Debt } from "src/types/rental.types";

@Controller("debts")
export class DebtsController {
  constructor(private svc: DebtServices, private payments: PaymentsService) {}

  @Get()
  async list(
    @Query("tenantId") tenantId?: string,
    @Query("month") month?: string
  ) {
    return this.svc.list({ tenantId, month });
  }

  @Post()
  async create(
    @Body()
    Body: Debt
  ) {
    return this.svc.create(Body);
  }

}

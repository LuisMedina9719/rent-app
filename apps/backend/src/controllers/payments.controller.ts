import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { PaymentsService } from "../services/payments.service";
import { Payment } from "src/types/rental.types";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly svc: PaymentsService) {}
  @Get() list() {
    return this.svc.list();
  }
  @Post() create(
    @Body()
    dto: Payment
  ) {
    return this.svc.create(dto);
  }

  @Get("outstanding/:tenantId/:month")
  async getOutstanding(
    @Param("tenantId") tenantId: string,
    @Param("month") month: string
  ) {
    return this.svc.getOutstanding(tenantId, month);
  }
}

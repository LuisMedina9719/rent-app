import { Module } from "@nestjs/common";
import { Logger } from "@nestjs/common";
import { AppController } from "./controllers/app.controller";
import { TenantsController } from "./controllers/tenants.controller";
import { PaymentsController } from "./controllers/payments.controller";
import { TenantsService } from "./services/tenants.service";
import { PaymentsService } from "./services/payments.service";
import { resolveDataDir } from "./config/path";
import * as path from "path";
import { DebtsController } from "./controllers/debts.controller";
import { DebtServices } from "./services/debts.service";

const DATA_DIR_ABS = resolveDataDir();
Logger.log(`DATA_DIR = ${DATA_DIR_ABS}`, "Bootstrap");

@Module({
  controllers: [
    AppController,
    TenantsController,
    PaymentsController,
    DebtsController,
  ],
  providers: [
    { provide: "DATA_DIR", useValue: DATA_DIR_ABS },
    TenantsService,
    PaymentsService,
    DebtServices,
  ],
})
export class AppModule {}

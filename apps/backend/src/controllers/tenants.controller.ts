import { Body, Controller, Get, Post, Patch, Param, Delete } from '@nestjs/common'
import { TenantsService } from '../services/tenants.service'

@Controller('tenants')
export class TenantsController {
  constructor(private readonly svc: TenantsService) {}

  @Get()
  list() { return this.svc.list() }

  @Post()
  create(@Body() body: { rut: number; dv: string; name: string; email: string; phone: string }) {
    return this.svc.create(body)
  }

  @Patch(':rut')
  update(@Param('rut') rut: number, @Body() body: Partial<{ rut: number; dv: string; name: string; email: string; phone: string; active: boolean }>) {
    return this.svc.update(rut, body)
  }

  @Delete(':rut')
  remove(@Param('rut') rut: number) {
    return this.svc.remove(rut)
  }
}
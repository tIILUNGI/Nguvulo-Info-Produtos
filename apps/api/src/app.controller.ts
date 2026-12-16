import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';

@ApiTags('Platform')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Verificar o estado básico da API' })
  @ApiOkResponse({ description: 'API disponível' })
  getHello(): string {
    return this.appService.getStatus();
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check da aplicação' })
  @ApiOkResponse({ description: 'Estado operacional da aplicação' })
  getHealth() {
    return this.appService.getHealth();
  }
}

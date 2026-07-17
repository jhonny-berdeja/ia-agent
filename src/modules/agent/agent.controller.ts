import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { AgentService } from './agent.service';
import { QueryDto } from './dto/query.dto';

@Controller('agent')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Post('query')
  @HttpCode(200)
  async query(@Body() body: QueryDto) {
    return this.agentService.query(body.query);
  }
}

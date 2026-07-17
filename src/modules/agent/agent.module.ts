import { Module } from '@nestjs/common';
import { AgentController } from './agent.controller';
import { AgentService } from './agent.service';
import { OpenAiService } from './open-ai.service';

@Module({
  controllers: [AgentController],
  providers: [AgentService, OpenAiService],
})
export class AgentModule {}

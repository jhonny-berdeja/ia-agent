import { Injectable, Logger } from '@nestjs/common';
import { OpenAiService } from './open-ai.service';
import { AgentResponse } from './dto/agent-response.dto';

@Injectable()
export class AgentService {
  private readonly logger = new Logger(AgentService.name);

  constructor(private readonly openAi: OpenAiService) {}

  async query(userQuery: string): Promise<AgentResponse> {
    try {
      return await this.openAi.ask(userQuery);
    } catch (err) {
      this.logger.warn(`Agent error: ${err}`);
      return new AgentResponse()
        .setAnswer(
          'No fue posible responder tu pregunta. Intenta reformularla con más detalle.',
        )
        .build();
    }
  }
}

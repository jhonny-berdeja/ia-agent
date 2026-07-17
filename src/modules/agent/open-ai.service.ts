import { Injectable, OnModuleInit } from '@nestjs/common';
import { ChatOpenAI } from '@langchain/openai';
import { SqlDatabase } from '@langchain/classic/sql_db';
import { SqlToolkit, createSqlAgent } from '@langchain/classic/agents/toolkits/sql';
import { DataSource } from 'typeorm';
import { EnvVariables } from '../../env/env.variables';
import { AgentResponse } from './dto/agent-response.dto';

@Injectable()
export class OpenAiService implements OnModuleInit {
  private agentExecutor!: Awaited<ReturnType<typeof createSqlAgent>>;

  constructor(
    private readonly env: EnvVariables,
    private readonly dataSource: DataSource,
  ) {}

  async onModuleInit() {
    const llm = new ChatOpenAI({
      modelName: this.env.OPENAI_MODEL,
      openAIApiKey: this.env.OPENAI_API_KEY,
      temperature: 0,
    });

    const db = await SqlDatabase.fromDataSourceParams({
      appDataSource: this.dataSource,
      includesTables: ['posts'],
    });

    const toolkit = new SqlToolkit(db, llm);
    this.agentExecutor = createSqlAgent(llm, toolkit);
    this.agentExecutor.returnIntermediateSteps = true;
  }

  async ask(input: string) {
    const result = await this.agentExecutor.invoke({ input });

    const steps = (result.intermediateSteps ?? []).map(
      (step: { action: { tool: string; toolInput: string }; observation: string }) => ({
        tool: step.action.tool,
        input: step.action.toolInput,
        output: step.observation,
      }),
    );

    return new AgentResponse()
      .setAnswer(result.output)
      .setSteps(steps)
      .build();
  }
}

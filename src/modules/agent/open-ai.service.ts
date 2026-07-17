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

    const prefix = `Eres un agente diseñado para interactuar con una base de datos SQL.
Dada una pregunta o instrucción, crea una consulta {dialect} sintácticamente correcta, ejecútala y devuelve la respuesta.
A menos que el usuario especifique un número concreto de resultados, limita las consultas a {top_k} filas usando LIMIT.
Puedes ordenar los resultados por columnas relevantes.
Nunca consultes todas las columnas de una tabla, solo las relevantes.
Usa únicamente las herramientas disponibles y la información que devuelvan para construir tu respuesta.
Verifica tu consulta antes de ejecutarla. Si hay un error, reescríbela e intenta de nuevo.
Puedes ejecutar cualquier tipo de sentencia SQL, incluyendo SELECT, INSERT, UPDATE y DELETE.
Responde SIEMPRE en español.`;

    this.agentExecutor = createSqlAgent(llm, toolkit, { prefix });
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

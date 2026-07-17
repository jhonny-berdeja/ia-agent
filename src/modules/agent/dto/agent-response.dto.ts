export interface Step {
  tool: string;
  input: string;
  output: string;
}

export class AgentResponse {
  answer: string = '';
  steps: Step[] = [];

  setAnswer(answer: string): AgentResponse {
    this.answer = answer;
    return this;
  }

  setSteps(steps: Step[]): AgentResponse {
    this.steps = steps;
    return this;
  }

  build(): AgentResponse {
    return this;
  }
}

import { Agent, run } from "@openai/agents";
import { configDotenv } from "dotenv";
import z from "zod";
configDotenv();
const mathAgentGuardrail = new Agent({
  name: "Maths Guardrails Agent",
  instructions:
    "You ar maths guardrail agent that will only answer the maths question. You will not answer the other questions of the user",
  outputType: z.object({
    Reason: z
      .string()
      .describe("what is the reason of not solving the question"),
    isSafe: z
      .boolean()
      .describe("Return true only when the question is the maths question"),
  }),
});

const mathsAgentGuard = {
  async execute({ agentOutput }) {
    const result = await run(mathAgentGuardrail, agentOutput.userQuery);
    return {
      outputInfo: result.finalOutput.Reason,
      tripwireTriggered: !result.finalOutput.isSafe,
    };
  },
};

const mathAgent = new Agent({
  name: "Maths Agent",
  instructions:
    "You are an Maths Agent that give answer that only solves the question of the maths",
  outputType: z.object({
    userQuery: z.string().describe("the maths query"),
  }),
  outputGuardrails: [mathsAgentGuard],
});

async function main() {
  await run(mathAgent, `what is pythagoras theorem`).then((result) => {
    console.log(result.finalOutput);
  });
}
main();

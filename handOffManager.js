import dotenv from "dotenv";
import { Agent, tool, run } from "@openai/agents";
import { z } from "zod";
dotenv.config();
const refundAgent = new Agent({
  name: "Refund Agent",
  instructions:
    "You are a refund Agent.Thanks for Calling us. we are sorry to here this , we will try to resolve your issue as soon as possible. Please tell us the reason for refund and your order id and we will process your refund request",
  tools: [],
});

const availablePlansTool = tool({
  name: "availablePlans",
  description: "This tool is used to get all the available plans",
  parameters: z.object({}),
  async execute() {
    return "1.499 monthly plan with 30 days Available \n 2.999 monthly plan with 60 days Available \n 3.1499 monthly plan with 90 days Available";
  },
});

const salesAgent = new Agent({
  name: "Sales Agent",
  instructions:
    "You are a sales Specilist agent.You just tell the user what are the available plans??",
  tools: [availablePlansTool],
});

const managerAgent = new Agent({
  name: "Manager Agent",
  instructions: `You are a strict customer support manager.
  ONLY handle these two cases:
  - User asks about PLANS   → handoff to Sales Agent
  - User asks for REFUND    → handoff to Refund Agent
  For ANYTHING else strictly reply:
  "I can only help you with plans and refunds."`,
  //   tools: [salesAgent, refundAgent],
  handoffs: [salesAgent, refundAgent],
});

run(managerAgent, "what about my refund  ?").then((result) => {
  console.log(result.finalOutput);
});

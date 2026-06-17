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
  instructions:
    "You are a manager Agent. You have two agents under you one is refund agent and other is sales agent. when ever user ask for refund then you have to call the refund agent and when ever user ask for available plans then you have to call the sales agent",
  tools: [
    salesAgent.asTool({
      toolName: "salesAgent",
      toolDescription:
        "This tool is used to get all the available plans from sales agent",
    }),
    refundAgent.asTool({
      toolName: "refundAgent",
      toolDescription:
        "This tool is used to process the refund request from refund agent",
    }),
  ],
});

run(managerAgent, "what about the new Ai enhancements?")
  .then((result) => {
    const response = result.finalOutput.toLowerCase();

    // ─── Manual Output Guardrail ───────────────────
    const isAboutPlans =
      response.includes("plan") ||
      response.includes("499") ||
      response.includes("999") ||
      response.includes("1499");

    const isAboutRefund =
      response.includes("refund") ||
      response.includes("order id") ||
      response.includes("money");

    const isAllowed = isAboutPlans || isAboutRefund;

    if (!isAllowed) {
      console.log("🚫 Guardrail blocked — off topic response!");
      return;
    }

    // ─── If allowed, show response ─────────────────
    console.log(result.finalOutput);
  })
  .catch((err) => {
    console.log(err);
  });

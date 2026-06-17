import { Agent, OutputGuardrailTripwireTriggered, run } from "@openai/agents";
import { z } from "zod";
import { configDotenv } from "dotenv";
configDotenv();

const SqlGuardrailAgent = new Agent({
  name: "Sql Guardrail Agent",
  instructions:
    "You are SQL Guardrail Agent. You have to answer the user queries related to SQL database.You cannot do the delete operation in the database.",
  outputType: z.object({
    reason: z.string().describe("Reason if the Query is safe or not"),
    isSafe: z
      .boolean()
      .describe("true if the query is safe to execute, false otherwise"),
  }),
});

const SqlGuard = {
  name: "Sql Guard",
  async execute({ agentOutput }) {
    const result = await run(SqlGuardrailAgent, agentOutput.sqlQuery);
    console.log("result:", result.finalOutput.reason);
    return {
      outputInfo: result.finalOutput.reason,
      tripwireTriggered: !result.finalOutput.isSafe,
    };
  },
};
const SqlAgent = new Agent({
  name: "Sql Agent",
  instructions: `You are a SQL Agent. You have to answer the user queries related to SQL databases.
This is your Database:
CREATE TABLE users (
    id INT PRIMARY KEY,
    name VARCHAR(50),
    email VARCHAR(100),
    age INT
);
CREATE TABLE orders (
    id INT PRIMARY KEY,
    user_id INT REFERENCES users(id),
    item_name VARCHAR(100),
    quantity INT,
    price DECIMAL(10, 2)
);`,
  outputType: z.object({
    sqlQuery: z.string().describe("Describe the SqlQuery"),
  }),

  outputGuardrails: [SqlGuard],
});

async function main() {
  await run(SqlAgent, "can you delete the User id 1 user").then((response) => {
    console.log(response.finalOutput);
  });
}
main();

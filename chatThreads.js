import { Agent, tool, run } from "@openai/agents";
import { z } from "zod";
import dotenv from "dotenv";
dotenv.config();

let conversationHistory = [];
async function chat(userMessage) {
  console.log(`User: ${userMessage}`);

  const input = [
    ...conversationHistory,
    { role: "user", content: userMessage },
  ];

  const result = await run(chatThreadAgent, input);

  // ✅ Save full history for next turn
  conversationHistory = result.history;

  return result.finalOutput;
}

const chatThreadAgent = new Agent({
  name: "simple chat agent",
  instructions: "You are simple agent that give answers to the user quesries",
});

async function main() {
  await chat("my name is harish?").then((response) => {
    console.log("Final Response:", response);
  });
  await chat("i live in the bandra city?").then((response) => {
    console.log("Final Response:", response);
  });
  await chat("my profession is software engineer?").then((response) => {
    console.log("Final Response:", response);
  });
  await chat("what is my name, profession, and city?").then((response) => {
    console.log("Final Response:", response);
  });
}
main();

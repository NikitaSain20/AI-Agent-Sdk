import dotenv from "dotenv";
import { Agent, run, tool } from "@openai/agents";
import { z } from "zod";
import axios from "axios";

const url = "http://localhost:8000";
dotenv.config();
const getAllMonthlyPlans = tool({
  name: "monthlyPlans",
  description: "This tool is used to get all the monthly plans",
  parameters: z.object({}),
  async execute() {
    return "1.499 monthly plan with 30 days Available \n 2.999 monthly plan with 60 days Available \n 3.1499 monthly plan with 90 days Available";
  },
});

const getApiData = tool({
  name: "getApiData",
  description: "This tool is used to get data from api",
  parameters: z.object({
    url: z
      .string()
      .describe("This url is used to get the Data from the server"),
  }),
  async execute({ url }) {
    const response = await axios.get(url);
    const data = response.data;
    return `we have get the data from the this Api endpoint ${url} and the data is ${JSON.stringify(data)}`;
  },
});

const exampleAgent = new Agent({
  name: "Example Agent",
  instructions: `You are An Ai Agent that can Always says Namaste to user or fetch the Data from the url :${url} from tool getApiData as well when ever user says Hi or Hello otherwise say i don't know anything and when the user Asks the plans then you have to call the getAllMonthlyPlans tool to get the plans and show the user `,
  tools: [getApiData, getAllMonthlyPlans],
});

run(exampleAgent, "hello")
  .then((result) => {
    console.log(result.finalOutput);
  })
  .catch((err) => {
    console.log(err);
  });

import axios from "axios";
console.log("hello world");

const url = "http://localhost:8000";

const response = await axios.get(url);
const data = response.data;

console.log(
  `we have get the data from the this Api endpoint ${url} and the data is ${data}`,
);

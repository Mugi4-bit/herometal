import { runDeepnestJob } from "../../server/deepnestEngine.js";

export async function handler(event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST,OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Method not allowed." })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(runDeepnestJob(body))
    };
  } catch (error) {
    return {
      statusCode: 422,
      headers,
      body: JSON.stringify({ error: error.message || "Nesting job failed." })
    };
  }
}

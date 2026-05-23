const memoryQuotes = [];

export async function handler(event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Content-Type": "application/json"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers };
  }

  if (event.httpMethod === "GET") {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(memoryQuotes)
    };
  }

  if (event.httpMethod === "POST") {
    const body = JSON.parse(event.body || "{}");
    const quote = {
      id: body.id || `HM-${Date.now().toString().slice(-6)}`,
      createdAt: body.createdAt || new Date().toISOString(),
      status: body.status || "Шинэ",
      name: String(body.name || "").trim(),
      phone: String(body.phone || "").trim(),
      notes: String(body.notes || "").trim(),
      fileName: String(body.fileName || "").trim(),
      thickness: String(body.thickness || "").trim(),
      quantity: Number(body.quantity || 1),
      sheets: Number(body.sheets || 0),
      scrap: Number(body.scrap || 0),
      usedArea: Number(body.usedArea || 0),
      total: Number(body.total || 0)
    };
    memoryQuotes.unshift(quote);
    return {
      statusCode: 201,
      headers,
      body: JSON.stringify(quote)
    };
  }

  return {
    statusCode: 405,
    headers,
    body: JSON.stringify({ error: "Арга зөвшөөрөгдөхгүй." })
  };
}

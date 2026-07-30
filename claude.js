// وظيفة خادم (Netlify Function) تتوسط بين الموقع وخدمة Anthropic
// المفتاح السري يبقى محفوظًا في إعدادات Netlify ولا يظهر أبدًا في كود المتصفح

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "الطريقة غير مسموحة" }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "لم يتم ضبط مفتاح ANTHROPIC_API_KEY في إعدادات الموقع" }),
    };
  }

  try {
    const { system, messages } = JSON.parse(event.body || "{}");

    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: system,
        messages: messages,
      }),
    });

    const data = await anthropicRes.json();

    return {
      statusCode: anthropicRes.status,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "خطأ داخلي: " + err.message }),
    };
  }
};

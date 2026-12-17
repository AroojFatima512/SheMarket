import dotenv from 'dotenv';
dotenv.config();

async function testGroqFullSchema() {
    const OpenAI = (await import('openai')).default;
    const groqClient = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: 'https://api.groq.com/openai/v1' });
    try {
        const tools = [
            { type: "function", function: { name: "search_products", description: "Find products by keywords (e.g. cookies, shoes).", parameters: { type: "object", properties: { keyword: { type: "string" }, minPrice: { type: "number" }, maxPrice: { type: "number" } } } } },
            { type: "function", function: { name: "check_order_status", description: "Fetch latest tracking status", parameters: { type: "object", properties: {} } } },
            { type: "function", function: { name: "manage_cart", description: "Add/remove cart items.", parameters: { type: "object", properties: { action: { type: "string", enum: ["add", "remove"] }, productName: { type: "string" } }, required: ["action", "productName"] } } },
            { type: "function", function: { name: "get_policy", description: "Fetch a system policy", parameters: { type: "object", properties: { topic: { type: "string" } }, required: ["topic"] } } }
        ];

        const res = await groqClient.chat.completions.create({
            model: 'llama-3.1-8b-instant',
            messages: [{ role: 'system', content: "You are an assistant" }, { role: 'user', content: 'write c code for summation of 2 numbers' }],
            tools: tools,
            tool_choice: "auto"
        });
        console.log("Groq Llama 3.1 Success:", res.choices[0].message);
    } catch (err) {
        console.error("Groq Llama 3.1 Error:", err.message);
    }
}

testGroqFullSchema();

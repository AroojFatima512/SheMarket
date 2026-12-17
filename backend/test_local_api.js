async function testAPI() {
    try {
        const messagesHistory = [
            { sender: 'user', text: "Show me cookies" },
            { sender: 'assistant', text: "Here are some cookies." }
        ];

        const response = await fetch('http://localhost:5000/api/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                message: "How much are they?", 
                messages: messagesHistory,
                model: "Llama-3" 
            })
        });
        const text = await response.text();
        console.log("Response Body:", text);
    } catch (err) {
        console.error("Fetch Error:", err);
    }
}
testAPI();

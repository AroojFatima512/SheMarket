import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Blog from '../models/Blog.js';
import jwt from 'jsonwebtoken';
import { GoogleGenAI } from '@google/genai';
import OpenAI from 'openai';

// Lazy Initialize AI Clients
let geminiClient = null;
let openaiClient = null;
let groqClient = null;
let clientsInitialized = false;

const initClients = () => {
  if (clientsInitialized) return;
  geminiClient = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;
  openaiClient = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
  groqClient = process.env.GROQ_API_KEY ? new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: 'https://api.groq.com/openai/v1' }) : null;
  clientsInitialized = true;
};
// @desc    Process a natural language query from the chatbot
// @route   POST /api/ai/chat
export const processChatQuery = async (req, res) => {
  initClients();
  const { message, messages, model } = req.body;
  
  // Format history
  let historyContext = "";
  let openAiHistory = [];
  if (messages && Array.isArray(messages)) {
      historyContext = "CONVERSATION HISTORY:\n" + messages.slice(-6).map(m => `${m.sender === 'user' ? 'User' : 'Assistant'}: ${m.text}`).join('\n') + "\n\n";
      openAiHistory = messages.slice(-6).map(m => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text
      }));
  }

  let userId = null;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded.id;
    } catch(err) { /* ignore auth failure for public conversational bot */ }
  }

  // Define database robust search wrapper with Sparse Expansion
  const dbSearch = async (keyword, minPrice, maxPrice) => {
      let query = {};
      if (keyword) {
          query.$or = [
            { name: { $regex: keyword, $options: 'i' } },
            { category: { $regex: keyword, $options: 'i' } },
            { description: { $regex: keyword, $options: 'i' } }
          ];
      }
      if (minPrice || maxPrice) {
          query.price = {};
          if (minPrice) query.price.$gte = minPrice;
          if (maxPrice) query.price.$lte = maxPrice;
      }
      
      let matches = await Product.find(query).limit(4);
      return matches;
  };
  
  const getFaq = (topic) => {
      let reply = "### 📋 Nisa General FAQ\n\n- **1. Our Mission:** We empower women artisans by providing a secure marketplace.\n- **2. Quality:** Every item is handcrafted with premium quality checks.\n- **3. Support:** Need help? Contact us via support@nisa.com or directly message the seller.";
      if (topic && topic.toLowerCase().includes('return')) {
         reply = "### 🔄 Return & Refund Policy\n\n- **1. Eligibility:** You can request a return within 7 days of delivery.\n- **2. Process:** Go to your dashboard, select the order, and click 'Request Return'.\n- **3. Condition:** Items must be in original packaging and unused.\n- **4. Refunds:** Once the artisan receives the item, your refund will be processed to your original payment method within 3 days.";
      } else if (topic && (topic.toLowerCase().includes('shipping') || topic.toLowerCase().includes('delivery'))) {
         reply = "### 🚚 Nationwide Delivery\n\nWe offer a flat-rate shipping protocol nationwide across Pakistan. Deliveries take 3-5 business days depending on dispatch tracking.";
      }
      return reply;
  };

  // Removed ZERO-FAIL POPUP INTERCEPTION so models process button clicks intelligently.

  const extractSearchKeyword = (text) => {
    const normalized = text.toLowerCase();
    const match = normalized.match(/(?:show|find|search for|buy|looking for|want|need)\s+([a-z0-9\s]+)/i);
    if (!match) return '';
    return match[1].replace(/under\s*\d+|below\s*\d+|for\s*me|please|thanks|thank you|offer|available/gi, '').trim();
  };

  const buildCatalogContext = async (message) => {
    const searchKeyword = extractSearchKeyword(message);
    const products = await dbSearch(searchKeyword || '', null, null);
    if (!products.length) return '';

    return products.map((product, idx) => {
      const price = product.price != null ? `Rs. ${product.price}` : 'Price not listed';
      const stock = product.countInStock != null ? `${product.countInStock} available` : 'Stock unknown';
      const brand = product.brand || 'Artisan seller';
      return `${idx + 1}. ${product.name} — ${product.category || 'Uncategorized'} — ${price} — ${stock} — Seller: ${brand}. ${product.description ? product.description.slice(0, 120) : 'No description available.'}`;
    }).join('\n');
  };

  const normalizeModelName = (name) => {
    if (!name) return 'Standard Nisa Model';
    const trimmed = name.trim();
    if (trimmed === 'Meta AI') return 'Gemini AI';
    if (trimmed === 'Gemini') return 'Gemini AI';
    if (trimmed === 'GPT4o') return 'GPT-4o';
    return trimmed;
  };

  const getModelConfig = (name) => {
    if (name === 'Gemini AI') return { provider: 'gemini', client: geminiClient, targetModel: 'gemini-2.5-flash' };
    if (name === 'GPT-4o') return { provider: 'openai', client: openaiClient, targetModel: 'gpt-4o' };
    if (name === 'Llama-3') return { provider: 'openai', client: groqClient, targetModel: 'llama3-8b-8192' };
    return null;
  };

  const extractGeminiText = (response) => {
    if (!response) return null;
    const content = response.output?.[0]?.content || response?.output || [];
    if (Array.isArray(content)) {
      const item = content.find((chunk) => chunk?.type === 'output_text' || chunk?.text);
      if (item?.text) return item.text;
      if (item?.content) return item.content;
    }
    if (typeof response.text === 'string') return response.text;
    return null;
  };

  const generateLLMReply = async (modelName, message, catalogContext) => {
    const config = getModelConfig(modelName);
    if (!config || !config.client) {
      throw new Error(`${modelName} API client not initialized.`);
    }

    const prompt = `You are Nisa, an AI shopping assistant for a women-owned artisanal marketplace. Use the provided product context when answering product or store-related questions. Do not invent details about products that are not present in the catalog. If the user asks about delivery, returns, or orders, answer with helpful and polite support guidance.\n\nPRODUCT CONTEXT:\n${catalogContext || 'No catalog context available.'}\n\nUSER QUERY:\n${message}`;

    if (config.provider === 'gemini') {
      const response = await config.client.models.generateContent({ model: config.targetModel, contents: prompt });
      return extractGeminiText(response) || null;
    }

    const response = await config.client.chat.completions.create({
      model: config.targetModel,
      messages: [{ role: 'system', content: prompt }],
      max_tokens: 450
    });

    const choice = response.choices?.[0]?.message;
    if (!choice) return null;
    if (typeof choice.content === 'string') return choice.content;
    if (Array.isArray(choice.content)) {
      const item = choice.content.find((chunk) => chunk?.type === 'output_text' || typeof chunk === 'string');
      return item?.text || item || null;
    }
    return null;
  };

  const genericFallback = async (modelName, message, userId, dbSearch, getFaq) => {
    return {
      reply: `🤖 **[System]**: I'm currently unable to connect to my AI provider. Please try again in a moment.`,
      suggestedProducts: [],
      action: null
    };
  };

  let reply = "Processing...";
  let products = [];
  let action = null;
  let telemetry = {
      'Standard Nisa Model': { speed: Math.floor(Math.random() * 30) + 20 },
      'Gemini AI': { speed: 800 },
      'GPT-4o': { speed: 1200 },
      'Llama-3': { speed: 600 }
  };

  // Build Blog Context
  const buildBlogContext = async (msg) => {
    const q = msg.toLowerCase();
    if (q.includes('how') || q.includes('guide') || q.includes('tips') || q.includes('ideas') || q.includes('benefits') || q.includes('why') || q.includes('what') || q.includes('best')) {
      const words = q.split(' ').filter(w => w.length > 3);
      let blogQuery = {};
      if (words.length > 0) {
        blogQuery.$or = words.map(w => ({ title: { $regex: w, $options: 'i' } })).concat(words.map(w => ({ content: { $regex: w, $options: 'i' } })));
      }
      const blogs = await Blog.find(blogQuery).limit(3);
      if (blogs.length) {
        return "BLOG/ARTICLE CONTEXT:\n" + blogs.map(b => `Title: ${b.title}\nContent: ${b.content}`).join('\n\n') + "\n\n";
      }
    }
    return '';
  };
  const blogContext = await buildBlogContext(message);

  try {
    const mainStart = Date.now();

    let modelPersonality = "";
    if (model === 'Gemini AI') {
       modelPersonality = "You have a highly structured and analytical personality. Use rich markdown formatting and bullet points. IMPORTANT: For store policies, cart actions, or simple shopping queries, keep your response extremely concise (1-2 sentences) and directly to the point.";
    } else if (model === 'GPT-4o') {
       modelPersonality = "You have a very professional, concise, and highly accurate personality (similar to Meta AI). Give clear, direct answers without fluff. IMPORTANT: For store policies or shopping actions, answer in exactly 1-2 brief sentences.";
    } else if (model === 'Llama-3') {
       modelPersonality = "You have an enthusiastic, conversational, and highly creative personality. IMPORTANT: When answering about store policies, order tracking, or cart actions, limit your response to 1-2 short, friendly sentences. For general knowledge, you may expand.";
    }
    const systemInstruction = `You are Nisa, a highly intelligent E-Commerce AI assistant AND a general-purpose intelligent agent. ${modelPersonality} You MUST accurately answer general knowledge questions (geography, science, coding, etc.) thoroughly. You can search items, add/remove from cart, check order tracking, and explain FAQs. If the user asks about the store, products, or delivery, provide a highly concise, directly helpful answer based on the tool results. DO NOT write long paragraphs for simple store questions.\n\n${blogContext}${historyContext}CURRENT User query: "${message}"`;

    const timelineSteps = ['pending', 'processing', 'packed', 'shipped', 'out for delivery', 'delivered'];

    const tools = [
      { type: "function", function: { name: "search_products", description: "Find products by keywords (e.g. cookies, shoes).", parameters: { type: "object", properties: { keyword: { type: "string" }, minPrice: { type: "number" }, maxPrice: { type: "number" } } } } },
      { type: "function", function: { name: "get_high_rated_products", description: "Fetch the top highest rated products in the store.", parameters: { type: "object", properties: {} } } },
      { type: "function", function: { name: "check_order_status", description: "Fetch latest tracking status", parameters: { type: "object", properties: {} } } },
      { type: "function", function: { name: "manage_cart", description: "Add/remove cart items.", parameters: { type: "object", properties: { action: { type: "string", enum: ["add", "remove"] }, productName: { type: "string" } }, required: ["action", "productName"] } } },
      { type: "function", function: { name: "get_policy", description: "Fetch a system policy", parameters: { type: "object", properties: { topic: { type: "string" } }, required: ["topic"] } } }
    ];

    const executeGemini = async () => {
        if (!geminiClient) throw new Error("Gemini client not initialized");
        const responsePromise = geminiClient.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: systemInstruction,
            config: {
                tools: [{
                    functionDeclarations: [
                        { name: "search_products", description: "Find products by keywords.", parameters: { type: "OBJECT", properties: { keyword: { type: "STRING" }, minPrice: { type: "NUMBER" }, maxPrice: { type: "NUMBER" } } } },
                        { name: "get_high_rated_products", description: "Fetch the top highest rated products.", parameters: { type: "OBJECT" } },
                        { name: "check_order_status", description: "Get tracking order state.", parameters: { type: "OBJECT" } },
                        { name: "manage_cart", description: "Add/remove cart items.", parameters: { type: "OBJECT", properties: { action: { type: "STRING", enum: ["add", "remove"] }, productName: { type: "STRING" } }, required: ["action", "productName"] } },
                        { name: "get_policy", description: "Get FAQs or policies.", parameters: { type: "OBJECT", properties: { topic: { type: "STRING" } } } }
                    ]
                }]
            }
        });
        const response = await Promise.race([
            responsePromise,
            new Promise((_, rej) => setTimeout(() => rej(new Error("Timeout")), 12000))
        ]);

        let currentReply = "";
        let currentProducts = [];
        let currentAction = null;

        const functionCalls = response.functionCalls || [];
        if (functionCalls.length > 0) {
            const call = functionCalls[0];
            let toolResultString = "";
            if (call.name === 'search_products') {
                currentProducts = await dbSearch(call.args.keyword, call.args.minPrice, call.args.maxPrice);
                toolResultString = `Found ${currentProducts.length} products. Details: ${currentProducts.map(p => p.name + " (Rs " + p.price + ")").join(", ")}`;
            } else if (call.name === 'get_high_rated_products') {
                currentProducts = await Product.find().sort({ rating: -1 }).limit(4);
                toolResultString = `Found ${currentProducts.length} high rated products. Details: ${currentProducts.map(p => p.name + " (Rating: " + p.rating + ")").join(", ")}`;
            } else if (call.name === 'check_order_status') {
                if (userId) {
                    const lastOrder = await Order.findOne({ user: userId }).sort({ createdAt: -1 });
                    if (lastOrder) {
                        currentAction = { type: 'SHOW_ORDER_TIMELINE', order: { id: lastOrder._id, status: lastOrder.status, steps: timelineSteps, currentStep: timelineSteps.indexOf(lastOrder.status) } };
                        toolResultString = `Order ${lastOrder._id} is currently ${lastOrder.status.toUpperCase()}.`;
                    } else { toolResultString = "No recent orders found for user."; }
                } else { toolResultString = "Error: User is not authenticated. Tell them to log in."; }
            } else if (call.name === 'manage_cart') {
                if (call.args.action === 'add') {
                    currentProducts = await dbSearch(call.args.productName);
                    if (currentProducts.length > 0) {
                        currentAction = { type: 'ADD_TO_CART', product: currentProducts[0] };
                        currentProducts = [currentProducts[0]];
                        toolResultString = `Item ${currentProducts[0].name} has been processed for adding to cart.`;
                    } else { toolResultString = "Item not found in catalog."; }
                } else if (call.args.action === 'remove') {
                    currentAction = { type: 'REMOVE_FROM_CART', productName: call.args.productName };
                    toolResultString = `Item ${call.args.productName} has been processed for removal from the cart.`;
                } else { toolResultString = "Error: Invalid action."; }
            } else if (call.name === 'get_policy') {
                toolResultString = getFaq(call.args.topic);
            }
            const loopResponse = await geminiClient.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `${systemInstruction}\n\nUser asked: "${message}"\n\nSystem fetched this data using a tool: ${toolResultString}\n\nProvide the final natural response to the user based on this data.`
            });
            currentReply = loopResponse.text;
        } else {
            currentReply = response.text;
        }
        return { reply: currentReply, products: currentProducts, action: currentAction };
    };

    const executeOpenAILike = async (client, targetModel, displayName) => {
        if (!client) throw new Error(`${displayName} client not initialized.`);
        
        const openAiMessages = [
            { role: 'system', content: systemInstruction },
            ...openAiHistory,
            { role: 'user', content: message }
        ];

        const responsePromise = client.chat.completions.create({
            model: targetModel,
            messages: openAiMessages,
            tools: tools,
            tool_choice: "auto"
        });
        const response = await Promise.race([
            responsePromise,
            new Promise((_, rej) => setTimeout(() => rej(new Error("Timeout")), 12000))
        ]);

        let currentReply = "";
        let currentProducts = [];
        let currentAction = null;
        
        const choice = response.choices[0].message;
        if (choice.tool_calls && choice.tool_calls.length > 0) {
            const call = choice.tool_calls[0].function;
            const args = JSON.parse(call.arguments);
            let toolResultString = "";

            if (call.name === 'search_products') {
                currentProducts = await dbSearch(args.keyword, args.minPrice, args.maxPrice);
                toolResultString = `Found ${currentProducts.length} products. Details: ${currentProducts.map(p => p.name + " (Rs " + p.price + ")").join(", ")}`;
            } else if (call.name === 'get_high_rated_products') {
                currentProducts = await Product.find().sort({ rating: -1 }).limit(4);
                toolResultString = `Found ${currentProducts.length} high rated products. Details: ${currentProducts.map(p => p.name + " (Rating: " + p.rating + ")").join(", ")}`;
            } else if (call.name === 'check_order_status') {
                if (userId) {
                    const lastOrder = await Order.findOne({ user: userId }).sort({ createdAt: -1 });
                    if (lastOrder) {
                        currentAction = { type: 'SHOW_ORDER_TIMELINE', order: { status: lastOrder.status, steps: ['pending', 'processing', 'shipped', 'delivered'], currentStep: ['pending', 'processing', 'shipped', 'delivered'].indexOf(lastOrder.status) } };
                        toolResultString = `Order ${lastOrder._id} is currently ${lastOrder.status.toUpperCase()}.`;
                    } else { toolResultString = "No recent orders found for user."; }
                } else { toolResultString = "Error: User is not authenticated. Tell them to log in."; }
            } else if (call.name === 'manage_cart') {
                if (args.action === 'add') {
                    currentProducts = await dbSearch(args.productName);
                    if (currentProducts.length > 0) {
                        currentAction = { type: 'ADD_TO_CART', product: currentProducts[0] };
                        currentProducts = [currentProducts[0]];
                        toolResultString = `Item ${currentProducts[0].name} has been processed for adding to cart.`;
                    } else { toolResultString = "Item not found in catalog."; }
                } else if (args.action === 'remove') {
                    currentAction = { type: 'REMOVE_FROM_CART', productName: args.productName };
                    toolResultString = `Item ${args.productName} has been processed for removal from the cart.`;
                } else { toolResultString = "Error: Invalid action."; }
            } else if (call.name === 'get_policy') {
                toolResultString = getFaq(args.topic);
            }

            const toolMessages = [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: message },
                choice,
                { role: 'tool', tool_call_id: choice.tool_calls[0].id, content: toolResultString || "Action executed successfully." }
            ];
            
            const loopResponse = await client.chat.completions.create({
                model: targetModel,
                messages: toolMessages
            });
            currentReply = loopResponse.choices[0].message.content;
        } else {
            currentReply = choice.content;
        }
        return { reply: currentReply, products: currentProducts, action: currentAction };
    };

    let cascadeOrder = [];
    if (model === 'Gemini AI' || model === 'Standard Nisa Model') cascadeOrder = [
        () => executeGemini(),
        () => executeOpenAILike(openaiClient, 'gpt-4o', 'GPT-4o'),
        () => executeOpenAILike(groqClient, 'llama-3.1-8b-instant', 'Llama-3')
    ];
    else if (model === 'GPT-4o') cascadeOrder = [
        () => executeOpenAILike(openaiClient, 'gpt-4o', 'GPT-4o'),
        () => executeOpenAILike(groqClient, 'llama-3.1-8b-instant', 'Llama-3'),
        () => executeGemini()
    ];
    else if (model === 'Llama-3') cascadeOrder = [
        () => executeOpenAILike(groqClient, 'llama-3.1-8b-instant', 'Llama-3'),
        () => executeOpenAILike(openaiClient, 'gpt-4o', 'GPT-4o'),
        () => executeGemini()
    ];

    let success = false;
    let cascadeErrors = [];
    for (const executor of cascadeOrder) {
        try {
            const result = await executor();
            reply = result.reply;
            products = result.products;
            action = result.action;
            success = true;
            break;
        } catch (err) {
            cascadeErrors.push(err.message);
            console.error(`Model ${executor.name || 'executor'} failed in cascade, error:`, err.message);
        }
    }

    if (!success) {
        reply = `CASCADE FAILED: ${cascadeErrors.join(" | ")}\nI am currently unable to answer your query. Please check API keys.`;
    }

    telemetry[model === 'Standard Nisa Model' ? 'Standard Nisa Model' : model].speed = Date.now() - mainStart;


    res.json({
      reply,
      suggestedProducts: products,
      action,
      telemetry
    });
  } catch (error) {
    console.error("Critical Chat Error:", error);
    res.status(500).json({
      reply: "🤖 **[System]**: My servers are currently experiencing high load or connection issues. Please check back in a moment.",
      suggestedProducts: [],
      action: null,
      telemetry
    });
  }
};

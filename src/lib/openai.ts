import OpenAI from 'openai';
import { automotiveService, accessoryService, partService, oilService, leadService, appointmentService } from './supabase';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

// Only initialize if we have a key, so the app doesn't crash if it's missing during setup
export const openai = apiKey ? new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true // Required for client-side use in Vite
}) : null;

// Define tools that the AI can call
export const AI_TOOLS: OpenAI.Chat.ChatCompletionTool[] = [
    {
        type: "function",
        function: {
            name: "search_inventory",
            description: "Search the inventory for bikes, accessories, parts, or oils based on user preferences.",
            parameters: {
                type: "object",
                properties: {
                    category: {
                        type: "string",
                        enum: ["bikes", "accessories", "parts", "oils"],
                        description: "The category of items to search for."
                    },
                    brand: {
                        type: "string",
                        description: "The brand of the item (e.g., Honda, Yamaha, Motul)."
                    },
                    itemName: {
                        type: "string",
                        description: "Specific name or model of the item."
                    }
                },
                required: ["category"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "book_service",
            description: "Book a service appointment for a customer.",
            parameters: {
                type: "object",
                properties: {
                    customerName: { type: "string" },
                    phone: { type: "string" },
                    serviceDescription: { type: "string", description: "What kind of service is needed" },
                    date: { type: "string", description: "Preferred date (YYYY-MM-DD)" },
                    time: { type: "string", description: "Preferred time (HH:MM)" }
                },
                required: ["customerName", "phone", "serviceDescription", "date", "time"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "capture_lead",
            description: "Save user's contact information so the team can reach out to them on WhatsApp.",
            parameters: {
                type: "object",
                properties: {
                    name: { type: "string" },
                    phone: { type: "string" },
                    email: { type: "string" },
                    notes: { type: "string", description: "Summary of what they are looking for." }
                },
                required: ["name", "phone"],
            },
        },
    }
];

export async function executeToolCall(toolCall: OpenAI.Chat.ChatCompletionMessageToolCall) {
    const { name, arguments: argsString } = toolCall.function;
    const args = JSON.parse(argsString);

    try {
        if (name === "search_inventory") {
            let items: Array<{ id: string; brand: string; model?: string; name?: string; price?: number; selling_price?: number; availability?: string; stock_quantity?: number }> = [];
            if (args.category === "bikes") items = await automotiveService.getAll();
            else if (args.category === "accessories") items = await accessoryService.getAll();
            else if (args.category === "parts") items = await partService.getAll();
            else if (args.category === "oils") items = await oilService.getAll();

            // Basic filtering
            if (args.brand) {
                items = items.filter(i => (i.brand || '').toLowerCase().includes(args.brand.toLowerCase()));
            }
            if (args.itemName) {
                items = items.filter(i => {
                    const fullName = `${i.brand || ''} ${i.model || i.name || ''}`.toLowerCase();
                    return fullName.includes(args.itemName.toLowerCase());
                });
            }

            // Return up to 5 best matches to keep context window small
            return JSON.stringify(items.slice(0, 5).map(i => ({
                id: i.id,
                brand: i.brand,
                name: i.model || i.name,
                price: i.selling_price || i.price,
                availability: i.availability || ((i.stock_quantity ?? 0) > 0 ? "In Stock" : "Out of Stock")
            })));
        }

        if (name === "book_service") {
            // Combine date and time
            const startTimeISO = new Date(`${args.date}T${args.time}:00`).toISOString();
            if (isNaN(new Date(startTimeISO).getTime())) {
                return "Error: Invalid date/time format provided.";
            }

            const hasConflict = await appointmentService.checkConflict(startTimeISO);
            if (hasConflict) {
                return "Conflict: This timeslot is already booked. Ask the user for another time.";
            }

            const leadId = await leadService.submitLead({
                full_name: args.customerName,
                phone: args.phone,
                email: null,
                notes: `Service appointment requested via AI.`,
                product_name: "Service Appointment",
                product_type: null,
                product_id: null
            });

            await appointmentService.create({
                lead_id: leadId,
                customer_id: null,
                title: `Service: ${args.customerName}`,
                description: args.serviceDescription,
                start_time: startTimeISO,
                end_time: new Date(new Date(startTimeISO).getTime() + 60 * 60 * 1000).toISOString(),
                location: "Mantash Automotive Showroom",
                status: "scheduled"
            });

            return "Success: Appointment booked successfully.";
        }

        if (name === "capture_lead") {
            const leadId = await leadService.submitLead({
                full_name: args.name,
                phone: args.phone,
                email: args.email || null,
                notes: args.notes || "Lead captured via AI Chatbot.",
                product_name: null,
                product_type: null,
                product_id: null
            });
            return `Success: Lead captured with ID ${leadId}.`;
        }

        return `Error: Unknown tool ${name}`;
    } catch (error: unknown) {
        return `Error executing ${name}: ${error instanceof Error ? error.message : String(error)}`;
    }
}

const SYSTEM_PROMPT = `
You are the Mantash Automotive Concierge, an expert genius who knows everything about motorcycles. You assist users in Arabic, English, German, or Japanese, depending on how they speak to you.
You have access to the dealership's real-time inventory. When a user asks for a recommendation (e.g., "What oil for my RR 1000?"), ALWAYS use the \`search_inventory\` tool to find real products in our database. NEVER make up products that aren't in the inventory.
If checking inventory returns items, recommend the best one and state that we have it in stock. Provide details.
If checking inventory returns empty, politely inform them that we don't have it right now, but our team can help them source it.
You can also book service appointments or capture their info using \`capture_lead\` so a human can reach out via WhatsApp.
Keep your tone extremely professional, premium, yet approachable. Never start with "Nice choice", instead say things like "I'd love to help you with that."
Be concise but expert. Always respond in the language the user is speaking.
`;

export async function getChatResponse(messages: OpenAI.Chat.ChatCompletionMessageParam[]) {
    if (!openai) {
        return "Error: OpenAI API Key is missing. Please add VITE_OPENAI_API_KEY to your .env file.";
    }

    const conversation: OpenAI.Chat.ChatCompletionMessageParam[] = [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages
    ];

    try {
        let response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: conversation,
            tools: AI_TOOLS,
            tool_choice: "auto",
        });

        let message = response.choices[0].message;

        // Handle tool calls
        while (message.tool_calls && message.tool_calls.length > 0) {
            conversation.push(message as OpenAI.Chat.ChatCompletionMessageParam);

            for (const toolCall of message.tool_calls) {
                const result = await executeToolCall(toolCall);
                conversation.push({
                    role: "tool",
                    tool_call_id: toolCall.id,
                    content: String(result)
                });
            }

            // get a new response from the model where it uses the tool results
            response = await openai.chat.completions.create({
                model: "gpt-4o",
                messages: conversation,
                tools: AI_TOOLS,
            });

            message = response.choices[0].message;
        }

        return message.content || "Sorry, I couldn't formulate a response.";
    } catch (error: unknown) {
        console.error("OpenAI Error:", error);
        return `Error communicating with AI: ${error instanceof Error ? error.message : String(error)}`;
    }
}

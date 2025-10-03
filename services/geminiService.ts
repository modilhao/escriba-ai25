// services/geminiService.ts

import { GoogleGenAI, Type } from "@google/genai";
import { Intent, MessageLength, AnalysisReport, RefinementSettings } from '../types';

// Per coding guidelines, initialize with apiKey from process.env
// The environment variable is assumed to be set.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes the user's input to extract intent.
 */
export const analyzeIntent = async (text: string): Promise<Intent> => {
    const prompt = `Analise o texto a seguir e extraia as seguintes informações: destinatário, objetivo principal e contexto. Além disso, infira a personalidade do destinatário em termos de formalidade, franqueza e humor, usando uma escala de -2 a 2.

Texto: "${text}"

Responda APENAS com um objeto JSON válido.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    recipient: { type: Type.STRING, description: "Quem é o destinatário principal da mensagem." },
                    objective: { type: Type.STRING, description: "Qual é o principal objetivo ou apelo à ação da mensagem." },
                    context: { type: Type.STRING, description: "Qualquer informação de fundo ou contexto relevante." },
                    recipientPersonality: {
                        type: Type.OBJECT,
                        properties: {
                            formality: { type: Type.NUMBER, description: "Nível de formalidade de -2 (muito casual) a 2 (muito formal)." },
                            directness: { type: Type.NUMBER, description: "Nível de franqueza de -2 (diplomático) a 2 (direto)." },
                            humor: { type: Type.NUMBER, description: "Nível de humor de -2 (sério) a 2 (bem-humorado)." }
                        },
                        required: ['formality', 'directness', 'humor']
                    }
                },
                required: ['recipient', 'objective', 'context', 'recipientPersonality']
            }
        }
    });

    try {
        const jsonText = response.text.trim();
        const parsed = JSON.parse(jsonText);
        if (parsed && typeof parsed.recipient === 'string' && typeof parsed.objective === 'string') {
            return parsed as Intent;
        }
        throw new Error("Parsed JSON does not match Intent structure.");
    } catch (e) {
        console.error("Failed to parse Gemini response as JSON for intent:", e);
        console.error("Raw response:", response.text);
        return {
            recipient: '',
            objective: '',
            context: '',
            recipientPersonality: { formality: 0, directness: 0, humor: 0 }
        };
    }
};

/**
 * Suggests suitable tones based on the message objective.
 */
export const suggestTones = async (objective: string): Promise<string[]> => {
    const prompt = `Com base no seguinte objetivo, sugira 5 tons de voz adequados para a comunicação. Seja conciso.
Exemplos: "Amigável", "Profissional", "Urgente", "Empático", "Formal", "Persuasivo".

Objetivo: "${objective}"

Liste os 5 tons separados por vírgulas, sem nenhuma outra formatação ou texto introdutório.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });

    const text = response.text.trim();
    if (!text) return [];
    
    return text.split(',').map(tone => tone.trim()).filter(Boolean);
};


/**
 * Generates the full message based on all parameters.
 */
export const generateMessage = async (intent: Intent, tone:string, channel: string, length: MessageLength): Promise<string> => {
    const personality = intent.recipientPersonality;
    const personalityDescription = `
- Nível de Formalidade: ${personality.formality} (onde -2 é muito casual, 0 é neutro, 2 é muito formal)
- Nível de Franqueza: ${personality.directness} (onde -2 é diplomático, 0 é neutro, 2 é muito direto)
- Nível de Humor: ${personality.humor} (onde -2 é sério, 0 é neutro, 2 é bem-humorado)
    `;

    const prompt = `
Você é um assistente de redação especialista chamado EscribaAI. Sua tarefa é criar uma mensagem com base nas seguintes especificações.

**1. Intenção:**
   - **Destinatário:** ${intent.recipient}
   - **Objetivo Principal:** ${intent.objective}
   - **Contexto Adicional:** ${intent.context}
   - **Personalidade do Destinatário:** ${personalityDescription}

**2. Formato e Tom:**
   - **Canal de Comunicação:** ${channel}
   - **Tamanho da Mensagem:** ${length}
   - **Tom Desejado:** ${tone}

**Instruções:**
- Elabore a mensagem para ser clara, eficaz e perfeitamente alinhada com todos os parâmetros fornecidos.
- Adapte a linguagem, estrutura e vocabulário ao canal, tom e personalidade do destinatário.
- NÃO adicione saudações como "Prezado [Nome]" ou assinaturas. Concentre-se apenas no corpo da mensagem.
- A mensagem deve ser escrita em português do Brasil.

Gere a mensagem abaixo:
`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    
    return response.text.trim();
};

/**
 * Creates a short summary of a text.
 */
export const summarizeText = async (text: string): Promise<string> => {
    const prompt = `Resuma o seguinte texto em um título curto e conciso de no máximo 5 palavras. O resumo deve capturar a ideia principal do texto.

Texto: "${text}"

Resumo:`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            maxOutputTokens: 20,
            thinkingConfig: { thinkingBudget: 5 },
        }
    });

    return response.text.trim();
};

/**
 * Analyzes the quality of the generated text.
 */
export const analyzeTextQuality = async (text: string): Promise<AnalysisReport> => {
    const prompt = `Analise a qualidade da mensagem a seguir. Forneça uma análise concisa sobre:
1.  **Sentimento:** O sentimento geral transmitido (ex: Positivo, Neutro, Negativo, Urgente).
2.  **Clareza da Ação:** Quão claro é o apelo à ação ou o próximo passo para o leitor.
3.  **Potenciais Ambiguidades:** Aponte quaisquer frases ou termos que possam ser mal interpretados.

Mensagem: "${text}"

Responda APENAS com um objeto JSON válido.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    sentiment: { type: Type.STRING, description: "O sentimento geral da mensagem." },
                    clarityOfAction: { type: Type.STRING, description: "Uma avaliação da clareza do apelo à ação." },
                    potentialAmbiguities: { type: Type.STRING, description: "Uma descrição de quaisquer ambiguidades potenciais." }
                },
                required: ['sentiment', 'clarityOfAction', 'potentialAmbiguities']
            }
        }
    });

    try {
        const jsonText = response.text.trim();
        return JSON.parse(jsonText) as AnalysisReport;
    } catch (e) {
        console.error("Failed to parse Gemini response as JSON for analysis:", e);
        console.error("Raw response:", response.text);
        return {
            sentiment: 'Análise indisponível',
            clarityOfAction: 'Análise indisponível',
            potentialAmbiguities: 'Análise indisponível'
        };
    }
};

/**
 * Refines a message based on user settings.
 */
export const refineMessage = async (text: string, settings: RefinementSettings): Promise<string> => {
    const instructions: string[] = [];

    if (settings.formality !== 0) {
        const level = settings.formality > 0 ? "mais formal" : "mais informal";
        const intensity = Math.abs(settings.formality) === 2 ? "significativamente " : "";
        instructions.push(`- Torne o tom ${intensity}${level}.`);
    }

    if (settings.conciseness !== 0) {
        const level = settings.conciseness > 0 ? "mais conciso" : "mais detalhado";
        const intensity = Math.abs(settings.conciseness) === 2 ? "significativamente " : "";
        instructions.push(`- Torne o texto ${intensity}${level}.`);
    }

    if (settings.emojiLevel > 0) {
        instructions.push("- Adicione emojis apropriados para aumentar o engajamento, mas sem exagerar.");
    }
    
    if (instructions.length === 0) {
        return text;
    }

    const prompt = `
Refine a mensagem a seguir com base nas instruções fornecidas. Mantenha o objetivo principal e o contexto da mensagem original. Responda apenas com a mensagem refinada.

**Mensagem Original:**
"${text}"

**Instruções de Refinamento:**
${instructions.join('\n')}

**Mensagem Refinada:**
`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });

    return response.text.trim();
};

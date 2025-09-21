// Gemini API Integration for Learnify AI Chatbot
// Based on the JavaScript Gemini blueprint

class GeminiAPI {
    constructor() {
        this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
        this.apiKey = null;
        this.initializeAPI();
    }

    async initializeAPI() {
        try {
            // Get API key from environment or use the provided key
            this.apiKey = 'AIzaSyBV12_wsJIoQThY3ssWi3PiXhd5-zCVCdY';
            console.log('Gemini API initialized successfully');
        } catch (error) {
            console.error('Failed to initialize Gemini API:', error);
        }
    }

    async generateTextResponse(message, conversationHistory = []) {
        if (!this.apiKey) {
            throw new Error('Gemini API key not available');
        }

        try {
            // Create context from conversation history
            let contextPrompt = `You are an AI learning assistant for students aged 10-18. You help with educational topics including science, math, physics, biology, and general learning questions. 
            
            Be helpful, encouraging, and explain concepts in simple, clear language. If asked to generate images, acknowledge the request but explain that you'll handle it separately.
            
            Previous conversation context:
            ${conversationHistory.slice(-6).map(msg => `${msg.role}: ${msg.content}`).join('\n')}
            
            Current question: ${message}
            
            Please provide a helpful, educational response:`;

            const response = await fetch(`${this.baseUrl}/gemini-2.5-flash:generateContent?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: contextPrompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 1024,
                    },
                    safetySettings: [
                        {
                            category: "HARM_CATEGORY_HARASSMENT",
                            threshold: "BLOCK_MEDIUM_AND_ABOVE"
                        },
                        {
                            category: "HARM_CATEGORY_HATE_SPEECH",
                            threshold: "BLOCK_MEDIUM_AND_ABOVE"
                        }
                    ]
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Gemini API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
            }

            const data = await response.json();
            
            if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
                return data.candidates[0].content.parts[0].text;
            } else {
                throw new Error('Invalid response format from Gemini API');
            }

        } catch (error) {
            console.error('Error generating text response:', error);
            throw error;
        }
    }

    async generateImage(prompt) {
        if (!this.apiKey) {
            throw new Error('Gemini API key not available');
        }

        try {
            // Enhanced prompt for educational content
            const enhancedPrompt = `Create an educational, clear, and visually appealing image: ${prompt}. 
            Style: Clean, educational illustration suitable for students. Use bright, engaging colors and clear details.`;

            const response = await fetch(`${this.baseUrl}/gemini-2.0-flash-preview-image-generation:generateContent?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        role: "user",
                        parts: [{
                            text: enhancedPrompt
                        }]
                    }],
                    generationConfig: {
                        responseModalities: ["TEXT", "IMAGE"]
                    }
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Gemini Image API error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
            }

            const data = await response.json();

            if (data.candidates && data.candidates[0]?.content?.parts) {
                const parts = data.candidates[0].content.parts;
                
                // Look for image data
                for (const part of parts) {
                    if (part.inlineData && part.inlineData.data) {
                        // Return base64 image data
                        return {
                            success: true,
                            imageData: part.inlineData.data,
                            mimeType: part.inlineData.mimeType || 'image/jpeg'
                        };
                    }
                }
                
                // If no image found, return text response
                const textPart = parts.find(part => part.text);
                if (textPart) {
                    return {
                        success: false,
                        message: textPart.text,
                        error: 'Image generation not available, but got text response'
                    };
                }
            }

            throw new Error('No valid response from Gemini Image API');

        } catch (error) {
            console.error('Error generating image:', error);
            return {
                success: false,
                error: error.message,
                message: 'Sorry, I encountered an error while generating the image. Please try again with a different prompt.'
            };
        }
    }

    // Analyze if a message is requesting image generation
    isImageRequest(message) {
        const imageKeywords = [
            'generate image', 'create image', 'make image', 'draw', 'picture', 
            'illustration', 'visual', 'diagram', 'show me', 'create a picture',
            'generate picture', 'make picture', 'create visual', 'generate visual'
        ];
        
        const lowerMessage = message.toLowerCase();
        return imageKeywords.some(keyword => lowerMessage.includes(keyword));
    }

    // Extract image prompt from message
    extractImagePrompt(message) {
        // Remove common prefixes to get the actual prompt
        const prefixes = [
            'generate image of', 'create image of', 'make image of',
            'generate image', 'create image', 'make image',
            'draw', 'picture of', 'show me', 'create a picture of',
            'generate picture of', 'make picture of'
        ];
        
        let prompt = message.toLowerCase();
        
        for (const prefix of prefixes) {
            if (prompt.startsWith(prefix)) {
                prompt = message.substring(prefix.length).trim();
                break;
            }
            if (prompt.includes(prefix)) {
                prompt = message.substring(message.toLowerCase().indexOf(prefix) + prefix.length).trim();
                break;
            }
        }
        
        return prompt || message;
    }
}

// Create global instance
window.geminiAPI = new GeminiAPI();
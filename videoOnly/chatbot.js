// AI Chatbot with Voice Input and TTS for Learnify AI

class LearnifyChatbot {
    constructor() {
        this.conversationHistory = [];
        this.isListening = false;
        this.isSpeaking = false;
        this.isPaused = false;
        
        // Web Speech API
        this.speechRecognition = null;
        this.speechSynthesis = window.speechSynthesis;
        this.currentUtterance = null;
        
        // Initialize speech recognition if available
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.speechRecognition = new SpeechRecognition();
            this.setupSpeechRecognition();
        }
        
        this.initializeEventListeners();
        this.updateStatus('Ready');
    }
    
    setupSpeechRecognition() {
        this.speechRecognition.continuous = false;
        this.speechRecognition.interimResults = false;
        this.speechRecognition.lang = 'en-US';
        
        this.speechRecognition.onstart = () => {
            this.isListening = true;
            this.updateVoiceButton(true);
            this.showVoiceStatus(true);
            this.updateStatus('Listening...');
        };
        
        this.speechRecognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            document.getElementById('chat-input').value = transcript;
            this.showVoiceStatus(false);
        };
        
        this.speechRecognition.onend = () => {
            this.isListening = false;
            this.updateVoiceButton(false);
            this.showVoiceStatus(false);
            this.updateStatus('Ready');
        };
        
        this.speechRecognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.isListening = false;
            this.updateVoiceButton(false);
            this.showVoiceStatus(false);
            this.updateStatus('Voice input error');
            
            if (event.error === 'not-allowed') {
                this.showError('Microphone access denied. Please allow microphone access to use voice input.');
            }
        };
    }
    
    initializeEventListeners() {
        // Send button
        const sendBtn = document.getElementById('send-btn');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
        }
        
        // Enter key to send
        const chatInput = document.getElementById('chat-input');
        if (chatInput) {
            chatInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
            
            // Auto-resize textarea
            chatInput.addEventListener('input', this.autoResizeTextarea);
        }
        
        // Voice input button
        const voiceBtn = document.getElementById('voice-input-btn');
        if (voiceBtn) {
            voiceBtn.addEventListener('click', () => this.toggleVoiceInput());
        }
        
        // Image generation button
        const imageBtn = document.getElementById('image-gen-btn');
        if (imageBtn) {
            imageBtn.addEventListener('click', () => this.toggleImagePrompt());
        }
        
        // Image generation actions
        const generateBtn = document.getElementById('generate-image-btn');
        const cancelBtn = document.getElementById('cancel-image-btn');
        
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateImage());
        }
        
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.hideImagePrompt());
        }
        
        // Chat controls
        const resetBtn = document.getElementById('reset-chat');
        const pauseBtn = document.getElementById('pause-tts');
        const stopBtn = document.getElementById('stop-tts');
        
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetChat());
        }
        
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => this.pauseTTS());
        }
        
        if (stopBtn) {
            stopBtn.addEventListener('click', () => this.stopTTS());
        }
    }
    
    autoResizeTextarea() {
        const textarea = this;
        textarea.style.height = 'auto';
        const maxHeight = 120;
        const newHeight = Math.min(textarea.scrollHeight, maxHeight);
        textarea.style.height = newHeight + 'px';
    }
    
    async sendMessage() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        // Clear input and hide image prompt if visible
        input.value = '';
        input.style.height = 'auto';
        this.hideImagePrompt();
        
        // Add user message to chat
        this.addMessage(message, 'user');
        
        // Add to conversation history
        this.conversationHistory.push({ role: 'user', content: message });
        
        // Show typing indicator
        this.showTypingIndicator();
        this.updateStatus('Generating response...');
        
        try {
            // Check if it's an image request
            if (window.geminiAPI && window.geminiAPI.isImageRequest(message)) {
                await this.handleImageRequest(message);
            } else {
                await this.handleTextRequest(message);
            }
        } catch (error) {
            console.error('Error handling message:', error);
            this.hideTypingIndicator();
            this.showError('Sorry, I encountered an error. Please try again.');
        }
        
        this.updateStatus('Ready');
    }
    
    async handleTextRequest(message) {
        try {
            const response = await window.geminiAPI.generateTextResponse(message, this.conversationHistory);
            
            this.hideTypingIndicator();
            this.addMessage(response, 'bot');
            
            // Add to conversation history
            this.conversationHistory.push({ role: 'assistant', content: response });
            
            // Keep conversation history manageable
            if (this.conversationHistory.length > 20) {
                this.conversationHistory = this.conversationHistory.slice(-16);
            }
            
            // Read response aloud
            this.speakText(response);
            
        } catch (error) {
            this.hideTypingIndicator();
            this.showError(`Failed to generate response: ${error.message}`);
        }
    }
    
    async handleImageRequest(message) {
        const prompt = window.geminiAPI.extractImagePrompt(message);
        
        try {
            this.updateStatus('Generating image...');
            const result = await window.geminiAPI.generateImage(prompt);
            
            this.hideTypingIndicator();
            
            if (result.success) {
                // Create image message
                const imageUrl = `data:${result.mimeType};base64,${result.imageData}`;
                this.addImageMessage(imageUrl, prompt);
                
                const response = `I've generated an image based on your request: "${prompt}". How does it look?`;
                this.addMessage(response, 'bot');
                this.speakText(response);
            } else {
                this.addMessage(result.message || 'Sorry, I could not generate that image. Please try a different description.', 'bot');
            }
            
        } catch (error) {
            this.hideTypingIndicator();
            this.showError(`Image generation failed: ${error.message}`);
        }
    }
    
    async generateImage() {
        const promptInput = document.getElementById('image-prompt-input');
        const prompt = promptInput.value.trim();
        
        if (!prompt) {
            this.showError('Please enter a description for the image.');
            return;
        }
        
        // Clear input and hide prompt
        promptInput.value = '';
        this.hideImagePrompt();
        
        // Show user message
        this.addMessage(`Generate image: ${prompt}`, 'user');
        
        // Show typing indicator and generate
        this.showTypingIndicator();
        this.updateStatus('Generating image...');
        
        try {
            const result = await window.geminiAPI.generateImage(prompt);
            
            this.hideTypingIndicator();
            
            if (result.success) {
                const imageUrl = `data:${result.mimeType};base64,${result.imageData}`;
                this.addImageMessage(imageUrl, prompt);
                
                const response = `Here's the image you requested: "${prompt}"`;
                this.addMessage(response, 'bot');
                this.speakText(response);
            } else {
                this.addMessage(result.message || 'Sorry, I could not generate that image.', 'bot');
            }
            
        } catch (error) {
            this.hideTypingIndicator();
            this.showError(`Image generation failed: ${error.message}`);
        }
        
        this.updateStatus('Ready');
    }
    
    addMessage(text, sender) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const icon = sender === 'bot' ? '🤖' : '👤';
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <span class="message-icon">${icon}</span>
                <div class="message-text">
                    ${this.formatMessageText(text)}
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    addImageMessage(imageUrl, alt) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message';
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <span class="message-icon">🤖</span>
                <div class="message-text">
                    <img src="${imageUrl}" alt="${alt}" class="message-image" />
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    formatMessageText(text) {
        // Convert line breaks to paragraphs and format basic markdown
        return text
            .split('\n\n')
            .map(paragraph => {
                if (paragraph.trim()) {
                    // Handle bullet points
                    if (paragraph.includes('•') || paragraph.includes('*')) {
                        const items = paragraph.split(/[•*]/).filter(item => item.trim());
                        if (items.length > 1) {
                            return '<ul>' + items.map(item => `<li>${item.trim()}</li>`).join('') + '</ul>';
                        }
                    }
                    return `<p>${paragraph.replace(/\n/g, '<br>')}</p>`;
                }
                return '';
            })
            .join('');
    }
    
    showTypingIndicator() {
        const messagesContainer = document.getElementById('chat-messages');
        const typingDiv = document.createElement('div');
        typingDiv.id = 'typing-indicator';
        typingDiv.className = 'message bot-message';
        
        typingDiv.innerHTML = `
            <div class="message-content">
                <span class="message-icon">🤖</span>
                <div class="loading-message">
                    <span>Thinking</span>
                    <div class="typing-dots">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();
    }
    
    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }
    
    showError(message) {
        const messagesContainer = document.getElementById('chat-messages');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        messagesContainer.appendChild(errorDiv);
        this.scrollToBottom();
    }
    
    scrollToBottom() {
        const messagesContainer = document.getElementById('chat-messages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    toggleVoiceInput() {
        if (!this.speechRecognition) {
            this.showError('Voice input is not supported in this browser.');
            return;
        }
        
        if (this.isListening) {
            this.speechRecognition.stop();
        } else {
            this.speechRecognition.start();
        }
    }
    
    updateVoiceButton(listening) {
        const voiceBtn = document.getElementById('voice-input-btn');
        if (voiceBtn) {
            if (listening) {
                voiceBtn.classList.add('listening');
                voiceBtn.title = 'Stop Listening';
            } else {
                voiceBtn.classList.remove('listening');
                voiceBtn.title = 'Voice Input';
            }
        }
    }
    
    showVoiceStatus(show) {
        const voiceStatus = document.getElementById('voice-status');
        if (voiceStatus) {
            voiceStatus.style.display = show ? 'block' : 'none';
        }
    }
    
    toggleImagePrompt() {
        const container = document.getElementById('image-prompt-container');
        const input = document.getElementById('image-prompt-input');
        
        if (container.style.display === 'none' || !container.style.display) {
            container.style.display = 'block';
            input.focus();
        } else {
            this.hideImagePrompt();
        }
    }
    
    hideImagePrompt() {
        const container = document.getElementById('image-prompt-container');
        if (container) {
            container.style.display = 'none';
        }
    }
    
    speakText(text) {
        if (!this.speechSynthesis || this.isPaused) return;
        
        // Stop any current speech
        this.speechSynthesis.cancel();
        
        // Clean text for speech (remove HTML and excessive formatting)
        const cleanText = text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
        
        if (!cleanText) return;
        
        this.currentUtterance = new SpeechSynthesisUtterance(cleanText);
        this.currentUtterance.rate = 0.9;
        this.currentUtterance.pitch = 1.0;
        this.currentUtterance.volume = 0.8;
        
        // Set voice if available
        const voices = this.speechSynthesis.getVoices();
        if (voices.length > 0) {
            const englishVoice = voices.find(voice => voice.lang.startsWith('en'));
            if (englishVoice) {
                this.currentUtterance.voice = englishVoice;
            }
        }
        
        this.currentUtterance.onstart = () => {
            this.isSpeaking = true;
            this.updateStatus('Speaking...');
        };
        
        this.currentUtterance.onend = () => {
            this.isSpeaking = false;
            this.currentUtterance = null;
            if (!this.isPaused) {
                this.updateStatus('Ready');
            }
        };
        
        this.currentUtterance.onerror = () => {
            this.isSpeaking = false;
            this.currentUtterance = null;
            this.updateStatus('Ready');
        };
        
        this.speechSynthesis.speak(this.currentUtterance);
    }
    
    pauseTTS() {
        if (this.isSpeaking && !this.isPaused) {
            this.speechSynthesis.pause();
            this.isPaused = true;
            this.updateStatus('Speech paused');
            
            const pauseBtn = document.getElementById('pause-tts');
            if (pauseBtn) {
                pauseBtn.textContent = '▶️ Resume';
            }
        } else if (this.isPaused) {
            this.speechSynthesis.resume();
            this.isPaused = false;
            this.updateStatus('Speaking...');
            
            const pauseBtn = document.getElementById('pause-tts');
            if (pauseBtn) {
                pauseBtn.textContent = '⏸️ Pause';
            }
        }
    }
    
    stopTTS() {
        this.speechSynthesis.cancel();
        this.isSpeaking = false;
        this.isPaused = false;
        this.currentUtterance = null;
        this.updateStatus('Ready');
        
        const pauseBtn = document.getElementById('pause-tts');
        if (pauseBtn) {
            pauseBtn.textContent = '⏸️ Pause';
        }
    }
    
    resetChat() {
        if (confirm('Are you sure you want to reset the conversation? This will clear all messages.')) {
            // Clear messages except welcome message
            const messagesContainer = document.getElementById('chat-messages');
            messagesContainer.innerHTML = `
                <div class="message bot-message">
                    <div class="message-content">
                        <span class="message-icon">🤖</span>
                        <div class="message-text">
                            <p>Hi! I'm your AI learning assistant. You can:</p>
                            <ul>
                                <li>🎤 Ask me questions using voice input</li>
                                <li>💬 Type your questions</li>
                                <li>🖼️ Ask me to generate images</li>
                                <li>🔊 I'll read my responses aloud</li>
                            </ul>
                            <p>How can I help you learn today?</p>
                        </div>
                    </div>
                </div>
            `;
            
            // Clear conversation history
            this.conversationHistory = [];
            
            // Stop any current speech
            this.stopTTS();
            
            // Clear input
            const input = document.getElementById('chat-input');
            if (input) {
                input.value = '';
                input.style.height = 'auto';
            }
            
            this.hideImagePrompt();
            this.updateStatus('Ready');
        }
    }
    
    updateStatus(message) {
        const statusText = document.querySelector('.status-text');
        if (statusText) {
            statusText.textContent = message;
        }
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Wait a bit for other scripts to load
    setTimeout(() => {
        if (window.geminiAPI) {
            window.learnifyChatbot = new LearnifyChatbot();
            console.log('Learnify Chatbot initialized successfully');
        } else {
            console.error('Gemini API not available - chatbot initialization delayed');
            // Retry after a short delay
            setTimeout(() => {
                if (window.geminiAPI) {
                    window.learnifyChatbot = new LearnifyChatbot();
                    console.log('Learnify Chatbot initialized successfully (delayed)');
                } else {
                    console.error('Failed to initialize chatbot - Gemini API not available');
                }
            }, 2000);
        }
    }, 500);
});
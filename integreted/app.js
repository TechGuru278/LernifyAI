// Main Application Logic for Learnify AI

class LearnifyApp {
    constructor() {
        this.currentSection = 'lessons';
        this.currentTopic = null;
        this.speechSynthesis = window.speechSynthesis;
        this.currentUtterance = null;
        this.ttsCancelled = false;
        
        this.initializeEventListeners();
        this.loadProgress();
    }
    
    initializeEventListeners() {
        // Navigation buttons
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const section = e.target.getAttribute('data-section');
                this.switchSection(section);
            });
        });
        
        // Topic selection
        const topicCards = document.querySelectorAll('.topic-card');
        topicCards.forEach(card => {
            card.addEventListener('click', (e) => {
                const topic = e.currentTarget.getAttribute('data-topic');
                this.loadLesson(topic);
            });
        });
        
        // Back to topics button
        const backBtn = document.getElementById('back-to-topics');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.showTopicSelector();
            });
        }
        
        // Lesson action buttons
        const speakBtn = document.getElementById('speak-lesson');
        const diagramBtn = document.getElementById('show-diagram');
        const gameBtn = document.getElementById('play-game');
        
        if (speakBtn) {
            speakBtn.addEventListener('click', () => this.speakLesson());
        }
        
        if (diagramBtn) {
            diagramBtn.addEventListener('click', () => this.showDiagram());
        }
        
        if (gameBtn) {
            gameBtn.addEventListener('click', () => this.switchSection('games'));
        }
    }
    
    switchSection(sectionName) {
        // Update navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
        
        // Update section visibility
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(sectionName).classList.add('active');
        
        this.currentSection = sectionName;
        
        // Section-specific initialization
        if (sectionName === 'progress') {
            this.updateProgressSection();
        } else if (sectionName === 'quizzes') {
            if (quizSystem && this.currentTopic) {
                quizSystem.startQuiz(this.currentTopic);
            }
        }
    }
    
    loadLesson(topic) {
        const lessonData = window.lessonData[topic];
        if (!lessonData) {
            console.error('Lesson data not found for topic:', topic);
            return;
        }
        
        this.currentTopic = topic;
        
        // Hide topic selector, show lesson content
        document.querySelector('.lesson-selector').style.display = 'none';
        document.getElementById('lesson-content').style.display = 'block';
        
        // Populate lesson content
        document.getElementById('lesson-title').textContent = lessonData.title;
        
        // Objectives
        const objectivesList = document.getElementById('objectives-list');
        objectivesList.innerHTML = '';
        lessonData.objectives.forEach(objective => {
            const li = document.createElement('li');
            li.textContent = objective;
            objectivesList.appendChild(li);
        });
        
        // Explanation
        const explanationContent = document.getElementById('explanation-content');
        explanationContent.innerHTML = '';
        lessonData.explanation.forEach(paragraph => {
            const p = document.createElement('p');
            p.textContent = paragraph;
            explanationContent.appendChild(p);
        });
        
        // Examples
        const examplesContent = document.getElementById('examples-content');
        examplesContent.innerHTML = '';
        lessonData.examples.forEach(example => {
            const exampleDiv = document.createElement('div');
            exampleDiv.className = 'example-item';
            exampleDiv.innerHTML = `
                <h4>${example.title}</h4>
                <p>${example.description}</p>
            `;
            examplesContent.appendChild(exampleDiv);
        });
        
        // Mark topic as started in progress
        userProgress.addCompletedTopic(topic);
    }
    
    showTopicSelector() {
        document.querySelector('.lesson-selector').style.display = 'block';
        document.getElementById('lesson-content').style.display = 'none';
        document.getElementById('diagram-section').style.display = 'none';
    }
    
    speakLesson() {
        if (!this.currentTopic) return;
        
        const speakBtn = document.getElementById('speak-lesson');
        
        // Check if speech synthesis is supported
        if (!this.speechSynthesis) {
            alert('Text-to-speech is not supported on this browser or device.');
            return;
        }
        
        // Stop current speech if playing
        if (this.currentUtterance) {
            this.ttsCancelled = true;
            this.speechSynthesis.cancel();
            this.currentUtterance = null;
            speakBtn.textContent = '🔊 Listen';
            speakBtn.disabled = false;
            return;
        }
        
        // Reset cancellation flag for new speech
        this.ttsCancelled = false;
        
        const lessonData = window.lessonData[this.currentTopic];
        if (!lessonData) return;
        
        // Create text to speak with better formatting
        let textToSpeak = `${lessonData.title}. `;
        textToSpeak += 'Learning objectives: ';
        textToSpeak += lessonData.objectives.join('. ') + '. ';
        textToSpeak += 'Explanation: ';
        textToSpeak += lessonData.explanation.join(' ');
        
        // Chunk text for better performance (max 160 chars per chunk)
        const chunks = this.chunkText(textToSpeak, 160);
        this.speakChunks(chunks, speakBtn, 0);
    }
    
    chunkText(text, maxLength) {
        const words = text.split(' ');
        const chunks = [];
        let currentChunk = '';
        
        for (const word of words) {
            if (currentChunk.length + word.length + 1 <= maxLength) {
                currentChunk += (currentChunk ? ' ' : '') + word;
            } else {
                if (currentChunk) chunks.push(currentChunk);
                currentChunk = word;
            }
        }
        if (currentChunk) chunks.push(currentChunk);
        return chunks;
    }
    
    speakChunks(chunks, speakBtn, index) {
        if (index >= chunks.length) {
            this.currentUtterance = null;
            speakBtn.textContent = '🔊 Listen';
            speakBtn.disabled = false;
            return;
        }
        
        // Create utterance for current chunk
        this.currentUtterance = new SpeechSynthesisUtterance(chunks[index]);
        this.currentUtterance.rate = 0.8;
        this.currentUtterance.pitch = 1.0;
        this.currentUtterance.volume = 1.0;
        
        // Set voice if available
        const voices = this.speechSynthesis.getVoices();
        if (voices.length > 0) {
            // Prefer English voice
            const englishVoice = voices.find(voice => voice.lang.startsWith('en'));
            if (englishVoice) {
                this.currentUtterance.voice = englishVoice;
            }
        }
        
        // Event listeners for speech
        if (index === 0) {
            this.currentUtterance.onstart = () => {
                speakBtn.textContent = '⏹️ Stop';
                speakBtn.disabled = false;
            };
        }
        
        this.currentUtterance.onend = () => {
            // Check if speech was cancelled before continuing
            if (this.ttsCancelled || !this.currentUtterance) {
                this.currentUtterance = null;
                speakBtn.textContent = '🔊 Listen';
                speakBtn.disabled = false;
                return;
            }
            // Continue with next chunk
            this.speakChunks(chunks, speakBtn, index + 1);
        };
        
        this.currentUtterance.onerror = (event) => {
            console.error('Speech synthesis error:', event.error);
            this.currentUtterance = null;
            speakBtn.textContent = '🔊 Listen';
            speakBtn.disabled = false;
            if (index === 0) {
                alert('Sorry, text-to-speech encountered an error.');
            }
        };
        
        // Start speaking this chunk
        this.speechSynthesis.speak(this.currentUtterance);
    }
    
    showDiagram() {
        const diagramSection = document.getElementById('diagram-section');
        const canvas = document.getElementById('diagram-canvas');
        const description = document.getElementById('diagram-description');
        
        if (!this.currentTopic || !canvas) return;
        
        const lessonData = window.lessonData[this.currentTopic];
        if (!lessonData || !lessonData.visualAid) return;
        
        diagramSection.style.display = 'block';
        description.textContent = lessonData.visualAid.description;
        
        // Draw diagram based on topic
        this.drawDiagram(canvas, this.currentTopic);
        
        // Scroll to diagram
        diagramSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    drawDiagram(canvas, topic) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Set canvas background
        ctx.fillStyle = '#f8f9fa';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        switch (topic) {
            case 'newtons-third-law':
                this.drawNewtonsThirdLawDiagram(ctx, canvas.width, canvas.height);
                break;
            case 'photosynthesis':
                this.drawPhotosynthesisDiagram(ctx, canvas.width, canvas.height);
                break;
            case 'fractions':
                this.drawFractionsDiagram(ctx, canvas.width, canvas.height);
                break;
        }
    }
    
    drawNewtonsThirdLawDiagram(ctx, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        
        // Draw ice skaters
        ctx.fillStyle = '#4fd1c7';
        ctx.beginPath();
        ctx.arc(centerX - 100, centerY, 30, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#e53e3e';
        ctx.beginPath();
        ctx.arc(centerX + 100, centerY, 30, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw force arrows
        ctx.strokeStyle = '#ff6b6b';
        ctx.lineWidth = 4;
        ctx.setLineDash([]);
        
        // Action force (left skater pushing right)
        ctx.beginPath();
        ctx.moveTo(centerX - 70, centerY);
        ctx.lineTo(centerX - 20, centerY);
        ctx.stroke();
        this.drawArrowHead(ctx, centerX - 20, centerY, 0);
        
        // Reaction force (right skater pushing left)
        ctx.beginPath();
        ctx.moveTo(centerX + 70, centerY);
        ctx.lineTo(centerX + 20, centerY);
        ctx.stroke();
        this.drawArrowHead(ctx, centerX + 20, centerY, Math.PI);
        
        // Labels
        ctx.fillStyle = '#333';
        ctx.font = 'bold 14px Arial';
        ctx.fillText('Skater A', centerX - 130, centerY + 50);
        ctx.fillText('Skater B', centerX + 70, centerY + 50);
        
        ctx.font = '12px Arial';
        ctx.fillStyle = '#ff6b6b';
        ctx.fillText('Action', centerX - 60, centerY - 15);
        ctx.fillText('Reaction', centerX + 10, centerY - 15);
        
        // Title
        ctx.fillStyle = '#2d3748';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Newton\'s 3rd Law: Action = Reaction', centerX, 30);
        ctx.textAlign = 'left';
    }
    
    drawPhotosynthesisDiagram(ctx, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        
        // Draw plant
        ctx.fillStyle = '#8fbc8f';
        ctx.fillRect(centerX - 10, centerY, 20, 60); // stem
        
        // Leaves
        ctx.fillStyle = '#228b22';
        ctx.beginPath();
        ctx.ellipse(centerX - 30, centerY - 20, 25, 15, 0, 0, Math.PI * 2);
        ctx.ellipse(centerX + 30, centerY - 20, 25, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Sun
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(centerX - 150, 50, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Sunlight arrows
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
            const startX = centerX - 120 + i * 10;
            const startY = 80 + i * 10;
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(centerX - 40, centerY - 30);
            ctx.stroke();
        }
        
        // CO2 arrows (from air)
        ctx.strokeStyle = '#87ceeb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(50, 100);
        ctx.lineTo(centerX - 50, centerY - 10);
        ctx.stroke();
        
        // Water arrows (from roots)
        ctx.strokeStyle = '#4169e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY + 80);
        ctx.lineTo(centerX, centerY + 40);
        ctx.stroke();
        
        // Oxygen arrows (released)
        ctx.strokeStyle = '#32cd32';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(centerX + 50, centerY - 10);
        ctx.lineTo(centerX + 120, 80);
        ctx.stroke();
        
        // Labels
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.fillText('Sunlight', centerX - 150, 30);
        ctx.fillText('CO₂', 30, 95);
        ctx.fillText('H₂O', centerX - 20, centerY + 100);
        ctx.fillText('O₂', centerX + 130, 75);
        
        // Title
        ctx.fillStyle = '#2d3748';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Photosynthesis Process', centerX, 25);
        ctx.textAlign = 'left';
    }
    
    drawFractionsDiagram(ctx, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        
        // Draw fraction circles
        const radius = 60;
        const spacing = 150;
        
        // 1/2 circle
        ctx.fillStyle = '#e6f3ff';
        ctx.beginPath();
        ctx.arc(centerX - spacing, centerY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Fill half
        ctx.fillStyle = '#4dabf7';
        ctx.beginPath();
        ctx.arc(centerX - spacing, centerY, radius, 0, Math.PI);
        ctx.fill();
        
        // 1/4 circle
        ctx.fillStyle = '#e6f3ff';
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Fill quarter
        ctx.fillStyle = '#4dabf7';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, 0, Math.PI / 2);
        ctx.closePath();
        ctx.fill();
        
        // 3/4 circle
        ctx.fillStyle = '#e6f3ff';
        ctx.beginPath();
        ctx.arc(centerX + spacing, centerY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Fill three quarters
        ctx.fillStyle = '#4dabf7';
        ctx.beginPath();
        ctx.moveTo(centerX + spacing, centerY);
        ctx.arc(centerX + spacing, centerY, radius, 0, 3 * Math.PI / 2);
        ctx.closePath();
        ctx.fill();
        
        // Labels
        ctx.fillStyle = '#333';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('1/2', centerX - spacing, centerY + radius + 25);
        ctx.fillText('1/4', centerX, centerY + radius + 25);
        ctx.fillText('3/4', centerX + spacing, centerY + radius + 25);
        
        // Title
        ctx.fillStyle = '#2d3748';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('Fractions as Parts of a Whole', centerX, 40);
        ctx.textAlign = 'left';
    }
    
    drawArrowHead(ctx, x, y, angle) {
        const headLength = 10;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(
            x - headLength * Math.cos(angle - Math.PI / 6),
            y - headLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(x, y);
        ctx.lineTo(
            x - headLength * Math.cos(angle + Math.PI / 6),
            y - headLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
    }
    
    updateProgressSection() {
        // Update statistics
        const completedEl = document.getElementById('completed-topics');
        const gamesEl = document.getElementById('games-played');
        const averageEl = document.getElementById('quiz-average');
        
        if (completedEl) {
            completedEl.textContent = userProgress.completedTopics.length;
        }
        
        if (gamesEl) {
            gamesEl.textContent = userProgress.gamesPlayed;
        }
        
        if (averageEl) {
            averageEl.textContent = userProgress.getAverageQuizScore() + '%';
        }
        
        // Update topic progress
        const progressContainer = document.getElementById('topic-progress');
        if (progressContainer) {
            progressContainer.innerHTML = '';
            
            Object.keys(lessonData).forEach(topic => {
                const topicData = lessonData[topic];
                const completed = userProgress.completedTopics.includes(topic);
                const quizScores = userProgress.quizScores[topic] || [];
                const avgScore = quizScores.length > 0 
                    ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
                    : 0;
                
                const progressDiv = document.createElement('div');
                progressDiv.className = 'topic-progress-item';
                progressDiv.innerHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <h4>${topicData.title}</h4>
                        <span>${completed ? '✅' : '⏳'}</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${avgScore}%"></div>
                    </div>
                    <small>Quiz Average: ${avgScore}%</small>
                `;
                progressContainer.appendChild(progressDiv);
            });
        }
    }
    
    loadProgress() {
        // Load any saved progress or settings
        this.updateProgressSection();
    }
}

// Global app instance
let learnifyApp = null;

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    learnifyApp = new LearnifyApp();
    
    // Check for Web Speech API support
    if (!window.speechSynthesis) {
        console.warn('Web Speech API not supported in this browser');
        const speakBtn = document.getElementById('speak-lesson');
        if (speakBtn) {
            speakBtn.style.display = 'none';
        }
    }
});
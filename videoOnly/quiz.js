// Interactive Quiz System for Learnify AI

class QuizSystem {
    constructor() {
        this.currentTopic = null;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.selectedAnswer = null;
        this.quizCompleted = false;
        this.questions = [];
        
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        // Quiz control buttons
        const submitBtn = document.getElementById('submit-answer');
        const nextBtn = document.getElementById('next-question');
        const retakeBtn = document.getElementById('retake-quiz');
        
        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitAnswer());
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextQuestion());
        }
        
        if (retakeBtn) {
            retakeBtn.addEventListener('click', () => this.restartQuiz());
        }
    }
    
    startQuiz(topic) {
        this.currentTopic = topic;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.selectedAnswer = null;
        this.quizCompleted = false;
        
        if (quizData[topic]) {
            this.questions = [...quizData[topic].questions]; // Create a copy
            this.displayQuestion();
            this.updateQuizHeader();
        }
    }
    
    updateQuizHeader() {
        const titleEl = document.getElementById('quiz-title');
        const currentEl = document.getElementById('current-question');
        const totalEl = document.getElementById('total-questions');
        
        if (titleEl && this.currentTopic && quizData[this.currentTopic]) {
            titleEl.textContent = quizData[this.currentTopic].title;
        }
        
        if (currentEl) {
            currentEl.textContent = this.currentQuestionIndex + 1;
        }
        
        if (totalEl) {
            totalEl.textContent = this.questions.length;
        }
    }
    
    displayQuestion() {
        const questionEl = document.getElementById('question-text');
        const answersEl = document.getElementById('answers-container');
        const submitBtn = document.getElementById('submit-answer');
        const nextBtn = document.getElementById('next-question');
        
        if (!questionEl || !answersEl) return;
        
        const currentQuestion = this.questions[this.currentQuestionIndex];
        
        // Display question text
        questionEl.textContent = currentQuestion.question;
        
        // Clear previous answers
        answersEl.innerHTML = '';
        
        // Create answer options
        currentQuestion.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'answer-option';
            button.textContent = option;
            button.addEventListener('click', () => this.selectAnswer(index, button));
            answersEl.appendChild(button);
        });
        
        // Reset button states
        this.selectedAnswer = null;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.style.display = 'inline-block';
        }
        if (nextBtn) {
            nextBtn.style.display = 'none';
        }
        
        this.updateQuizHeader();
    }
    
    selectAnswer(index, buttonElement) {
        // Remove previous selections
        const allButtons = document.querySelectorAll('.answer-option');
        allButtons.forEach(btn => btn.classList.remove('selected'));
        
        // Mark selected answer
        buttonElement.classList.add('selected');
        this.selectedAnswer = index;
        
        // Enable submit button
        const submitBtn = document.getElementById('submit-answer');
        if (submitBtn) {
            submitBtn.disabled = false;
        }
    }
    
    submitAnswer() {
        if (this.selectedAnswer === null) return;
        
        const currentQuestion = this.questions[this.currentQuestionIndex];
        const allButtons = document.querySelectorAll('.answer-option');
        const submitBtn = document.getElementById('submit-answer');
        const nextBtn = document.getElementById('next-question');
        
        // Show correct/incorrect answers
        allButtons.forEach((btn, index) => {
            btn.disabled = true;
            if (index === currentQuestion.correct) {
                btn.classList.add('correct');
            } else if (index === this.selectedAnswer && index !== currentQuestion.correct) {
                btn.classList.add('incorrect');
            }
        });
        
        // Update score
        if (this.selectedAnswer === currentQuestion.correct) {
            this.score++;
        }
        
        // Show explanation if available
        if (currentQuestion.explanation) {
            const explanationEl = document.createElement('div');
            explanationEl.className = 'answer-explanation';
            explanationEl.innerHTML = `<strong>Explanation:</strong> ${currentQuestion.explanation}`;
            explanationEl.style.cssText = `
                background: #edf2f7;
                padding: 1rem;
                border-radius: 8px;
                margin-top: 1rem;
                border-left: 4px solid #4fd1c7;
            `;
            
            const answersContainer = document.getElementById('answers-container');
            if (answersContainer) {
                answersContainer.appendChild(explanationEl);
            }
        }
        
        // Update button states
        if (submitBtn) {
            submitBtn.style.display = 'none';
        }
        
        if (nextBtn) {
            if (this.currentQuestionIndex < this.questions.length - 1) {
                nextBtn.textContent = 'Next Question';
                nextBtn.style.display = 'inline-block';
            } else {
                nextBtn.textContent = 'Finish Quiz';
                nextBtn.style.display = 'inline-block';
            }
        }
    }
    
    nextQuestion() {
        // Remove explanation if it exists
        const explanation = document.querySelector('.answer-explanation');
        if (explanation) {
            explanation.remove();
        }
        
        this.currentQuestionIndex++;
        
        if (this.currentQuestionIndex < this.questions.length) {
            this.displayQuestion();
        } else {
            this.showResults();
        }
    }
    
    showResults() {
        const quizContainer = document.querySelector('.question-container');
        const resultContainer = document.getElementById('quiz-result');
        const scoreEl = document.getElementById('final-score');
        
        if (quizContainer) {
            quizContainer.style.display = 'none';
        }
        
        if (resultContainer) {
            resultContainer.style.display = 'block';
        }
        
        const percentage = Math.round((this.score / this.questions.length) * 100);
        
        if (scoreEl) {
            scoreEl.textContent = percentage;
        }
        
        // Save score to progress
        if (this.currentTopic) {
            userProgress.addQuizScore(this.currentTopic, percentage);
            
            // Mark topic as completed if score is good
            if (percentage >= 70) {
                userProgress.addCompletedTopic(this.currentTopic);
            }
        }
        
        // Update result message based on performance
        const resultTitle = resultContainer.querySelector('h3');
        if (resultTitle) {
            if (percentage >= 90) {
                resultTitle.textContent = 'Excellent! 🎉';
                resultTitle.style.color = '#38a169';
            } else if (percentage >= 70) {
                resultTitle.textContent = 'Great job! 👏';
                resultTitle.style.color = '#48bb78';
            } else if (percentage >= 50) {
                resultTitle.textContent = 'Good effort! 👍';
                resultTitle.style.color = '#ed8936';
            } else {
                resultTitle.textContent = 'Keep practicing! 📚';
                resultTitle.style.color = '#e53e3e';
            }
        }
        
        this.quizCompleted = true;
    }
    
    restartQuiz() {
        const quizContainer = document.querySelector('.question-container');
        const resultContainer = document.getElementById('quiz-result');
        
        if (quizContainer) {
            quizContainer.style.display = 'block';
        }
        
        if (resultContainer) {
            resultContainer.style.display = 'none';
        }
        
        this.startQuiz(this.currentTopic);
    }
}

// Auto-quiz feature - generate simple quiz from lesson content
class AutoQuizGenerator {
    static generateFromLesson(topic) {
        if (!lessonData[topic]) return null;
        
        const lesson = lessonData[topic];
        const autoQuestions = [];
        
        // Generate questions from objectives
        lesson.objectives.forEach((objective, index) => {
            const question = {
                question: `Which of the following best describes the learning objective: "${objective}"?`,
                options: [
                    objective,
                    "This is not a correct objective",
                    "This objective is incomplete",
                    "This doesn't relate to the topic"
                ],
                correct: 0,
                explanation: "This matches the stated learning objective for this lesson."
            };
            autoQuestions.push(question);
        });
        
        // Generate questions from examples
        if (lesson.examples.length > 0) {
            const example = lesson.examples[0];
            const question = {
                question: `Based on the example about "${example.title}", what concept is being demonstrated?`,
                options: [
                    example.title,
                    "A different scientific principle",
                    "Mathematical concepts",
                    "Historical facts"
                ],
                correct: 0,
                explanation: example.description
            };
            autoQuestions.push(question);
        }
        
        return {
            title: `Auto-Generated Quiz: ${lesson.title}`,
            questions: autoQuestions.slice(0, 3) // Limit to 3 questions
        };
    }
}

// Global quiz system instance
let quizSystem = null;

// Initialize quiz system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    quizSystem = new QuizSystem();
    
    // Auto-start quiz for Newton's 3rd Law by default
    if (document.getElementById('quiz-container')) {
        quizSystem.startQuiz('newtons-third-law');
    }
});
// Educational content data for Learnify AI

const lessonData = {
    'newtons-third-law': {
        title: "Newton's Third Law of Motion",
        objectives: [
            "Understand that forces always occur in pairs",
            "Identify action and reaction forces in real situations",
            "Explain why action and reaction forces don't cancel each other out"
        ],
        explanation: [
            "Newton's Third Law states that for every action, there is an equal and opposite reaction. This means that forces always come in pairs - you cannot have a single force acting alone.",
            "When you push on something, it pushes back on you with exactly the same amount of force, but in the opposite direction. The key insight is that these forces act on different objects, so they don't cancel each other out.",
            "This law explains how we walk, how rockets work, and why you feel pressed back into your seat when a car accelerates. It's everywhere in our daily lives, yet often goes unnoticed.",
            "Remember: the action and reaction forces are equal in magnitude, opposite in direction, act on different objects, and occur simultaneously."
        ],
        examples: [
            {
                title: "Walking",
                description: "When you walk, you push backward on the ground with your foot. The ground pushes forward on you with an equal force, propelling you forward."
            },
            {
                title: "Swimming",
                description: "Swimmers push water backward with their hands and feet. The water pushes the swimmer forward with an equal force."
            },
            {
                title: "Rocket Launch",
                description: "A rocket pushes hot gases downward and backward. The gases push the rocket upward and forward with tremendous force."
            }
        ],
        visualAid: {
            description: "Two ice skaters on a rink pushing against each other, with arrows showing equal and opposite forces",
            elements: ["skaterA", "skaterB", "forceArrows", "reactionArrows", "ice"]
        }
    },
    
    'photosynthesis': {
        title: "Photosynthesis: How Plants Make Food",
        objectives: [
            "Explain the process of photosynthesis in simple terms",
            "Identify the inputs and outputs of photosynthesis",
            "Understand why photosynthesis is important for life on Earth"
        ],
        explanation: [
            "Photosynthesis is the amazing process that plants use to make their own food using sunlight, water, and carbon dioxide from the air.",
            "Think of plants as tiny solar-powered food factories. They capture energy from the sun and use it to combine simple ingredients into sugar, which they use as food.",
            "The green color in plants comes from chlorophyll, a special molecule that captures light energy. This happens mostly in the leaves.",
            "As a bonus, plants release oxygen as a waste product - which is perfect for us since we need oxygen to breathe!"
        ],
        examples: [
            {
                title: "Tree Leaves",
                description: "The green leaves of trees are constantly making food during daylight hours, taking in CO2 and releasing oxygen."
            },
            {
                title: "Grass in Your Yard",
                description: "Even simple grass is performing photosynthesis, which is why lawns need sunlight to stay healthy and green."
            },
            {
                title: "Algae in Ponds",
                description: "The green scum you see in ponds is algae performing photosynthesis, producing much of the oxygen we breathe."
            }
        ],
        visualAid: {
            description: "A simple diagram showing a plant with roots, stem, and leaves, with arrows indicating sunlight, CO2, H2O going in, and O2 and glucose coming out",
            elements: ["plant", "sunlight", "carbonDioxide", "water", "oxygen", "glucose", "arrows"]
        }
    },
    
    'fractions': {
        title: "Understanding Fractions",
        objectives: [
            "Understand what fractions represent as parts of a whole",
            "Compare fractions to determine which is larger or smaller",
            "Add and subtract simple fractions"
        ],
        explanation: [
            "A fraction represents a part of something whole. Think of it like slicing a pizza - if you cut a pizza into 4 equal pieces and take 1 piece, you have 1/4 of the pizza.",
            "The bottom number (denominator) tells you how many equal parts the whole thing is divided into. The top number (numerator) tells you how many of those parts you have.",
            "Fractions are everywhere in real life - cooking recipes, measuring distances, telling time, and sharing things fairly.",
            "When comparing fractions, remember that 1/2 of a large pizza is bigger than 1/2 of a small pizza, but mathematically they represent the same fraction of their respective wholes."
        ],
        examples: [
            {
                title: "Pizza Slices",
                description: "If a pizza is cut into 8 slices and you eat 3 slices, you ate 3/8 of the pizza."
            },
            {
                title: "Measuring Cups",
                description: "In cooking, you might use 1/2 cup of flour or 3/4 cup of sugar - these are fractions of a whole cup."
            },
            {
                title: "Time",
                description: "When we say 'quarter past three' we mean 1/4 of an hour (15 minutes) past 3 o'clock."
            }
        ],
        visualAid: {
            description: "A circle divided into equal parts with some parts shaded to show different fractions like 1/2, 1/4, and 3/4",
            elements: ["circle", "divisions", "shading", "labels", "fractionText"]
        }
    }
};

const quizData = {
    'newtons-third-law': {
        title: "Newton's Third Law Quiz",
        questions: [
            {
                question: "What does Newton's Third Law state?",
                options: [
                    "Objects in motion stay in motion",
                    "Force equals mass times acceleration", 
                    "For every action, there is an equal and opposite reaction",
                    "Energy cannot be created or destroyed"
                ],
                correct: 2,
                explanation: "Newton's Third Law specifically states that forces always come in pairs - for every action, there is an equal and opposite reaction."
            },
            {
                question: "When you walk forward, what direction do you push on the ground?",
                options: [
                    "Forward",
                    "Backward", 
                    "Upward",
                    "Sideways"
                ],
                correct: 1,
                explanation: "To walk forward, you push backward on the ground, and the ground pushes forward on you."
            },
            {
                question: "Why don't action and reaction forces cancel each other out?",
                options: [
                    "They are not equal in magnitude",
                    "They don't happen at the same time",
                    "They act on different objects",
                    "One is stronger than the other"
                ],
                correct: 2,
                explanation: "Action and reaction forces act on different objects, so they cannot cancel each other out."
            },
            {
                question: "How does a rocket move in space where there's no air to push against?",
                options: [
                    "It can't move in space",
                    "It pushes against exhaust gases it expels",
                    "It uses magnetic fields",
                    "It needs air to work"
                ],
                correct: 1,
                explanation: "Rockets work by expelling hot gases in one direction, and the gases push back on the rocket in the opposite direction."
            },
            {
                question: "When two ice skaters push against each other, what happens?",
                options: [
                    "Only the stronger one moves",
                    "They both move in the same direction",
                    "They both move in opposite directions",
                    "Nothing happens"
                ],
                correct: 2,
                explanation: "Both skaters experience equal and opposite forces, so they move in opposite directions."
            }
        ]
    },
    
    'photosynthesis': {
        title: "Photosynthesis Quiz",
        questions: [
            {
                question: "What do plants need to perform photosynthesis?",
                options: [
                    "Only sunlight",
                    "Sunlight, water, and carbon dioxide",
                    "Only water and soil",
                    "Only carbon dioxide"
                ],
                correct: 1,
                explanation: "Plants need three main ingredients for photosynthesis: sunlight for energy, water from roots, and carbon dioxide from the air."
            },
            {
                question: "What does chlorophyll do in photosynthesis?",
                options: [
                    "It provides water to the plant",
                    "It captures light energy",
                    "It releases oxygen",
                    "It makes the plant tall"
                ],
                correct: 1,
                explanation: "Chlorophyll is the green pigment that captures light energy from the sun, which is essential for photosynthesis."
            },
            {
                question: "What does a plant produce during photosynthesis?",
                options: [
                    "Only oxygen",
                    "Only glucose (sugar)",
                    "Both glucose and oxygen",
                    "Carbon dioxide"
                ],
                correct: 2,
                explanation: "During photosynthesis, plants produce glucose (their food) and oxygen as a byproduct."
            },
            {
                question: "Where does photosynthesis mainly take place in a plant?",
                options: [
                    "In the roots",
                    "In the stem",
                    "In the leaves",
                    "In the flowers"
                ],
                correct: 2,
                explanation: "Photosynthesis mainly occurs in the leaves because that's where most of the chlorophyll is located."
            },
            {
                question: "Why is photosynthesis important for other living things?",
                options: [
                    "It provides oxygen for us to breathe",
                    "It makes plants green",
                    "It helps plants grow taller",
                    "It uses up carbon dioxide"
                ],
                correct: 0,
                explanation: "Photosynthesis produces oxygen as a byproduct, which is essential for most life on Earth, including humans."
            }
        ]
    }
};

// Progress tracking
const userProgress = {
    completedTopics: JSON.parse(localStorage.getItem('completedTopics') || '[]'),
    gamesPlayed: parseInt(localStorage.getItem('gamesPlayed') || '0'),
    quizScores: JSON.parse(localStorage.getItem('quizScores') || '{}'),
    
    addCompletedTopic: function(topic) {
        if (!this.completedTopics.includes(topic)) {
            this.completedTopics.push(topic);
            localStorage.setItem('completedTopics', JSON.stringify(this.completedTopics));
        }
    },
    
    incrementGamesPlayed: function() {
        this.gamesPlayed++;
        localStorage.setItem('gamesPlayed', this.gamesPlayed.toString());
    },
    
    addQuizScore: function(topic, score) {
        if (!this.quizScores[topic]) {
            this.quizScores[topic] = [];
        }
        this.quizScores[topic].push(score);
        localStorage.setItem('quizScores', JSON.stringify(this.quizScores));
    },
    
    getAverageQuizScore: function() {
        let allScores = [];
        for (let topic in this.quizScores) {
            allScores = allScores.concat(this.quizScores[topic]);
        }
        if (allScores.length === 0) return 0;
        return Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length);
    }
};
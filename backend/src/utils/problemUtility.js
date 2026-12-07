const axios = require('axios');

// Judge0 RapidAPI Configuration
const JUDGE0_URL = 'https://judge0-ce.p.rapidapi.com';
const RAPID_API_KEY = process.env.RAPID_API_KEY;

const getLanguageConfig = (lang) => {
    const languages = {
        "c++": { judge0: 54 },
        "java": { judge0: 62 },
        "javascript": { judge0: 63 },
        "python": { judge0: 71 }
    };
    
    // Normalize language string
    let normalized = lang.toLowerCase();
    if (normalized === 'cpp') normalized = 'c++';
    
    return languages[normalized] || { judge0: 63 };
};

// Returns a consistent ID (we use Judge0 IDs as internal reference)
const getLanguageById = (lang) => {
    return getLanguageConfig(lang).judge0;
};

const submitBatch = async (submissions) => {
    console.log('Using Judge0 API for execution...');
    try {
        const payload = { submissions };
        const response = await axios.post(`${JUDGE0_URL}/submissions/batch?base64_encoded=false`, payload, {
            headers: {
                'x-rapidapi-key': RAPID_API_KEY,
                'x-rapidapi-host': 'judge0-ce.p.rapidapi.com',
                'Content-Type': 'application/json'
            }
        });

        // Return array of objects containing tokens: [{ token: "..." }]
        return response.data;
    } catch (error) {
        console.error('Judge0 submitBatch error:', error.message);
        return submissions.map(() => ({ token: null, status_id: 6, message: error.message }));
    }
};

const submitToken = async (tokens) => {
    if (!RAPID_API_KEY) {
        console.error('RAPID_API_KEY is not defined.');
        return tokens;
    }

    try {
        // Handle if tokens is passed as array of token objects, array of strings, or string
        let tokenArray = Array.isArray(tokens) ? tokens : [tokens];
        const tokenString = tokenArray.map(t => t.token ? t.token : t).join(',');

        if (!tokenString) return [];

        const response = await axios.get(`${JUDGE0_URL}/submissions/batch?tokens=${tokenString}&base64_encoded=false&fields=*`, {
            headers: {
                'x-rapidapi-key': RAPID_API_KEY,
                'x-rapidapi-host': 'judge0-ce.p.rapidapi.com'
            }
        });

        return response.data.submissions || response.data;
    } catch (error) {
        console.error('Judge0 submitToken error:', error.message);
        return Array.isArray(tokens) ? tokens.map(() => ({ status_id: 6, message: error.message })) : { status_id: 6, message: error.message };
    }
};

module.exports = { getLanguageById, submitBatch, submitToken };

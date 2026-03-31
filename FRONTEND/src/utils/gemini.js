// Get API key from window.env object (populated by env-config.js)
const API_KEY = window.env?.REACT_APP_GEMINI_API_KEY || '';

// Function to generate food-related responses
async function generateFoodResponse(prompt) {
  try {
    // Basic implementation - replace with actual Gemini API call when working
    console.log('Generating response for:', prompt);
    
    // Fallback response in case API fails
    return {
      text: `I'd be happy to help with "${prompt}". However, I'm currently in offline mode.`,
      options: [
        { id: 'restaurants', text: 'Popular restaurants' },
        { id: 'dishes', text: 'Featured dishes' }
      ]
    };
    
    // When API_KEY is properly available, uncomment this code:
    /*
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are a helpful food assistant. Respond to the following query about food, restaurants, or recipes: ${prompt}`
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000,
        }
      })
    });

    const data = await response.json();
    
    // Process and return the response
    return {
      text: data.candidates[0].content.parts[0].text,
      options: [
        { id: 'more', text: 'Tell me more' },
        { id: 'restaurants', text: 'Restaurants nearby' }
      ]
    };
    */
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    return {
      text: "I'm sorry, I encountered an error. Please try again later.",
      options: [
        { id: 'retry', text: 'Try again' }
      ]
    };
  }
}

export { generateFoodResponse };

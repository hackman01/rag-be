// services/queryService.js
const { ChatGroq } = require('@langchain/groq');
const { ChatPromptTemplate } = require('@langchain/core/prompts');

async function generateAnswer(contextChunks, question) {
  const contextString = contextChunks.join('\n---\n');
  
  const groq = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: 'mixtral-8x7b-32768',
    temperature: 0.2,
  });

  const prompt = ChatPromptTemplate.fromMessages([
    ['system', `You are a helpful assistant. Use the following context from user documents to answer the question.

Context:
{context}

Question: {question}

If relevant, cite filenames or sources from the context. If the answer is not in the context, say so.`],
    ['human', '{question}']
  ]);

  // ✅ FIX: Match template variables exactly
  const chain = prompt.pipe(groq);

  try {
    const response = await chain.invoke({ 
      context: contextString,    // Matches {context} in template
      question: question         // Matches {question} in template  
    });
    
    return response.content;
  } catch (error) {
    console.error('Error generating answer:', error);
    throw new Error('Failed to generate answer');
  }
}

module.exports = { generateAnswer };

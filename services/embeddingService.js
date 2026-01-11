// services/embeddingService.js - OpenAI Embeddings
const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");
const { OpenAIEmbeddings } = require("@langchain/openai");
const { addToCollection } = require("../db/chroma");

const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,        // OpenAI API key
  model: "text-embedding-3-small",           // Fast & cheap (1536 dimensions)
  dimensions: 1536                          // Explicit dimension count
});

async function chunkAndEmbed(text, collectionName = 'documents') {
  try {
    console.log('🔄 [OpenAI] Processing document...');
    
    // Split into chunks
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200
    });
    
    const chunks = await splitter.splitText(text);
    console.log(`📄 [OpenAI] Created ${chunks.length} chunks`);

    // Generate embeddings
    console.log('🧠 [OpenAI] Generating embeddings...');
    const embeddingsArray = await embeddings.embedDocuments(chunks);
    
    // Validate embeddings (OpenAI never returns empty)
    console.log('🔍 [OpenAI] Validating embeddings...');
    console.log(`✅ [OpenAI] Generated ${embeddingsArray.length} embeddings (${embeddingsArray[0].length} dimensions)`);

    // Store in ChromaDB
    console.log('💾 [OpenAI] Storing in ChromaDB...');
    const result = await addToCollection(collectionName, {
      ids: chunks.map((_, i) => `openai_chunk_${Date.now()}_${i}`),
      embeddings: embeddingsArray,
      documents: chunks,
      metadatas: chunks.map((chunk, i) => ({
        chunkIndex: i,
        model: "text-embedding-3-small",
        preview: chunk.slice(0, 100).replace(/\s+/g, ' ').trim() + '...',
        chunkLength: chunk.length,
        embeddingDim: embeddingsArray[i].length
      }))
    });

    console.log('🎉 [OpenAI] Document stored successfully!');
    
    return {
      success: true,
      chunks,
      storageResult: result,
      count: chunks.length,
      embeddingModel: "text-embedding-3-small",
      embeddingDimensions: embeddingsArray[0].length
    };
  } catch (error) {
    console.error('❌ [OpenAI] chunkAndEmbed failed:', error.message);
    throw new Error(`OpenAI embedding failed: ${error.message}`);
  }
}

// Single query embedding
async function getEmbeddings(text) {
  try {
    console.log('🔍 [OpenAI] Embedding query...');
    const embedding = await embeddings.embedQuery(text);
    console.log(`✅ [OpenAI] Query embedding: ${embedding.length} dimensions`);
    return embedding;
  } catch (error) {
    console.error('❌ [OpenAI] getEmbeddings failed:', error.message);
    throw new Error(`OpenAI query embedding failed: ${error.message}`);
  }
}

// Batch embedding utility
async function embedDocuments(documents) {
  try {
    return await embeddings.embedDocuments(documents);
  } catch (error) {
    console.error('❌ [OpenAI] embedDocuments failed:', error.message);
    throw new Error(`OpenAI batch embedding failed: ${error.message}`);
  }
}

module.exports = {
  chunkAndEmbed,
  getEmbeddings,
  embedDocuments,
  embeddings  // Export for ChromaDB reuse
};

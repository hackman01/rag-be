// db/chroma.js - OpenAI Embeddings + Local/Cloud Support
const { Chroma } = require('@langchain/community/vectorstores/chroma');
const { OpenAIEmbeddings } = require('@langchain/openai');

const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  model: "text-embedding-3-small",  // 1536 dimensions, fast & cheap
  dimensions: 1536
});

async function addToCollection(collectionName, data) {
  try {
    console.log(`💾 Adding ${data.documents.length} documents to collection: ${collectionName}`);
    
    const chromaConfig = getChromaConfig(collectionName);
    const vectorStore = new Chroma(embeddings, chromaConfig);
    
    // Convert to LangChain Document format
    const documents = data.documents.map((doc, i) => ({
      pageContent: doc,
      metadata: data.metadatas?.[i] || { 
        chunkIndex: i,
        model: "text-embedding-3-small"
      }
    }));

    // Add to ChromaDB
    const result = await vectorStore.addDocuments(documents);
    
    console.log(`✅ Added ${documents.length} documents to ${collectionName}`);
    return { 
      success: true, 
      collectionName, 
      count: documents.length,
      ids: documents.map((_, i) => `doc_${Date.now()}_${i}`)
    };
  } catch (error) {
    console.error('❌ Chroma add error:', error.message);
    throw new Error(`Chroma storage failed: ${error.message}`);
  }
}

async function getChromaCollection(collectionName) {
  try {
    const chromaConfig = getChromaConfig(collectionName);
    const vectorStore = new Chroma(embeddings, chromaConfig);
    return vectorStore;
  } catch (error) {
    console.error('❌ Chroma get collection error:', error.message);
    throw new Error(`Chroma connection failed: ${error.message}`);
  }
}

function getChromaConfig(collectionName) {
  // Cloud ChromaDB (Production)
  if (process.env.CHROMA_CLOUD_API_KEY) {
    console.log('☁️ Using CHROMA CLOUD');
    return {
      collectionName,
      chroma_cloud_api_key: process.env.CHROMA_CLOUD_API_KEY,
      tenant: process.env.CHROMA_TENANT || "default_tenant",
      database: process.env.CHROMA_DATABASE || "default_database"
    };
  }

  // Local ChromaDB (Development) - http://localhost:8000
  console.log('🟢 Using LOCAL ChromaDB (localhost:8000)');
  return {
    collectionName,
    url: "http://localhost:8000"
  };
}

// Query utility for retrieval
async function queryCollection(collectionName, queryText, k = 5) {
  try {
    const collection = await getChromaCollection(collectionName);
    const queryEmbedding = await embeddings.embedQuery(queryText);
    
    const results = await collection.similaritySearchWithScore(queryText, k);
    
    return {
      documents: results.map(([doc, score]) => doc.pageContent),
      metadatas: results.map(([doc, score]) => doc.metadata),
      scores: results.map(([doc, score]) => score)
    };
  } catch (error) {
    console.error('❌ Query error:', error.message);
    throw new Error(`Query failed: ${error.message}`);
  }
}

module.exports = {
  addToCollection,
  getChromaCollection,
  queryCollection,
  embeddings  // Export for reuse
};

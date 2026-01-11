const { connectMongoose } = require('../db/mongo');
const { getChromaCollection } = require('../db/chroma');
const { generateAnswer } = require('../services/queryService');
const { DocumentModel } = require('../models/documentModel');
const { embedDocuments } = require('../services/embeddingService');

const CHROMA_COLLECTION = process.env.COLLECTION_NAME || 'rag_docs';

const queryRAG = async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    // Generate embeddings for the query using Groq
    const [queryEmbedding] = await embedDocuments([query]);
    
    // Get relevant documents from ChromaDB
    const collection = await getChromaCollection(CHROMA_COLLECTION);
    const results = await collection.query({
      queryEmbeddings: [queryEmbedding],
      nResults: 5,
      include: ['metadatas', 'documents', 'distances']
    });
    const docIds = [...new Set(results.metadatas[0].map(m => m.docId))];
    await connectMongoose(); // Ensure Mongoose is connected
    const docs = await DocumentModel.find({ _id: { $in: docIds } });
    // Generate answer using LLM
    const contextChunks = results.documents[0];
    const answer = await generateAnswer(contextChunks, query);
    res.json({
      answer,
      context: contextChunks,
      sources: results.metadatas[0],
      referencedDocs: docs
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  queryRAG
};

const path = require('path');
const { parseDocument } = require('../services/documentService');
const { chunkAndEmbed } = require('../services/embeddingService');
const { connectMongoose } = require('../db/mongo');
const { getChromaCollection } = require('../db/chroma');
const { DocumentModel } = require('../models/documentModel');
const { ObjectId } = require('mongodb');

const CHROMA_COLLECTION = process.env.COLLECTION_NAME || 'rag_docs';

const uploadDocument = async (req, res) => {
  try {
    const { file } = req;
    const { originalname, path: filePath, size } = file;
    
    // Parse the document using the new documentService
    const text = await parseDocument(filePath);
    
    console.log('📝 [Upload] Parsed text length:', text.length);
    console.log('📝 [Upload] First 100 chars:', text.substring(0, 100));
    
    if (!text || text.trim().length === 0) {
      throw new Error('Parsed text is empty. The document might be empty or in an unsupported format.');
    }
    
    // Process and embed the text
    const chunked = await chunkAndEmbed(text, CHROMA_COLLECTION);
    
    // Store in ChromaDB
    const collection = await getChromaCollection(CHROMA_COLLECTION);
    const docId = new ObjectId().toString();
    
    // Add chunks to ChromaDB
    await Promise.all(chunked.map(async (chunk, i) => {
      await collection.add({
        ids: [`${docId}_chunk${i}`],
        embeddings: [chunk.embedding],
        metadatas: [{
          docId,
          chunkIndex: i,
          text: chunk.chunk,
          filename: originalname,
          size,
          filePath
        }],
        documents: [chunk.chunk],
      });
    }));
    // Store metadata in MongoDB
    await connectMongoose(); // Ensure Mongoose is connected
    await DocumentModel.create({
      _id: docId,
      filename: originalname,
      mimetype: file.mimetype,
      size,
      uploadDate: new Date(),
      numChunks: chunked.length
    });
    res.json({ success: true, docId, chunks: chunked.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { uploadDocument };

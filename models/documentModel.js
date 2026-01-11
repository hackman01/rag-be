const mongoose = require('mongoose')

const documentSchema = new mongoose.Schema({
  _id: String,
  filename: String,
  mimetype: String,
  size: Number,
  uploadDate: Date,
  numChunks: Number
}, { collection: 'documents' });

const DocumentModel = mongoose.model('Document', documentSchema);

module.exports = { DocumentModel };

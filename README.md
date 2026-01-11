# RAG (Retrieval-Augmented Generation) Backend

A production-ready backend for building RAG (Retrieval-Augmented Generation) applications with OpenAI embeddings and ChromaDB vector storage.

## 🚀 Features

- Document processing and chunking
- OpenAI embeddings generation
- Vector storage with ChromaDB (local or cloud)
- RESTful API for document upload and querying
- Support for various document formats (PDF, TXT, DOCX, MD)

## 📦 Prerequisites

- Node.js 18+
- npm or yarn
- ChromaDB (local or cloud)
- OpenAI API key

## 🛠️ Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd rag/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Set up environment variables:
   Create a `.env` file in the backend directory with the following content:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # OpenAI
   OPENAI_API_KEY=your_openai_api_key_here

   # ChromaDB (Local - Default)
   CHROMA_DB_URL=http://localhost:8000

   # Optional: Chroma Cloud (uncomment and fill if using Chroma Cloud)
   # CHROMA_CLOUD_API_KEY=your_chroma_cloud_api_key
   # CHROMA_TENANT=your_tenant_id
   # CHROMA_DATABASE=your_database_name

   # MongoDB (for metadata storage)
   MONGODB_URI=mongodb://localhost:27017/rag_db

   # Optional: File upload settings
   MAX_FILE_SIZE=10
   UPLOAD_DIR=./uploads
   ```

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

## 🏃‍♂️ Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

### Environment Variables

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| PORT | No | Port to run the server on | 5000 |
| OPENAI_API_KEY | Yes | Your OpenAI API key | - |
| CHROMA_DB_URL | No | ChromaDB server URL | http://localhost:8000 |
| CHROMA_CLOUD_API_KEY | No | Required for Chroma Cloud | - |
| CHROMA_TENANT | No | Chroma Cloud tenant ID | default_tenant |
| CHROMA_DATABASE | No | Chroma Cloud database name | default_database |
| MONGODB_URI | Yes | MongoDB connection string | - |

## 📚 API Endpoints

### Upload Document
```
POST /api/upload
Content-Type: multipart/form-data
```

**Parameters:**
- `file`: The document file to upload (PDF, TXT, DOCX, MD)

**Response:**
```json
{
  "success": true,
  "docId": "document_id",
  "chunks": 5
}
```

### Query Documents
```
POST /api/query
Content-Type: application/json
```

**Body:**
```json
{
  "query": "Your search query",
  "collectionName": "documents"
}
```

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "content": "Relevant document chunk...",
      "metadata": {
        "chunkIndex": 0,
        "source": "filename.pdf"
      },
      "score": 0.92
    }
  ]
}
```

## 🧪 Testing

Run tests:
```bash
npm test
```

## 🧰 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Vector Database**: ChromaDB
- **Embeddings**: OpenAI text-embedding-3-small
- **Document Processing**: pdf-parse, mammoth
- **Document Storage**: MongoDB (for metadata)



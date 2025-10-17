import { Pinecone } from '@pinecone-database/pinecone';
import OpenAI from 'openai';
import { db } from 'db';
import { articles } from '@db/schema';
import type { Article } from '@db/schema';
import { inArray } from 'drizzle-orm';

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!
});

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Helper function to retry operations with exponential backoff
async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }
  throw lastError;
}

// Get or create Pinecone index
async function getPineconeIndex() {
  const indexName = 'health-fitness';
  
  try {
    // List existing indexes
    const indexList = await pinecone.listIndexes();
    const indexExists = indexList.indexes?.some(idx => idx.name === indexName) ?? false;
    
    // Create index if it doesn't exist
    if (!indexExists) {
      console.log('Creating new Pinecone index:', indexName);
      await pinecone.createIndex({
        name: indexName,
        dimension: 1536, // OpenAI embedding dimension
        metric: 'cosine'
      });
      
      // Wait for index to be ready
      while (true) {
        const indexDescription = await pinecone.describeIndex(indexName);
        if (indexDescription.status.ready) break;
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    return pinecone.index(indexName);
  } catch (error) {
    console.error('Error initializing Pinecone index:', error);
    throw error;
  }
}

export async function findSimilarArticles(question: string) {
  try {
    console.log('Processing question:', question);
    
    const embedding = await generateEmbedding(question);
    console.log('Generated embedding length:', embedding.length);
    
    const index = await getPineconeIndex();
    console.log('Got Pinecone index');
    
    const results = await retryOperation(async () => {
      const queryResponse = await index.query({
        vector: embedding,
        topK: 3,
        includeMetadata: true
      });
      console.log('Raw Pinecone results:', JSON.stringify(queryResponse, null, 2));
      return queryResponse;
    });
    
    // Instead of parsing IDs, create Article objects from metadata
    const articles = results.matches.map(match => ({
      id: parseInt(match.id) || 0,  // fallback ID if needed
      title: match.metadata?.title?.toString() || 'Unknown Title',
      content: match.metadata?.text?.toString() || '',
      url: match.metadata?.url?.toString() || '',
      embedding: [], // empty array since we don't need it for answers
      createdAt: new Date()
    })).filter(article => typeof article.content === 'string' && article.content.length > 0);
    
    console.log('Found articles from metadata:', articles.length);
    return articles;
  } catch (error) {
    console.error('Error in findSimilarArticles:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to find similar articles: ${errorMessage}`);
  }
}

async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-ada-002",
      input: text,
    });
    
    return response.data[0].embedding;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to generate embedding: ${errorMessage}`);
  }
}

export async function indexArticle(article: Article) {
  try {
    console.log('Indexing article:', article.id);
    
    // Generate embedding for the article content
    const embedding = await generateEmbedding(article.content);
    console.log('Generated embedding length:', embedding.length);
    
    // Get initialized index
    const index = await getPineconeIndex();
    console.log('Got Pinecone index');
    
    // Prepare vector data with proper ID handling and metadata
    const vectorData = {
      id: article.id.toString(), // Convert numeric ID to string
      values: embedding,
      metadata: {
        url: article.url,
        title: article.title,
        text: article.content.substring(0, 1000) // Limit metadata size
      }
    };
    
    console.log('Upserting vector with ID:', vectorData.id);
    
    // Upsert the vector into Pinecone
    await retryOperation(async () => {
      await index.upsert([vectorData]);
      console.log('Successfully upserted vector');
    });
    
    return true;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Error indexing article:', errorMessage);
    throw new Error(`Failed to index article: ${errorMessage}`);
  }
}
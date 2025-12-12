// ==========================================
// FILE: src/services/schemaGraphService.ts
// ==========================================
import { Db, Collection } from 'mongodb';
import dbService from './dbService';
import logger from '../utils/logger';

export interface SchemaField {
  name: string;
  type: string;
  isArray: boolean;
  isObjectId: boolean;
  isRequired: boolean;
  referencedCollection?: string;
}

export interface CollectionSchema {
  name: string;
  database: string;
  fields: SchemaField[];
  documentCount: number;
  avgDocumentSize: number;
}

export interface SchemaGraph {
  nodes: SchemaGraphNode[];
  edges: SchemaGraphEdge[];
}

export interface SchemaGraphNode {
  id: string;
  label: string;
  database: string;
  collection: string;
  documentCount: number;
  fields: string[];
}

export interface SchemaGraphEdge {
  from: string;
  to: string;
  label: string;
  field: string;
}

class SchemaGraphService {
  async analyzeSchema(
    connectionId: string,
    databaseName: string
  ): Promise<CollectionSchema[]> {
    const manager = dbService.getConnection(connectionId);
    if (!manager) {
      throw new Error(`Connection not found: ${connectionId}`);
    }

    const db = manager.databases.get(databaseName);
    if (!db) {
      throw new Error(`Database not found: ${databaseName}`);
    }

    const collectionNames = await dbService.listCollections(
      connectionId,
      databaseName
    );
    
    const schemas: CollectionSchema[] = [];

    for (const collectionName of collectionNames) {
      const schema = await this.analyzeCollection(
        db,
        collectionName,
        databaseName
      );
      schemas.push(schema);
    }

    return schemas;
  }

  async buildGraph(
    connectionId: string,
    databaseName: string
  ): Promise<SchemaGraph> {
    const schemas = await this.analyzeSchema(connectionId, databaseName);
    
    const nodes: SchemaGraphNode[] = schemas.map(schema => ({
      id: `${schema.database}.${schema.name}`,
      label: schema.name,
      database: schema.database,
      collection: schema.name,
      documentCount: schema.documentCount,
      fields: schema.fields.map(f => f.name),
    }));

    const edges: SchemaGraphEdge[] = [];

    for (const schema of schemas) {
      for (const field of schema.fields) {
        if (field.referencedCollection) {
          edges.push({
            from: `${schema.database}.${schema.name}`,
            to: `${schema.database}.${field.referencedCollection}`,
            label: 'references',
            field: field.name,
          });
        }
      }
    }

    return { nodes, edges };
  }

  private async analyzeCollection(
    db: Db,
    collectionName: string,
    databaseName: string
  ): Promise<CollectionSchema> {
    const collection = db.collection(collectionName);
    
    const stats = await collection.stats();
    const documentCount = stats.count || 0;
    const avgDocumentSize = stats.avgObjSize || 0;

    // Sample documents to infer schema
    const sampleSize = Math.min(100, documentCount);
    const samples = await collection
      .aggregate([{ $sample: { size: sampleSize } }])
      .toArray();

    const fieldMap = new Map<string, SchemaField>();

    for (const doc of samples) {
      this.extractFields(doc, '', fieldMap, collectionName);
    }

    return {
      name: collectionName,
      database: databaseName,
      fields: Array.from(fieldMap.values()),
      documentCount,
      avgDocumentSize,
    };
  }

  private extractFields(
    obj: any,
    prefix: string,
    fieldMap: Map<string, SchemaField>,
    collectionName: string,
    depth: number = 0
  ): void {
    if (depth > 3) return; // Limit nesting depth

    for (const [key, value] of Object.entries(obj)) {
      const fieldName = prefix ? `${prefix}.${key}` : key;
      
      if (!fieldMap.has(fieldName)) {
        const field: SchemaField = {
          name: fieldName,
          type: this.getType(value),
          isArray: Array.isArray(value),
          isObjectId: this.isObjectId(value),
          isRequired: false,
          referencedCollection: this.inferReference(key, value, collectionName),
        };
        
        fieldMap.set(fieldName, field);
      }

      // Recurse for nested objects
      if (value && typeof value === 'object' && !Array.isArray(value) && !this.isObjectId(value)) {
        this.extractFields(value, fieldName, fieldMap, collectionName, depth + 1);
      }
    }
  }

  private getType(value: any): string {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    if (this.isObjectId(value)) return 'ObjectId';
    if (value instanceof Date) return 'Date';
    return typeof value;
  }

  private isObjectId(value: any): boolean {
    return value && value._bsontype === 'ObjectId';
  }

  private inferReference(
    fieldName: string,
    value: any,
    currentCollection: string
  ): string | undefined {
    // Common patterns for references
    const patterns = [
      /^(.+)Id$/i,
      /^(.+)_id$/i,
      /^ref_(.+)$/i,
    ];

    if (!this.isObjectId(value)) return undefined;

    for (const pattern of patterns) {
      const match = fieldName.match(pattern);
      if (match) {
        const referencedCollection = match[1];
        // Add 's' for plural if not already plural
        return referencedCollection.endsWith('s')
          ? referencedCollection
          : `${referencedCollection}s`;
      }
    }

    return undefined;
  }
}

export default new SchemaGraphService();
// ==========================================
// FILE: src/controllers/schemaController.ts
// ==========================================
import { ObjectId } from 'mongodb';
import schemaGraphService from '../services/schemaGraphService';
import logger from '../utils/logger';

class SchemaController {
  async getSchema(
    userId: ObjectId,
    connectionId: string,
    databaseName: string
  ) {
    // Verify ownership
    // const connection = await connectionsCollection.findOne({
    //   _id: new ObjectId(connectionId),
    //   userId
    // });

    const schemas = await schemaGraphService.analyzeSchema(
      connectionId,
      databaseName
    );

    logger.info(
      `Schema analyzed for user ${userId}: ${connectionId}/${databaseName}`
    );

    return schemas;
  }

  async getGraph(
    userId: ObjectId,
    connectionId: string,
    databaseName: string
  ) {
    const graph = await schemaGraphService.buildGraph(
      connectionId,
      databaseName
    );

    logger.info(
      `Graph generated for user ${userId}: ${connectionId}/${databaseName}`
    );

    return graph;
  }
}

export default new SchemaController();

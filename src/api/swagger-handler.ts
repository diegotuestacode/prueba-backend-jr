// src/api/swagger-handler.ts

import { APIGatewayProxyHandler } from 'aws-lambda';
import * as fs from 'fs';
import * as path from 'path';

export const handler: APIGatewayProxyHandler = async (event) => {
 
  const filePath = path.join(__dirname, '..', '..', 'openapi.yml');

  try {

    const swaggerSpec = fs.readFileSync(filePath, 'utf8');

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true,
      },
      body: swaggerSpec,
    };
  } catch (error) {
    console.error('Error al leer openapi.json:', error);
    
    // Devolver un error 500
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Documentación OpenAPI no encontrada o error de servidor.' }),
    };
  }
};
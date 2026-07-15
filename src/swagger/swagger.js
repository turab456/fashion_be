import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "AURA Luxury Fashion E-Commerce API Documentations",
      version: "1.0.0",
      description: "Comprehensive backend API specifications and playground for Aura Luxury Fashion store owner, customer catalogs, ordering workflows, webhooks, and CMS pages."
    },
    servers: [
      {
        url: process.env.BACKEND_URL || "http://localhost:5001",
        description: "Development local server"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your short-lived access JWT token to authorize protected API endpoints."
        }
      }
    }
  },
  // Globs all module-level routes to scan for JSDoc OpenAPI definitions
  apis: ["./src/modules/*/routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

export const serveSwaggerDocs = (app) => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

export default serveSwaggerDocs;

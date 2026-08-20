const swaggerJsdoc = require('swagger-jsdoc');
const fs = require('fs');
const path = require('path');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Poshaarya API Documentation',
      version: '1.0.0',
      description: 'API documentation for Poshaarya Nutrition & Health platform',
    },
    servers: [
      {
        url: '/api/v1',
        description: 'V1 API Server',
      },
    ],
  },
  apis: ['./src/routes/**/*.js', './src/controllers/**/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

if (require.main === module) {
  const outputPath = path.join(__dirname, '../../swagger.json');
  fs.writeFileSync(outputPath, JSON.stringify(swaggerSpec, null, 2), 'utf8');
  console.log(`Swagger spec generated successfully at ${outputPath}`);
}

module.exports = swaggerSpec;

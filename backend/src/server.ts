import app from './app';
import { env } from './config/environment';
import { testConnection } from './config/database';

async function startServer() {
  // Test database connection
  const dbConnected = await testConnection();

  if (!dbConnected) {
    console.error('Failed to connect to database. Exiting...');
    process.exit(1);
  }

  // Start Express server
  app.listen(env.PORT, () => {
    console.log(`\n🚀 Mini ERP + CRM API Server`);
    console.log(`   Environment: ${env.NODE_ENV}`);
    console.log(`   Port:        ${env.PORT}`);
    console.log(`   CORS Origin: ${env.CORS_ORIGIN}`);
    console.log(`   Health:      http://localhost:${env.PORT}/api/health\n`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

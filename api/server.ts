/**
 * local server entry file, for local development
 */
import app from './app.js';
import { initDb, closeDb } from './db/init.js';

/**
 * start server with port
 */
const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    await initDb();
    console.log('Database initialized successfully');

    const server = app.listen(PORT, () => {
      console.log(`Server ready on port ${PORT}`);
    });

    /**
     * close server
     */
    process.on('SIGTERM', () => {
      console.log('SIGTERM signal received');
      server.close(() => {
        console.log('Server closed');
        closeDb();
        console.log('Database saved');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      console.log('SIGINT signal received');
      server.close(() => {
        console.log('Server closed');
        closeDb();
        console.log('Database saved');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export default app;
/**
 * local server entry file, for local development
 */
import './server.js';

// The server.js file handles everything including starting the server
// This file is just an entry point for TypeScript compatibility

/**
 * close server
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// Signal handlers are now managed in server.js
// This file is just an entry point
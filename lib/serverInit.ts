/**
 * Server initialization utilities
 *
 * This module handles server-side initialization tasks
 * that need to be performed when the server starts up.
 */

let serverInitialized = false;

/**
 * Check if the server has been initialized
 */
export function isServerInitialized(): boolean {
  return serverInitialized;
}

/**
 * Initialize server services
 * This function should be called once when the server starts
 */
export async function initializeServer(): Promise<void> {
  if (serverInitialized) {
    return;
  }

  try {
    // Initialize any server-side services here
    // For example: database connections, external APIs, etc.

    console.log('Server initialization completed');
    serverInitialized = true;
  } catch (error) {
    console.error('Failed to initialize server:', error);
    throw error;
  }
}

/**
 * Reset server initialization state (useful for testing)
 */
export function resetServerInitialization(): void {
  serverInitialized = false;
}

/**
 * Jest setup file for server tests.
 * Runs before all tests to configure the testing environment.
 */

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
process.env.PORT = '3001'; // Different port for testing

// Global test timeout
jest.setTimeout(10000);

// Mock logger to reduce console noise during tests
jest.mock('../src/utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

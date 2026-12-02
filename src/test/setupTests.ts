import '@testing-library/jest-dom';
import { toHaveNoViolations } from 'jest-axe';
import { server } from '../mocks/server';
import { resetMockDb } from '../mocks/handlers';

expect.extend(toHaveNoViolations);

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  resetMockDb();
});

afterAll(() => {
  server.close();
});

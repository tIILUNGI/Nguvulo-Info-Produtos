import { RateLimitService, tooManyRequests } from './rate-limit.js';

describe('RateLimitService', () => {
  let limiter: RateLimitService;

  beforeEach(() => {
    limiter = new RateLimitService();
  });

  it('allows requests up to the limit and blocks the following ones', () => {
    const first = limiter.consume('login:127.0.0.1', 2, 60_000);
    const second = limiter.consume('login:127.0.0.1', 2, 60_000);
    const third = limiter.consume('login:127.0.0.1', 2, 60_000);

    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('keeps independent buckets per key', () => {
    limiter.consume('login:127.0.0.1', 1, 60_000);

    expect(limiter.consume('login:127.0.0.1', 1, 60_000).allowed).toBe(false);
    expect(limiter.consume('login:10.0.0.2', 1, 60_000).allowed).toBe(true);
  });

  it('tracks failures and clears them after a successful login', () => {
    const key = 'login-fail:127.0.0.1:ana@exemplo.ao';
    limiter.hit(key, 60_000);
    limiter.hit(key, 60_000);

    expect(limiter.count(key, 60_000).remaining).toBe(2);

    limiter.clear(key);
    expect(limiter.count(key, 60_000).remaining).toBe(0);
  });

  it('builds a 429 exception with a retry hint', () => {
    const exception = tooManyRequests(42);

    expect(exception.getStatus()).toBe(429);
    expect(exception.getResponse()).toMatchObject({
      statusCode: 429,
      retryAfterSeconds: 42,
    });
  });
});

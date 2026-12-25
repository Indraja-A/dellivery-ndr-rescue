const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export async function retryWithBackoff(
  operation,
  {
    retries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    shouldRetry = () => true,
  } = {}
) {
  if (typeof operation !== "function") {
    throw new Error("Operation must be a function");
  }

  for (let attempt = 0; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt >= retries || !shouldRetry(error)) {
        throw error;
      }

      const delay = Math.min(
        initialDelay * 2 ** attempt,
        maxDelay
      );

      await sleep(delay);
    }
  }
}
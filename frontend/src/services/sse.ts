// Server-Sent Events helper based on fetch + ReadableStream.
// Supports POST bodies (which native EventSource cannot) and returns an
// AbortController so callers can cancel an in-flight stream.

export interface SSEOptions {
  url: string;
  method?: 'GET' | 'POST';
  body?: unknown;
  headers?: Record<string, string>;
  onMessage: (chunk: string) => void;
  onComplete: () => void;
  onError: (error: unknown) => void;
}

export function fetchSSE(options: SSEOptions): AbortController {
  const {
    url,
    method = 'POST',
    body,
    headers = {},
    onMessage,
    onComplete,
    onError,
  } = options;

  const controller = new AbortController();

  const run = async () => {
    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
          ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error(`HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE messages are separated by a blank line.
        let separator = buffer.indexOf('\n\n');
        while (separator !== -1) {
          const rawEvent = buffer.slice(0, separator);
          buffer = buffer.slice(separator + 2);
          separator = buffer.indexOf('\n\n');

          for (const line of rawEvent.split('\n')) {
            if (!line.startsWith('data:')) continue;
            const data = line.replace(/^data:\s?/, '');
            if (data === '[DONE]') {
              onComplete();
              return;
            }
            onMessage(data);
          }
        }
      }

      onComplete();
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      onError(err);
    }
  };

  void run();
  return controller;
}

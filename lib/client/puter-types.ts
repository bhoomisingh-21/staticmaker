// The one and only description of Puter.js (https://js.puter.com/v2/) for this app.
// Every file that touches window.puter imports from here, so there's a single Window.puter declaration.

export type PuterImage = { src: string };

// What puter.ai.chat resolves to: a plain string, or a message whose content is text or a list of parts
export type PuterChatReply = string | { message?: { content?: string | { text?: string }[] }; toString?: () => string };

export interface PuterApi {
  auth: {
    isSignedIn: () => boolean;
    signIn: () => Promise<unknown>;
  };
  ai: {
    txt2img: (prompt: string, opts?: Record<string, unknown>) => Promise<PuterImage>;
    // chat(prompt), chat(prompt, imageUrl), chat(prompt, options) or chat(prompt, imageUrl, options)
    chat: (prompt: string, imageOrOpts?: string | Record<string, unknown>, opts?: Record<string, unknown>) => Promise<PuterChatReply>;
  };
}

declare global {
  interface Window {
    puter?: PuterApi;
  }
}

import { executeRegex, type RegexRequest } from "./execute-regex";

self.addEventListener("message", (event: MessageEvent<RegexRequest>) => {
  self.postMessage(executeRegex(event.data));
});

self.postMessage({ ready: true });

import { processJson, type JsonRequest, type JsonResult } from "./format-json";

self.addEventListener("message", (event: MessageEvent<JsonRequest>) => {
  let result: JsonResult;
  try {
    result = processJson(event.data);
  } catch {
    result = { error: "Could not process the JSON. Try reducing its size." };
  }
  self.postMessage(result);
});

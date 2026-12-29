"use client";

import { useCallback, useEffect, useRef } from "react";

type Failure = "startup-timeout" | "execution-timeout" | "worker-error";

type WorkerJob<Request, Result> = {
  create: () => Worker;
  request: Request;
  startupMs?: number;
  executionMs: number;
  onResult: (result: Result) => void;
  onFailure: (failure: Failure) => void;
};

export function useWorkerJob() {
  const active = useRef<{ worker: Worker; timer: number } | null>(null);

  const cancel = useCallback(() => {
    const job = active.current;
    if (!job) return;

    active.current = null;
    window.clearTimeout(job.timer);
    job.worker.terminate();
  }, []);

  useEffect(() => cancel, [cancel]);

  function start<Request, Result>({
    create,
    request,
    startupMs,
    executionMs,
    onResult,
    onFailure,
  }: WorkerJob<Request, Result>) {
    cancel();

    try {
      const worker = create();
      const job = { worker, timer: 0 };
      active.current = job;

      function fail(failure: Failure) {
        if (active.current !== job) return;
        cancel();
        onFailure(failure);
      }

      function send() {
        window.clearTimeout(job.timer);
        job.timer = window.setTimeout(
          () => fail("execution-timeout"),
          executionMs,
        );
        try {
          worker.postMessage(request);
        } catch {
          fail("worker-error");
        }
      }

      let awaitingReady = startupMs !== undefined;
      worker.onmessage = ({ data }: MessageEvent<Result | { ready: true }>) => {
        if (active.current !== job) return;
        if (awaitingReady) {
          if (!(
            data &&
            typeof data === "object" &&
            "ready" in data &&
            data.ready === true
          ))
            return;
          awaitingReady = false;
          send();
          return;
        }

        cancel();
        onResult(data as Result);
      };
      worker.onerror = (event) => {
        event.preventDefault();
        fail("worker-error");
      };
      worker.onmessageerror = () => fail("worker-error");

      if (startupMs === undefined) send();
      else
        job.timer = window.setTimeout(() => fail("startup-timeout"), startupMs);
    } catch {
      cancel();
      onFailure("worker-error");
    }
  }

  return { start, cancel };
}

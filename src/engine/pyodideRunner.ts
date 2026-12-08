export type PyodideStatus =
  | 'idle'
  | 'loading-runtime'
  | 'loading-packages'
  | 'ready'
  | 'running'
  | 'error';

export interface PyodideRunOutput {
  ok: boolean;
  stdout: string;
  stderr: string;
  durationMs: number;
  timedOut?: boolean;
  verificationPassed?: boolean;
  verificationError?: string;
}

const PYODIDE_INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
const EXECUTION_TIMEOUT_MS = 10_000;

const WORKER_SOURCE = `
let pyodide = null;
let readyPromise = null;

async function ensureReady() {
  if (pyodide) return pyodide;
  if (readyPromise) return readyPromise;

  readyPromise = (async () => {
    self.postMessage({ type: 'status', status: 'loading-runtime' });
    importScripts('${PYODIDE_INDEX_URL}pyodide.js');
    pyodide = await loadPyodide({ indexURL: '${PYODIDE_INDEX_URL}' });

    self.postMessage({ type: 'status', status: 'loading-packages' });
    await pyodide.loadPackage(['numpy', 'scipy']);

    self.postMessage({ type: 'status', status: 'ready' });
    return pyodide;
  })();

  try {
    return await readyPromise;
  } catch (err) {
    readyPromise = null;
    throw err;
  }
}

self.onmessage = async (event) => {
  const msg = event.data || {};
  if (msg.type === 'warmup') {
    try {
      await ensureReady();
    } catch (err) {
      self.postMessage({
        type: 'status',
        status: 'error',
        error: err && err.message ? err.message : String(err),
      });
    }
    return;
  }

  if (msg.type !== 'run') return;

  const { id, code, verifyCode } = msg;
  const started = performance.now();

  try {
    const py = await ensureReady();
    self.postMessage({ type: 'status', status: 'running' });

    py.globals.set('__cwk_user_code__', code || '');
    py.globals.set('__cwk_verify_code__', verifyCode || '');

    const rawJson = await py.runPythonAsync(\`
import io, json, sys, traceback

_stdout = io.StringIO()
_stderr = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _stdout, _stderr

_ns = {}
_ok = True
_verified = None
_verify_err = None

try:
    exec(__cwk_user_code__, _ns)
except Exception:
    _ok = False
    traceback.print_exc(file=_stderr)

if _ok and __cwk_verify_code__:
    try:
        exec(__cwk_verify_code__, _ns)
        _verified = True
    except AssertionError as _ae:
        _verified = False
        _verify_err = str(_ae) or "Lab check assertion did not pass."
    except Exception:
        _verified = False
        _verify_err = traceback.format_exc()

sys.stdout, sys.stderr = _old_out, _old_err

json.dumps({
    "ok": _ok,
    "stdout": _stdout.getvalue(),
    "stderr": _stderr.getvalue(),
    "verified": _verified,
    "verifyError": _verify_err
})
\`);

    const parsed = JSON.parse(rawJson);
    self.postMessage({ type: 'status', status: 'ready' });
    self.postMessage({
      type: 'result',
      id,
      result: {
        ok: Boolean(parsed.ok),
        stdout: parsed.stdout || '',
        stderr: parsed.stderr || '',
        durationMs: Math.max(1, Math.round(performance.now() - started)),
        verificationPassed: parsed.verified === null ? undefined : Boolean(parsed.verified),
        verificationError: parsed.verifyError || undefined,
      },
    });
  } catch (err) {
    self.postMessage({ type: 'status', status: 'error' });
    self.postMessage({
      type: 'result',
      id,
      result: {
        ok: false,
        stdout: '',
        stderr: err && err.message ? err.message : String(err),
        durationMs: Math.max(1, Math.round(performance.now() - started)),
      },
    });
  }
};
`;

class PyodideRunnerService {
  private worker: Worker | null = null;
  private blobUrl: string | null = null;
  private status: PyodideStatus = 'idle';
  private statusListeners = new Set<(status: PyodideStatus) => void>();
  private pending: {
    id: number;
    resolve: (res: PyodideRunOutput) => void;
    timer: ReturnType<typeof setTimeout>;
  } | null = null;
  private nextId = 1;

  private setStatus(next: PyodideStatus) {
    this.status = next;
    for (const listener of this.statusListeners) {
      listener(next);
    }
  }

  getStatus(): PyodideStatus {
    return this.status;
  }

  subscribeStatus(listener: (status: PyodideStatus) => void): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;

    if (!this.blobUrl) {
      const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
      this.blobUrl = URL.createObjectURL(blob);
    }

    const worker = new Worker(this.blobUrl);
    worker.onmessage = (event: MessageEvent) => {
      const data = event.data as
        | { type: 'status'; status: PyodideStatus }
        | { type: 'result'; id: number; result: PyodideRunOutput }
        | undefined;

      if (!data) return;

      if (data.type === 'status') {
        this.setStatus(data.status);
        return;
      }

      if (data.type === 'result' && this.pending && data.id === this.pending.id) {
        const active = this.pending;
        this.pending = null;
        clearTimeout(active.timer);
        active.resolve(data.result);
      }
    };

    worker.onerror = (err) => {
      this.setStatus('error');
      if (this.pending) {
        const active = this.pending;
        this.pending = null;
        clearTimeout(active.timer);
        active.resolve({
          ok: false,
          stdout: '',
          stderr: err.message || 'Pyodide worker failed to initialize.',
          durationMs: 0,
        });
      }
    };

    this.worker = worker;
    return worker;
  }

  private resetWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.setStatus('idle');
  }

  warmup(): void {
    if (typeof Worker === 'undefined') return;
    if (this.status === 'idle') {
      const worker = this.ensureWorker();
      worker.postMessage({ type: 'warmup' });
    }
  }

  run(code: string, verifyCode?: string): Promise<PyodideRunOutput> {
    if (typeof Worker === 'undefined') {
      return Promise.resolve({
        ok: false,
        stdout: '',
        stderr: 'Web Workers are unavailable in this environment.',
        durationMs: 0,
      });
    }

    if (this.pending) {
      clearTimeout(this.pending.timer);
      this.pending.resolve({
        ok: false,
        stdout: '',
        stderr: 'Previous run cancelled by new execution request.',
        durationMs: 0,
      });
      this.pending = null;
      this.resetWorker();
    }

    const worker = this.ensureWorker();
    const id = this.nextId++;

    return new Promise<PyodideRunOutput>((resolve) => {
      const timer = setTimeout(() => {
        if (this.pending && this.pending.id === id) {
          this.pending = null;
          this.resetWorker();
          resolve({
            ok: false,
            stdout: '',
            stderr:
              'Execution timed out after 10 seconds (infinite-loop protection triggered).',
            durationMs: EXECUTION_TIMEOUT_MS,
            timedOut: true,
          });
        }
      }, EXECUTION_TIMEOUT_MS);

      this.pending = { id, resolve, timer };
      worker.postMessage({ type: 'run', id, code, verifyCode });
    });
  }
}

export const pyodideRunner = new PyodideRunnerService();

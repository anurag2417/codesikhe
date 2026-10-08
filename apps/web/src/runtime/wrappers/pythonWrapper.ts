/**
 * Wraps user Python code so that:
 *   - `input()` reads from a provided stdin string
 *   - `print()` writes to a captured buffer (capped at MAX_OUTPUT_BYTES)
 *
 * The wrapper is prepended to the user's source. It defines `__run_user_code__()`
 * which the worker calls.
 *
 * We avoid sys.settrace and other instrumentation — only stdin/stdout are
 * replaced. This makes `input()` work without SharedArrayBuffer, so no
 * special CORS headers are needed.
 */
export function buildPythonWrapper(userCode: string, stdin: string): string {
    // Escape the stdin for embedding as a Python string literal.
    const stdinLiteral = JSON.stringify(stdin);

    return `
import sys, io, traceback

# --- CodeSikhe wrapper begin ---
__CODESIKHE_STDIN__ = ${stdinLiteral}
__CODESIKHE_MAX_OUTPUT__ = 1024 * 1024

class __CappedWriter(io.StringIO):
    def __init__(self, max_bytes):
        super().__init__()
        self._max = max_bytes
        self._overflow = False
    def write(self, s):
        if self._overflow:
            return len(s)
        cur = self.tell()
        if cur + len(s) > self._max:
            allowed = self._max - cur
            if allowed > 0:
                super().write(s[:allowed])
            self._overflow = True
            raise RuntimeError("__CODESIKHE_OUTPUT_LIMIT__")
        return super().write(s)

__codesikhe_stdout = __CappedWriter(__CODESIKHE_MAX_OUTPUT__)
__codesikhe_stderr = io.StringIO()
sys.stdin = io.StringIO(__CODESIKHE_STDIN__)
sys.stdout = __codesikhe_stdout
sys.stderr = __codesikhe_stderr

def __run_user_code__():
    try:
        exec(compile(__USER_CODE__, "<codesikhe>", "exec"), {"__name__": "__main__"})
        return ("ok", __codesikhe_stdout.getvalue(), __codesikhe_stderr.getvalue())
    except SyntaxError as e:
        return ("syntax_error", "", "SyntaxError: " + str(e))
    except RuntimeError as e:
        if "__CODESIKHE_OUTPUT_LIMIT__" in str(e):
            return ("output_limit", __codesikhe_stdout.getvalue(), "")
        return ("runtime_error", __codesikhe_stdout.getvalue(), traceback.format_exc())
    except BaseException:
        return ("runtime_error", __codesikhe_stdout.getvalue(), traceback.format_exc())

__USER_CODE__ = ${JSON.stringify(userCode)}
# --- CodeSikhe wrapper end ---
`.trim();
}

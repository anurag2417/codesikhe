/**
 * Ruby wrapper. Provides stdin via StringIO, caps stdout, and returns the
 * result as a JSON string.
 *
 * User source and stdin are Base64-encoded to avoid Ruby's string
 * interpolation (which would try to expand `#{...}` in user code) and
 * escaping headaches.
 */
export function buildRubyWrapper(userCode: string, stdin: string): string {
    const stdinB64 = base64Utf8(stdin);
    const userCodeB64 = base64Utf8(userCode);

    return `
require 'stringio'
require 'json'
require 'base64'

# --- CodeSikhe wrapper begin ---
CODESIKHE_STDIN_B64 = '${stdinB64}'
CODESIKHE_USER_SOURCE_B64 = '${userCodeB64}'
CODESIKHE_MAX_OUTPUT = 1024 * 1024

class CodesikheCappedWriter < StringIO
  def initialize(max_bytes)
    super()
    @max = max_bytes
    @overflow = false
  end
  def write(s)
    return s.bytesize if @overflow
    cur = self.tell
    if cur + s.bytesize > @max
      allowed = @max - cur
      super(s.byteslice(0, allowed)) if allowed > 0
      @overflow = true
      raise "__CODESIKHE_OUTPUT_LIMIT__"
    end
    super(s)
  end
end

$codesikhe_stdout = CodesikheCappedWriter.new(CODESIKHE_MAX_OUTPUT)
$codesikhe_stderr = StringIO.new
$stdin = StringIO.new(Base64.decode64(CODESIKHE_STDIN_B64).force_encoding('UTF-8'))
$stdout = $codesikhe_stdout
$stderr = $codesikhe_stderr

$codesikhe_user_source = Base64.decode64(CODESIKHE_USER_SOURCE_B64).force_encoding('UTF-8')

def __codesikhe_run_user_code__
  begin
    TOPLEVEL_BINDING.eval($codesikhe_user_source, "<codesikhe>", 1)
    payload = {
      status: "ok",
      stdout: $codesikhe_stdout.string,
      stderr: $codesikhe_stderr.string
    }
  rescue SyntaxError => e
    payload = { status: "syntax_error", stdout: "", stderr: "SyntaxError: " + e.message }
  rescue ScriptError => e
    payload = { status: "syntax_error", stdout: "", stderr: "SyntaxError: " + e.message }
  rescue => e
    if e.message == "__CODESIKHE_OUTPUT_LIMIT__"
      payload = { status: "output_limit", stdout: $codesikhe_stdout.string, stderr: "" }
    else
      payload = {
        status: "runtime_error",
        stdout: $codesikhe_stdout.string,
        stderr: e.class.to_s + ": " + e.message
      }
    end
  end

  $stdin = STDIN
  $stdout = STDOUT
  $stderr = STDERR

  payload.to_json
end
# --- CodeSikhe wrapper end ---
`.trim();
}

/**
 * UTF-8-safe Base64 encoder that works in browsers and in test environments.
 * Uses TextEncoder for the byte conversion so multi-byte characters survive.
 */
function base64Utf8(s: string): string {
    const bytes = new TextEncoder().encode(s);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]!);
    }
    return btoa(binary);
}

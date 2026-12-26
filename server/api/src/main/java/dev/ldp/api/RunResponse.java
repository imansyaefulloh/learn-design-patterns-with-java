package dev.ldp.api;

/** The outcome of a run. {@code exitCode} is null when the run was killed. */
record RunResponse(
    Status status,
    String stdout,
    String stderr,
    Integer exitCode,
    long durationMs,
    boolean truncated) {

    enum Status {
        SUCCESS,
        COMPILE_ERROR,
        RUNTIME_ERROR,
        TIMEOUT,
        MEMORY_LIMIT
    }
}

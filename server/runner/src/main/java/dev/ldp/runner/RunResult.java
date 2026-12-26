package dev.ldp.runner;

/** The outcome of one run. {@code exitCode} is null when the run was killed. */
record RunResult(
    RunStatus status,
    String stdout,
    String stderr,
    Integer exitCode,
    long durationMs,
    boolean truncated) {
}

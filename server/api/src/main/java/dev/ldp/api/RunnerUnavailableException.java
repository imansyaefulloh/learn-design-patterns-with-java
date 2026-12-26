package dev.ldp.api;

/** The runner can't take this run right now. */
class RunnerUnavailableException extends RuntimeException {

    RunnerUnavailableException(String message) {
        super(message);
    }
}

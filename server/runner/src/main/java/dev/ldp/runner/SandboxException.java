package dev.ldp.runner;

/** The sandbox itself failed, as opposed to the learner's code. */
class SandboxException extends RuntimeException {

    SandboxException(String message) {
        super(message);
    }

    SandboxException(String message, Throwable cause) {
        super(message, cause);
    }
}

package dev.ldp.api;

/** The submission contains too much code. */
class SubmissionTooLargeException extends RuntimeException {

    SubmissionTooLargeException() {
        super("Your code is larger than 64 KB in total");
    }
}

package dev.ldp.api;

/** The submission breaks an input rule. The message is shown to the learner. */
class InvalidSubmissionException extends RuntimeException {

    InvalidSubmissionException(String message) {
        super(message);
    }
}

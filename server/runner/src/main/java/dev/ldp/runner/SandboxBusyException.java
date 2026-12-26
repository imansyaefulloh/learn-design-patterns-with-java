package dev.ldp.runner;

/** Every sandbox slot is taken. */
class SandboxBusyException extends SandboxException {

    SandboxBusyException() {
        super("All sandboxes are busy");
    }
}

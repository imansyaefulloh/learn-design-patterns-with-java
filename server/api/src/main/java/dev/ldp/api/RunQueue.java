package dev.ldp.api;

import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.function.Supplier;
import org.springframework.stereotype.Component;

/** Limits how many runs reach the runner at once, and how many may wait their turn. */
@Component
class RunQueue {

    private static final String BUSY = "The server is busy. Try again in a moment.";

    private final int capacity;
    private final Semaphore admission;
    private final Semaphore slots;
    private final long maxWaitMs;

    RunQueue(QueueProperties settings) {
        this.capacity = settings.maxConcurrent() + settings.maxWaiting();
        this.admission = new Semaphore(capacity);
        this.slots = new Semaphore(settings.maxConcurrent(), true);
        this.maxWaitMs = settings.maxWait().toMillis();
    }

    <T> T run(Supplier<T> task) {
        if (!admission.tryAcquire()) {
            throw new RunnerUnavailableException(BUSY);
        }
        try {
            if (!slots.tryAcquire(maxWaitMs, TimeUnit.MILLISECONDS)) {
                throw new RunnerUnavailableException(BUSY);
            }
            try {
                return task.get();
            } finally {
                slots.release();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new RunnerUnavailableException(BUSY);
        } finally {
            admission.release();
        }
    }

    /** Runs that are active or waiting. */
    int admitted() {
        return capacity - admission.availablePermits();
    }
}

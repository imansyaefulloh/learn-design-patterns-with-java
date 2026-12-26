package dev.ldp.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
class RunQueueTest {

    private final ExecutorService threads = Executors.newCachedThreadPool();

    @AfterEach
    void stopThreads() {
        threads.shutdownNow();
    }

    @Test
    void runsTwoAtOnceLetsTenWaitAndRefusesTheThirteenth() throws Exception {
        RunQueue queue = new RunQueue(new QueueProperties(2, 10, Duration.ofSeconds(5)));
        CountDownLatch release = new CountDownLatch(1);
        AtomicInteger active = new AtomicInteger();
        AtomicInteger mostActive = new AtomicInteger();
        List<Future<String>> accepted = IntStream.range(0, 12).mapToObj(i -> threads.submit(() -> queue.run(() -> {
            mostActive.accumulateAndGet(active.incrementAndGet(), Math::max);
            await(release);
            active.decrementAndGet();
            return "done";
        }))).toList();
        while (queue.admitted() < 12) {
            Thread.sleep(5);
        }

        assertThatExceptionOfType(RunnerUnavailableException.class)
            .isThrownBy(() -> queue.run(() -> "too many"))
            .withMessageContaining("busy");

        release.countDown();
        for (Future<String> run : accepted) {
            assertThat(run.get()).isEqualTo("done");
        }
        assertThat(mostActive.get()).isEqualTo(2);
    }

    @Test
    void givesUpAfterWaitingTooLong() {
        RunQueue queue = new RunQueue(new QueueProperties(1, 10, Duration.ofMillis(50)));
        CountDownLatch release = new CountDownLatch(1);
        CountDownLatch started = new CountDownLatch(1);
        threads.submit(() -> queue.run(() -> {
            started.countDown();
            await(release);
            return null;
        }));
        await(started);

        assertThatExceptionOfType(RunnerUnavailableException.class).isThrownBy(() -> queue.run(() -> "late"));

        release.countDown();
    }

    @Test
    void freesTheSlotWhenARunFails() {
        RunQueue queue = new RunQueue(new QueueProperties(1, 0, Duration.ofMillis(50)));

        assertThatIllegalStateException().isThrownBy(() -> queue.run(() -> {
            throw new IllegalStateException("boom");
        }));

        assertThat(queue.<String>run(() -> "next")).isEqualTo("next");
        assertThat(queue.admitted()).isZero();
    }

    private static void await(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}

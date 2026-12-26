package dev.ldp.runner;

import static dev.ldp.runner.SandboxRunnerIT.main;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.parallel.Isolated;

/** Runs alone, because it checks that no sandbox container is left on the machine. */
@Isolated
class RunLimitsIT {

    private static final String SLEEP = "System.out.println(\"started\"); Thread.sleep(60_000);";

    @Test
    void stopsAProgramThatRunsTooLongAndKeepsItsOutput() {
        SandboxRunner runner = new SandboxRunner(TestSettings.withTimeout(Duration.ofSeconds(4)));

        RunResult result = runner.run(main("System.out.println(\"started\"); while (true) { }"));

        assertThat(result.status()).isEqualTo(RunStatus.TIMEOUT);
        assertThat(result.exitCode()).isNull();
        assertThat(result.stdout()).isEqualTo("started\n");
        assertThat(result.durationMs()).isBetween(4_000L, 7_000L);
        assertThat(sandboxContainers()).isEmpty();
    }

    @Test
    void reportsRunningOutOfMemory() {
        RunResult result = new SandboxRunner(TestSettings.defaults()).run(main(
            "var blocks = new java.util.ArrayList<byte[]>(); while (true) blocks.add(new byte[10_000_000]);"));

        assertThat(result.status()).isEqualTo(RunStatus.MEMORY_LIMIT);
        assertThat(result.exitCode()).isNull();
        assertThat(sandboxContainers()).isEmpty();
    }

    @Test
    void cutsLongOutputButLetsTheProgramFinish() {
        RunResult result = new SandboxRunner(TestSettings.defaults())
            .run(main("System.out.print(\"x\".repeat(200_000));"));

        assertThat(result.status()).isEqualTo(RunStatus.SUCCESS);
        assertThat(result.truncated()).isTrue();
        assertThat(result.stdout().length() + result.stderr().length()).isLessThanOrEqualTo(64 * 1024);
    }

    @Test
    void refusesMoreRunsThanTheLimitAndRecoversAfterwards() {
        SandboxRunner runner = new SandboxRunner(TestSettings.withTimeout(Duration.ofSeconds(5)));
        List<CompletableFuture<RunResult>> active = List.of(
            CompletableFuture.supplyAsync(() -> runner.run(main(SLEEP))),
            CompletableFuture.supplyAsync(() -> runner.run(main(SLEEP))));
        waitForContainers(2);

        assertThatExceptionOfType(SandboxBusyException.class).isThrownBy(() -> runner.run(main("")));

        assertThat(active).allSatisfy(run -> assertThat(run.join().status()).isEqualTo(RunStatus.TIMEOUT));
        assertThat(runner.run(main("")).status()).isEqualTo(RunStatus.SUCCESS);
    }

    @Test
    void removesLeftoverContainersAtStartup() {
        Docker.run(List.of("docker", "run", "--detach", "--rm", "--label", SandboxCommand.LABEL,
            "--entrypoint", "sleep", "ldp-sandbox:local", "60"));
        assertThat(sandboxContainers()).hasSize(1);

        new SandboxCleaner().removeLeftovers();

        assertThat(sandboxContainers()).isEmpty();
    }

    private static List<String> sandboxContainers() {
        return Docker.run(List.of("docker", "ps", "--all", "--quiet", "--filter", "label=" + SandboxCommand.LABEL))
            .lines().toList();
    }

    private static void waitForContainers(int count) {
        long deadline = System.nanoTime() + Duration.ofSeconds(4).toNanos();
        while (sandboxContainers().size() < count && System.nanoTime() < deadline) {
            Thread.onSpinWait();
        }
        assertThat(sandboxContainers()).hasSize(count);
    }
}

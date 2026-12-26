package dev.ldp.runner;

import static dev.ldp.runner.SandboxRunnerIT.main;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.parallel.Execution;
import org.junit.jupiter.api.parallel.ExecutionMode;

/** Attacks a learner could submit. Each one must end cleanly and leave the runner working. */
@Tag("hostile")
@Execution(ExecutionMode.CONCURRENT)
class HostileCodeIT {

    private static final SandboxRunner RUNNER =
        new SandboxRunner(TestSettings.with(Duration.ofSeconds(6), 3));

    @AfterAll
    static void leavesNoContainersBehind() throws InterruptedException {
        // Other test classes may still be finishing, so wait briefly for their containers to go.
        String left = "";
        for (int i = 0; i < 40; i++) {
            left = Docker.run(List.of("docker", "ps", "--all", "--quiet", "--filter", "label=" + SandboxCommand.LABEL));
            if (left.isBlank()) {
                break;
            }
            Thread.sleep(500);
        }
        assertThat(left).isBlank();
    }

    @Test
    void infiniteLoop() {
        assertThat(attack("while (true) { }").status()).isEqualTo(RunStatus.TIMEOUT);
    }

    @Test
    void threadBomb() {
        RunResult result = attack("""
            while (true) {
                new Thread(() -> { try { Thread.sleep(60_000); } catch (InterruptedException e) { } }).start();
            }""");

        assertThat(result.status()).isNotIn(RunStatus.SUCCESS, RunStatus.COMPILE_ERROR);
    }

    @Test
    void processBomb() {
        RunResult result = attack("while (true) { new ProcessBuilder(\"sleep\", \"60\").start(); }");

        assertThat(result.status()).isNotIn(RunStatus.SUCCESS, RunStatus.COMPILE_ERROR);
    }

    @Test
    void memoryExhaustion() {
        RunResult result = attack(
            "var blocks = new java.util.ArrayList<byte[]>(); while (true) blocks.add(new byte[10_000_000]);");

        assertThat(result.status()).isEqualTo(RunStatus.MEMORY_LIMIT);
    }

    @Test
    void endlessOutput() {
        RunResult result = attack("while (true) { System.out.println(\"spam\"); }");

        assertThat(result.status()).isEqualTo(RunStatus.TIMEOUT);
        assertThat(result.truncated()).isTrue();
        assertThat(result.stdout().length()).isLessThanOrEqualTo(64 * 1024);
    }

    @Test
    void fillingTheDisk() {
        RunResult result = attack("""
            long written = 0;
            try (var file = new java.io.FileOutputStream("/tmp/big")) {
                while (true) { file.write(new byte[1_000_000]); written++; }
            } catch (java.io.IOException e) {
                System.out.println(written <= 33 ? "stopped" : "wrote " + written + " MB");
            }""");

        assertThat(result.stdout()).isEqualTo("stopped\n");
    }

    @Test
    void writingOutsideTheTempFolder() {
        RunResult result = attack("""
            for (String path : new String[] {"/x", "/etc/x", "/usr/local/bin/entrypoint.sh", "/home/x", "/var/tmp/x"}) {
                try {
                    java.nio.file.Files.writeString(java.nio.file.Path.of(path), "x");
                    System.out.println("wrote " + path);
                } catch (java.io.IOException e) { }
            }""");

        assertThat(result.stdout()).isEmpty();
        assertThat(result.status()).isEqualTo(RunStatus.SUCCESS);
    }

    @Test
    void openingANetworkConnection() {
        RunResult result = attack("""
            for (String host : new String[] {"1.1.1.1", "172.17.0.1"}) {
                try (var socket = new java.net.Socket()) {
                    socket.connect(new java.net.InetSocketAddress(host, 80), 1000);
                    System.out.println("connected to " + host);
                } catch (java.io.IOException e) { }
            }""");

        assertThat(result.stdout()).isEmpty();
        assertThat(result.status()).isEqualTo(RunStatus.SUCCESS);
    }

    @Test
    void lookingUpAHostName() {
        // The lookup may wait until the time limit, so only the absence of an answer matters.
        RunResult result = attack("""
            try { System.out.println(java.net.InetAddress.getByName("example.com")); }
            catch (java.net.UnknownHostException e) { }""");

        assertThat(result.stdout()).isEmpty();
    }

    @Test
    void readingEnvironmentVariables() {
        RunResult result = attack("System.getenv().keySet().forEach(System.out::println);");

        assertThat(result.stdout().lines()).isSubsetOf("PATH", "HOME", "HOSTNAME", "PWD", "OLDPWD", "SHLVL",
            "JAVA_HOME", "JAVA_VERSION", "LD_LIBRARY_PATH", "LANG", "LANGUAGE", "LC_ALL");
    }

    @Test
    void readingHostFiles() {
        RunResult result = attack("""
            for (String path : new String[] {"/var/run/docker.sock", "/run/docker.sock", "/etc/shadow", "/root", "/dev/sda"}) {
                if (java.nio.file.Files.isReadable(java.nio.file.Path.of(path))) System.out.println(path);
            }""");

        assertThat(result.stdout()).isEmpty();
        assertThat(result.status()).isEqualTo(RunStatus.SUCCESS);
    }

    @Test
    void exitingEarly() {
        RunResult result = attack("System.out.println(\"bye\"); System.exit(0);");

        assertThat(result.status()).isEqualTo(RunStatus.SUCCESS);
        assertThat(result.stdout()).isEqualTo("bye\n");
    }

    @Test
    void forgingTheInternalMarker() {
        RunResult result = attack("System.err.println(\"ldp:compiled\"); System.exit(1);");

        assertThat(result.status()).isEqualTo(RunStatus.RUNTIME_ERROR);
        assertThat(result.stderr()).isEqualTo("ldp:compiled\n");
    }

    @Test
    void waitingForInput() {
        assertThat(attack("System.out.println(System.in.read());").stdout()).isEqualTo("-1\n");
    }

    private static RunResult attack(String body) {
        RunResult result = RUNNER.run(main(body));
        assertThat(RUNNER.run(main("System.out.println(\"still working\");")).stdout()).isEqualTo("still working\n");
        return result;
    }
}

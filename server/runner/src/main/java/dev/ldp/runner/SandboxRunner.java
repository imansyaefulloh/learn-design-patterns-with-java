package dev.ldp.runner;

import java.io.IOException;
import java.io.OutputStream;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Runs one submission in a new container and removes it afterwards. */
@Component
class SandboxRunner {

    private static final Logger log = LoggerFactory.getLogger(SandboxRunner.class);

    /** Written by the sandbox entry script once compilation has succeeded. */
    private static final String COMPILED_MARKER = "ldp:compiled\n";

    /** Printed by the JVM because of -XX:+ExitOnOutOfMemoryError, which exits with code 3. */
    private static final String OUT_OF_MEMORY = "Terminating due to java.lang.OutOfMemoryError";

    private final SandboxProperties settings;
    private final Semaphore slots;
    private final ExecutorService io = Executors.newCachedThreadPool(Thread.ofPlatform().daemon().factory());

    SandboxRunner(SandboxProperties settings) {
        this.settings = settings;
        this.slots = new Semaphore(settings.maxConcurrent());
    }

    RunResult run(List<SourceFile> files) {
        if (!slots.tryAcquire()) {
            throw new SandboxBusyException();
        }
        try {
            return runInContainer(files);
        } catch (IOException e) {
            throw new SandboxException("Could not start the sandbox", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new SandboxException("Interrupted while running the sandbox", e);
        } finally {
            slots.release();
        }
    }

    private RunResult runInContainer(List<SourceFile> files) throws IOException, InterruptedException {
        long start = System.nanoTime();
        String containerName = "ldp-run-" + UUID.randomUUID();
        Process process = new ProcessBuilder(SandboxCommand.run(settings, containerName)).start();
        try {
            OutputCollector output = new OutputCollector((int) settings.maxOutput().toBytes());
            Future<String> stdout = io.submit(() -> output.collect(process.getInputStream()));
            Future<String> stderr = io.submit(() -> output.collect(process.getErrorStream()));
            io.submit(() -> send(TarArchive.of(files), process));

            boolean finished = process.waitFor(settings.timeout().toMillis(), TimeUnit.MILLISECONDS);
            long durationMs = (System.nanoTime() - start) / 1_000_000;
            if (!finished) {
                stop(process, containerName);
            }
            return toResult(finished, process, textOf(stdout), textOf(stderr), durationMs, output.truncated());
        } finally {
            if (process.isAlive()) {
                stop(process, containerName);
            }
        }
    }

    private static RunResult toResult(boolean finished, Process process, String stdout, String stderr,
                                      long durationMs, boolean truncated) {
        boolean compiled = stderr.startsWith(COMPILED_MARKER);
        String errors = compiled ? stderr.substring(COMPILED_MARKER.length()) : stderr;
        if (!finished) {
            return new RunResult(RunStatus.TIMEOUT, stdout, errors, null, durationMs, truncated);
        }
        int exitCode = process.exitValue();
        if (exitCode == 137 || (compiled && exitCode == 3 && stdout.contains(OUT_OF_MEMORY))) {
            return new RunResult(RunStatus.MEMORY_LIMIT, stdout, errors, null, durationMs, truncated);
        }
        if (!compiled && isSandboxFailure(exitCode)) {
            throw new SandboxException("The sandbox failed with exit code " + exitCode + ": " + stderr);
        }
        RunStatus status = !compiled ? RunStatus.COMPILE_ERROR
            : exitCode == 0 ? RunStatus.SUCCESS
            : RunStatus.RUNTIME_ERROR;
        return new RunResult(status, stdout, errors, exitCode, durationMs, truncated);
    }

    /** Removes the container first, because ending the Docker client alone would leave it running. */
    private static void stop(Process process, String containerName) throws InterruptedException {
        try {
            Docker.run(List.of("docker", "rm", "--force", containerName));
        } catch (SandboxException e) {
            log.warn("Could not remove sandbox {}: {}", containerName, e.getMessage());
        }
        if (!process.waitFor(2, TimeUnit.SECONDS)) {
            process.destroyForcibly();
        }
    }

    private static void send(byte[] archive, Process process) {
        try (OutputStream input = process.getOutputStream()) {
            input.write(archive);
        } catch (IOException e) {
            // The container ended before reading everything. Its exit code explains why.
        }
    }

    private static String textOf(Future<String> output) throws InterruptedException {
        try {
            return output.get(5, TimeUnit.SECONDS);
        } catch (ExecutionException | TimeoutException e) {
            throw new SandboxException("Could not read the sandbox output", e);
        }
    }

    /** 125 to 127 come from Docker, 70 from the entry script, and 0 without the marker is never valid. */
    private static boolean isSandboxFailure(int exitCode) {
        return exitCode == 0 || exitCode == 70 || (exitCode >= 125 && exitCode <= 127);
    }
}

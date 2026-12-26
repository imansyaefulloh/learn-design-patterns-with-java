package dev.ldp.runner;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import org.springframework.stereotype.Component;

/** Runs one submission in a new container and removes it afterwards. */
@Component
class SandboxRunner {

    /** Written by the sandbox entry script once compilation has succeeded. */
    private static final String COMPILED_MARKER = "ldp:compiled\n";

    private final SandboxProperties settings;

    SandboxRunner(SandboxProperties settings) {
        this.settings = settings;
    }

    RunResult run(List<SourceFile> files) {
        long start = System.nanoTime();
        String containerName = "ldp-run-" + UUID.randomUUID();
        try {
            Process process = new ProcessBuilder(SandboxCommand.run(settings, containerName)).start();
            CompletableFuture<String> stdout = CompletableFuture.supplyAsync(() -> read(process.getInputStream()));
            CompletableFuture<String> stderr = CompletableFuture.supplyAsync(() -> read(process.getErrorStream()));
            try (OutputStream input = process.getOutputStream()) {
                input.write(TarArchive.of(files));
            }
            int exitCode = process.waitFor();
            long durationMs = (System.nanoTime() - start) / 1_000_000;
            return toResult(exitCode, stdout.join(), stderr.join(), durationMs);
        } catch (IOException e) {
            throw new SandboxException("Could not start the sandbox", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new SandboxException("Interrupted while running the sandbox", e);
        }
    }

    private static RunResult toResult(int exitCode, String stdout, String stderr, long durationMs) {
        boolean compiled = stderr.startsWith(COMPILED_MARKER);
        if (!compiled && isSandboxFailure(exitCode)) {
            throw new SandboxException("The sandbox failed with exit code " + exitCode + ": " + stderr);
        }
        RunStatus status = !compiled ? RunStatus.COMPILE_ERROR
            : exitCode == 0 ? RunStatus.SUCCESS
            : RunStatus.RUNTIME_ERROR;
        String visibleErrors = compiled ? stderr.substring(COMPILED_MARKER.length()) : stderr;
        return new RunResult(status, stdout, visibleErrors, exitCode, durationMs, false);
    }

    /** 125 to 127 come from Docker, 70 from the entry script, and 0 without the marker is never valid. */
    private static boolean isSandboxFailure(int exitCode) {
        return exitCode == 0 || exitCode == 70 || (exitCode >= 125 && exitCode <= 127);
    }

    private static String read(InputStream stream) {
        try (stream) {
            return new String(stream.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}

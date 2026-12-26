package dev.ldp.runner;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.TimeUnit;

/** Runs short Docker housekeeping commands. */
final class Docker {

    private static final int TIMEOUT_SECONDS = 10;

    private Docker() {
    }

    /** Returns the command's output, or throws if it fails or takes too long. */
    static String run(List<String> command) {
        try {
            Process process = new ProcessBuilder(command).redirectErrorStream(true).start();
            process.getOutputStream().close();
            if (!process.waitFor(TIMEOUT_SECONDS, TimeUnit.SECONDS)) {
                process.destroyForcibly();
                throw new SandboxException("Docker did not respond in time");
            }
            String output = new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            if (process.exitValue() != 0) {
                throw new SandboxException("Docker command failed: " + output.strip());
            }
            return output;
        } catch (IOException e) {
            throw new SandboxException("Could not run Docker", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new SandboxException("Interrupted while waiting for Docker", e);
        }
    }
}

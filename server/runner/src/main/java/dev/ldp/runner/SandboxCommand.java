package dev.ldp.runner;

import java.util.List;

/** Docker commands for sandbox containers. Built only from settings, never from request data. */
final class SandboxCommand {

    static final String LABEL = "ldp.sandbox";

    private SandboxCommand() {
    }

    static List<String> run(SandboxProperties settings, String containerName) {
        return List.of(
            "docker", "run", "--rm", "--interactive",
            "--name", containerName,
            "--label", LABEL,
            "--pull", "never",
            "--runtime", settings.runtime(),
            // Otherwise Docker also writes all learner output to the host's disk.
            "--log-driver", "none",
            "--network", "none",
            "--read-only",
            "--tmpfs", "/tmp:rw,noexec,nosuid,nodev,size=" + settings.tempSize() + ",mode=1777",
            "--memory", settings.memory(),
            "--memory-swap", settings.memory(),
            "--cpus", settings.cpus(),
            "--pids-limit", String.valueOf(settings.pidsLimit()),
            "--cap-drop", "ALL",
            "--security-opt", "no-new-privileges",
            settings.image());
    }
}

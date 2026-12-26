package dev.ldp.runner;

import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/** Removes sandboxes left behind if the runner was stopped in the middle of a run. */
@Component
class SandboxCleaner {

    private static final Logger log = LoggerFactory.getLogger(SandboxCleaner.class);

    @EventListener(ApplicationReadyEvent.class)
    void removeLeftovers() {
        try {
            List<String> ids = Docker.run(List.of("docker", "ps", "--all", "--quiet",
                "--filter", "label=" + SandboxCommand.LABEL)).lines().toList();
            if (ids.isEmpty()) {
                return;
            }
            List<String> remove = new ArrayList<>(List.of("docker", "rm", "--force"));
            remove.addAll(ids);
            Docker.run(remove);
            log.info("Removed {} leftover sandbox containers", ids.size());
        } catch (SandboxException e) {
            log.warn("Could not remove leftover sandboxes: {}", e.getMessage());
        }
    }
}

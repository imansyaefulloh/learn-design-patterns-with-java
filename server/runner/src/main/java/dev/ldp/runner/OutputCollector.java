package dev.ldp.runner;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

/** Collects a run's stdout and stderr, which share one size limit. */
class OutputCollector {

    private int remaining;
    private boolean truncated;

    OutputCollector(int limitInBytes) {
        this.remaining = limitInBytes;
    }

    /** Reads to the end even past the limit, so the program is never blocked on a full pipe. */
    String collect(InputStream stream) {
        ByteArrayOutputStream kept = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        boolean cut = false;
        try (stream) {
            int read;
            while ((read = stream.read(buffer)) != -1) {
                int allowed = take(read);
                kept.write(buffer, 0, allowed);
                cut |= allowed < read;
            }
        } catch (IOException e) {
            // The stream closes abruptly when a container is killed. Keep what arrived before that.
        }
        String text = kept.toString(StandardCharsets.UTF_8);
        return cut && text.endsWith("\uFFFD") ? text.substring(0, text.length() - 1) : text;
    }

    private synchronized int take(int wanted) {
        int allowed = Math.min(wanted, remaining);
        remaining -= allowed;
        truncated |= allowed < wanted;
        return allowed;
    }

    synchronized boolean truncated() {
        return truncated;
    }
}

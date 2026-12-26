package dev.ldp.api;

import java.io.IOException;
import java.io.Reader;
import java.io.Writer;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.Properties;
import java.util.TreeMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** How often each lesson was finished. Only totals, kept in one small file. */
@Component
class LessonCounts {

    private static final Logger log = LoggerFactory.getLogger(LessonCounts.class);

    private final Path file;
    private final Map<String, Long> counts = new TreeMap<>();

    LessonCounts(CountProperties settings) {
        this.file = settings.folder().resolve("lesson-counts.properties");
        load();
    }

    synchronized void add(String slug) {
        counts.merge(slug, 1L, Long::sum);
        save();
    }

    synchronized Map<String, Long> all() {
        return Map.copyOf(counts);
    }

    private void load() {
        if (!Files.exists(file)) {
            return;
        }
        Properties saved = new Properties();
        try (Reader reader = Files.newBufferedReader(file)) {
            saved.load(reader);
        } catch (IOException e) {
            log.error("Could not read the lesson totals", e);
            return;
        }
        for (String slug : saved.stringPropertyNames()) {
            try {
                counts.put(slug, Long.parseLong(saved.getProperty(slug)));
            } catch (NumberFormatException e) {
                log.warn("Ignoring a damaged total for {}", slug);
            }
        }
    }

    /** Writes a new file and swaps it in, so a crash never leaves half a file. */
    private void save() {
        Properties saved = new Properties();
        counts.forEach((slug, count) -> saved.setProperty(slug, count.toString()));
        try {
            Files.createDirectories(file.getParent());
            Path next = file.resolveSibling("lesson-counts.tmp");
            try (Writer writer = Files.newBufferedWriter(next)) {
                saved.store(writer, null);
            }
            Files.move(next, file, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } catch (IOException e) {
            log.error("Could not save the lesson totals", e);
        }
    }
}

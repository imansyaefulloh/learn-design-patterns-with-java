package dev.ldp.api;

import java.util.Map;
import java.util.Set;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Counts finished lessons, without knowing who finished them. */
@RestController
@RequestMapping("/api/lessons")
class LessonController {

    /** The same addresses as in web/src/features/lesson/patterns.ts. */
    private static final Set<String> SLUGS = Set.of(
        "factory-method", "abstract-factory", "builder", "prototype", "singleton",
        "adapter", "bridge", "composite", "decorator", "facade", "flyweight", "proxy",
        "strategy", "observer", "state", "template-method", "command", "chain-of-responsibility",
        "iterator", "mediator", "memento", "visitor");

    private final LessonCounts counts;

    LessonController(LessonCounts counts) {
        this.counts = counts;
    }

    record Totals(long total, Map<String, Long> lessons) {
    }

    @PostMapping("/{slug}/done")
    ResponseEntity<Void> done(@PathVariable String slug) {
        if (!SLUGS.contains(slug)) {
            return ResponseEntity.notFound().build();
        }
        counts.add(slug);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/done")
    Totals totals() {
        Map<String, Long> lessons = counts.all();
        return new Totals(lessons.values().stream().mapToLong(Long::longValue).sum(), lessons);
    }
}

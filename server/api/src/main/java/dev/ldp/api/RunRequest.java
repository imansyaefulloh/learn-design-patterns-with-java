package dev.ldp.api;

import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/** The learner's files, as sent by the browser. */
record RunRequest(List<SourceFile> files) {

    private static final int MAX_FILES = 20;
    private static final int MAX_BYTES = 64 * 1024;
    private static final Pattern NAME = Pattern.compile("[A-Z][A-Za-z0-9_]{0,94}\\.java");

    record SourceFile(String name, String content) {
    }

    /** Error messages never include submitted values, because they may end up in logs. */
    void validate() {
        if (files == null || files.isEmpty()) {
            throw new InvalidSubmissionException("Main.java is missing");
        }
        if (files.size() > MAX_FILES) {
            throw new InvalidSubmissionException("A run can have at most " + MAX_FILES + " files");
        }
        Set<String> names = new HashSet<>();
        long bytes = 0;
        for (SourceFile file : files) {
            if (file == null || file.name() == null || !NAME.matcher(file.name()).matches()) {
                throw new InvalidSubmissionException("Every file name must look like Order.java");
            }
            if (file.content() == null) {
                throw new InvalidSubmissionException("Every file needs content");
            }
            // Names that differ only in case would produce clashing class files on some systems.
            if (!names.add(file.name().toLowerCase(Locale.ROOT))) {
                throw new InvalidSubmissionException("A file name is used more than once");
            }
            bytes += file.content().getBytes(StandardCharsets.UTF_8).length;
        }
        if (files.stream().noneMatch(file -> file.name().equals("Main.java"))) {
            throw new InvalidSubmissionException("Main.java is missing");
        }
        if (bytes > MAX_BYTES) {
            throw new SubmissionTooLargeException();
        }
    }
}

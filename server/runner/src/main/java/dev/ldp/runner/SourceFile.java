package dev.ldp.runner;

import java.util.regex.Pattern;

/**
 * One Java file of a submission. The api validates names too. The check is repeated here
 * because this name becomes a path inside the sandbox.
 */
record SourceFile(String name, String content) {

    private static final Pattern NAME = Pattern.compile("[A-Z][A-Za-z0-9_]{0,94}\\.java");

    SourceFile {
        if (name == null || !NAME.matcher(name).matches()) {
            throw new IllegalArgumentException("Invalid file name");
        }
        if (content == null) {
            throw new IllegalArgumentException("Missing file content");
        }
    }
}

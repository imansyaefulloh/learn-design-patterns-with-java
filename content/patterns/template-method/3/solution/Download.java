/** Tries something up to three times. Subclasses say what to try. */
public abstract class Download<T> {

    private static final int ATTEMPTS = 3;

    public final T run() {
        for (int number = 1; number <= ATTEMPTS; number++) {
            try {
                return attempt(number);
            } catch (IllegalStateException problem) {
                System.out.println("  failed: " + problem.getMessage());
            }
        }
        return fallback();
    }

    /** Returns the result, or throws an IllegalStateException if it didn't work. */
    protected abstract T attempt(int number);

    /** A hook: what to use when every attempt has failed. */
    protected T fallback() {
        return null;
    }
}

/** The frame of every tour. Subclasses fill in what is special. */
public abstract class CityTour {

    public final void run() {
        System.out.println("Welcome to the " + name() + " tour!");
        walk();
        if (needsBreak()) {
            System.out.println("  Take a break");
        }
        System.out.println("Goodbye, and come back soon!");
    }

    protected abstract String name();

    protected abstract void walk();

    /** A hook: override it only for long tours. */
    protected boolean needsBreak() {
        return false;
    }
}

public interface Exhibit {

    String name();

    /** Calls the method of the visitor that fits this kind of exhibit. */
    <R> R accept(ExhibitVisitor<R> visitor);
}

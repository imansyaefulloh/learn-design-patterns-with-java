/** One task that works on every kind of exhibit. R is the type of its result. */
public interface ExhibitVisitor<R> {

    R visitPainting(Painting painting);

    R visitStatue(Statue statue);
}

/** One condition, or a whole group of them. */
public interface Rule {

    boolean accepts(Apartment apartment);
}

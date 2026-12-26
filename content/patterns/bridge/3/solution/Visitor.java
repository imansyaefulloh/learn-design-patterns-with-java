/** Who pays. Knows the discount, but not what is being bought. */
public interface Visitor {

    String name();

    int priceFor(int normalCents);
}

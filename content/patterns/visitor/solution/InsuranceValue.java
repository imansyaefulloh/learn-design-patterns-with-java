/** Everything the insurance department needs, in dollars. */
public class InsuranceValue implements ExhibitVisitor<Integer> {

    @Override
    public Integer visitPainting(Painting painting) {
        return 1000 + 50 * painting.ageInYears();
    }

    @Override
    public Integer visitStatue(Statue statue) {
        return 20 * statue.weightInKg();
    }
}

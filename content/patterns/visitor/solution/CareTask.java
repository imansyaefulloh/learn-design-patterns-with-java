/** Everything the care team needs. */
public class CareTask implements ExhibitVisitor<String> {

    @Override
    public String visitPainting(Painting painting) {
        return "keep out of sunlight";
    }

    @Override
    public String visitStatue(Statue statue) {
        return statue.weightInKg() > 500 ? "check the floor" : "dust weekly";
    }
}

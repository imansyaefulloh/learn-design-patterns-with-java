public class OldTownTour extends CityTour {

    @Override
    protected String name() {
        return "old town";
    }

    @Override
    protected void walk() {
        System.out.println("  Climb the city wall");
        System.out.println("  Visit the clock tower");
        System.out.println("  Cross the stone bridge");
    }

    @Override
    protected boolean needsBreak() {
        return true;
    }
}

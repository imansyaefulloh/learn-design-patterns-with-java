public class PairImportJob extends ImportJob {

    @Override
    protected ContactParser createParser() {
        return new PairParser();
    }
}

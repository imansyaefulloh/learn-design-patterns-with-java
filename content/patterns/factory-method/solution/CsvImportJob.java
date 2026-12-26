public class CsvImportJob extends ImportJob {

    @Override
    protected ContactParser createParser() {
        return new CsvParser();
    }
}

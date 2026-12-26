public class PatientRecords {

    public int findOrCreate(String name) {
        System.out.println("Records: file opened for " + name);
        return name.length() * 100;
    }
}

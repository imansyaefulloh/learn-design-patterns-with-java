class HrScreen {
    private final Accounts accounts = new Accounts();
    private final Payroll payroll = new Payroll();
    private final Badges badges = new Badges();

    void onHireClicked(String name) {
        int id = accounts.create(name);
        payroll.add(id);
        badges.print(id, name);
    }
}

class SpreadsheetImport {
    private final Accounts accounts = new Accounts();
    private final Payroll payroll = new Payroll();
    private final Badges badges = new Badges();

    void importRow(String[] cells) {
        int id = accounts.create(cells[0]);
        payroll.add(id);
        badges.print(id, cells[0]);
    }
}

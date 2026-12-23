# The brief's open questions

The brief left four questions unanswered on purpose. These are my answers. The bigger choices are in the [decision log](DECISION_LOG.md).

- **What is fixed, flagged or rejected?** Fixed: only changes that cannot alter the meaning, such as letter case, spaces, known spellings and number formats. Flagged: anything missing, impossible or in conflict. Rejected by the app: only a row with no usable address. Rejecting a house is always a person's choice.
- **Which source wins?** None wins automatically. The app shows who said what, and a person picks. Listing date, status and days listed are the exception, because they change over time, so the newest record is used.
- **What is data quality as a number?** The share of a source's rows that arrived with nothing for a person to check. It is shown for each file, so a manager can see a source getting better or worse. It measures how tidy a source is, not whether it is true.
- **How does a bad file not harm good data?** Every file is shown as a report before it is added. A new value never replaces one a person approved, and a whole file can be removed later.

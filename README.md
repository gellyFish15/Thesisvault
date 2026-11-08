## ThesisVault: Research Archive and Title Checker

Developer: Gelle Nicole Sario (BSIT-3D).

### The problem in my own words
Inside LCC, previous research papers are stored inside cabinets, which causes retrieval of these materials to become difficult for learners. It has been observed that learners frequently choose topic names that have already been utilized by others. Supervision of overlapping titles also creates difficulty for the research coordinator. Therefore, ThesisVault was developed so that previous research papers can be searched and proposed titles verified by learners before being submitted for authorization.

### Roles
| Role | What they can do |
| --- | --- |
| Student | Search and view approved research records, filter research by year, keyword, and program, submit research title proposals, check similar titles, and view only their own proposals.|
| Research Coordinator | Add, view, edit, and delete research records, manage programs, review submitted proposals, and approve or reject proposed research titles. |

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| Research Records | id, title, authors, year, abstract, pdf_file, program_id |
| Title Proposals | id, title, abstract, student_id, program_id, status, submitted_at |
| Programs | id, program_name, description |

### Key feature
ThesisVault compares a learner's proposed research title with existing approved research titles and displays the closest matches. The system checks proposals in PHP on the server side to prevent learners from bypassing the React interface and submitting titles without a similarity check.

### Rules (who can do what)
- **Students:** Can search and view approved research records. Cannot add, edit, or delete research records.
- **Students** Can submit research title proposals and view only their own proposals.
- **Research Coordinator** Can add, edit, and delete research records, and approve or reject submitted title proposals.


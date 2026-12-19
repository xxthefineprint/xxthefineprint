# HR Service Desk

**Jenniffer Balasa · HR operations and systems design · Google Workspace**

An employee requests a salary certificate. The manager approves the wording. Can HR release it yet?

In this workflow, approval means the draft is ready for stamping and signing. HR can record release only after the manager uploads the signed copy. I designed the desk around that distinction so staff can see which action is still outstanding.

## What I built

- **Employee intake** — A Google Form collects the details needed for current and former employment certificates, salary certificates and travel no-objection letters.
- **Document preparation** — Apps Script matches the request to a Sheets record. After HR checks the information, the app fills a Google Docs template and exports an unsigned PDF.
- **Review and revision** — The manager can approve, reject or return a draft. A correction gets a new revision so the previous version cannot be approved by mistake.
- **Release and tracking** — Stamping and signing happen outside the app. The manager uploads the signed copy, then HR verifies delivery and records release. The tracker keeps separate links to unsigned and final PDFs, timestamps and turnaround time.

I used JavaScript, HTML and CSS for the staff and manager views, the Drive API for template conversion, and Apps Script triggers and MailApp for notifications.

## Development and validation

I defined the HR requirements, mapped the handoffs, configured Google Workspace, deployed the web app and tested the workflow. I used ChatGPT to generate and debug code. HR staff and the manager make the document decisions.

The internal deployment reached request intake, PDF generation, manager email delivery and approval tracking. Signed uploads, final release and employee notification still need end-to-end verification.

## Run the public demo

[demo.js](./demo.js) uses a synthetic request. It runs locally without dependencies, credentials, network calls or email delivery.

From the repository root, run

```sh
node projects/hr-service-desk/demo.js
```

Alternatively, paste the script into an empty Google Apps Script project and run `runDemo`.

The manager returns revision 1 for a correction. HR submits revision 2, the manager approves it and records a signed copy, and HR records delivery. The script prints the event history and checks five blocked actions.

| Attempt | Why it stops |
| --- | --- |
| Staff approves a draft | Approval belongs to the manager |
| Manager approves revision 1 after revision 2 is submitted | The revision is out of date |
| HR releases an approved draft | The signed copy is still missing |
| Manager records a signature without a file reference | The evidence field is empty |
| HR releases the same request twice | Release is final |

**Expected output**

```text
PASS: 8 transitions and 5 blocked actions
```

The demo models workflow rules in memory. It accepts simulated roles and a sample filename. It does not authenticate users, validate signatures or access live employee records. The internal application, templates and deployment settings remain private.

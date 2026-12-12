# WebPoint Project Management — Product Specification

**Status:** Draft for confirmation · **Version:** 0.1 · **Date:** 11 Dec 2026
**Applies to:** `shopfrontend` (React dashboard) and `ShopBackend` (Express + MongoDB)

This spec turns the requested project-management process into a buildable design. It is grounded in the system as it exists today: the admin dashboard, staff roles and permissions, customer packages, invoices and agreements. It marks what is **new**, what **changes**, and what **already exists**.

Items marked **⚑ Confirm** are assumptions made where the requirements were ambiguous or conflicting. Each one is also listed in section 12.

---

## 1. Goals and scope

**In scope**
- Opening projects and assigning a project manager, developer(s), an optional supervisor, and the client.
- The development plan: stages, milestones and deliverables.
- Progress updates, a daily logbook, stage reviews and delivery documents.
- Approvals, an audit trail and notifications.
- Agreements with two signature options, plus invoices and payments.
- Role-based permissions combined with project-level access.

**Out of scope for this version**
- Time-based billing.
- Gantt and resource planning.
- External e-signature providers. These are covered as a later option in section 8.5.

### 1.1 Fit with the current system

| Area | Today | This spec |
|---|---|---|
| Roles | Admin; staff roles (Project Manager, Supervisor, Developer, Designer, custom) set in **Staff & Roles**; customers (personal/business) | Same accounts. "Client" = the existing customer account. Designer stays as a role (see 2.1). |
| Access | Global per role. A staff member with `packages.view` sees **all** packages | **Changes:** role permission **and** project membership are both required (section 3) |
| Project record | `Package` (client, status, progress %, tasks, notes, invoices, agreements, hold) | **Extends** `Package` into a Project. It adds members, a plan, stages, a logbook, deliveries and an audit log |
| Progress | Admin sets the % and notes; the client sees them immediately | **Changes:** developer submits, PM/admin approves, and only then does the client see it |
| Agreements | Admin uploads; client signs (drawn signature or uploaded image); no version or signer evidence | **Changes:** versioned, signer evidence recorded, internal signers supported (section 8) |
| Invoices | Admin adds; client submits a payment reference; admin confirms | Kept, restricted to admin/PM on the staff side (section 8.6) |
| Audit | None | **New:** an append-only audit log for every state change |
| Notifications | Some emails | **New:** in-app notifications plus email (section 9) |

---

## 2. Roles

| Role | Who | Account type |
|---|---|---|
| **Admin** | Company owners/operators | `userType: admin` |
| **Project Manager (PM)** | Runs assigned projects | `userType: staff`, role `project-manager` |
| **Supervisor** | Operational oversight on assigned projects | staff, role `supervisor` |
| **Developer** | Builds and reports on assigned projects | staff, role `developer` |
| **Client** | The customer who owns the project | `userType: personal` or `business` |

### 2.1 Notes on roles
- **Designer** is not part of the requested process. **⚑ Confirm:** treat Designer like Developer for project work (plan, progress, logbook, deliveries). This is controlled by the Designer role's permissions.
- **Custom roles** created in Staff & Roles keep working. Every project action maps to a permission key (section 3.2), so an admin can build any mix. Approval keys are reserved for Admin and PM, as explained in 3.3.

### 2.2 How the developer's "create/view PMs and clients" fits with "only admins/PMs manage sensitive settings"
The requirements say developers "create or view project and team records as authorized". They also say that only admins and PMs manage client and developer access and sensitive settings. Resolved as follows:

- **View:** a developer sees the **name, role and work contact** of the PM, supervisor and client contacts **on projects they are assigned to**. They do not see anyone else.
- **Create (propose only):** with the permission `contacts.propose`, a developer can **propose** a new client contact or team member for a project they are assigned to. A proposal is a *pending* record. It grants no access until a PM or admin approves it.
- **Never:** developers cannot create logins, change roles, assign or remove project members, change project settings, or reset passwords.
- Only **Admin** creates staff accounts. That is today's rule and it stays.
- Admin and PM can create client accounts and project memberships. A PM can only do this on projects they manage.

**⚑ Confirm** that "create" means "propose for approval" rather than direct creation.

---

## 3. Access model

### 3.1 Two checks on every request
A user can act on a project record only if **both** of these pass:
1. **Role permission:** their role has the permission key for the action (section 3.2).
2. **Project access:** they are an Admin, **or** they are a member of that project (PM, developer, supervisor), **or** they are that project's client.

Admin passes both checks. Membership is stored on the project (section 10). The checks run on the server: hiding a button is never the only control.

### 3.2 Permission keys
This extends today's catalogue in `ShopBackend/utils/permissions.js`. Existing keys keep their meaning.

| Group | Key | Meaning |
|---|---|---|
| Projects | `projects.view` | See assigned projects (existing `packages.view`, renamed) |
| | `projects.create` | Open a new project |
| | `projects.settings` | Edit project details, members, client link, visibility. **Admin/PM only** |
| | `projects.delete` | Archive a project. **Admin only** (projects are archived, never hard-deleted; see 10.3) |
| Plan | `plan.submit` | Upload or revise the development plan |
| | `plan.approve` | Approve a plan version for the client. **Admin/PM only** |
| Progress | `progress.submit` | Submit progress updates |
| | `progress.approve` | Approve an update for the client. **Admin/PM only** |
| Logbook | `logbook.write` | Add daily logbook entries |
| | `logbook.approve` | Approve or return entries. **Admin/PM only (fixed)** |
| Stages | `stages.submit` | Submit a stage for review |
| | `stages.verify` | Operational verification (first-level check) |
| | `stages.approve` | Final stage approval. **Admin/PM only (fixed)** |
| Delivery | `delivery.submit` | Upload delivery documents |
| | `delivery.approve` | Approve delivery documents. **Admin/PM only (fixed)** |
| Team | `contacts.propose` | Propose a client contact or team member (pending) |
| | `members.manage` | Approve proposals, add or remove members. **Admin/PM only** |
| Confidential | `invoices.view` / `invoices.manage` | Already exist. **Admin/PM only** (see 3.3) |
| | `agreements.view` / `agreements.manage` | Already exist. **Admin/PM only** (see 3.3) |
| Records | `records.edit_submitted` | Correct a submitted record (creates a new version; see 6.4). **Off by default for all staff roles** |
| Notes | `notes.internal` | Read and write internal notes (never visible to the client) |

### 3.3 Fixed rules (cannot be granted to other roles)
The Staff & Roles screen shows these keys **locked** for every role except Project Manager. The server rejects them for any other role, even when a custom role has them:
- `logbook.approve`, `stages.approve`, `delivery.approve`, `plan.approve`, `progress.approve`
- `invoices.view`, `invoices.manage`, `agreements.view`, `agreements.manage`
- `projects.settings`, `members.manage`, `projects.delete` (Admin only)

**Changes needed today:** the Supervisor role currently has `invoices.view` and `agreements.view`. That conflicts with this spec and must be removed. **⚑ Confirm.**

### 3.4 Role-permission matrix

Legend: **V** view · **C** create · **S** submit · **Vf** verify · **A** approve/reject · **E** edit · **D** delete/archive · *own* = only records they authored · *asg* = only projects they're assigned to · — = no access

| Record / action | Admin | Project Manager (asg) | Supervisor (asg) | Developer (asg) | Client (own project) |
|---|---|---|---|---|---|
| **Project** (details, status) | V C E D | V C¹ E | V | V | V (client-safe fields) |
| Project settings & members | V E | V E | V | V (names/roles only) | — |
| Propose contact / member | C | C | — | C (pending) | — |
| **Development plan** | V C S A E | V C S A E | V | V C S; E *own* while draft | V (approved version only) |
| **Milestones & deliverables** | V C E D | V C E D | V | V C (in plan) | V (approved) |
| **Progress update** | V C S A E D | V C S A E | V | V C S; E/D *own* while draft | V (approved only) |
| **Logbook entry** | V A; E² | V A; E² | V | V C S; E/D *own* while draft | — |
| **Stage review** | V S Vf A | V S Vf A | V Vf | V S | V (approved stage status) |
| **Delivery documentation** | V C S A E D | V C S A E | V | V C S; E *own* while draft | V (approved only); acknowledge |
| **Internal notes** | V C E | V C E | V C *own* | V C *own* | — |
| **Agreements** | V C E S(send) sign D³ | V C E S(send) sign | — | — | V + sign (own) ⚑ |
| **Invoices & payments** | V C E A | V C E A | — | — | V own invoices + submit payment ref ⚑ |
| **Audit trail** | V | V (asg) | — | — | — |
| Staff accounts & roles | V C E D | — | — | — | — |

¹ A PM can open a project and becomes its PM. Assigning a *different* PM is Admin only. **⚑ Confirm.**
² Admin/PM never edit a submitted logbook entry in place. They **return it with comments**, and the author submits an amendment (6.4).
³ Agreements are **voided**, not deleted, once sent (8.4).

**⚑ Client access to agreements and invoices.** The requirements say *all* agreement and payment information and actions are restricted to admins and PMs. But the client is a party to the agreement and pays the invoices, and today they sign and submit payment references in their dashboard. **Assumption:** the client can see and sign **their own agreement versions** that have been sent to them, and can see **their own invoices** and submit a payment reference. All **internal** commercial records stay Admin/PM only: draft agreements, internal pricing, margin notes, payment confirmation, other clients' data. Please confirm.

---

## 4. Statuses

### 4.1 Project
`draft → active → in_review → delivered → closed`
Side states: `on_hold` (keeps today's hold info) and `cancelled`.
Only Admin/PM change project status. `delivered` requires that every stage is approved and at least one delivery document is approved.

### 4.2 Reviewable records (plan version, progress update, stage, delivery doc)
```
draft ──submit──▶ submitted ──(verify, stages only)──▶ verified
   ▲                  │                                   │
   │            changes_requested ◀───────────────────────┤
   └──── (new version) ◀──┘                               ▼
                    rejected ◀──── approve/reject ──── approved
```
- `draft`: only the author sees and edits it.
- `submitted`: locked. Editing is impossible; only a new version can be created.
- `changes_requested`: the reviewer's comment is required. The author creates a **new version** that links to the previous one.
- `rejected`: final for that version. A comment is required.
- `approved`: final. It becomes visible to the client where applicable.

### 4.3 Logbook entry
`draft → submitted → approved | returned`
A returned entry stays in history. The author adds an **amendment** entry that references it.

---

## 5. End-to-end workflow

### 5.1 Project setup
1. **Open the project** (Admin, or a PM with `projects.create`): title, description, category, client, start date, target date, value (Admin/PM only), and the "supervisor check required" flag.
2. **Assign members:** the PM (required), one or more developers (required), and a supervisor (optional). Only Admin/PM.
3. **Link the client:** an existing customer account, or create one. Client contacts can be added; each contact gets client-level access to this project only.
4. **Result:** the project is `draft` → `active`. Every member and the client get an assignment notification.

### 5.2 Development plan
1. A developer uploads the **plan**: stages (ordered), milestones (due dates), deliverables per stage, and optional attachments.
2. They submit it. The plan version becomes `submitted`.
3. The PM/Admin reviews it: **approve**, **request changes**, or **reject**.
4. On approval, the client can see the plan (the approved version only). Later revisions follow the same cycle, and the client keeps seeing the last approved version until a new one is approved.

**⚑ Confirm.** The requirements say the client "can view the plan". This spec shows them the plan only **after PM/admin approval**, so drafts aren't exposed. Change this if clients should see submitted plans.

### 5.3 Daily work and progress
1. The developer adds **logbook entries**. Each has a date, the time spent, the work done, any blockers, and optional attachments. The server sets the timestamp (`createdAt`, `submittedAt`), and the client cannot change it.
2. The developer can edit or delete their own draft. On submit the entry is locked.
3. The PM/Admin approves the entry or returns it with a comment.
4. The developer submits **progress updates**: a summary, % per stage, and screenshots. They are client-facing only after PM/Admin approval.
5. Overall project % = the weighted completion of approved stages, plus the last approved progress values. This replaces today's manual % field.

### 5.4 Stage review
1. The developer submits a stage as complete, with evidence (links, files, the logbook entries it covers).
2. **If the project requires a supervisor check:** the supervisor **verifies** the stage, or sends it back with a comment. This is operational verification only and cannot approve the stage.
3. The **PM or Admin** gives the **final approval**, requests changes, or rejects it. Approval is required whether or not a supervisor verified first.
4. Once approved, the client sees the stage as complete.

**⚑ Confirm.** "Ensure supervisor verification is completed by a project manager or admin" is read as a **two-tier** process: the supervisor's check is a first step, and only PM/Admin approval completes the stage. If it instead means "a PM/admin can verify on the supervisor's behalf", PM/Admin should also hold `stages.verify`. This spec allows that: a PM/Admin can verify and approve in one action, and the audit log records both steps.

### 5.5 Delivery
1. The developer uploads delivery documents: handover notes, credentials checklists (shown as redacted fields), user guides and builds.
2. The PM/Admin approves or requests changes. **No other role can approve.**
3. Approved documents become visible to the client. The client can **acknowledge receipt**, which is recorded with time and user.
4. The PM/Admin sets the project to `delivered`, and later to `closed`.

### 5.6 Exception paths

| Situation | Behaviour |
|---|---|
| Reviewer requests changes | A comment is required. The record moves to `changes_requested` and the author is notified. The author creates a new version, and the old version stays in history |
| Reviewer rejects | A comment is required and the state is final. The author can start a fresh draft |
| Supervisor sends a stage back | The stage returns to the developer with a comment. The PM is notified |
| Developer needs to fix a submitted record | Without `records.edit_submitted`: they ask the PM to return it. With it: they create a correction version (the original stays, and the reason is required) |
| Developer is unassigned mid-project | Access stops immediately. Their drafts are moved to the PM, and submitted records stay attributed to them |
| PM leaves | An Admin must reassign the PM before anything else can be approved. The project shows a "no PM" warning |
| Project put on hold | Submissions are blocked except internal notes. The client sees the "on hold" status and reason (as today) |
| Client disputes a delivery | The client can "report an issue" on an approved delivery. This notifies the PM and does not change the approval |
| Agreement edited after it was sent | A new version is created. Existing signatures stay on the old version only (8.4) |

---

## 6. Records, audit and editing rules

### 6.1 Audit trail (new `AuditLog` collection, append-only)
Every create, submit, verify, approve, reject, request-changes, edit-version, assign, unassign, status change, sign, send, void and payment action writes:
`{ at (server UTC), actor (user id, name, role at the time), projectId, entity (type + id + version), action, fromState, toState, comment, ip, userAgent }`

- No API exists to edit or delete audit entries. A database-level guard rejects updates to this collection.
- Admin can view the audit log for any project; PMs only for projects they manage. It can be exported as CSV.

### 6.2 Timestamps
All timestamps come from the server, are stored in UTC, and are shown in the viewer's local time (Asia/Colombo by default). A logbook entry also has a separate "work date" chosen by the user, but its `submittedAt` is always the server time.

### 6.3 Responsible users
Every reviewable record stores `author`, `submittedBy`, `verifiedBy`, `reviewedBy`, `reviewedAt` and `reviewComment`, so the current owner and the outcome are always visible.

### 6.4 No unauthorised edit or delete
- A draft can be edited or deleted by its author only.
- Submitted, verified, approved and rejected records are **immutable**. A change produces a **new version** that links to the previous one (`previousVersionId`), with a required reason. Both versions stay viewable.
- Hard delete is not available to any role in the dashboard. Projects are archived by Admin.

---

## 7. Key screens

| Screen | Who | Contents |
|---|---|---|
| **Projects list** (replaces Packages tab) | Staff (assigned), Admin (all) | Filters by status, my role and overdue. Each card shows client, PM, progress, next milestone and pending reviews |
| **Project overview** | All with access | Status, stage timeline, milestones, team, and recent approved updates. Client view hides internal items |
| **Plan** | Staff; client (approved) | Stage list with milestones and deliverables, version history, submit and review actions |
| **Logbook** | Staff (no client) | Day-by-day entries, filter by member, approve/return in bulk for PM |
| **Progress updates** | Staff; client (approved) | Feed of updates, review queue for PM |
| **Stage review** | Staff | Evidence, the supervisor check, the PM decision, and the comment thread |
| **Deliveries** | Staff; client (approved) | Documents with version history and client acknowledgement |
| **Agreements** | Admin/PM; client (own, sent) | Versions, signers, the signing panel and the evidence record |
| **Invoices** | Admin/PM; client (own) | As today, plus payment confirmation |
| **Review inbox** | PM, Admin, Supervisor | Everything waiting for *my* decision, oldest first |
| **Notifications** | Everyone | Bell icon with unread count, links to the record |
| **Audit log** | Admin/PM | Filterable table and CSV export |
| **Staff & Roles** (exists) | Admin | Adds the new permission keys, shows fixed keys as locked |
| **Client dashboard** (exists, updated) | Client | My projects: plan, milestones, approved progress, deliveries, agreements to sign, invoices |

---

## 8. Agreements and payments

### 8.1 Access
Only Admin and PM, on their assigned projects, can create, edit, send, void and view agreements and invoices, and see payment details. The client can see and sign their own sent agreement versions and see their own invoices (**⚑ Confirm**, see 3.4). Supervisors, developers and designers have **no access**, and the server removes these fields from every response they receive. This server-side removal is already in place for roles without `invoices.view` and `agreements.view`.

### 8.2 Agreement record
`Agreement { id, projectId, title, status, currentVersion, signers[], createdBy, createdAt }`
`AgreementVersion { version (1, 2, …), file (PDF) or terms text, sha256 of the exact file/text, createdBy, createdAt, sentAt, status }`
Agreement status: `draft → sent → partially_signed → fully_signed`, plus `declined`, `voided` and `superseded`.

### 8.3 Signature options and what is recorded

| | **A. In-platform digital signature** | **B. Uploaded signature image** |
|---|---|---|
| Who | The signer themselves, signed in to their own account | An Admin/PM uploads an image of a handwritten signature *on behalf of* a named signer |
| How | The signer opens the sent version, reviews it, ticks a consent statement, draws or types a signature, and confirms | The Admin/PM selects the signer, uploads the image (PNG/JPG, max 2 MB), states how it was obtained (e.g. "signed paper copy received 10 Dec"), and optionally attaches the scanned signed page |
| Signer identity | The signed-in account (user id, name, email, role). Optional re-entry of the password or a one-time code sent by email (**⚑ Confirm** level) | The signer's name and email as entered, **plus** the uploader's account (user id, name, role) |
| Date/time | Server UTC at the moment of confirmation | Upload time (server UTC), plus the "date signed on paper" stated by the uploader, kept separate |
| Version | Bound to `AgreementVersion.version` **and** its `sha256` | Same |
| Evidence | Consent text shown, IP address, user agent, signature image, and a hash of version + signer + time | Image file and its hash, uploader, stated source, optional scan |
| Audit | `agreement.signed` with method `in_platform` | `agreement.signature_uploaded` with method `uploaded_image` |

### 8.4 Rules
- A version is **immutable once sent**. Any edit creates version *n+1*, which marks the old one `superseded`. Signatures **never carry over** to a new version.
- An agreement is `fully_signed` only when every required signer has signed the **same** version.
- Voiding needs Admin/PM, a reason, and is audited. Voided agreements stay viewable.
- Signed agreements cannot be deleted.
- The client and the signers get a copy (PDF plus signature certificate page) when it is fully signed.

### 8.5 Legal note
The system **records** signatures and evidence. It does **not** guarantee legal enforceability.
- An **uploaded image of a handwritten signature is not presented as equivalent to an electronic signature**. The screen and the certificate label it *"Signature image uploaded by [name] on behalf of [signer]"*.
- Whether either method meets legal requirements depends on the jurisdiction and the type of agreement. In Sri Lanka this is the Electronic Transactions Act No. 19 of 2006 and its amendments, and some documents are excluded from electronic signing. **This must be confirmed with legal counsel before relying on it.**
- If a stronger level of signature is needed, a later version can integrate a certified e-signature provider.

### 8.6 Invoices and payments
- Today's flow stays: Admin/PM adds an invoice, the client submits a payment reference, and Admin/PM confirms payment.
- New: every invoice action is audited; a confirmation requires the transaction reference and the date; a paid invoice can only be **reversed** (an audited credit note), not edited.

---

## 9. Notifications

Every notification is sent in-app and by email. Email goes through one switch (`NOTIFY_EMAILS`) so it can be turned off in development. Today only order emails have a switch (`ORDER_EMAILS`), and package and agreement emails always send. Users can mute emails but not in-app notifications for items that need their decision.

| Event | Notify |
|---|---|
| Project created / member assigned or removed | The assigned or removed person; the client when the project opens |
| Plan, progress update, stage or delivery submitted | The project's PM (and the supervisor for stages that need a check) |
| Stage verified by supervisor | PM |
| Approved | Author; client (for client-visible items) |
| Changes requested / rejected / logbook returned | Author (includes the comment) |
| Logbook entry waiting longer than 3 working days | PM, then Admin |
| Contact or member proposed | PM |
| Agreement sent / signed / declined / voided | Signers; Admin/PM of the project |
| Invoice issued / payment reference submitted / confirmed | Client; Admin/PM |
| Milestone due in 3 days / overdue | PM, developers; client for overdue (**⚑ Confirm**) |
| Project on hold / resumed / delivered | All members and the client |

---

## 10. Data records (MongoDB)

### 10.1 Changes to existing models
- **`Package` → Project.** The model is kept for compatibility, and the UI label changes to Project. Additions:
  - `members: [{ user, role: 'pm'|'developer'|'supervisor', addedBy, addedAt, active }]`
  - `clientContacts: [{ user, addedBy, status }]`
  - `settings.requireSupervisorCheck`
  - `archivedAt`
  - `progress` becomes a computed value (5.3)
- **`User`:** no change. Staff roles already exist.
- **`StaffRole`:** the new permission keys, plus a server-side guard for the fixed keys (3.3).

### 10.2 New collections
| Collection | Key fields |
|---|---|
| `PlanVersion` | project, version, stages[{ order, name, milestones[{ name, due }], deliverables[] }], status, author, review fields, previousVersionId |
| `Stage` | project, planStage ref, status, evidence[], logbookRefs[], submittedBy, verifiedBy/At/Comment, reviewedBy/At/Comment |
| `LogbookEntry` | project, author, workDate, minutes, summary, blockers, attachments[], status, submittedAt, reviewedBy/At/Comment, amendsEntryId |
| `ProgressUpdate` | project, author, summary, stagePercents[], media[], status, review fields, version, previousVersionId |
| `DeliveryDoc` | project, title, files[], status, review fields, version, clientAcknowledgedAt/By |
| `InternalNote` | project, author, body, entity ref |
| `Agreement` / `AgreementVersion` / `Signature` | see 8.2–8.3 (Signature: agreement, version, sha256, signer{ id?, name, email, role }, method, signedAt, statedSignedDate, uploadedBy, ip, userAgent, consentText, imageFile, imageSha256) |
| `MemberProposal` | project, proposedBy, type (client_contact/member), details, status, decidedBy/At |
| `Notification` | user, type, project, entity ref, read, createdAt |
| `AuditLog` | see 6.1 |

### 10.3 Retention
Projects are archived, not deleted. Audit logs, signatures and agreement versions are kept for at least 7 years (**⚑ Confirm** the period). Attachments are stored outside the database. Each file record keeps a hash and the uploader.

---

## 11. Security rules

1. Every project API checks **role permission and project access** on the server (3.1). Every list endpoint filters by membership.
2. The fixed keys (3.3) are enforced in code, not only in the roles screen.
3. Responses are shaped per role. Confidential fields (invoices, agreements, project value, internal notes) are removed before sending. This is already done today for invoices and agreements.
4. Clients only ever receive approved, client-visible records for their own projects.
5. Separate sign-in portals stay as they are: admin at `/admin/login`, staff at `/staff/login`, customers at `/login`. The server rejects the wrong account type.
6. Deactivated users lose access immediately (already enforced).
7. File uploads are checked for type and size, stored with random names, and served only through an access-checked download route, not a public `/uploads` path. **This changes today's behaviour.**
8. Rate limits on sign-in and on signing actions.
9. Hashes (SHA-256) on agreement versions and signature images, so later tampering can be detected.
10. No hard deletes through the API for submitted, approved, signed or financial records.

---

## 12. Open questions (⚑ Confirm)

1. Does "create PMs/clients" for developers mean **propose for approval** (2.2)?
2. Should **Designer** be treated like Developer for project work (2.1)?
3. **Supervisor** loses invoice and agreement view, which it has today (3.3).
4. **Client** can see and sign their own sent agreements and see their own invoices and submit payment references (3.4).
5. Can a PM open a project, and is assigning a different PM Admin only (3.4 note 1)?
6. Should the client see the plan only after approval (5.2)?
7. Is stage review two-tier: supervisor check, then PM/Admin approval (5.4)?
8. Should the in-platform signature require re-entering the password or a one-time code (8.3)?
9. What is the retention period for audit and signature records (10.3)?
10. Should clients be notified of overdue milestones (9)?
11. Legal review of both signature methods for the relevant jurisdiction (8.5).

---

## 13. Acceptance criteria

Each item is testable through the API and the UI. "Assigned" means listed in the project's `members`.

**Access**
- **AC-1** A developer who isn't assigned to project P gets **404** from every endpoint for P, and P doesn't appear in their project list.
- **AC-2** A supervisor or developer requesting a project gets **no** `invoices`, `agreements`, `value` or internal-pricing fields in any response. Calling any invoice or agreement endpoint returns **403**.
- **AC-3** Saving a custom role that includes `logbook.approve`, `stages.approve`, `delivery.approve`, `invoices.*` or `agreements.*` fails with a validation error. The roles screen shows these keys as locked.
- **AC-4** A client sees only `approved` plan versions, progress updates, stages and deliveries for their own projects. Internal notes, logbook entries and audit entries never appear in any client response.
- **AC-5** Staff signing in at `/admin/login` get 403 and no token. Admins signing in at `/staff/login` get 403 and no token.

**Workflow**
- **AC-6** An authorised user creates a project with a PM, at least one developer and a client. Each receives an assignment notification within 1 minute, and the audit log has `project.created` and one `member.assigned` per member.
- **AC-7** A developer submits a plan and the client cannot see it. After PM approval, the client sees exactly that version.
- **AC-8** A developer creates a logbook entry, and `createdAt` equals server time (±5 s) regardless of the client clock. After submit, `PUT` and `DELETE` on the entry by the developer return **403/409**.
- **AC-9** Only a PM of the project, or an Admin, can approve or return a logbook entry. A supervisor or developer attempt returns **403**, and the entry's state is unchanged.
- **AC-10** On a project with "supervisor check required", a PM can't approve a stage until it's verified, unless the PM verifies and approves in one action, which the audit log records as two events. A supervisor's verify never sets the stage to `approved`.
- **AC-11** Request changes and reject both require a non-empty comment. The author is notified with the comment, and the previous version stays retrievable.
- **AC-12** A developer with `records.edit_submitted` corrects a submitted progress update. A new version is created with a reason, and the original is unchanged and still viewable.
- **AC-13** Only a PM or Admin can approve a delivery document. After approval the client can acknowledge it, and the acknowledgement records the user and time.
- **AC-14** A project can't be set to `delivered` while any stage is not approved.
- **AC-15** When a developer is unassigned, they lose access to the project on their next request. Their submitted records keep them as author.

**Audit**
- **AC-16** Every state change listed in 6.1 creates exactly one audit entry with actor, role, timestamp, from/to state and comment.
- **AC-17** No API endpoint can update or delete an audit entry, and a direct update attempt is rejected.

**Agreements and payments**
- **AC-18** Editing a sent agreement creates version n+1, and the previous version becomes `superseded` with its signatures intact.
- **AC-19** An in-platform signature stores the signer's account, server UTC time, version number, the version's SHA-256, IP, user agent and consent text. The certificate shows all of these.
- **AC-20** An uploaded signature image stores the signer's name and email, the uploader's account, the upload time, the stated paper-signing date, the version and its hash. It is labelled "uploaded on behalf of", never "signed electronically".
- **AC-21** An agreement becomes `fully_signed` only when all required signers have signed the same version.
- **AC-22** A paid invoice can't be edited. A reversal creates an audited credit note.

**Notifications**
- **AC-23** Each event in section 9 produces an in-app notification for the listed recipients. Email is sent only when `NOTIFY_EMAILS` is on.

---

## 14. Suggested build order (mapped to the current code)

1. **Project access foundation:** `members` on Package; membership checks on every package route; the fixed-key guard; remove Supervisor's invoice/agreement access; the `AuditLog` collection and a helper.
2. **Plan and stages:** `PlanVersion`, `Stage`, the review actions, the supervisor check flag, and the client view of approved items.
3. **Logbook and progress updates:** the new collections, the review inbox, and computed progress.
4. **Deliveries:** documents, approval and client acknowledgement.
5. **Agreements v2:** versions, hashes, signer evidence, on-behalf image upload, certificate PDF, and access-checked file downloads.
6. **Notifications:** the in-app centre and email templates.
7. **Team proposals:** developer proposals and PM approval.

Steps 1 and 2 give a working end-to-end flow, and each later step adds to it without rework.

# Lead management deep dive

## End-to-end shape

Frontend: `public/leads.html` (create/edit/list/activity/contact/to-do) and `public/cluster-portal.html` (cluster view/transfer/edit). Their `apiFetch` wrappers send cookies. API routes are in `routes/leadRoutes.js`; handlers are in lead/contact/activity controllers; reusable access, reminder, activity operations are in `services/`; schema is in `rpl_crm.sql`.

## Create and ownership

`public/leads.html` create form posts `POST /api/leads`. Backend `leadController.createLead` requires truthy `lead_name` and `lead_phone`; other fields are mostly passed through/defaulted. It creates `LD-YYMMDD-NNNN` by selecting the latest matching daily ID, inserts the lead and primary contact phone in one transaction, then synchronizes a reminder (if date supplied) and writes `created` activity outside that transaction. Owner is always authenticated user ID; cluster head is self for `CLUSTER_HEAD`, otherwise JWT `cluster_head_id`. `previous_sales_rep_id` and unassigned time initially rely on NULL defaults.

Duplicate phone is caught as `ER_DUP_ENTRY` because phone numbers are globally UNIQUE. Lead ID generation can race on simultaneous creates; unique lead_id catches collision but no retry/sequence lock exists. Backend does not comprehensively validate lengths, enums, phone format, date, category, or numeric space value before insert. Schema constraints handle NOT NULL/ENUM/length/FK rules subject to database SQL mode.

## Listing, assignment, update

Profession is optional, limited to 150 characters in the browser and checked server-side. Project choices load from `public/project-list.json`; Location and Category display read-only and are derived from JSON by `services/projectConfigService.js`, not trusted from request input. The owner reports `leads.profession` and `leads.project_location` were added to the local DB; they are absent from `rpl_crm.sql`. Category reuses existing `leads.category`. Main and cluster edit forms load these values and retain unconfigured legacy project names as temporary options. The server preserves stored legacy Project/Location/Category if the project remains unchanged; selecting a configured project derives Location/Category from JSON.

`getLeads` dynamically scopes by role, joins current and previous owners, filters stage/status/search/member/cluster/today/stale/unassigned, and sorts descending ID. CH scope gathers users by cluster_head_id; TL scope dynamically obtains current reports plus self; SM sees self; DD/ED can select assigned or unassigned. No pagination is evident.

Transfer route is only DD_ED/CLUSTER_HEAD. Controller validates target role SALES_MAN; CH may only transfer within own cluster and only a lead whose current owner's cluster matches. It updates sales rep, cluster, clears previous owner and unassigned timestamp, then logs transfer activity. The schema's previous owner field is only populated by the stale release job (transfer clears it); app operation is not atomic with activity.

`updateLead` allowlists editable fields and checks missing lead and ownership for SM, TL, CH; DD_ED passes without narrower object check. It updates lead fields, syncs reminders if follow-up/stage/status are included, then writes field-change activities serially. No lead deletion endpoint exists. `leads.status` enum is Active/Converted/Lost/On Hold; stage values are documented in the enhanced classification section below. Meeting flags are No/Yes.

## Follow-ups and jobs

`leads.next_follow_up` is the canonical next date on lead row; `followup_reminders` stores cycles/attempt metadata, one-to-many by FK, without uniqueness of active cycle. `syncReminderForLead` cancels all active reminders for lead, then inserts one active reminder only if date is future and status Active. Lead create/update calls it conditionally. Job runs every 10 minutes, marks overdue active reminder rows done, selects due-soon candidates within four hours with cadence checks, sends WhatsApp, then updates count/last_sent_at. Daily 02:00 job unassigns active stale leads with no future follow-up and 120-day old update, cancels reminders and logs system activity. Each action is process-local and concurrent instances may duplicate work.

## Contacts and activity

Phone controller app caps lead phones at four and spouse phones at two; DB enforces globally unique phone_number only. Primary lead phone changes synchronize `leads.lead_phone`. Deleting primary picks earliest remaining lead phone, but delete/fallback is not transactional. Spouse rows always use `is_primary=0`; spouse name is stored on leads.

Activity types in schema: created, call, note, meeting, stage_change, status_change, follow_up_set, meeting_update, transfer, unassigned. Create, update changes, transfer, stale release are automatic; user can manually post activity type/description through timeline endpoint. Schema enum enforces accepted activity values. `logActivity` inserts then separately updates lead updated_at; failure between them can leave partial behavior. User actor nullable supports system events.

## Reporting dependencies

Lead cards now include Profession when present and include Location alongside Project when present. These fields flow from `leads.*` in `getLeads`; personal KPI selects do not expose the full lead detail and remain unchanged.

`dashboardController` aggregates leads by stage/category/status/source/unmet reason/project/engagement. Personal dashboard includes today's followups, 30-day stale leads and recent conversions. Team/org methods query per rep in loops (N+1). `leads.project` is free text. Team Lead `/my-stats` currently uses self ID only despite route allowing TL; dashboard counters differ from TL lead list scope.

## Enhanced classification and property requirements

`services/leadRequirementsService.js` is the shared allowlist and validation source for the six lead stages (`Lead`, `Prospect`, `High Prospect`, `Priority`, `High Priority`, `Won`), categories, residential bedroom preferences, commercial types, amenities, and nonnegative two-decimal budget inputs. `Won` is a stage; it does not change the separate `leads.status` lifecycle (`Active`, `Converted`, `Lost`, `On Hold`) used by existing conversion/status statistics.

`leadController.createLead` validates and inserts the new location, type, and DECIMAL budget fields. It writes `lead_amenities` within the same transaction as the lead and primary phone. `updateLead` retains ownership checks and the stage-change activity event while updating fields and replacing amenities transactionally. Category changes clear the other category's property field. `getLeads` retains role scoping, supports category/type/location/budget/amenity filters, and batches amenity loading for returned leads. Filters for multiple amenities require all selected amenities. The three browser lead workspaces (`public/leads.html`, `public/dashboard.html`, `public/cluster-portal.html`) display the requirements directly on lead cards and expose filters and edit controls.

The additive draft `migrations/20261213_enhanced_lead_classification.sql` assumes the existing `leads.id` is compatible with `INT(11)` and that none of its added columns/constraints/table already exist. The checked-in dump is not proof of the deployed schema. Inspect the actual schema and DB version, take a verified backup, and review the migration for that environment before applying it once. It has not been executed here. The application requires this migration to be applied before the updated code is deployed.

## Verification boundaries

Static source and dump review only. No browser interaction, SQL execution, live data, or production job behavior was tested. See workflow documents and permission matrix for details.

## Cross-module dependencies

```mermaid
flowchart LR
  UI[leads.html / cluster-portal.html] --> R[routes/leadRoutes.js]
  R --> Auth[authMiddleware + roleMiddleware]
  R --> LC[leadController]
  R --> PC[leadContactController]
  R --> AC[activityController]
  LC --> DB[(MySQL pool)]
  PC --> Access[leadAccessService]
  AC --> Access
  LC --> Rem[followupReminderService]
  LC --> Log[activityLogService]
  AC --> Log
  Rem --> DB
  Log --> DB
  Job1[followupReminderJob] --> DB
  Job1 --> WA[whatsappService]
  Job2[leadUnassignJob] --> DB
  Job2 --> Log
  Dash[dashboardController] --> DB
```

## Dedicated lead details page

`server.js` serves `/leads` as the existing Sales page and `/leads/:leadId` as `public/lead-details.html`; `/leads.html` redirects to `/leads`. The detail URL and `GET /api/leads/business/:leadId` use the stored business `lead_id`, never the numeric row ID. The API validates its identifier, checks access through `services/leadAccessService.js`, and returns the assigned rep, contacts, amenities, reminder history, and activities in chronological order without generating timeline entries. The Sales card uses a keyboard-accessible clickable container and a direct customer-name link; its Edit link hands off to the existing `/leads` edit modal and returns to the details URL after saving.

The shared sidebar/mobile-and-desktop navbar markup lives in `public/js/sales-layout.js`, mounted by both Sales and detail documents. The script runs only after both shell mount elements are available; shell assets use root-relative URLs so nested lead tabs can load them. Sales sidebar URLs map to the existing panels: `/todaysfollowup`, `/leads`, `/staleleads`, `/mytodos`, `/myperform`, and `/myprofile`. Their links use history state to keep panel navigation in-page; direct loads and reloads are served through `routes/frontendRoutes.js`. Lead detail tabs are `/leads/:leadId`, `/property`, `/followups`, `/activity`, and `/contacts` (suffixes are appended to that base path), with History API navigation and popstate restoration. The root route sends authenticated roles to their role's landing page; unauthenticated visitors still receive the login page. Sales workspace routes require SALES_MAN or TEAM_LEAD, and detail APIs enforce record-level access independently.

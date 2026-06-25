# Traceability Matrix

| REQ ID | SPEC ID | Route / Component | Test |
|--------|---------|-------------------|------|
| REQ-DMO-01 | SPEC-000 | `/` | Landing renders tagline |
| REQ-DMO-02 | SPEC-000 | `/demo`, `MockRoomGraph` | Click node, mark met |
| REQ-DMO-03 | SPEC-000 | `/how-it-works` | 3-step flow visible |
| REQ-DMO-04 | SPEC-000 | `/waitlist` | Form submits |
| REQ-ORG-01 | SPEC-001 | `/organizer/sign-in` | Magic link sent |
| REQ-ORG-02 | SPEC-002 | `/organizer/rooms/new` | Room created |
| REQ-ORG-03 | SPEC-003 | `/organizer/rooms/[slug]/setup` | CSV parsed and saved |
| REQ-ORG-04 | SPEC-006 | `/organizer/rooms/[slug]/graph` | Aggregate edges shown |
| REQ-ORG-05 | SPEC-007 | `/organizer/rooms/[slug]/stats` | Export downloads |
| REQ-ATT-01 | SPEC-004 | `/room/[slug]` | Email gate + magic link |
| REQ-ATT-02 | SPEC-005 | `/room/[slug]/graph` | Personal graph renders |
| REQ-ATT-03 | SPEC-005 | `ConnectionPanel` | Met toggle persists |
| REQ-ATT-04 | SPEC-005 | `VoiceNotesInput` | Notes saved |

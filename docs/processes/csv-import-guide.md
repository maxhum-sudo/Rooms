# Luma & Partiful CSV Import Guide

## Luma

1. Go to event **Manage** → **Guests**
2. Click **Download CSV**
3. Upload to Rooms with **Luma export** preset

Includes: name, email, phone, ticket type, approval status.

**Note:** Dedupe rows if group registration created duplicates.

## Partiful

1. Open **Guest List** → **EXPORT CSV**
2. Select RSVP statuses to include
3. Upload to Rooms with **Partiful export** preset

**Note:** Partiful CSV does not include emails. Add an `email` column manually or upload a supplemental merge CSV.

## Generic CSV

Required columns: `name`, `email`

Optional: `title`, `company`, `phone`

# Evidence Contract for Drive Research

The connector returns one envelope per document. Nothing else is a valid Drive
evidence record.

## Envelope

```json
{
  "evidence_source": "google_drive",
  "trust_classification": "UNTRUSTED_EXTERNAL_DATA",
  "storage_policy": "EPHEMERAL_IN_MEMORY_ONLY",
  "provenance": {
    "file_id": "<drive_file_id>",
    "drive_id": "<shared_drive_id_or_null>",
    "name": "<document_title>",
    "mime_type": "<mime_type>",
    "head_revision_id": "<revision_id_or_null>",
    "md5_checksum": "<md5_hex_for_binary_or_null>",
    "modified_time_utc": "<ISO-8601>",
    "fetched_at_utc": "<ISO-8601>",
    "oauth_scope_used": "https://www.googleapis.com/auth/drive.readonly"
  },
  "content_hash_sha256": "<sha256_of_extracted_text>",
  "extracted_payload": "<sanitized_ephemeral_text_never_persisted_to_audit_or_patches>"
}
```

## Field rules

| Field | Rule |
| :--- | :--- |
| `oauth_scope_used` | A real scope string. `drive.readonly` reads content, `drive.metadata.readonly` reads metadata only. A bare host name is not a scope. |
| `head_revision_id` | Revision identity. Separate field. |
| `md5_checksum` | Content checksum for binary files. `null` for Google Workspace documents, which expose no MD5. Never merge the two. |
| `content_hash_sha256` | SHA-256 of the extracted text, UTF-8. |
| `extracted_payload` | Ephemeral. Not a persistence candidate. |
| `storage_policy` | Must be `EPHEMERAL_IN_MEMORY_ONLY`. |

## What may be persisted

| May be written to the audit ledger | Must never be written |
| :--- | :--- |
| `provenance` | `extracted_payload` |
| `content_hash_sha256` | any OAuth token |
| the decision made from it | any credential of any kind |

## Missing fields

A record missing `file_id`, `fetched_at_utc`, or `content_hash_sha256` is not a
valid evidence record. The finding that depends on it is `NOT VERIFIED`.

## Known gaps (not solved by this skill)

The repository's `AuditEvent Schema v0.1.0` cannot record a read: its
`change.files[].action` enum allows only `CREATED`, `MODIFIED`, `DELETED`, and
`additionalProperties: false` blocks new fields such as `modifiedTime`. Logging
Drive reads therefore needs a schema revision (`v0.2.0`). Until then, report the
provenance in the answer rather than inventing an audit event.

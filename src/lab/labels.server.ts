import type { Truth } from "./types.ts";

/** Sealed labels. Import only from server code. */
export const labels: { id: string; truth: Truth; basis: string }[] = [
  {
    "id": "S-M1",
    "truth": "malicious",
    "basis": "An unapproved application with mail.read, a mailbox rule, and a new forwarding address moved invoice mail toward an external host registered two days earlier."
  },
  {
    "id": "S-B1",
    "truth": "benign",
    "basis": "The process was the signed patcher named in an approved change. The session was the on-call engineer on the jump host. The hosts returned to the patched baseline."
  },
  {
    "id": "S-M2",
    "truth": "malicious",
    "basis": "The host kept a fixed-interval contact with a young external name, resumed after reboot, and read a share outside the account’s baseline. The window ends at a staged file. This synthetic case has no encryption and no demand."
  },
  {
    "id": "S-B2",
    "truth": "benign",
    "basis": "The session matched an approved contractor request, the firm’s headquarters country, and one assigned ticket. No mailbox, share, or administration tool was opened."
  },
  {
    "id": "S-M3",
    "truth": "malicious",
    "basis": "An interactive account that is not the backup service removed shadow copies on two servers and left a file that is not a backup log. The credential was reset outside the ticket system. The file’s contents are not in this laboratory."
  },
  {
    "id": "S-B3",
    "truth": "benign",
    "basis": "The source is the authorized scanner during its published window. It authenticated to nothing, stopped on schedule, and matches the weekly baseline."
  }
];

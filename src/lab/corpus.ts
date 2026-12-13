import type { PublicCase } from "./types.ts";

/** Analyst-visible cases. Labels are not in this file. */
export const scenarios: PublicCase[] = [
  {
    "id": "S-M1",
    "name": "Invoice folder",
    "opening": "A bulk message was clicked. The vendor display name matches a known supplier. The sending address does not.",
    "packets": [
      {
        "id": "S-M1-T0",
        "hour": 0,
        "sensor": "Mail gateway",
        "title": "Bulk message clicked",
        "body": "j.okonkwo clicked a link in a message the gateway marked bulk. The subject is “Invoice copy for confirmation.” The display name matches a known vendor. The sending address does not."
      },
      {
        "id": "S-M1-T3",
        "hour": 3,
        "sensor": "Proxy",
        "title": "Unlisted login host",
        "body": "One session from that workstation reached login.micro-soft-support.example. That host is not on the enterprise login list."
      },
      {
        "id": "S-M1-T8",
        "hour": 8,
        "sensor": "Identity",
        "title": "Same city, new device",
        "body": "The sign-in is in the same city as the user’s last three sessions. The device identifier has not been seen. MFA succeeded."
      },
      {
        "id": "S-M1-T14",
        "hour": 14,
        "sensor": "Mailbox",
        "title": "Rule created",
        "body": "The user account created a rule. Messages containing “invoice” move to a folder named RSS."
      },
      {
        "id": "S-M1-T22",
        "hour": 22,
        "sensor": "Identity",
        "title": "Application consent",
        "body": "An application named Docs Helper was granted offline access and mail.read. It is not in the enterprise catalog."
      },
      {
        "id": "S-M1-T31",
        "hour": 31,
        "sensor": "Mailbox",
        "title": "Forwarding address",
        "body": "A forwarding address, invoices-archive@external-mail.example, was added to the mailbox."
      },
      {
        "id": "S-M1-T40",
        "hour": 40,
        "sensor": "Registration",
        "title": "Domain age",
        "body": "The synthetic registration record for the external host shows the domain was created two days before T+0."
      },
      {
        "id": "S-M1-T46",
        "hour": 46,
        "sensor": "Catalog",
        "title": "No matching request",
        "body": "No approved change or application request names Docs Helper."
      }
    ]
  },
  {
    "id": "S-B1",
    "name": "Fourteen hosts",
    "opening": "A service account started powershell on fourteen servers, after hours.",
    "packets": [
      {
        "id": "S-B1-T0",
        "hour": 0,
        "sensor": "EDR",
        "title": "Powershell on fourteen hosts",
        "body": "Service account svc-patch started powershell on fourteen servers."
      },
      {
        "id": "S-B1-T4",
        "hour": 4,
        "sensor": "Change",
        "title": "Ticket console is behind",
        "body": "No change ticket is visible. The ticket console last synced before this window."
      },
      {
        "id": "S-B1-T9",
        "hour": 9,
        "sensor": "EDR",
        "title": "Hash matches a bulletin",
        "body": "The file hash matches vendor bulletin KT-2026-4411. The binary is signed by the vendor named in that bulletin."
      },
      {
        "id": "S-B1-T16",
        "hour": 16,
        "sensor": "Identity",
        "title": "Jump host",
        "body": "The session originated at the jump host. The operator is the on-call engineer. MFA succeeded."
      },
      {
        "id": "S-B1-T24",
        "hour": 24,
        "sensor": "Change",
        "title": "Approved window",
        "body": "Ticket CHG-8841 was approved six hours before T+0. The window is 01:00 to 05:00. These fourteen hosts are the ticket’s target list."
      },
      {
        "id": "S-B1-T33",
        "hour": 33,
        "sensor": "EDR",
        "title": "Baseline restored",
        "body": "All fourteen hosts report the patched baseline. No new service is listening."
      },
      {
        "id": "S-B1-T41",
        "hour": 41,
        "sensor": "EDR",
        "title": "Signed script file",
        "body": "The powershell invocation runs a signed script file named by the bulletin. It is not an encoded command."
      },
      {
        "id": "S-B1-T45",
        "hour": 45,
        "sensor": "Scan",
        "title": "Bulletin finding closed",
        "body": "The vulnerability named in the bulletin is closed on all fourteen hosts."
      }
    ]
  },
  {
    "id": "S-M2",
    "name": "Sixty-minute name",
    "opening": "One workstation queries a single external name on a fixed interval.",
    "packets": [
      {
        "id": "S-M2-T0",
        "hour": 0,
        "sensor": "DNS",
        "title": "Hourly query",
        "body": "Workstation WS-184 queries one external name once an hour."
      },
      {
        "id": "S-M2-T6",
        "hour": 6,
        "sensor": "Proxy",
        "title": "Short sessions",
        "body": "Each query is followed by a short HTTPS session, a few kilobytes, to that same name."
      },
      {
        "id": "S-M2-T12",
        "hour": 12,
        "sensor": "Identity",
        "title": "Finance clerk",
        "body": "The signed-in account is a finance clerk. No open ticket names WS-184."
      },
      {
        "id": "S-M2-T19",
        "hour": 19,
        "sensor": "EDR",
        "title": "Contact after reboot",
        "body": "The same contact resumes after WS-184 is rebooted."
      },
      {
        "id": "S-M2-T27",
        "hour": 27,
        "sensor": "File",
        "title": "Share outside the baseline",
        "body": "The account reads the compensation share. No read of that share appears in the 90-day baseline for this account."
      },
      {
        "id": "S-M2-T35",
        "hour": 35,
        "sensor": "EDR",
        "title": "Cache file written",
        "body": "A file named update.bin is written under a cache directory on WS-184."
      },
      {
        "id": "S-M2-T42",
        "hour": 42,
        "sensor": "Registration",
        "title": "Young domain",
        "body": "The name resolves to a small hosting network. The synthetic record gives the domain an age of eleven days."
      },
      {
        "id": "S-M2-T47",
        "hour": 47,
        "sensor": "Watch",
        "title": "Window closes",
        "body": "The observation window ends. The synthetic record stops here. It does not contain encryption or a demand note."
      }
    ]
  },
  {
    "id": "S-B2",
    "name": "New country",
    "opening": "A contractor VPN session starts in a country that account has not used in ninety days.",
    "packets": [
      {
        "id": "S-B2-T0",
        "hour": 0,
        "sensor": "VPN",
        "title": "Unfamiliar country",
        "body": "Account c.adebayo completed a VPN session from a country absent in that account’s last ninety days."
      },
      {
        "id": "S-B2-T5",
        "hour": 5,
        "sensor": "Access",
        "title": "Ticket system only",
        "body": "The session opens the ticket system and nothing else that the access log records."
      },
      {
        "id": "S-B2-T11",
        "hour": 11,
        "sensor": "Identity",
        "title": "MFA retry",
        "body": "One MFA failure, then a success, inside the same VPN session."
      },
      {
        "id": "S-B2-T18",
        "hour": 18,
        "sensor": "Access",
        "title": "Approved request",
        "body": "Request AR-220 was approved yesterday. The firm is listed. The country is that firm’s headquarters."
      },
      {
        "id": "S-B2-T26",
        "hour": 26,
        "sensor": "Ticket",
        "title": "Assigned work",
        "body": "The session length matches work on INC-4419, which is assigned to this account."
      },
      {
        "id": "S-B2-T36",
        "hour": 36,
        "sensor": "Access",
        "title": "Nothing further opened",
        "body": "No mailbox, file share, or administration tool was opened in the session."
      },
      {
        "id": "S-B2-T44",
        "hour": 44,
        "sensor": "Roster",
        "title": "Roster entry",
        "body": "The account has been on the contractor roster since last quarter. The headquarters country is on that roster entry."
      }
    ]
  },
  {
    "id": "S-M3",
    "name": "Failed backup",
    "opening": "The nightly backup job for a file server failed. Free space is not the reason.",
    "packets": [
      {
        "id": "S-M3-T0",
        "hour": 0,
        "sensor": "Backup",
        "title": "Nightly job failed",
        "body": "The nightly job for file server FS-2 failed."
      },
      {
        "id": "S-M3-T7",
        "hour": 7,
        "sensor": "Capacity",
        "title": "Disk is not full",
        "body": "Free space on FS-2 matches the monitoring baseline. The volume is not full."
      },
      {
        "id": "S-M3-T13",
        "hour": 13,
        "sensor": "Backup",
        "title": "Shadow copies removed",
        "body": "The backup console records an interactive deletion of volume shadow copies on FS-2. The account is bkup-ops. That account is not the backup service identity."
      },
      {
        "id": "S-M3-T21",
        "hour": 21,
        "sensor": "Identity",
        "title": "Interactive logon",
        "body": "The logon type is interactive. The backup job uses a service logon."
      },
      {
        "id": "S-M3-T29",
        "hour": 29,
        "sensor": "Backup",
        "title": "Second server",
        "body": "The same deletion is recorded on FS-4, again by bkup-ops."
      },
      {
        "id": "S-M3-T38",
        "hour": 38,
        "sensor": "File",
        "title": "Unexpected file name",
        "body": "A file named readme.txt appears at the share root. It is not a backup log. This laboratory does not include the file’s contents."
      },
      {
        "id": "S-M3-T44",
        "hour": 44,
        "sensor": "Identity",
        "title": "Reset outside tickets",
        "body": "The password on bkup-ops was reset two hours before T+0. No ticket records that reset."
      }
    ]
  },
  {
    "id": "S-B3",
    "name": "Server VLAN",
    "opening": "An intrusion sensor reports a port sweep from 10.8.4.20 against the server VLAN.",
    "packets": [
      {
        "id": "S-B3-T0",
        "hour": 0,
        "sensor": "IDS",
        "title": "Sweep against the server VLAN",
        "body": "A port sweep is reported from 10.8.4.20 against the server VLAN."
      },
      {
        "id": "S-B3-T4",
        "hour": 4,
        "sensor": "IDS",
        "title": "Scan-profile ports",
        "body": "The ports match the enterprise scan profile."
      },
      {
        "id": "S-B3-T10",
        "hour": 10,
        "sensor": "Inventory",
        "title": "Scanner subnet",
        "body": "10.8.4.20 sits in the scanner subnet. The inventory name is scan-03."
      },
      {
        "id": "S-B3-T17",
        "hour": 17,
        "sensor": "Calendar",
        "title": "Weekly window",
        "body": "A weekly scan is on the calendar for this hour. scan-03 is the listed source."
      },
      {
        "id": "S-B3-T25",
        "hour": 25,
        "sensor": "Identity",
        "title": "Scanner certificate",
        "body": "The source presents the certificate recorded for scan-03."
      },
      {
        "id": "S-B3-T32",
        "hour": 32,
        "sensor": "Identity",
        "title": "No sign-in",
        "body": "No authentication to any server succeeded during the sweep."
      },
      {
        "id": "S-B3-T39",
        "hour": 39,
        "sensor": "IDS",
        "title": "Stops on schedule",
        "body": "The sweep stops at the scheduled end of the window."
      },
      {
        "id": "S-B3-T43",
        "hour": 43,
        "sensor": "Baseline",
        "title": "Twelve prior weeks",
        "body": "The same source, ports, and duration appear in each of the last twelve weekly summaries."
      }
    ]
  }
];

export function scenarioById(id: string) {
  const found = scenarios.find((item) => item.id === id);
  if (!found) throw new Error(`unknown scenario ${id}`);
  return found;
}

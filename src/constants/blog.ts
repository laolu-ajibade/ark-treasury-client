import { PUBLIC_IMAGES } from "@/constants";
import type { BlogPost } from "@/types";

export const BLOG_POSTS: readonly BlogPost[] = [
  {
    slug: "why-ark-treasury-matters",
    category: "Why Ark Treasury",
    readTime: "3 min read",
    title: "Why corporate treasuries need a verified ledger instead of raw bank alert emails",
    summary:
      "Bank alert inboxes mix real transfers with duplicate forwards, failed attempts, and maintenance notices. Ark Treasury turns that noise into a reconciled NGN ledger in minutes.",
    imageUrl: PUBLIC_IMAGES.BLOG_WHY_ARK,
    paragraphs: [
      "Finance teams across Nigeria depend on bank alert emails to track daily liquidity. Those inboxes arrive out of order, mix plain text and HTML formats, and bury real debits beside failed attempts, resent alerts, and bank service notices. Copying numbers into spreadsheets by hand takes hours and leaves teams blind to silent balance errors.",
      "Ark Treasury ingests your entire .mbox archive, .csv export, or alert screenshot in one upload. It normalizes every timestamp to WAT (UTC+01:00), separates valid posted transactions from messy noise in a Quarantine Queue, and calculates chronological NGN running balances from your true opening balance without ever double counting.",
      "When an account dips below its liquidity floor or sends a large outgoing transfer above your threshold, Ark Treasury flags the alert immediately and emails the operator. You can trace every figure back to its raw source email or ask AI Intelligence plain questions backed by verified ledger citations.",
    ],
  },
  {
    slug: "how-to-use-ark-treasury",
    category: "Step by Step Guide",
    readTime: "3 min read",
    title: "How to use Ark Treasury",
    summary:
      "A clear four step workflow from setting up bank accounts and uploading your inbox to triaging exceptions and reviewing risk alerts.",
    imageUrl: PUBLIC_IMAGES.BLOG_HOW_TO_USE,
    paragraphs: [
      "Step 1: Open Accounts & Ledger and verify your registered bank accounts. Each account holds its opening balance, liquidity floor, and large outgoing threshold so Ark Treasury can calculate running balances accurately and know when to trigger alerts.",
      "Step 2: Go to Email Ingestion and drag and drop your .mbox archive, .csv export, or bank alert screenshot. Ark Treasury parses every message, normalizes timestamps to WAT, skips duplicate uploads, and posts verified credits and debits in chronological order.",
      "Step 3: Open Quarantine Queue to review any isolated emails such as failed attempts, incomplete amounts, duplicate forwards, or unmapped accounts. Dismiss noise or map an unmapped email to a registered account to post it straight to the ledger.",
      "Step 4: Check Risk Alerts to acknowledge or resolve low liquidity and large outgoing transfer flags, click any transaction's eye icon to inspect its raw source email, and use AI Intelligence to ask questions backed by direct ledger citations.",
    ],
  },
  {
    slug: "how-to-export-email-from-gmail",
    category: "Export Guide",
    readTime: "2 min read",
    title: "How to export email from Gmail",
    summary:
      "Bundle your Gmail bank alert emails into a single .mbox file using Google Takeout and upload it directly into Ark Treasury.",
    imageUrl: PUBLIC_IMAGES.BLOG_EXPORT_GMAIL,
    paragraphs: [
      "In Gmail, create a label such as Bank Alerts and move the bank notification emails you want to reconcile into that label. Using a dedicated label keeps your export small and fast.",
      "Open takeout.google.com, click Deselect all, scroll down to Mail, and check the box. Click All Mail data included and select only your Bank Alerts label, then click Next step and Create export.",
      "Download and unzip the archive when Google finishes preparing it. Open the Takeout/Mail folder, drag the .mbox file into Email Ingestion inside Ark Treasury, and click Ingest email export.",
    ],
  },
  {
    slug: "how-to-export-email-from-outlook",
    category: "Export Guide",
    readTime: "2 min read",
    title: "How to export email from Outlook",
    summary:
      "Export your Outlook bank alerts folder to a clean .csv file and upload it directly into Ark Treasury without opening individual messages.",
    imageUrl: PUBLIC_IMAGES.BLOG_EXPORT_OUTLOOK,
    paragraphs: [
      "In Outlook desktop, open the File menu, select Open and Export, and choose Import/Export to launch the export wizard.",
      "Select Export to a file, click Next, choose Comma Separated Values (.csv), and pick the folder that holds your bank alert emails.",
      "Save the .csv file to your computer, open Email Ingestion in Ark Treasury, and drag the file into the upload zone to parse and reconcile every alert automatically.",
    ],
  },
] as const;

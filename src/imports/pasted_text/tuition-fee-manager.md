I want to design a web application called Tuition Fee Manager for a tuition teacher. The app helps track student fee payments throughout a 10-month academic year. Design all 5 pages of this app in a clean, professional style.

Brand & Design System:

Primary color: Deep navy #1a2e4a
Accent color: Emerald green #2ecc71
Danger/Alert color: Red #e74c3c
Warning color: Orange #f39c12
Background: Light grey #f4f6f9
Card background: White #ffffff
Font: Inter (Regular, Medium, SemiBold, Bold)
Border radius: 12px for cards, 8px for buttons and inputs
Shadow: Soft shadow on all cards — 0 2px 12px rgba(0,0,0,0.08)
Desktop viewport: 1440px wide


Shared Components (design these as reusable components):
Header:

Fixed top bar, full width, deep navy background
Left: App name "Tuition Fee Manager" in white, bold, with a small graduation cap icon
Right: Navigation links — Dashboard | Record Payment | Student Ledger | All Students — in white, with the active page link having an emerald green underline and slightly bolder weight
Height: 64px

Footer:

Full width, deep navy background
Centered text: "Tuition Fee Manager — Bhakti Classes © 2025" in light grey
Height: 48px

Status Badges:

🟢 "Fully Paid" — green background #d4f5e2, green text #1a8a4a, pill shape
🟠 "Ongoing" — orange background #fef3e2, orange text #c87f0a, pill shape
🔴 "Defaulter" — red background #fde8e8, red text #c0392b, pill shape
🟡 "Partial" — yellow background #fef9e2, yellow text #b8860b, pill shape


Page 1 — Landing Page

Full screen hero (100vh), no header pushing content down — header is transparent and overlays the hero
Background: a dark semi-transparent overlay (rgba(0,0,0,0.55)) over an education-themed image (books, classroom, students — you can use a placeholder)
Show 4 small carousel dots at the bottom of the hero to indicate the image carousel
Centered content over the overlay:

Large heading (56px, white, bold): "Welcome, Bhakti Teacher! 👩‍🏫"
Subheading (20px, light white, regular): "Manage your student fees with ease"
24px gap
A large CTA button: "Enter Fee →" — emerald green background, white text, 16px font, 48px height, 24px horizontal padding, rounded


Footer is present at the very bottom of the page


Page 2 — Dashboard

Header + Footer visible
Page title: "Dashboard" (28px, navy, bold) with today's date shown on the right in grey
3 Summary Cards in a row (equal width, white background, soft shadow):

Card 1: 💰 "Total Collected This Month" — large number in navy, subtext in grey
Card 2: ✅ "Fully Paid Students" — large number in green
Card 3: ⏳ "Total Pending Amount" — large number in red
Each card has an icon on the top right, a label, and a big bold number


Defaulters Section below the cards:

Section heading: "Students Behind on Fees" in navy, with a red dot indicator
A styled table with subtle row striping:

Columns: Sr. No. | Name | Standard | Expected Paid | Actually Paid | Shortfall
Shortfall column in red bold text
Row highlight: very light red background #fff5f5


If no defaulters: a green success banner — "All students are up to date! ✅"




Page 3 — Record Payment

Header + Footer visible
Page title: "Record a Payment" (28px, navy, bold)
A centered card (max-width 600px, white, rounded, shadow) with generous padding (40px):

Student Selector at the top — a styled dropdown with placeholder "Search student by name or standard..." — shows name + standard grouped by standard in the dropdown list
After a student is selected, a Fee Summary Panel appears below the dropdown inside the card (light navy background #eef2f7, rounded, padding 16px):

Shows: Monthly Fee | Total Annual Fee | Total Paid | Balance Remaining | Months Settled
Each item as a label-value pair in a 2-column grid
If fully paid: replace this panel with a full-width green banner "This student's fee is completely paid ✅"


Divider line
Amount field: Label "Amount (₹)", number input with ₹ prefix inside the input box
Mode selector: Two side-by-side toggle buttons — "💵 Cash" and "📱 Online" — selected state has navy background and white text, unselected has white background and navy border
Payment Date: Label "Payment Date (for reference only)", a date picker input
Submit button: Full width, navy background, white text, "Record Payment", 48px height — greyed out and disabled if student is fully paid




Page 4 — Student Ledger

Header + Footer visible
Page title: "Student Ledger" (28px, navy, bold)
Student selector dropdown at top (same style as Record Payment page)
Below the selector, two white cards stacked vertically:

Card 1 — Payment History:

Heading: "Payment Transactions"
Table: Sr. No. | Payment Date | Amount (₹) | Mode | Recorded At
Mode shown as a small badge — "💵 Cash" or "📱 Online"
Striped rows


Card 2 — Month-wise Breakdown:

Heading: "Month-wise Fee Breakdown"
Table: Month | Fee Due (₹) | Amount Settled (₹) | Status
10 rows: June through March
Status column shows the colored badge (Paid / Partial / Pending)




If no student selected: a centered placeholder illustration with text "Select a student to view their ledger"


Page 5 — All Students

Header + Footer visible
Page title: "All Students" (28px, navy, bold)
Filter bar below the title: a row of pill-shaped filter buttons — All | 5th | 6th | 7th | 8th | 9th | 10th — active filter in navy, inactive in white with navy border
A full-width white card with a styled table inside:

Columns: Sr. No. | Name | Standard | Monthly Fee (₹) | Total Annual Fee (₹) | Total Paid (₹) | Balance (₹) | Status
Alternating row background for readability
Status column: colored badge
Balance column: red text if balance > 0, green text if 0
Table header: navy background, white text, sticky




Additional Design Notes:

Design all 5 pages as separate frames at 1440px width
Use auto-layout throughout for clean spacing
Use real-looking placeholder data — actual student names, realistic fee amounts, realistic payment dates
Show one page in a "Fully Paid" state, one in a "Defaulter" state so both badge styles are visible
All interactive elements (buttons, dropdowns, inputs) should have a hover/focus state designed as a separate variant
Keep whitespace generous — this is a data-heavy app so breathing room matters
# Evidence policy

The Frontline case study ([frontline.html#evidence-gallery](https://pgpguru.github.io/frontline.html#evidence-gallery)) shows real project material. This page records where each item came from and what I removed before publishing it.

## Published

| Item | Source | How it was made safe |
| --- | --- | --- |
| Estimate request screens (5) | Screenshots of my estimate-form prototype, October 2026 | Placeholder data only: the name "Sam", a fictional 555 phone number, dummy photo tiles |
| Command Center screens (3) | A page saved from the staff app on October 28, 2026, showing a **test** claim | Cleaned on my own computer before capture: every customer row removed (only 4 synthetic test rows kept), all emails replaced with `test@example.com`, all phone numbers with 555 numbers, damage photos replaced with blank tiles, scripts and tracking removed. Rendered offline with network requests blocked |
| Search visibility charts | Google Search Console exports for flautony.com, July 13 – November 8, 2026 | Weekly totals of impressions and clicks only. Search queries are not published because they can contain people's names |
| Verified product facts | The current Frontline Drive repository, read through the Lovable connection on December 18, 2026 | Facts only (claim stages, per-claim cost caps, languages, export controls). No source code, configuration or keys published |
| Project dates | Lovable project record | Project created July 11, 2026 |

## Not published

These were reviewed and deliberately left out:

- Customer claim emails, claim lists, intake uploads and parts orders (personal data)
- Employee schedules and staff photos or video (people's likenesses and personal data)
- Security scan reports for live sites (they describe open vulnerabilities)
- Signed business documents and documents of unrelated businesses
- Private interview preparation notes
- Detailed business analytics beyond the search totals above

## Wording rules

- Visibility (impressions, clicks) is not reported as customers, bookings or revenue.
- AI findings are described as advisory, because they are: the app labels them unverified and requires a person to accept, edit or reject each one.
- Codebase size is not presented as lines I typed. The project uses AI-assisted development.

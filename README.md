# SNF website

The website for SNF - Stories Never Fade. It runs on Cloudflare Workers: push to GitHub and Cloudflare deploys it.

The owner should create and hold every account it uses: the domain, GitHub, Cloudflare and Resend. Anyone helping can be invited to those accounts.

## Where things are

- `site.json`: business details, prices and the blanks in the legal pages
- `src/pages/`: the words on each page
- `static/`: photos, videos and the picture shown when the site is shared
- `worker/index.js`: sends the enquiry form to your inbox
- `public/`: the finished site, made by the build. Don't edit it.

## Before launch

1. Fill in `business` in `site.json`: the registered company name, office address and company number. Until then the pages leave them out. Add a `phone` if you want one shown.
   To show prices, give every item in `kit` a day rate in place of `null`, and set `operatorDayRate`. Until then, kit hire asks people to request a quote.
   Set `crmLive` to `true` once the CRM is in use, so the privacy notice mentions it.
2. Have the hire terms checked by a solicitor.
3. Run `npm run check`. It lists anything still missing.
4. Set `draft` to `false`. Until then every page tells Google not to list it. With `draft` off, the build stops if a detail is missing.

## The domain and email

1. Buy snfstudios.com with an IONOS email plan and create contact@snfstudios.com. Test it in IONOS webmail.
2. In Cloudflare, add snfstudios.com. Check every email record from IONOS has been copied across: both MX records, the SPF record (a TXT record starting `v=spf1`) and the DKIM records. Set the DKIM records to "DNS only".
3. In IONOS, change the nameservers to the two Cloudflare gives you. When Cloudflare says Active, test the email again.

## Setting up the form

1. Make a Resend account and add snfstudios.com. Copy the DNS records it gives you into Cloudflare. Keep the IONOS ones as well.
2. `wrangler.jsonc` already sends enquiries to contact@snfstudios.com, from website@snfstudios.com. That second address only sends, so it doesn't need a mailbox.
3. Make a sending-only API key in Resend.

## Putting it live

1. Put this folder in a new private GitHub repository.
2. In Cloudflare: Workers & Pages, Create, import the repository. Deploy command: `npx wrangler deploy`.
3. In the Worker's Settings, Variables and Secrets, add the Resend key as a secret called `RESEND_API_KEY`.
4. Test the form on the workers.dev address.
5. The `routes` line in `wrangler.jsonc` puts the site on snfstudios.com and www.snfstudios.com. The domain must be Active in the same Cloudflare account.
6. In Cloudflare, add a redirect rule from www.snfstudios.com to snfstudios.com.
7. Set `emailConfirmed` to `true`, send one more test enquiry, then submit `https://snfstudios.com/sitemap.xml` in Google Search Console.

## Other commands

`npm run build` makes the site, `npm test` checks the form, `npm run dev` runs it on your computer.

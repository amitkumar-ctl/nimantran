# Guest-side translations: review sheets

Everything a guest reads on an invite (buttons, reply form, shagun box,
blessings, countdown, dates, the WhatsApp link preview) comes from
`src/lib/i18n/guest/<code>.ts`. English (`en.ts`) is the source.

Each CSV here is one language: the key, the English text, the current
translation, where it appears, and an empty column for the reviewer. Open it in
Excel or Google Sheets, and ask a native speaker to write "OK" or a
correction in the last column. Then change the same key in the language's
`.ts` file.

`{couple}`, `{date}`, `{function}` and similar are filled in on the invite;
keep them in the sentence, anywhere the grammar needs them.

Keys starting with `faith.` change with the wedding's tradition:
`common` for Hindu, Sikh, Jain and Buddhist weddings, `muslim` for Muslim
weddings, `christian` for Christian, Parsi and other weddings.

`new-traditions.csv` lists the religious and regional top lines added with the
new designs (Bhojpuri, Bengali Muslim, Kerala Muslim, Kerala Christian, Tamil
Christian, Goan, North-East). Please have someone from each community check them.

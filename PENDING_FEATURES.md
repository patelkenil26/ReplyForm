# ReplyForm: jo abhi baaki hai

Last updated: 5 December 2026

Is file me sirf **baaki** kaam hai. Har feature ke saath user flow aur code flow diya hai. Code flow ek proposal hai, banate waqt badal sakta hai.

## Abhi kya bana hua hai (dobara mat banana)

Drag-and-drop builder, 14 field types, welcome screen, custom thank-you screen + redirect, themes, templates, duplicate/archive/delete, password, response limit, closing date, public/unlisted, custom slug, QR code, inline/popup/floating embed, UTM aur hidden URL params capture, honeypot + rate limit, responses table (search, date filter, pagination), CSV export, analytics (views, completion, drop-off rate), Discord alerts (sirf owner/admin ke liye).

---

## Phase 0: features se pehle ye theek karo

| #   | Kaam                                | Detail                                                                                                                                             |
| --- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1 | Naye domain pe HTTPS                | API ab 200 deta hai. `replyform.kenilpatel.in` ka certificate nahi bana: server pe Caddy restart karo                                              |
| 0.2 | Templates list error                | `form.listPublicForms` local me 500 de raha tha. API terminal ka error dekhna hai                                                                  |
| 0.3 | Public Templates page ki form limit | `components/templates/templates-view.tsx` archived forms bhi ginta hai. Server sirf non-archived ginta hai                                         |
| 0.4 | Sticky parts header ke peeche       | Builder control bar (`top-2`) aur Settings menu (`md:top-4`) ko header ki height ke neeche rakho. Code padh kar mila, browser me confirm karna hai |
| 0.5 | Gold button hover                   | `app/globals.css` ka gradient hover colour ko dhak deta hai                                                                                        |
| 0.6 | Input/dropdown focus                | `app/globals.css` ki studio CSS dropdown ka focus ring aur invalid input ka red border dabati hai                                                  |
| 0.7 | Secrets repo me                     | `docker-compose.prod.yml` me `JWT_SECRET` aur DB password likhe hain. Server ki `.env` me le jao aur badlo                                         |
| 0.8 | Domain switch                       | DNS, GitHub repo rename, deploy, Caddy restart                                                                                                     |
| 0.9 | Galat claims                        | Neeche section "Jo website bolti hai par bana nahi"                                                                                                |

### Jo website bolti hai par bana nahi

- **"One question at a time":** public form (`app/form/[form_id]/page.tsx`) saare sawal ek saath dikhata hai. Ye claim landing, onboarding, template preview, SEO aur `llms*.txt` me hai. Ya feature banao (1.1), ya text badlo.
- **Webhooks:** `seo/` aur `public/llms*.txt` me likha hai, bana nahi (1.4).

---

## Phase 1: sabse zaroori

### 1.1 Ek baar me ek sawal

**User flow**

1. Creator form settings me layout chunta hai: "Ek page" ya "Ek-ek sawal".
2. Respondent ko ek sawal dikhta hai, upar progress bar.
3. `Enter` ya "Next" se aage, "Back" se peeche.
4. Aakhri sawal pe "Submit".

**Code flow**

- DB: `forms.layout` (`SINGLE_PAGE` | `ONE_BY_ONE`).
- UI: `app/form/[form_id]/page.tsx` me current index; "Next" pe sirf usi field ko validate karo (`trigger(fieldName)`).
- Builder: settings dialog aur preview modal me bhi yahi layout.
- Submit API me badlav nahi.

**Done tab maano jab:** required sawal khali chhod kar aage na ja sake, mobile keyboard se chale, Back pe jawab bache rahen.

### 1.2 Logic jumps (conditional logic)

**User flow**

1. Builder me sawal pe "Logic" button.
2. Rule: _Agar jawab [barabar / barabar nahi / me shamil] [value] hai to [sawal X dikhao / sawal X pe jao / form khatam]_.
3. Respondent ko sirf lagu sawal dikhte hain.

**Code flow**

- DB: `form_fields.logic` (JSON: `[{ operator, value, action, targetFieldId }]`).
- Ek shared function `getVisibleFields(fields, answers)` banao jo client aur server dono use karen.
- **Zaroori:** `packages/services/form-submission` ka `validateAnswers` chhupe hue required sawal ko required na maane.
- Field delete hone pe uske rules saaf karo. Loop banne wale jumps roko (sirf aage jump).

**Depends on:** 1.1 ke saath sabse achha chalta hai.

### 1.3 Email notification

**User flow**

1. Form settings me "Naye response pe mujhe email karo" toggle.
2. Optional: "Respondent ko confirmation bhejo" (jab form me email field ho).

**Code flow**

- Provider: Resend ya SMTP (Nodemailer). Key `apps/api/.env` me.
- DB: `forms.notifyOwner`, `forms.sendConfirmation`.
- `submitForm` me insert ke **baad** email bhejo, bina response roke. Email fail ho to submission fail na ho.
- Spam se bachne ke liye per-form hourly limit. Confirmation me respondent ka likha text mat daalo.

### 1.4 Webhooks

**User flow**

1. Form > Integrations > webhook URL daalo.
2. "Test bhejo" button.
3. Har response pe JSON POST; delivery log me success/fail.

**Code flow**

- DB: `webhooks` (formId, url, secret, isActive), `webhook_deliveries` (status, attempts, error).
- `submitForm` ke baad queue me daalo; fail pe 3 retry.
- Header me HMAC signature.
- **Security:** sirf `https`, private/internal IP block karo (SSRF), timeout rakho.
- Password field ke jawab payload me mat bhejo.

### 1.5 Google Sheets aur Slack

**User flow:** "Connect" > permission > sheet ya channel chuno > har response apne aap jaye.

**Code flow**

- Pehla version: Slack incoming webhook URL (1.4 ke upar), Sheets ke liye Apps Script / Zapier guide.
- Doosra version: Google OAuth, tokens encrypted store, `integrations` table.

**Depends on:** 1.4.

### 1.6 File upload field

**User flow**

1. Creator "File upload" question add karta hai, allowed types aur max size set karta hai.
2. Respondent file chunta hai, progress dikhta hai.
3. Creator responses me download link dekhta hai.

**Code flow**

- DB: `field_type_enum` me `FILE`.
- Storage: S3 compatible (Oracle Object Storage ya Cloudflare R2).
- API: signed upload URL do; submission value me file key save ho.
- Jagah jahan badlav: field toolbox, `FormFieldRenderer`, `validateAnswers`, submissions table, CSV export.
- **Security:** type aur size server pe check, private bucket, download signed URL se, bina submit wali files saaf karo.

---

## Phase 2: product ko alag banane wale

### 2.1 AI se form banana

**User flow:** "AI se banao" > ek line likho > draft questions preview > edit > save.
**Code flow:** server se LLM call, output ko Zod schema se validate (sirf maujooda field types), phir normal create form + create field. Per-user daily limit.

### 2.2 Adhoore responses

**User flow:** respondent beech me chhode to creator "Partial" tab me dekh sake kis sawal pe chhoda.
**Code flow:** `form_submissions.status` (`PARTIAL` | `COMPLETE`), debounce karke autosave, response limit aur counts me sirf `COMPLETE` gino. Privacy page me ye batao. Password field save mat karo.
**Depends on:** 1.1.

### 2.3 Pichhla jawab agle sawal me

**User flow:** sawal me `@naam` chuno > respondent ko "Shukriya Rahul, aapka email?" dikhe.
**Code flow:** label me `{{fieldId}}` token, render pe replace, HTML escape. Hidden URL params bhi use ho saken.

### 2.4 Naye question types

Picture choice (1.6 ke baad), NPS 0-10, ranking, matrix, signature (1.6 ke baad).
**Har type ke liye:** enum, builder toolbox, field editor, `FormFieldRenderer`, `validateAnswers`, submissions view, analytics, CSV.

### 2.5 Quiz aur score

**User flow:** har option ko points > end me score dikhao.
**Code flow:** option points JSON, score server pe calculate, thank-you screen pe dikhao.

---

## Phase 3: paid plan ke liye

### 3.1 Team workspaces

**User flow:** email se invite > role (Admin / Editor / Viewer) > shared forms.
**Code flow:** `workspaces`, `workspace_members`, `forms.workspaceId`. Har API me ownership check `createdBy` se badal kar role check karo. Ye bada badlav hai.

### 3.2 Custom domain

**User flow:** `forms.company.com` daalo > CNAME lagao > verify.
**Code flow:** `custom_domains` table, Caddy on-demand TLS (sirf verified domain ko certificate).

### 3.3 Payments

**User flow:** "Payment" question > amount > respondent Razorpay se pay kare.
**Code flow:** order server pe banao, webhook signature verify karke hi submission ko "paid" maano.

### 3.4 Plans aur billing

Free / Pro limits server pe lagao, Razorpay subscription, usage meter.

---

## Chhote aur ideas wale kaam

- [ ] Keyboard shortcut `N` se naya form
- [ ] Aur theme presets, custom fonts, background image
- [ ] Super admin dashboard (users, forms, system health)
- [ ] WhatsApp / Telegram alerts
- [ ] Voice se form bharna
- [ ] Reviews se "Wall of Love" widget
- [ ] `useReplyForm` React hook / headless SDK

---

## Suggested order

1. Phase 0
2. 1.1 Ek-ek sawal
3. 1.2 Logic jumps
4. 1.3 Email
5. 1.4 Webhooks, phir 1.5
6. 1.6 File upload
7. Phase 2, phir Phase 3

## Har feature ke liye checklist

- [ ] Drizzle schema + migration (`pnpm --filter=@repo/database db:migrate`)
- [ ] Service aur tRPC route me validation aur ownership check
- [ ] Builder UI, public form, responses view
- [ ] Mobile aur dark mode check
- [ ] Type-check, lint, build
- [ ] Website pe claim tabhi likho jab feature chal jaye

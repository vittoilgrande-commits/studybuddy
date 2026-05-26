# StudyBuddy Pricing Model

Data di revisione: 2026-05-25.

## Regola economica

Ogni piano deve rispettare questa formula prudente:

```txt
ricavo_netto_prudente = prezzo_lordo * (1 - riserva_fiscale_e_operativa)
margine_post_ai = ricavo_netto_prudente - budget_ai_massimo
margine_post_ai >= budget_ai_massimo * 3
```

La riserva prudente usata nel prodotto e' 35%. Copre fiscalita'/contributi/costi pagamento/variazioni prezzo. Non sostituisce il commercialista: in Italia il carico cambia in base a regime, ATECO, cassa previdenziale, INPS e situazione personale.

## Piani

| Piano | Prezzo | Durata | Budget AI massimo | Ricavo netto prudente | Margine dopo AI | Regola 3x |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Companion Mensile | 19,90 EUR | 1 mese | 3,20 EUR | 12,93 EUR | 9,73 EUR | OK |
| Companion 3 Mesi | 54,90 EUR | 3 mesi | 8,90 EUR | 35,68 EUR | 26,78 EUR | OK |
| Companion Annuale | 179,00 EUR | 12 mesi | 29,00 EUR | 116,35 EUR | 87,35 EUR | OK |

## Guardrail tecnici

- Tutte le API AI passano da `src/services/ai-usage.ts`.
- Ogni chiamata viene stimata prima dell'esecuzione.
- Se il budget residuo non basta, la chiamata viene bloccata con HTTP 402.
- Se `OPENAI_API_KEY` manca, la funzione AI risponde HTTP 503 con messaggio chiaro.
- Gli eventi vengono salvati in `public.ai_usage_events`.
- Gli abbonamenti vengono salvati in `public.subscriptions`.
- Stripe Checkout e webhook sono gia' cablati, ma richiedono le env Stripe reali.

## Fonti da ricontrollare prima del deploy

- OpenAI API Pricing: https://openai.com/api/pricing/
- OpenAI Platform Pricing: https://platform.openai.com/docs/pricing
- Agenzia Entrate, regime forfetario/scadenze imposta sostitutiva: https://www1.agenziaentrate.gov.it/servizi/scadenzario/
- INPS, Gestione separata 2026: https://www.inps.it/it/it/inps-comunica/atti/circolari-messaggi-e-normativa/dettaglio.circolari-e-messaggi.2026.02.circolare-numero-8-del-03-02-2026_15153.html

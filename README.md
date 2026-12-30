# Tracer Suspension Tool

A free, mobile-first wizard for suspension settings on the **Yamaha Tracer 9 GT and GT+ (2021–2024)**.

**Open it: https://jd-cmd.github.io/Tracer-Suspension-Tool/**

- Enter your load and road type, and get preload settings, a damping mode and step-by-step instructions
- Save your own favourite setups
- Works offline after the first visit; add it to your home screen if you like
- No account, server, database or tracking. Everything you enter stays in your browser

## Where the values come from

| | Softest | Standard | Hardest | Manual page |
|---|---|---|---|---|
| Front preload (turns) | 0 | 2 | 10 | 4-33 |
| Rear preload (clicks) | 1 | 11 | 24 | 4-34 |

Maximum load: 193 kg / 425 lb (page 7-15).

Source: [Yamaha owner's manual BAP-28199-E0](https://cdn2.yamaha-motor.eu/prod/owner-manuals/Motorcycles/PBAP28199E0E.PDF).
The suspension values and maximum load were also checked against the [2023 GT+ manual](https://cdn2.yamaha-motor.eu/prod/owner-manuals/Motorcycles/PBLG28199E0E.pdf).

Yamaha does not publish preload settings per weight. The app therefore also shows an **unofficial** rear preload rule of thumb, clearly labelled. It comes from a [rider on an Italian Tracer forum](https://mt-series.it/forums/topic/25219-tracer-9-gt-come-regolare-precarico-anteriore-e-posteriore/): the standard 11 clicks suit about 75 kg, and each click is worth about 9 kg. The app also applies this to lighter loads.

## Development

Plain HTML, CSS and JavaScript, with no build step.

```sh
python3 -m http.server   # open http://localhost:8000
npm test                 # needs Node.js, nothing to install
```

All values live in `data.js`, with their manual page. Corrections are welcome if you include the manual and page number.

## Disclaimer

Independent rider project, not affiliated with or endorsed by Yamaha. Always follow the owner's manual for your own motorcycle. Use at your own risk.

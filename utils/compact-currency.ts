import { compactNumber } from "./compact-number"

export const compactCurrency = (value: number, currency = "BRL", locale = "pt-BR") => {
    const symbol = new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        currencyDisplay: "narrowSymbol",
    })
    .formatToParts(0)
    .find((p) => p.type === "currency")?.value ?? ""

    return `${symbol} ${compactNumber(value)} `
}
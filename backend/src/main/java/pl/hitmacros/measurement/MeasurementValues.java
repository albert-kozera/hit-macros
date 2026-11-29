package pl.hitmacros.measurement;

import java.math.BigDecimal;

/** Same wartości pomiaru bez identyfikatora i osoby/tygodnia. Brak pomiaru = null. */
record MeasurementValues(
        BigDecimal weight,
        BigDecimal waist,
        BigDecimal belly,
        BigDecimal thigh,
        BigDecimal chest,
        BigDecimal bicepsL,
        BigDecimal bicepsP
) {
}

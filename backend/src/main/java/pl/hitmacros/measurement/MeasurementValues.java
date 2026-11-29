package pl.hitmacros.measurement;

import java.math.BigDecimal;

/** Plain measurement values, without the id and the person/week. No measurement = null. */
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

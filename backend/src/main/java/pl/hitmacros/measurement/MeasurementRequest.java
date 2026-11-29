package pl.hitmacros.measurement;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.math.BigDecimal;

/**
 * Dane wejściowe dla POST i PUT. Pola z pomiarem mogą być null (brak pomiaru).
 * Zakresy są szerokie celowo: to walidacja wpisu, a nie ocena wyniku.
 */
public record MeasurementRequest(
        @NotNull
        @Pattern(regexp = "Oliwia|Albert", message = "osoba musi być Oliwia albo Albert")
        String person,

        @NotNull
        @Min(value = 1, message = "tydzień musi być >= 1")
        Integer week,

        @Digits(integer = 3, fraction = 1) @DecimalMin("1") @DecimalMax("400")
        BigDecimal weight,

        @Digits(integer = 3, fraction = 1) @DecimalMin("1") @DecimalMax("300")
        BigDecimal waist,

        @Digits(integer = 3, fraction = 1) @DecimalMin("1") @DecimalMax("300")
        BigDecimal belly,

        @Digits(integer = 3, fraction = 1) @DecimalMin("1") @DecimalMax("300")
        BigDecimal thigh,

        @Digits(integer = 3, fraction = 1) @DecimalMin("1") @DecimalMax("300")
        BigDecimal chest,

        @Digits(integer = 3, fraction = 1) @DecimalMin("1") @DecimalMax("100")
        BigDecimal bicepsL,

        @Digits(integer = 3, fraction = 1) @DecimalMin("1") @DecimalMax("100")
        BigDecimal bicepsP
) {

    MeasurementValues values() {
        return new MeasurementValues(weight, waist, belly, thigh, chest, bicepsL, bicepsP);
    }
}

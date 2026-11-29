package pl.hitmacros.measurement;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.UUID;

/**
 * Input for POST and PUT. Measurement fields may be null (not measured).
 * Ranges are deliberately wide: this validates input, it does not judge results.
 */
public record MeasurementRequest(
        @NotNull UUID personId,

        @NotNull
        @Min(value = 1, message = "week must be >= 1")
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
